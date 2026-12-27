/**
 * ヒーローのロゴアニメーションの時間設計：秒 → 描画に渡す数値。DOM にも WebGL にも触らない。
 *
 *   両手が左右から伸びて握り合う → 手の間から灯りが出る → i の点に収まってともる
 *   → 手が溶けて文字になり、灯りの側から kipwork に固まる
 *
 * 単位は「ロゴの幅を SHAPE.word とした px」、原点はロゴの中心、y は下向き。
 * 承認された動画（幅1080px）の数値をそのまま使うための単位で、画面の大きさには placeLogo で合わせる。
 * 手の形だけは原画の px で持ち、hands.k 倍して置く。
 */

/** scripts/build-logo-fields.py が出力する値 */
export const SHAPE = {
  word: 951.76, // ロゴの幅（原画 1436.25px × poster）
  poster: 0.66267, // 原画 1px の大きさ
  dot: [-280.35, -89.38], // i の点の中心
  radius: 30.09, // i の点の半径（同じ面積の円）
} as const;

/** 手の絵の中の座標（原画の px、原点は5段目の中心） */
export const FIELDS = {
  gap: [8.5, 9], // 両手の中間。ここを画面の中心に置く
  pivot: { front: [-34, 0], back: [51, 20] }, // 手を傾けるときの軸（指先の近く）
} as const;

export const T = {
  start: -0.3, // 画面の外から手が入り始める
  meet: 0.82, // 手が触れる
  shake: [0.85, 1.36], // 握ったまま軽く上下する
  glow: 1.2, // 指の間が明るくなる
  pop: 1.42, // 灯りが出てくる
  melt: [1.52, 2.14], // 手が溶けて4段目の文字になる
  land: 2.16, // 灯りが i の点に収まってともる
  set: 2.96, // 4段目 → 1段目の順に固まり終わる
  still: 5, // 刷りの揺れも止まる（WCAG 2.2.2：自動の動きは5秒以内）
} as const;

const RING = 210; // 固まる途中で、2段目・3段目が見える帯の幅（原画の px）
const OVERLAP = 110; // 隣の段と重ねる幅（同上）
const HAND = 2.12; // 手の大きさ（原画 1px あたり）
const NAV = 56; // ページ上部のナビの高さ（CSS px）。灯りはこの下を通す

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const smooth = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const span = (t: number, [a, b]: readonly [number, number]) => clamp((t - a) / (b - a));

export type View = {
  hand: number; // 動画に対する手の大きさの比
  edge: number; // 画面の中心から左右の端まで
  top: number; // 中心からナビの下端まで
};

/** 画面（CSS px）の中での置き方。手もロゴも、実際の DOM のロゴの中心に合わせる。 */
export function placeLogo(
  visible: { width: number; height: number },
  mark: { x: number; y: number; width: number },
) {
  const scale = mark.width / SHAPE.word;
  // 縦長の画面では動画と同じ画角。横長では高さに収める
  const hand = Math.min(visible.width / 1080, visible.height / 1026);
  const view: View = {
    hand: hand / scale,
    edge: visible.width / 2 / scale,
    top: (mark.y - NAV) / scale,
  };
  return { x: mark.x, y: mark.y, scale, view };
}

function handsAt(t: number, view: View) {
  const u = clamp(t / T.meet);
  let turn = 1 - (0.45 * (1 - (1 - u) ** 2) + 0.55 * smooth(u)); // 1 = 動画の最初のコマ、0 = 触れた
  let away = turn;
  if (t < 0) {
    // サイトでは白紙から始まるので、画面の外から同じ速さにつながるように入れる。傾きは画面の幅によらない
    const speed = 0.9 / T.meet;
    const outside = (68.5 + (view.edge / view.hand + 60) / HAND) / 172;
    turn = 1 - speed * t;
    away = turn + Math.max(0, outside - 1 + speed * T.start) * (t / T.start) ** 2;
  }
  const q = span(t, T.shake);
  const dip = Math.sin(3 * Math.PI * q) * (1 - q) ** 1.2;
  const grip = 4 * smooth((t - T.meet + 0.1) / 0.2);
  const e = smooth((t - T.melt[0] + 0.06) / (T.melt[1] - T.melt[0]));
  const k = lerp(HAND * view.hand, 1.62, e);
  return {
    reach: 112 + grip - 172 * away,
    y: 30 * turn + 13 * dip - 20 * e,
    angle: (lerp(10 + 7 * turn - 1.6 * dip, -9, e) * Math.PI) / 180,
    k,
    line: 6 * k * (1 - e), // 重なったところに残す紙の線
    shrink: e,
  };
}

