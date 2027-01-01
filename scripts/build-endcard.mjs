#!/usr/bin/env -S node --no-warnings
// 編集ソフト（CapCut など）に置いて使う、エンドカードとサウンドロゴのファイルを作る。
//   scripts/build-endcard.mjs
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ffmpeg, loudness } from "./endcard/ffmpeg.mjs";
import { renderCard } from "./endcard/render.mjs";
import { soundLogo, wav } from "./endcard/sound.mjs";

const OUT = fileURLToPath(new URL("../design-system/kipwork/endcard/", import.meta.url));
const LUFS = -16;
const SIZES = { "16x9": [1920, 1080], "9x16": [1080, 1920] };

await mkdir(OUT, { recursive: true });
const work = await mkdtemp(join(tmpdir(), "kipwork-endcard-"));
try {
  const raw = join(work, "raw.wav");
  await writeFile(raw, wav(soundLogo()));
  const sound = join(OUT, "kipwork-soundlogo.wav");
  await ffmpeg("-y", "-i", raw, "-af", `volume=${LUFS - (await loudness(raw))}dB`, "-c:a", "pcm_s24le", sound);
  const build = async ([name, [width, height]]) => {
    const silent = join(work, `${name}.mp4`);
    await renderCard({ width, height, fps: 60, out: silent });
    const file = join(work, `${name}-sound.mp4`);
    await ffmpeg("-y", "-i", silent, "-i", sound, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", file);
    await copyFile(file, join(OUT, `kipwork-endcard-${name}.mp4`));
  };
  await Promise.all(Object.entries(SIZES).map(build));
  console.log(OUT);
} finally {
  await rm(work, { recursive: true, force: true });
}
