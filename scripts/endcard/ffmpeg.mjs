import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const big = { maxBuffer: 64 * 1024 * 1024 };

export const ffmpeg = (...args) => run("ffmpeg", ["-hide_banner", "-nostats", ...args], big);

export async function probe(file) {
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file], big);
  return JSON.parse(stdout);
}

/** 聞こえる大きさ（LUFS）。無音なら -Infinity */
export async function loudness(file) {
  const { stderr } = await ffmpeg("-i", file, "-map", "0:a:0", "-af", "ebur128", "-f", "null", "-");
  const found = [...stderr.matchAll(/^\s+I:\s+(-?[\d.]+|-inf) LUFS/gm)].at(-1);
  const value = Number(found?.[1]);
  return value > -69 ? value : -Infinity;
}
