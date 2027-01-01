#!/usr/bin/env -S node --no-warnings
// 動画の最後に、kipwork のエンドカードとサウンドロゴを付ける。
//   scripts/add-endcard.mjs 動画.mp4 [動画2.mov ...]
// 元の動画はそのまま残し、同じ場所に「動画_endcard.mp4」を作る。
// カードは動画の大きさとコマ数に合わせて毎回描くので、縦・横・正方形・4K のどれでもぼやけない。
import { access, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { ffmpeg, loudness, probe } from "./endcard/ffmpeg.mjs";
import { renderCard } from "./endcard/render.mjs";
import { soundLogo, wav } from "./endcard/sound.mjs";
import { DURATION } from "./endcard/timing.mjs";

const DISSOLVE = 0.25; // 動画の最後のコマから紙へ移る秒数。動画の中身は削らず、最後のコマを止めて重ねる
const DEFAULT_LUFS = -16; // 動画に音がないとき
const QUIETEST = -24;
const LOUDEST = -15;

const exists = (file) => access(file).then(() => true, () => false);
const ratio = (text) => { const [n, d = 1] = String(text).split("/").map(Number); return n / d; };

async function describe(file) {
  const { streams, format } = await probe(file);
  const video = streams.find((s) => s.codec_type === "video" && !s.disposition?.attached_pic);
  if (!video) throw new Error("映像が入っていない");
  if (["arib-std-b67", "smpte2084"].includes(video.color_transfer))
    throw new Error("HDR の動画には対応していない。書き出しの設定で HDR を切って（SDR で）書き出し直す");
  const turned = Math.abs(video.side_data_list?.find((d) => "rotation" in d)?.rotation ?? 0) % 180 === 90;
  const [w, h] = turned ? [video.height, video.width] : [video.width, video.height];
  const stretch = video.sample_aspect_ratio && !/^(0:1|N\/A)$/.test(video.sample_aspect_ratio) ? ratio(video.sample_aspect_ratio.replace(":", "/")) : 1;
  const even = (v) => 2 * Math.round(v / 2);
  const fps = [video.r_frame_rate, video.avg_frame_rate].find((f) => ratio(f) >= 10 && ratio(f) <= 60.5) ?? "30";
  return {
    width: even(turned ? w / stretch : w * stretch),
    height: even(h),
    fps,
    // 映像が音より遅れて始まる動画もあるので、終わりの時刻で数える
    seconds: Number(video.duration ?? format.duration) + Math.max(0, (Number(video.start_time) || 0) - (Number(format.start_time) || 0)),
    hasAudio: streams.some((s) => s.codec_type === "audio"),
    // 色の決まりが書かれていない動画は、再生ソフトと同じ推測をする（HD 以上は bt709）
    matrix: video.color_space && video.color_space !== "unknown" ? null : Math.min(w, h) >= 720 ? "bt709" : "smpte170m",
  };
}

async function addEndcard(input) {
  const out = join(dirname(input), `${basename(input, extname(input))}_endcard.mp4`);
  if (await exists(out)) throw new Error(`${out} がもうある。作り直すなら、先に移すか名前を変える`);
  const main = await describe(input);
  const work = await mkdtemp(join(tmpdir(), "kipwork-endcard-"));
  const part = `${out}.part.mp4`;
  try {
    const card = join(work, "card.mp4");
    const sound = join(work, "sound.wav");
    await writeFile(sound, wav(soundLogo()));
    await renderCard({ width: main.width, height: main.height, fps: main.fps, out: card });

    // 動画とサウンドロゴの、聞こえる大きさをそろえる
    const level = main.hasAudio ? await loudness(input) : -Infinity;
    const target = Number.isFinite(level) ? Math.min(LOUDEST, Math.max(QUIETEST, level)) : DEFAULT_LUFS;
    const gain = target - (await loudness(sound));

    const total = main.seconds + DURATION;
    const stereo = "aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo";
    const filters = [
      `[0:v:0]${main.matrix ? `setparams=colorspace=${main.matrix},` : ""}fps=${main.fps},` +
        `scale=${main.width}:${main.height}:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p,` +
        `setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709,tpad=stop_mode=clone:stop_duration=${DISSOLVE + 0.5},settb=AVTB[main]`,
      `[1:v]fps=${main.fps},setsar=1,format=yuv420p,settb=AVTB[card]`,
      `[main][card]xfade=transition=fade:duration=${DISSOLVE}:offset=${main.seconds}[v]`,
      `[2:a]${stereo},volume=${gain}dB,adelay=${Math.round(main.seconds * 1000)}:all=1[logo]`,
      main.hasAudio
        ? `[0:a:0]${stereo},atrim=0:${main.seconds},afade=t=out:st=${Math.max(0, main.seconds - 0.03)}:d=0.03,apad=whole_dur=${total}[voice];` +
          `[voice][logo]amix=inputs=2:normalize=0:duration=first[a]`
        : `[logo]apad=whole_dur=${total}[a]`,
    ];
    await ffmpeg("-v", "error", "-y", "-i", input, "-i", card, "-i", sound, "-filter_complex", filters.join(";"),
      "-map", "[v]", "-map", "[a]", "-t", String(total), "-r", main.fps,
      "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", part);
    await rename(part, out);
    return out;
  } finally {
    await rm(part, { force: true });
    await rm(work, { recursive: true, force: true });
  }
}

const inputs = process.argv.slice(2);
if (!inputs.length) {
  console.error("使い方: scripts/add-endcard.mjs 動画.mp4 [動画2.mov ...]");
  process.exit(1);
}
for (const input of inputs) {
  try {
    console.log(await addEndcard(resolve(input)));
  } catch (error) {
    console.error(`${input}: ${error.message}`);
    process.exitCode = 1;
  }
}
