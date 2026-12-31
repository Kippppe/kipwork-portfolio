"""kipwork 名刺ジェネレーター（91×55mm / 塗り足し3mm / CMYK / 文字はすべてアウトライン）

使い方（リポジトリのルートで）:
  pip install fonttools pillow qrcode reportlab pypdf zxing-cpp   # pdftoppm (poppler) も必要
  mkdir -p /tmp/meishi-fonts && cd /tmp/meishi-fonts
  npm pack @expo-google-fonts/noto-serif-jp@0.4.4 @expo-google-fonts/noto-sans-jp@0.4.4
  for f in *.tgz; do mkdir "${f%.tgz}"; tar xzf "$f" -C "${f%.tgz}"; done; cd -
  python3 design-system/kipwork/meishi/make-meishi.py

文言はサイト（app/lib/content.ts、app/components/heroContent.ts）に合わせる。
"""
import io, json, os, re, subprocess, tempfile
from pathlib import Path

import qrcode
import zxingcpp
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream, NameObject
from reportlab.pdfgen import canvas

# ── 掲載内容 ─────────────────────────────────────────────
# 氏名・電話・メールはリポジトリが公開なので personal.json（git 管理外）に置く。
# 形式: {"name": "...", "romaji": "...", "phone": "000-0000-0000", "email": "..."}
ME = json.loads((Path(__file__).parent / "personal.json").read_text(encoding="utf-8"))
NAME, ROMAJI, TITLE = ME["name"], ME["romaji"], "代表"
PHONE = ME["phone"]  # 000- で始まる仮番号の間は PDF 名に -DRAFT が付く
EMAIL = ME["email"]
WEB_LABEL, WEB_URL = "kipwork.jp", "https://www.kipwork.jp"
TAGLINE = "その困りごと、一緒に片づけましょう！"
ROLE = "小さなお店・会社のIT担当"
SERVICES = "ホームページ制作・クチコミ集め・事務の自動化"

OUT = Path("design-system/kipwork/meishi")
SVG = Path("public/brand/kipwork-wordmark.svg")
FONTS = Path(os.environ.get("MEISHI_FONTS", "/tmp/meishi-fonts"))

# ── 寸法・色（RGB はサイトの globals.css と同じ値）────────
W, H, BLEED = 91, 55, 3
MM = 72 / 25.4
PAPER = ((.05, .11, .22, 0), 0xEDDEC5)
RAISED = ((.03, .05, .11, 0), 0xF6EFE1)
INK = ((.30, .55, .65, .80), 0x2E2219)
MUTED = ((.30, .45, .65, .42), 0x6E5D48)
LINE = ((.18, .26, .42, 0), 0xC8B392)


def font(family, weight):
    name = {400: "400Regular", 600: "600SemiBold"}[weight]
    return TTFont(next(FONTS.glob(f"*{family}-*/package/{name}/*.ttf")))


MINCHO, MINCHO_B = font("noto-serif-jp", 400), font("noto-serif-jp", 600)
GOTHIC = font("noto-sans-jp", 400)


def X(mm): return (mm + BLEED) * MM
def Y(mm): return (H + BLEED - mm) * MM


class PathPen(BasePen):
    def __init__(self, glyphs, path, ox, oy, s):
        super().__init__(glyphs)
        self.p, self.t = path, lambda pt: (ox + pt[0] * s, oy + pt[1] * s)

    def _moveTo(self, a): self.p.moveTo(*self.t(a))
    def _lineTo(self, a): self.p.lineTo(*self.t(a))
    def _curveToOne(self, a, b, c): self.p.curveTo(*self.t(a), *self.t(b), *self.t(c))
    def _closePath(self): self.p.close()


class Face:
    def __init__(self, c, rgb):
        self.c, self.rgb = c, rgb

    def color(self, col):
        cmyk, hexv = col
        if self.rgb:
            self.c.setFillColorRGB(*((hexv >> s & 255) / 255 for s in (16, 8, 0)))
        else:
            self.c.setFillColorCMYK(*cmyk)

    def fill(self, path, col, evenodd=False):
        self.color(col)
        self.c.drawPath(path, stroke=0, fill=1, fillMode=0 if evenodd else 1)

    def rect(self, x, y, w, h, col):
        self.color(col)
        self.c.rect(X(x), Y(y + h), w * MM, h * MM, stroke=0, fill=1)

    def bg(self, col):
        self.rect(-BLEED, -BLEED, W + BLEED * 2, H + BLEED * 2, col)

    def text(self, s, f, pt, x, baseline, tracking, col, align="left"):
        """文字をアウトラインで描き、幅(mm)を返す。"""
        cmap, glyphs = f.getBestCmap(), f.getGlyphSet()
        scale = pt / f["head"].unitsPerEm
        names = [cmap[ord(ch)] for ch in s]  # 無い文字は KeyError で止める
        adv = [f["hmtx"][n][0] * scale + tracking * pt for n in names]
        width = sum(adv) - tracking * pt
        ox = X(x) - {"left": 0, "center": width / 2, "right": width}[align]
        path = self.c.beginPath()
        for n, a in zip(names, adv):
            glyphs[n].draw(PathPen(glyphs, path, ox, Y(baseline), scale))
            ox += a
        self.fill(path, col)
        return width / MM

    # サイトと同じ SVG のパスをそのまま使う（M / C / Z のみ）
    def wordmark(self, x, y, w, col):
        d = re.search(r' d="([^"]+)"', SVG.read_text()).group(1)
        tok = re.findall(r"[MCZ]|-?\d+(?:\.\d+)?", d)
        s = w * MM / 1000
        path, i, cmd = self.c.beginPath(), 0, None
        while i < len(tok):
            if tok[i] in "MCZ":
                cmd, i = tok[i], i + 1
                if cmd == "Z":
                    path.close()
                continue
            n = {"M": 2, "C": 6}[cmd]
            v = [float(t) for t in tok[i:i + n]]
            pts = [q for k in range(0, n, 2) for q in (X(x) + v[k] * s, Y(y) - v[k + 1] * s)]
            (path.moveTo if cmd == "M" else path.curveTo)(*pts)
            i += n
        self.fill(path, col, evenodd=True)

    def qr(self, s, x, y, size, col):
        q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
        q.add_data(s)
        m = q.get_matrix()
        u = size / len(m)
        path = self.c.beginPath()
        for r, row in enumerate(m):
            for k, on in enumerate(row):
                if on:
                    path.rect(X(x + k * u), Y(y + (r + 1) * u), u * MM, u * MM)
        self.fill(path, col)