function emberAt(t: number, view: View) {
  const u = span(t, [T.pop, T.land]);
  const e = 0.72 * u + 0.28 * smooth(u);
  const h = view.hand;
  // 低い画面では、握った手（上端は中心から 115h）とナビの間を通れるように、灯りの大きさと弧の高さを抑える
  const flying = Math.min(47 * h, Math.max(20 * h, 0.45 * (view.top - 115 * h)));
  const arc = Math.min(614.5 * h, 2 * Math.max(view.top - flying - 43 * h, 91 * h + flying));
  const bezier = (a: number, b: number, c: number) => (1 - e) ** 2 * a + 2 * (1 - e) * e * b + e * e * c;
  const z = Math.max(0, t - T.land);
  const on = 1 - Math.exp(-9 * z);
  const calm = smooth((z - 0.45) / 0.8);
  return {
    x: bezier(82.5 * h, -87.5 * h, SHAPE.dot[0]),
    y: bezier(-19.5 * h, -arc, SHAPE.dot[1]),
    r:
      t < T.pop
        ? 0
        : u < 0.45
          ? lerp(0.64, 1, smooth(4 * u)) * flying
          : lerp(flying, SHAPE.radius, smooth((u - 0.45) / 0.55)),
    squash: 1 - 0.24 * Math.exp(-10 * z) * Math.sin(24 * z + 0.35) * Math.min(1, z / 0.03), // 着地の弾み
    strength: lerp(0.8 * smooth(4 * u), lerp(1, 0.88, calm), on),
    reach: lerp(52 * h, lerp(420, 370, calm), on),
    margin: lerp(14 * h, 5, smooth((t - T.pop - 0.3) / (T.land - T.pop - 0.3))), // 灯りのまわりに残す紙の幅
    behind: t < T.pop + 0.3, // 出てくる間は手の後ろ
  };
}

export function frameAt(time: number, view: View) {
  const t = Math.min(time, T.still);
  const hands = handsAt(t, view);
  const melting = span(t, T.melt);
  const setting = span(t, [T.land, T.set]);
  return {
    hands,
    melt: {
      amount: melting,
      blur: melting < 1 ? 20 * Math.sin(Math.PI * Math.min(1, melting * 1.02)) ** 0.85 * lerp(view.hand, 1, hands.shrink) : 0,
    },
    word: {
      amount: setting,
      // i の点から外へ広がる輪の位置（原画の px）
      front: -OVERLAP / 2 + (1190 + 2 * RING + OVERLAP) * (0.85 * setting + 0.15 * setting ** 2),
      goo: setting > 0 && setting < 1 ? 5.2 * Math.min(1, 2.6 * Math.sin(Math.PI * setting)) ** 0.8 : 0,
    },
    ember: emberAt(t, view),
    // 指の間からもれる光
    seam: {
      x: 78.5 * view.hand,
      y: -12.5 * view.hand,
      width: 92 * view.hand,
      height: 66 * view.hand,
      alpha: smooth((t - T.glow) / 0.24) * (1 - smooth((t - T.pop - 0.12) / 0.26)),
    },
    grain: Math.floor(Math.min(t - T.start, T.still - T.start - 0.001) * 10), // 刷りの粒は 0.1 秒ごとに入れ替える
  };
}

export type Frame = ReturnType<typeof frameAt>;
