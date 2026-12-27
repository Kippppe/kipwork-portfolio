// ヒーローのロゴアニメーションの時間設計（app/components/logo-motion/timeline.ts）のテスト。
//   npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELDS, SHAPE, T, frameAt, placeLogo } from "../app/components/logo-motion/timeline.ts";

const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} は ${expected} から ${tolerance} 以内のはず`);

// 承認済みの動画（幅1080px）と同じ画角
const VIDEO = { hand: 1, edge: 540, top: 675 };

test("手の動きが承認済みの動画と一致する", () => {
  //      秒   [重なり, 上下, 傾き, 大きさ]
  const approved = {
    0: [-60, 30, 17, 2.12],
    0.3: [14.996, 16.919, 13.948, 2.12],
    0.6: [89.654, 3.898, 10.909, 2.12],
    0.82: [114, 0, 10, 2.12],
    1: [116, 3.092, 9.619, 2.12],
    1.2: [116, 0.594, 9.927, 2.12],
    1.6: [116, -2.599, 7.531, 2.055],
    1.8: [116, -11.447, -0.875, 1.834],
    2: [116, -19.087, -8.133, 1.643],
  };
  for (const [t, [reach, y, degrees, k]] of Object.entries(approved)) {
    const { hands } = frameAt(Number(t), VIDEO);
    near(hands.reach, reach, 0.01, `${t}秒の重なり`);
    near(hands.y, y, 0.01, `${t}秒の上下`);
    near((hands.angle * 180) / Math.PI, degrees, 0.01, `${t}秒の傾き`);
    near(hands.k, k, 0.001, `${t}秒の大きさ`);
  }
});

test("灯りの軌道と明るさが承認済みの動画と一致する", () => {
  //      秒   [x, y, 半径, つぶれ, 強さ, 届く距離]
  const approved = {
    1.45: [72.098, -54.789, 31.196, 1, 0.056, 52],
    1.6: [7.76, -224.828, 46.963, 1, 0.798, 52],
    1.8: [-98.595, -335.288, 46.397, 1, 0.8, 52],
    2: [-207.637, -248.061, 36.262, 1, 0.8, 52],
    2.2: [-279.552, -89.408, 30.678, 0.845, 0.86, 163.255],
    2.4: [-279.552, -89.408, 30.678, 1.004, 0.977, 377.56],
    3.3: [-279.552, -89.408, 30.678, 1, 0.886, 372.565],
  };
  for (const [t, [x, y, r, squash, strength, reach]] of Object.entries(approved)) {
    const { ember } = frameAt(Number(t), VIDEO);
    near(ember.x, x, 1, `${t}秒の x`);
    near(ember.y, y, 1, `${t}秒の y`);
    near(ember.r, r, 0.7, `${t}秒の半径`);
    near(ember.squash, squash, 0.002, `${t}秒のつぶれ`);
    near(ember.strength, strength, 0.002, `${t}秒の強さ`);
    near(ember.reach, reach, 0.5, `${t}秒の届く距離`);
  }
});

test("溶ける・固まる進み具合が承認済みの動画と一致する", () => {
  const approved = { 1.6: [9.214, -55, 0], 1.8: [19.87, -55, 0], 2: [13.207, -55, 0], 2.2: [0, 18.745, 2.532], 2.4: [0, 406.82, 5.2], 2.8: [0, 1279.72, 5.2] };
  for (const [t, [blur, front, goo]] of Object.entries(approved)) {
    const { melt, word } = frameAt(Number(t), VIDEO);
    near(melt.blur, blur, 0.01, `${t}秒のぼかし`);
    near(word.front, front, 0.01, `${t}秒の固まる位置`);
    near(word.goo, goo, 0.01, `${t}秒の液状`);
  }
});

test("灯りは i の点の位置と大きさにぴったり収まる", () => {
  const { ember } = frameAt(T.land, VIDEO);
  near(ember.x, SHAPE.dot[0], 0.001, "x");
  near(ember.y, SHAPE.dot[1], 0.001, "y");
  near(ember.r, SHAPE.radius, 0.001, "半径");
});

test("灯りは出てきたあと一度も消えない", () => {
  assert.equal(frameAt(T.pop - 0.01, VIDEO).ember.r, 0);
  for (let t = T.pop + 0.05; t < 8; t += 0.01) {
    const { ember } = frameAt(t, VIDEO);
    assert.ok(ember.r > 25 && ember.strength > 0.1, `${t.toFixed(2)}秒`);
  }
});

test("5秒を過ぎたら何も変わらない（WCAG 2.2.2）", () => {
  assert.deepEqual(frameAt(T.still, VIDEO), frameAt(60, VIDEO));
});

// ── 画面の大きさごとの置き方。ロゴの幅と中心の高さは、実際のページで測った値に近い式で決める ──
const SCREENS = [
  ["小さいスマホ", 320, 568],
  ["スマホ", 390, 700],
  ["縦長のスマホ", 430, 932],
  ["スマホ横", 844, 340],
  ["タブレット", 820, 1180],
  ["ノートPC", 1440, 820],
  ["デスクトップ", 1920, 1080],
  ["ウルトラワイド", 3440, 1440],
  ["32:9", 5120, 1440],
];
const screens = SCREENS.map(([name, w, h]) => {
  const width = Math.min(w * 0.8, Math.min(Math.max(600, w * 0.42), 800), h * 0.95);
  const below = w > 1200 ? 242 : w > 560 ? 208 : 291; // ロゴの下に並ぶ見出し・文・ボタンの高さ（実測）
  const y = 80 + Math.max(0, (h - 120 - width * 0.258 - below) / 2) + width * 0.129;
  return [name, w, h, placeLogo({ width: w, height: h }, { x: w / 2, y, width })];
});
/** 手の絵の中の点（原画 5段目の px）が、画面のどこ（CSS px）に来るか */
const onScreen = (place, hands, side, [px, py]) => {
  const s = side === "front" ? -1 : 1;
  const [c, n] = [Math.cos(s * hands.angle), Math.sin(s * hands.angle)];
  const [ax, ay] = FIELDS.pivot[side];
  const x = c * (px - ax) - n * (py - ay) + ax - s * hands.reach - FIELDS.gap[0];
  const y = n * (px - ax) + c * (py - ay) + ay + hands.y - FIELDS.gap[1];
  return [place.x + place.scale * x * hands.k, place.y + place.scale * y * hands.k];
};

test("最初のコマでは、どの画面でも手が画面の外にある", () => {
  for (const [name, w, , place] of screens) {
    const { hands } = frameAt(T.start, place.view);
    assert.ok(onScreen(place, hands, "front", [-35, 40])[0] < 0, `${name}: 左手`);
    assert.ok(onScreen(place, hands, "back", [51, 40])[0] > w, `${name}: 右手`);
  }
});

test("灯りは、手の上まで出て、ナビには重ならない", () => {
  for (const [name, , , place] of screens) {
    let highest = Infinity;
    for (let t = T.pop; t <= T.land; t += 0.01) {
      const { ember } = frameAt(t, place.view);
      highest = Math.min(highest, ember.y + ember.r);
      const top = place.y + place.scale * (ember.y - ember.r);
      assert.ok(top > 56, `${name} ${t.toFixed(2)}秒: 上端 ${top.toFixed(0)}px`);
    }
    assert.ok(highest < -115 * place.view.hand, `${name}: 灯りの下端が手の上端より高くなる瞬間がある`);
  }
});
