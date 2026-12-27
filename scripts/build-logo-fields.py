"""ヒーローのロゴアニメーション用の形データを作る（依存: numpy, pillow, scipy）。

  python3 scripts/build-logo-fields.py app/components/logo-motion/fields.webp

原画から 1〜4段目の文字と、5段目の両手を取り出し、「輪郭までの距離」を画素値にした
1枚の画像にまとめる。どの大きさで描いても輪郭が崩れず、ぼかして溶かす動きも作れる。
標準出力に出る値は app/components/logo-motion/timeline.ts の SHAPE と一致させること。

  上半分（rgb = 4, 3, 2段目。1画素 = 原画 3px）
  下半分（rgb = 左手, 右手, 1段目。1画素 = 原画 2px）
"""
import re
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

MASTER = "design-system/kipwork/logo/kipwork-logo-master.webp"
WORDMARK = "public/brand/kipwork-wordmark.svg"
OUT = sys.argv[1]

RANGE = 48  # 原画 px。これより遠い距離は飽和させる
# サイトの SVG（幅1000）を原画の1段目に重ねたときの幅と左上。不一致がインク面積の1.7%で最小になる位置
SVG_WIDTH, SVG_X, SVG_Y = 1436.25, 77.25, 71.25

# 各部品の中の1点（原画の座標）。連結成分をこれで特定する。i の点は別に描くので含めない
ROWS = {
    2: [(211, 631), (823, 601), (1250, 580)],
    3: [(1332, 738), (353, 978)],
    4: [(147, 1184), (650, 1324), (1468, 1228)],
}
LEFT_HAND, RIGHT_HAND = (568, 1694), (1115, 1696)
# 動画で各段を重ねた位置（i の点が1段目と同じ場所に来るようにずらした中心）。5段目は両手の中心
CENTRE = {2: (789, 601), 3: (777, 958), 4: (790, 1309), 5: (796, 1676)}
ROW1_CENTRE_IN_VIDEO = (794, 256)


def wordmark_rings(svg_path, steps=8):
    """SVG のパスを折れ線にする（コマンドは M / C / Z だけ）。"""
    d = re.search(r' d="([^"]+)"', open(svg_path).read()).group(1)
    rings = []
    for cmd, args in re.findall(r"([MCZ])([^MCZ]*)", d):
        v = [float(n) for n in re.findall(r"-?\d*\.?\d+", args)]
        if cmd == "M":
            rings.append([np.array(v)])
        for i in range(0, len(v) if cmd == "C" else 0, 6):
            p0, (p1, p2, p3) = rings[-1][-1], np.array(v[i : i + 6]).reshape(3, 2)
            for t in np.linspace(0, 1, steps + 1)[1:]:
                rings[-1].append((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t**3 * p3)
    return [np.array(r) for r in rings]


def signed_distance(mask, blur):
    d = ndi.distance_transform_edt(mask) - ndi.distance_transform_edt(~mask)
    return ndi.gaussian_filter(d.astype(np.float32), blur)


def centred(mask, centre, half_w, top, bottom):
    """centre を原点にして切り出す。原画の外は空白で埋める。"""
    pad = 900
    m = np.pad(mask, pad)
    x, y = int(centre[0]) + pad, int(centre[1]) + pad
    return m[y + top : y + bottom, x - half_w : x + half_w]


def longer(mask, upper, lower, upper_dir, lower_dir, length=430):
    """腕を画面の外まで延ばす。upper / lower は袖口の上端と下端、*_dir は延ばす向き（度）。"""
    h, w = mask.shape
    origin = np.array([w / 2, -TOP5])
    ray = lambda p, deg: np.array(p) + length * np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))])
    quad = [tuple(np.array(p) + origin) for p in (upper, ray(upper, upper_dir), ray(lower, lower_dir), lower)]
    im = Image.fromarray(mask.astype(np.uint8) * 255)
    ImageDraw.Draw(im).polygon(quad, fill=255)
    joined = np.array(im) > 127
    smooth = ndi.gaussian_filter(joined.astype(np.float32), 9) > 0.5  # 継ぎ目だけをならす。指の形は触らない
    arm = np.abs(np.arange(w) - w / 2) > 262
    joined[:, arm] = smooth[:, arm]
    return joined


def encode(d):
    """0 付近を細かく持つ。シェーダ側は s を -1..1 に戻して 48 * (0.2 s + 0.8 s^3)。"""
    t = np.linspace(-1, 1, 8001)
    s = np.interp(np.clip(d / RANGE, -1, 1), 0.2 * t + 0.8 * t**3, t)
    return np.round((s * 0.5 + 0.5) * 255).astype(np.uint8)


