"""kipwork ワードマークのラスタ -> SVG トレーサ（依存は Pillow のみ）。

  python3 scripts/trace-wordmark.py \
      design-system/kipwork/logo/kipwork-logo-master.webp /tmp/out.svg

詳細と再生成手順は docs/brand-wordmark.md。

No potrace/numpy. Pipeline:
  threshold -> connected components -> keep row-1 glyphs -> boundary trace
  -> moving-average smoothing (kills scan grain) -> RDP simplify
  -> Catmull-Rom -> cubic Bezier -> single evenodd path.
"""
import sys
from collections import deque
from PIL import Image, ImageFilter

SRC = sys.argv[1]
OUT = sys.argv[2]
CROP = (0, 50, 1600, 470)   # row 1 of the poster
ROW1_MAX_TOP = 350          # component tops below this (in crop space) are row 2
MIN_AREA = 400
BLUR = 2.0
THRESH = 128
SMOOTH_WIN = 7
SMOOTH_PASSES = 2
RDP_EPS = 0.7


# ---------- 1. binary mask ----------
im = Image.open(SRC).convert("L").crop(CROP)
W, H = im.size
blur = im.filter(ImageFilter.GaussianBlur(BLUR))
px = blur.load()
mask = bytearray(W * H)
for y in range(H):
    row = y * W
    for x in range(W):
        if px[x, y] < THRESH:
            mask[row + x] = 1


def components(buf, target, conn8):
    """Label connected runs of `target` in buf. Returns list of (pixels, minx, miny, maxx, maxy)."""
    seen = bytearray(len(buf))
    nbr = ((1, 0), (-1, 0), (0, 1), (0, -1))
    if conn8:
        nbr += ((1, 1), (1, -1), (-1, 1), (-1, -1))
    out = []
    for sy in range(H):
        for sx in range(W):
            i = sy * W + sx
            if seen[i] or buf[i] != target:
                continue
            q = deque([(sx, sy)])
            seen[i] = 1
            pix = []
            mnx = mxx = sx
            mny = mxy = sy
            while q:
                x, y = q.popleft()
                pix.append((x, y))
                if x < mnx: mnx = x
                if x > mxx: mxx = x
                if y < mny: mny = y
                if y > mxy: mxy = y
                for dx, dy in nbr:
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H:
                        j = ny * W + nx
                        if not seen[j] and buf[j] == target:
                            seen[j] = 1
                            q.append((nx, ny))
            out.append((pix, mnx, mny, mxx, mxy))
    return out


# ---------- 2. keep only row-1 glyphs ----------
glyphs = [c for c in components(mask, 1, True)
          if len(c[0]) >= MIN_AREA and c[2] < ROW1_MAX_TOP]
glyphs.sort(key=lambda c: c[1])
print(f"glyph components: {len(glyphs)}", file=sys.stderr)

keep = bytearray(W * H)
for pix, *_ in glyphs:
    for x, y in pix:
        keep[y * W + x] = 1

# 検証用：トレース元の2値マスクを書き出す（出力SVGとの差分計測に使う）
_m = Image.new("1",(W,H),0); _p=_m.load()
for _y in range(H):
    for _x in range(W):
        if keep[_y*W+_x]: _p[_x,_y]=1
_m.save(OUT.replace(".svg","_mask.png"))

# holes = background components that do not touch the frame
holes = []
for pix, mnx, mny, mxx, mxy in components(keep, 0, False):
    if mnx == 0 or mny == 0 or mxx == W - 1 or mxy == H - 1:
        continue
    if len(pix) >= 40:
        holes.append(pix)
print(f"holes: {len(holes)}", file=sys.stderr)


