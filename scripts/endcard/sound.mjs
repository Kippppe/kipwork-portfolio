// サウンドロゴ。音源や録音は使わず、すべて計算で作る（権利の心配がなく、いつでも同じ音を作り直せる）。
//
//   左右から手が来る … 左右から中央へ寄る、紙をなでるような風
//   握り合う         … やわらかい低い打音と、レ＋ラ
//   灯りが飛ぶ       … ラ → シ と上がる
//   灯りがともる     … レの和音に着地して、余韻が広がる（いちばん大事な音）
//   文字が固まる     … ファ♯・ラ が左から右へ小さく続く
import { DURATION, T, at } from "./timing.mjs";

export const RATE = 48000;
const TAU = 2 * Math.PI;
const note = (semitonesFromA4) => 440 * 2 ** (semitonesFromA4 / 12);
const [D2, D3, A3, D4, Fs4, A4, B4, D5, Fs5, A5, D6, E6, A6] = [-31, -19, -12, -7, -3, 0, 2, 5, 9, 12, 17, 19, 24].map(note);
const smooth = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

/** 左右2本の波形（-1..1 の外に出ることもある。音量は書き出すときに合わせる） */
export function soundLogo() {
  const n = Math.round(DURATION * RATE);
  const dry = [new Float64Array(n), new Float64Array(n)];
  const send = [new Float64Array(n), new Float64Array(n)]; // 残響に送る分

  let seed = 0x6b6970;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return seed / 2147483648;
  };

  /** time（ヒーローの秒）から length 秒間、wave(経過秒) を置く。pan は -1 が左、1 が右（関数なら動く） */
  const place = (time, length, pan, wet, wave) => {
    const from = Math.round(at(time) * RATE);
    const count = Math.min(Math.round(length * RATE), n - from);
    for (let i = Math.max(0, -from); i < count; i++) {
      const s = i / RATE;
      const v = wave(s);
      const angle = (((typeof pan === "function" ? pan(s) : pan) + 1) * Math.PI) / 4;
      const [l, r] = [v * Math.cos(angle), v * Math.sin(angle)];
      dry[0][from + i] += l;
      dry[1][from + i] += r;
      send[0][from + i] += l * wet;
      send[1][from + i] += r * wet;
    }
  };

  /** 木の鍵盤をやわらかいばちで叩いた音 */
  const wood = (time, f, gain, pan, decay = 0.9) =>
    place(time, decay * 5, pan, 0.35, (s) => {
      const attack = smooth(s / 0.006);
      return gain * attack * (Math.sin(TAU * f * s) * Math.exp(-s / (decay * 0.5))
        + 0.22 * Math.sin(TAU * 2 * f * s) * Math.exp(-s / (decay * 0.22))
        + 0.14 * Math.sin(TAU * 3.93 * f * s) * Math.exp(-s / 0.05));
    });

  /** 小さな鐘。わずかに高さの違う2本を重ねて、灯りの揺らぎを出す */
  const bell = (time, f, gain, pan, decay = 1.6) =>
    place(time, decay * 4, pan, 0.55, (s) => {
      const attack = smooth(s / 0.005);
      let v = 0;
      for (const [ratio, level, length] of [[1, 1, 1], [2, 0.32, 0.6], [3.01, 0.12, 0.3], [5.4, 0.05, 0.08]])
        for (const [detune, share] of [[-0.0004, 0.8], [0.001, 0.2]]) // 同じ強さで重ねると、うねりで音が一度消えてしまう
          v += share * level * Math.sin(TAU * f * ratio * (1 + detune) * s) * Math.exp(-s / (decay * 0.5 * length));
      return gain * attack * v;
    });

  // 手：速いほど強い。触れる直前に弱まって、打音に場所をゆずる
  for (const side of [-1, 1]) {
    let [low, band] = [0, 0];
    const length = T.meet - T.start + 0.08;
    place(T.start, length, (s) => side * (0.85 - 0.7 * smooth(s / length)), 0.2, (s) => {
      const u = s / length;
      const f = 2 * Math.sin((Math.PI * (420 + 520 * u)) / RATE); // 中心の高さが少しずつ上がる帯域フィルター
      low += f * band;
      band += f * (noise() - low - 0.9 * band);
      return 0.3 * band * smooth(u / 0.45) * (1 - smooth((u - 0.62) / 0.38));
    });
  }

  // 握る
  place(T.meet, 0.4, 0, 0.12, (s) => 0.5 * smooth(s / 0.004) * Math.sin(TAU * (64 * s + 1.1 * (1 - Math.exp(-s / 0.03)))) * Math.exp(-s / 0.075));
  let palm = 0;
  place(T.meet, 0.12, 0, 0.3, (s) => {
    palm += 0.1 * (noise() - palm);
    return 0.5 * smooth(s / 0.002) * palm * Math.exp(-s / 0.022);
  });
  wood(T.meet, D3, 0.34, -0.3, 1.1);
  wood(T.meet + 0.012, A3, 0.26, 0.3, 1.0);
  wood(T.shake[0] + ((T.shake[1] - T.shake[0]) * 5) / 6, D4, 0.1, 0.1, 0.5); // 握ったまま、もう一度下がるところ

  // 灯りが出て、弧を描いて飛ぶ。2つ目は、出てから着くまでのちょうど真ん中
  const middle = (T.pop + T.land) / 2;
  wood(T.pop, A4, 0.3, 0.15, 0.8);
  bell(T.pop, A4, 0.09, 0.15, 0.9);
  wood(middle, B4, 0.3, -0.05, 0.8);
  bell(middle, B4, 0.11, -0.05, 0.9);
  for (const [u, f, pan] of [[0.25, D6, 0.3], [0.62, E6, -0.1], [0.85, A6, -0.3]])
    bell(T.pop + (T.land - T.pop) * u, f, 0.016, pan, 0.5);

  // ともる。i の点は画面の中央より少し左
  bell(T.land, D5, 0.42, -0.2, 2.6);
  wood(T.land, D5, 0.22, -0.2, 1.0);
  bell(T.land, Fs4, 0.13, 0.1, 2.2);
  bell(T.land, A5, 0.07, 0.1, 1.6);
  wood(T.land, D3, 0.3, 0, 1.6);
  wood(T.land, D2, 0.16, 0, 1.4);
  for (const [f, pan, level] of [[D3, -0.2, 0.05], [A3, 0.35, 0.045], [D4, -0.45, 0.035], [Fs4, 0.5, 0.03]])
    place(T.land - 0.05, DURATION, pan, 0.5, (s) => {
      const sway = 0.25 * Math.sin(TAU * 0.7 * s + f); // 高さを、気づかない程度にゆっくり揺らす
      let v = 0;
      for (let k = 1; k <= 4; k++) v += Math.sin(k * (TAU * f * s + sway)) / k ** 2;
      return level * v * smooth(s / 0.35) * Math.exp(-Math.max(0, s - 0.6) / 1.5);
    });

  // 文字が、灯りの側から右へ固まっていく
  bell(T.land + 0.36, Fs5, 0.1, 0.15, 1.3);
  bell(T.land + 0.72, A5, 0.075, 0.45, 1.5);

  const wet = reverb(send);
  return dry.map((channel, c) =>
    channel.map((v, i) => {
      const s = i / RATE;
      return (v + 0.5 * wet[c][i]) * (1 - smooth((s - DURATION + 0.9) / 0.88)); // 絵は灯ったまま、音だけ静かに終わる
    }),
  );
}