grey = np.array(Image.open(MASTER).convert("L")).astype(np.float32)
label, _ = ndi.label(ndi.gaussian_filter(grey, 2.2) < 140, structure=np.ones((3, 3)))
part = lambda points: np.isin(label, [label[y, x] for x, y in points])

# 5段目：両手。原点は段の中心
TOP5, HALF = -136, 816
box5 = lambda p: centred(part([p]), CENTRE[5], HALF, TOP5, TOP5 + 456)
# 袖の上下の線の位置と向きを変えたら、shader.ts の hands() にある交点の座標も直すこと
left = longer(box5(LEFT_HAND), (-330, 18.5), (-344, 84), 162, 157)
right = longer(box5(RIGHT_HAND), (330, 12.5), (340, 90), 17, 22)

# 1段目：サイトの SVG そのもの（最後のコマが通常のロゴと一致する）。原点は SVG の枠の中心
rings = wordmark_rings(WORDMARK)
view = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(WORDMARK).read()).group(1).split()]
k = SVG_WIDTH / view[2]
is_dot = lambda r: 165 < r[:, 0].min() and r[:, 0].max() < 245 and r[:, 1].max() < 66
SS = 4
row1 = np.zeros((456 * SS, 2 * HALF * SS), bool)
for r in rings:
    if is_dot(r):
        continue
    im = Image.new("1", (row1.shape[1], row1.shape[0]))
    pts = ((r - [view[2] / 2, view[3] / 2]) * k + [HALF, 228]) * SS + SS // 2 + 0.5  # 抜き出す標本を整数の位置に合わせる
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=1)
    row1 ^= np.array(im)
row1_d = signed_distance(row1, SS)[SS // 2 :: SS, SS // 2 :: SS] / SS

# 2〜4段目：SVG の中心と動画での1段目の中心との差だけ、原点をずらす
shift = np.array([SVG_X + SVG_WIDTH / 2, SVG_Y + view[3] * k / 2]) - ROW1_CENTRE_IN_VIDEO
TOP4, H4 = -320, 585
rows = [signed_distance(centred(part(ROWS[r]), np.round(np.array(CENTRE[r]) + shift), HALF, TOP4, TOP4 + H4), 1.4) for r in (4, 3, 2)]

upper = np.dstack([encode(f[1::3, 1::3]) for f in rows])
lower = np.dstack([encode(f[::2, ::2]) for f in (signed_distance(left, 1.1), signed_distance(right, 1.1), row1_d)])
atlas = np.zeros((upper.shape[0] + lower.shape[0], lower.shape[1], 3), np.uint8)
atlas[: upper.shape[0], : upper.shape[1]] = upper
atlas[upper.shape[0] :] = lower
Image.fromarray(atlas).save(OUT, format="WEBP", lossless=True, quality=100, method=6)

# i の点：面積の中心・半径・輪郭（半径を角度のフーリエ級数で表す）
dot = next(r for r in rings if is_dot(r))[:-1]
x, y = dot.T
cross = x * np.roll(y, -1) - np.roll(x, -1) * y
area = cross.sum() / 2
c = np.array([((x + np.roll(x, -1)) * cross).sum(), ((y + np.roll(y, -1)) * cross).sum()]) / (6 * area)
radius = np.sqrt(abs(area) / np.pi)
v = dot - c
a = np.arctan2(v[:, 1], v[:, 0])
order = np.argsort(a)
th = np.linspace(-np.pi, np.pi, 720, endpoint=False)
rr = np.interp(th, a[order], np.hypot(*v.T)[order], period=2 * np.pi) / radius
coef = [(2 * (rr * np.cos(n * th)).mean(), 2 * (rr * np.sin(n * th)).mean()) for n in range(1, 5)]
fit = rr.mean() + sum(p * np.cos(n * th) + q * np.sin(n * th) for n, (p, q) in enumerate(coef, 1))

print(f"atlas {atlas.shape[1]}x{atlas.shape[0]}  upper {upper.shape[1]}x{upper.shape[0]}  lower {lower.shape[1]}x{lower.shape[0]}")
print(f"word width {SVG_WIDTH} poster px, viewBox {view[2]:g} x {view[3]:g}")
print(f"dot centre {np.round((c - [view[2] / 2, view[3] / 2]) * k, 2).tolist()} radius {radius * k:.2f} bottom {(y.max() - c[1]) * k:.2f} (poster px, from the centre of the word)")
print(f"dot outline r0 {rr.mean():.4f} cos/sin 1..4 {[[round(float(p), 4), round(float(q), 4)] for p, q in coef]}  worst error {np.abs(fit - rr).max() * radius:.2f} of 1000")