# ── 各面 ─────────────────────────────────────────────
def logo_face(f, bg, fg):
    f.bg(bg)
    f.wordmark((W - 58) / 2, 15.5, 58, fg)
    f.text(TAGLINE, MINCHO, 7.5, W / 2, 40.5, .14, fg, "center")


def face_a(f): logo_face(f, PAPER, INK)
def info_face(f):
    f.bg(RAISED)
    f.wordmark(7, 6.5, 21, INK)
    f.text(ROLE, MINCHO_B, 8, 84, 9.2, .06, INK, "right")
    f.text(SERVICES, GOTHIC, 6, 84, 13.4, .02, MUTED, "right")
    f.text(TITLE, MINCHO, 7, 7, 19, .2, MUTED)
    nw = f.text(NAME, MINCHO_B, 15, 7, 26, .12, INK)
    f.text(ROMAJI, MINCHO, 7, 7 + nw + 3.5, 26, .08, MUTED)
    f.rect(7, 31, 77, .18, LINE)
    for i, (k, v) in enumerate((("TEL", PHONE), ("MAIL", EMAIL), ("WEB", WEB_LABEL))):
        f.text(k, GOTHIC, 5.2, 7, 38.3 + i * 4.8, .14, MUTED)
        f.text(v, GOTHIC, 7.5, 16, 38.3 + i * 4.8, .03, INK)
    f.qr(WEB_URL, 70.5, 35.2, 13.5, INK)


# ── 出力 ─────────────────────────────────────────────
def write_pdf(path, faces, rgb=False):
    size = ((W + BLEED * 2) * MM, (H + BLEED * 2) * MM)
    trim = (BLEED * MM, BLEED * MM, (W + BLEED) * MM, (H + BLEED) * MM)
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=size)
    for draw in faces:
        c.setBleedBox((0, 0, *size))
        c.setTrimBox(trim)
        draw(Face(c, rgb))
        c.showPage()
    c.save()
    # reportlab が勝手に宣言する未使用の Helvetica を取り除く
    w = PdfWriter(clone_from=PdfReader(buf))
    for page in w.pages:
        cs = ContentStream(page.get_contents(), w)
        ops, in_text = [], False
        for operands, op in cs.operations:
            in_text = in_text or op == b"BT"
            if not in_text:
                ops.append((operands, op))
            assert op != b"Tj", "アウトライン化されていない文字があります"
            in_text = in_text and op != b"ET"
        cs.operations = ops
        page.replace_contents(cs)
        page[NameObject("/Resources")].pop(NameObject("/Font"), None)
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    w.write(path)


def render(face, px_per_mm, tmp):
    """仕上がり寸法だけを切り出した画面確認用ビットマップ"""
    write_pdf(tmp / "r.pdf", [face], rgb=True)
    dpi = px_per_mm * 25.4
    subprocess.run(["pdftoppm", "-r", str(dpi), "-png", "-singlefile", tmp / "r.pdf", tmp / "r"], check=True)
    b = round(BLEED * px_per_mm)
    return Image.open(tmp / "r.png").convert("RGB").crop((b, b, b + round(W * px_per_mm), b + round(H * px_per_mm)))


def main():
    draft = "-DRAFT" if PHONE.startswith("000-") else ""
    write_pdf(OUT / f"kipwork-meishi-A{draft}.pdf", [face_a, info_face])  # A案に決定
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        s, pad, lab = 9, 50, 48
        cw, ch = W * s, H * s
        sheet = Image.new("RGB", (cw * 2 + pad * 3, ch + lab + pad * 2), (140, 133, 122))
        g = ImageDraw.Draw(sheet)
        label = ImageFont.truetype(str(next(FONTS.glob("*noto-sans-jp-*/package/400Regular/*.ttf"))), 24)
        for i, (title, face) in enumerate((("表面", face_a), ("情報面", info_face))):
            x = pad + i * (cw + pad)
            g.text((x, pad), title, font=label, fill="white")
            sheet.paste(render(face, s, tmp), (x, pad + lab))
        sheet.save(OUT / "preview.png")
        found = zxingcpp.read_barcodes(render(info_face, 350 / 25.4, tmp))
        print("QR decode:", found[0].text if found else "FAILED")


if __name__ == "__main__":
    main()