/** 小さな木の部屋くらいの残響（8本の遅れを混ぜ合わせるフィードバック・ディレイ・ネットワーク） */
function reverb([left, right]) {
  const delays = [1423, 1777, 2137, 2503, 2879, 3271, 3673, 4111];
  const lines = delays.map((d) => new Float64Array(d));
  const keep = delays.map((d) => 10 ** ((-3 * d) / RATE / 1.7)); // 1.7 秒で消える
  const dull = new Float64Array(8);
  const out = [new Float64Array(left.length), new Float64Array(left.length)];
  const tap = new Float64Array(8);
  for (let i = 0; i < left.length; i++) {
    let sum = 0;
    for (let j = 0; j < 8; j++) {
      dull[j] += 0.42 * (lines[j][i % delays[j]] - dull[j]); // 高い音ほど早く消える
      tap[j] = dull[j] * keep[j];
      sum += tap[j];
      out[j & 1][i] += 0.5 * (j & 2 ? -tap[j] : tap[j]);
    }
    for (let j = 0; j < 8; j++) lines[j][i % delays[j]] = tap[j] - sum / 4 + 0.5 * (j & 1 ? right[i] : left[i]);
  }
  return out;
}

/** 32bit 浮動小数の WAV */
export function wav([left, right]) {
  const head = Buffer.alloc(44);
  const size = left.length * 8;
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + size, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(3, 20);
  head.writeUInt16LE(2, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 8, 28);
  head.writeUInt16LE(8, 32);
  head.writeUInt16LE(32, 34);
  head.write("data", 36);
  head.writeUInt32LE(size, 40);
  const body = new Float32Array(left.length * 2);
  for (let i = 0; i < left.length; i++) [body[2 * i], body[2 * i + 1]] = [left[i], right[i]];
  return Buffer.concat([head, Buffer.from(body.buffer)]);
}
