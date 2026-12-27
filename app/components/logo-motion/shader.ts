/**
 * ロゴアニメーションの描画（WebGL2、1パス）。
 *
 * 形は fields.webp に入った「輪郭までの距離」から描く。液状の動きは、距離から作ったぼけた面を
 * 濃さの境目で切り出して作る（SVG の「ぼかして切り出す」と同じ考え方で、GPU だけで済む）。
 * 紙は塗らない。背景の CSS がそのまま見える。
 */
export const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
uniform highp sampler2D uFields;
uniform mediump sampler2D uNoise;

uniform vec3 uInk, uAccent, uEmber, uGlow;
uniform float uHeight;      // キャンバスの高さ（px）
uniform vec2 uCentre;       // ロゴの中心（px、左上から）
uniform float uScale;       // 1単位の px
uniform float uEdge;        // 画面の中心から左右の端まで（単位）
uniform vec2 uGrain;        // 刷りの粒の大きさ（px）、粒の番号

uniform vec4 uFront, uBack; // 手ごとの cos, sin, ずらし量
uniform vec2 uPivotFront, uPivotBack;
uniform vec2 uHands;        // 大きさ、紙の線の太さ
uniform vec2 uMelt;         // 進み具合、ぼかし
uniform vec3 uWord;         // 進み具合、固まる位置、液状の強さ
uniform vec4 uDot;          // 灯りの x, y, 半径, つぶれ
uniform vec4 uLamp;         // 光の強さ、届く距離、まわりの紙の幅、手の後ろにあるか
uniform vec4 uSeam;         // 指の間の光の x, y, 幅, 高さ
uniform float uSeamAlpha;
out vec4 outColor;

const float POSTER = .66267;            // 原画 1px の大きさ
const vec2 LAND = vec2(-423.06, -134.88); // i の点（原画の px）
const vec2 ATLAS = vec2(816., 423.);

float near(float s) { s = s * 2. - 1.; return 48. * s * (.2 + .8 * s * s); }
vec3 near(vec3 s) { s = s * 2. - 1.; return 48. * s * (.2 + .8 * s * s); }
// 原画の px の位置から距離を読む。上半分は 4, 3, 2段目、下半分は 左手, 右手, 1段目
vec3 rows432(vec2 x) { return near(textureLod(uFields, clamp((x + vec2(815., 319.)) / 3. + .5, vec2(.5), vec2(543.5, 194.5)) / ATLAS, 0.).rgb); }
vec3 lower(vec2 x) { return textureLod(uFields, (clamp(x / 2. + .5, vec2(.5), vec2(815.5, 227.5)) + vec2(0., 195.)) / ATLAS, 0.).rgb; }
float row1(vec2 x) { return near(lower(x + vec2(816., 228.)).b); }

float ease(float u) { u = clamp(u, 0., 1.); return u * u * (3. - 2. * u); }
float cdf(float x) { return 1. / (1. + exp(-1.702 * clamp(x, -9., 9.))); } // 正規分布の累積。直線の縁をぼかした濃さ
float stipple(float density, float u) { return clamp((density * 1.2 - .1 - u) * 5. + .5, 0., 1.); }

// 手から腕までの、輪郭までの距離。絵の端（end）より先は、袖の上下の線が交わる点（apex）を中心に縮めて読む。
// 腕が同じ開き方のまままっすぐ延びるので、横長の画面でも切り口が見えない
float arm(vec2 p, vec2 apex, float end, int hand) {
  float f = max(1., (p.x - apex.x) / (end - apex.x));
  return near(lower(apex + (p - apex) / f + vec2(816., 136.))[hand]) * f;
}

// 前の手（墨）と後ろの手（茶）の輪郭までの距離。重なるところは紙の線で分ける
vec2 hands(vec2 p) {
  vec2 q = p / uHands.x;
  vec2 a = q + uFront.zw, b = q + uBack.zw;
  a = vec2(uFront.x * a.x + uFront.y * a.y, uFront.x * a.y - uFront.y * a.x) + uPivotFront;
  b = vec2(uBack.x * b.x + uBack.y * b.y, uBack.x * b.y - uBack.y * b.x) + uPivotBack;
  float front = arm(a, vec2(268.2, -175.9), -685., 0) * uHands.x;
  float back = arm(b, vec2(-417.3, -216.), 685., 1) * uHands.x;
  return vec2(front, min(back, -front - uHands.y));
}

// 灯りの側から 4 → 3 → 2 → 1段目の輪で固まっていく文字の、輪郭までの距離
float word(vec2 p) {
  vec2 x = p / POSTER;
  float d = length(x - LAND), a = uWord.y;
  vec3 r = rows432(x);
  float m = min(row1(x), a - 365. - d);
  m = max(m, min(r.b, min(a - 155. - d, d - a + 475.)));
  m = max(m, min(r.g, min(a + 55. - d, d - a + 265.)));
  m = max(m, min(r.r, d - a + 55.));
  return m * POSTER;
}

// 13点の重みつき平均で、標準偏差 1 のガウスぼかしに合わせる（残りの 0.6 は cdf が受け持つ）
const vec2 TAPS[13] = vec2[13](vec2(0.),
  vec2(.96, 0.), vec2(.48, .8314), vec2(-.48, .8314), vec2(-.96, 0.), vec2(-.48, -.8314), vec2(.48, -.8314),
  vec2(1.6628, .96), vec2(0., 1.92), vec2(-1.6628, .96), vec2(-1.6628, -.96), vec2(0., -1.92), vec2(1.6628, -.96));
float weight(int i) { return i == 0 ? .2283 : i < 7 ? .09433 : .03428; }

