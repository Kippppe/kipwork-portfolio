// エンドカードの音と絵が合っていることのテスト。
//   npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { RATE, soundLogo } from "./endcard/sound.mjs";
import { DURATION, T, at } from "./endcard/timing.mjs";

const [left, right] = soundLogo();
/** ヒーローの秒 from..to の音の強さ */
const power = (from, to) => {
  let sum = 0;
  const [a, b] = [from, to].map((t) => Math.round(at(t) * RATE));
  for (let i = a; i < b; i++) sum += left[i] ** 2 + right[i] ** 2;
  return sum / (b - a);
};

test("手が触れる・灯りが出る・灯りがともる瞬間に、音が立ち上がる", () => {
  for (const [name, t] of [["触れる", T.meet], ["出る", T.pop], ["ともる", T.land]])
    assert.ok(power(t, t + 0.05) > 2 * power(t - 0.06, t - 0.01), name);
});

test("灯りがともる音が、いちばん強い", () => {
  const lit = power(T.land, T.land + 0.3);
  for (const t of [T.meet, T.pop, (T.pop + T.land) / 2]) assert.ok(lit > 1.5 * power(t, t + 0.3));
});

test("音はカードの長さちょうどで、消えてから終わる", () => {
  assert.equal(left.length, Math.round(DURATION * RATE));
  for (const channel of [left, right]) {
    assert.ok(channel.every(Number.isFinite));
    assert.ok(Math.abs(channel.at(-1)) < 1e-4);
  }
});

test("書き出しで使う描画の部品が、player.ts に残っている", async () => {
  const source = await readFile(new URL("../app/components/logo-motion/player.ts", import.meta.url), "utf8");
  for (const name of ["bindTexture", "createProgram", "noiseTile", "setFrame", "uniformSetter"])
    assert.match(source, new RegExp(`^function ${name}\\(`, "m"));
});