# ---------- 3. boundary tracing (Moore neighbourhood) ----------
def trace(region_pixels):
    """Ordered outline of one 4/8-connected blob, as integer corner coords."""
    s = set(region_pixels)
    start = min(s, key=lambda p: (p[1], p[0]))
    # 8 directions, clockwise from east
    d8 = ((1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1))
    contour = [start]
    cur = start
    bdir = 4  # came from the west
    guard = 0
    limit = 8 * len(s) + 64
    while True:
        guard += 1
        if guard > limit:
            break
        found = False
        for k in range(8):
            d = (bdir + 1 + k) % 8
            nx, ny = cur[0] + d8[d][0], cur[1] + d8[d][1]
            if (nx, ny) in s:
                bdir = (d + 4 + 1) % 8
                cur = (nx, ny)
                found = True
                break
        if not found:
            break
        if cur == start and len(contour) > 2:
            break
        contour.append(cur)
    return [(x + 0.5, y + 0.5) for x, y in contour]


def smooth(pts, win, passes):
    n = len(pts)
    if n < win * 2:
        return pts
    half = win // 2
    for _ in range(passes):
        new = []
        for i in range(n):
            sx = sy = 0.0
            for k in range(-half, half + 1):
                p = pts[(i + k) % n]
                sx += p[0]; sy += p[1]
            new.append((sx / win, sy / win))
        pts = new
    return pts


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    ax, ay = pts[0]
    bx, by = pts[-1]
    dx, dy = bx - ax, by - ay
    nrm = (dx * dx + dy * dy) ** 0.5
    worst, idx = 0.0, 0
    for i in range(1, len(pts) - 1):
        px_, py_ = pts[i]
        if nrm == 0:
            d = ((px_ - ax) ** 2 + (py_ - ay) ** 2) ** 0.5
        else:
            d = abs(dy * px_ - dx * py_ + bx * ay - by * ax) / nrm
        if d > worst:
            worst, idx = d, i
    if worst > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def rdp_closed(pts, eps):
    if len(pts) < 8:
        return pts
    half = len(pts) // 2
    a = rdp(pts[:half + 1], eps)
    b = rdp(pts[half:] + [pts[0]], eps)
    return a[:-1] + b[:-1]


def to_bezier(pts, scale, ox, oy, prec=1):
    """Closed Catmull-Rom through pts, emitted as cubic Beziers."""
    n = len(pts)
    f = lambda v: round(v, prec)
    sx = lambda v: f((v - ox) * scale)
    sy = lambda v: f((v - oy) * scale)
    d = [f"M{sx(pts[0][0])} {sy(pts[0][1])}"]
    for i in range(n):
        p0 = pts[(i - 1) % n]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0)
        d.append(f"C{sx(c1[0])} {sy(c1[1])} {sx(c2[0])} {sy(c2[1])} {sx(p2[0])} {sy(p2[1])}")
    d.append("Z")
    return "".join(d)


# ---------- 4. build paths ----------
rings = []
for pix, *_ in glyphs:
    rings.append(trace(pix))
for pix in holes:
    rings.append(trace(pix))

processed = []
for r in rings:
    r = smooth(r, SMOOTH_WIN, SMOOTH_PASSES)
    r = rdp_closed(r, RDP_EPS)
    if len(r) >= 4:
        processed.append(r)

xs = [p[0] for r in processed for p in r]
ys = [p[1] for r in processed for p in r]
minx, maxx = min(xs), max(xs)
miny, maxy = min(ys), max(ys)
# normalise: 1000 units wide, origin at 0,0
scale = 1000.0 / (maxx - minx)
vb_h = round((maxy - miny) * scale, 2)

d = " ".join(to_bezier(r, scale, minx, miny) for r in processed)
pts_total = sum(len(r) for r in processed)
print(f"rings: {len(processed)}  nodes: {pts_total}  viewBox: 0 0 1000 {vb_h}", file=sys.stderr)

svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 {vb_h}" '
    f'role="img" aria-label="kipwork">\n'
    f'  <path fill="currentColor" fill-rule="evenodd" d="{d}"/>\n'
    f'</svg>\n'
)
open(OUT, "w").write(svg)
print(f"wrote {OUT}  ({len(svg)} bytes)", file=sys.stderr)