// 濃さの境目で切り出す。境目の傾きがどこでも、縁は 1px の幅でくっきり出す
float cut(float x, float level) { return clamp((x - level) / max(fwidth(x), .004) + .5, 0., 1.); }

// 墨の濃さと、茶色の割合
vec2 print(vec2 p) {
  float brown = ease(p.x / 420. + .5);
  if (uWord.x >= 1.) return vec2(clamp(row1(p / POSTER) * POSTER * uScale + .5, 0., 1.), 0.);

  if (uWord.x > 0.) {
    float s = max(uWord.z, .6 / uScale), c = word(p), m = 0.;
    if (abs(c) > 1.7 * s) m = step(0., c);
    else for (int i = 0; i < 13; i++) m += weight(i) * cdf(word(p + TAPS[i] * s) / (.6 * s));
    return vec2(cut(m, .5), brown * (1. - ease((uWord.y + 60. - length(p / POSTER - LAND)) / 273.)));
  }

  vec2 h = hands(p);
  if (uMelt.x <= 0.) return vec2(clamp(max(h.x, h.y) * uScale + .5, 0., 1.), clamp((h.y - h.x) * uScale * .5 + .5, 0., 1.));

  // 手をぼかしながら 4段目に入れ替える。画面の端から始め、握ったところを最後にする
  float v = uMelt.x, s = max(uMelt.y, .6 / uScale), t = .62 * s;
  // 指の間のすき間は、溶け始めに埋める（残すと、消えぎわに筋になって見える）
  float fill = 6. * uHands.x * ease(v / .35), d = max(h.x, h.y) + fill;
  // 外側から芯へ順に消して、腕の端も握ったところも、切り口ではなく滴のような丸い形で縮ませる
  vec2 q = p / uHands.x;
  vec2 dome = (q + vec2(0., 17.)) / vec2(130., 74.);
  float soft = 60., edge = uEdge / uHands.x;
  float far = min((length(vec2(q.x, soft)) - soft) / (length(vec2(edge, soft)) - soft), 1.);
  float core = clamp(d / (52. * uHands.x), 0., 1.);
  float late = mix(.13 * max(1. - dot(dome, dome), 0.), .03 + .06 * sqrt(core * (2. - core)), ease((abs(q.x) - 110.) / 100.));
  float w = ease((v - .055 - .3 * (1. - far) - late) / .46);
  float row4 = rows432(p / POSTER).r * POSTER, m = 0., side = 0.;
  if (abs(d) > 1.7 * s && abs(row4) > 1.7 * t) {
    m = mix(step(0., d), step(0., row4), w);
    side = h.y - h.x;
  } else {
    for (int i = 0; i < 13; i++) {
      vec2 g = hands(p + TAPS[i] * s);
      float r = rows432((p + TAPS[i] * t) / POSTER).r * POSTER;
      m += weight(i) * mix(cdf((max(g.x, g.y) + fill) / (.6 * s)), cdf(r / (.6 * t)), w);
      side += weight(i) * (g.y - g.x);
    }
  }
  return vec2(cut(m, .5 - .06 * sin(3.14159 * v)), mix(cdf(side / (12. + 60. * v)), brown, ease((v - .1) / .6)));
}

// i の点の形。面積の等しい円を 5.4% だけ右上に伸ばした楕円（scripts/build-logo-fields.py の出力）
float dotAt(vec2 p) {
  vec2 q = p - uDot.xy;
  q.y -= (1. - uDot.w) * .944 * uDot.z;
  q *= vec2(sqrt(uDot.w), 1. / uDot.w);
  float d = max(length(q), .001);
  float r = 1. + (.039 * (q.x * q.x - q.y * q.y) - .0744 * q.x * q.y) / (d * d);
  return clamp((uDot.z * r - d) * uScale + .5, 0., 1.);
}

vec4 over(vec4 below, vec3 colour, float a) { return vec4(colour * a + below.rgb * (1. - a), a + below.a * (1. - a)); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec2 cell = px / uGrain.x;
  vec4 noise = texture(uNoise, (cell + floor(vec2(97.3, 61.7) * uGrain.y)) / 256.);
  float tooth = texture(uNoise, cell / 256.).r;                       // 紙の目。動かない
  float u = cdf(((tooth - .5) * .46 + (noise.r - .5) * .888) * 6.);
  vec2 p = (px - uCentre) / uScale;
  vec2 q = p + (noise.gb - .5) * 2.1 * uGrain.x / uScale;             // 輪郭の細かい揺れ

  vec4 c = vec4(0.);
  if (uSeamAlpha > 0.) {
    vec2 e = (p - uSeam.xy) / uSeam.zw;
    c = over(c, uEmber * .55 + uGlow * .45, uSeamAlpha * exp(-pow(dot(e, e), 1.7)));
  }

  float d = length(p - uDot.xy), disc = 0.;
  if (uDot.z > 0.) {
    float g = uLamp.x * exp(-pow(max(d - .6 * uDot.z, 0.) / uLamp.y, 1.25));
    // 最後の項は、色の段差が輪の筋に見えるのを防ぐ。紙と光の差は 18/255 しかないので、濃さでは 14/255 が色の1段にあたる
    c = over(c, uGlow, clamp(.55 * g + .45 * stipple(g, u) + (u - .5) * .055 * min(30. * g, 1.), 0., 1.));
    disc = dotAt(q);
  }

  vec2 k = print(q);
  if (uDot.z > 0. && uLamp.w > 0.) disc *= 1. - k.x;
  else if (uDot.z > 0.) k.x *= 1. - clamp((uDot.z + uLamp.z - d) * uScale + .5, 0., 1.);
  c = over(c, mix(uInk, uAccent, stipple(k.y, u)), k.x * (1. - noise.a));
  outColor = over(c, uEmber, disc);
}`;
