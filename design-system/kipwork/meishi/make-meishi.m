// kipwork 名刺ジェネレーター（91×55mm / 塗り足し3mm / CMYK / 文字はすべてアウトライン）
//
// 使い方（リポジトリのルートで）:
//   clang -fobjc-arc -framework Foundation -framework CoreGraphics -framework CoreText \
//     -framework CoreImage -framework ImageIO design-system/kipwork/meishi/make-meishi.m -o /tmp/make-meishi
//   /tmp/make-meishi
//
// 掲載内容は下の定数を直して再実行する。
#import <Foundation/Foundation.h>
#import <CoreGraphics/CoreGraphics.h>
#import <CoreText/CoreText.h>
#import <CoreImage/CoreImage.h>
#import <ImageIO/ImageIO.h>

// ── 掲載内容 ─────────────────────────────────────────────
static NSString *const kName = @"藤田 橘碧";
static NSString *const kRomaji = @"Fujita Kippei";
static NSString *const kTitle = @"代表";
static NSString *const kPhone = @"000-0000-0000"; // 仮。差し替えるまで PDF 名に -DRAFT が付く
static NSString *const kEmail = @"kippeifujita81@gmail.com";
static NSString *const kWebLabel = @"kipwork.jp";
static NSString *const kWebURL = @"https://www.kipwork.jp";
static NSString *const kTagline = @"現場を知る Web コンサル ／ 浅草";
static NSString *const kService1 = @"海外集客の多言語サイト・地図対策";
static NSString *const kService2 = @"求人原稿・採用ページの改善";

static NSString *const kOut = @"design-system/kipwork/meishi";
static NSString *const kSVG = @"public/brand/kipwork-wordmark.svg";
static NSString *const kPoster = @"design-system/kipwork/logo/kipwork-logo-master.webp";

// ── 寸法・色 ─────────────────────────────────────────────
static const CGFloat W = 91, H = 55, BLEED = 3;
static const CGFloat MM = 72.0 / 25.4;

typedef struct { CGFloat c, m, y, k; int rgb; } Color;
static const Color PAPER  = {.05, .11, .22, .00, 0xEDDEC5};
static const Color RAISED = {.03, .05, .11, .00, 0xF6EFE1};
static const Color INK    = {.30, .55, .65, .80, 0x2E2219};
static const Color MUTED  = {.30, .45, .65, .42, 0x6E5D48};
static const Color LINE   = {.18, .26, .42, .00, 0xC8B392};

static BOOL gPrint = YES; // YES: CMYK（入稿用） / NO: sRGB（画面確認用）

static void setFill(CGContextRef ctx, Color c) {
  if (gPrint) CGContextSetCMYKFillColor(ctx, c.c, c.m, c.y, c.k, 1);
  else CGContextSetRGBFillColor(ctx, ((c.rgb >> 16) & 255) / 255.0, ((c.rgb >> 8) & 255) / 255.0, (c.rgb & 255) / 255.0, 1);
}
// 仕上がり左上を原点にした mm → ページ座標(pt)
static CGFloat X(CGFloat mm) { return (mm + BLEED) * MM; }
static CGFloat Y(CGFloat mm) { return (H + BLEED - mm) * MM; }

static void fillRect(CGContextRef ctx, CGFloat x, CGFloat y, CGFloat w, CGFloat h, Color c) {
  setFill(ctx, c);
  CGContextFillRect(ctx, CGRectMake(X(x), Y(y + h), w * MM, h * MM));
}
static void background(CGContextRef ctx, Color c) { fillRect(ctx, -BLEED, -BLEED, W + BLEED * 2, H + BLEED * 2, c); }

// ── 文字（グリフをパスにして塗る）─────────────────────────
typedef NS_ENUM(int, Align) { Left, Center, Right };

static CGFloat text(CGContextRef ctx, NSString *s, NSString *fontName, CGFloat pt, CGFloat x, CGFloat baseline,
                    CGFloat tracking, Color c, Align align) {
  CTFontRef font = CTFontCreateWithName((__bridge CFStringRef)fontName, pt, NULL);
  NSDictionary *attrs = @{(id)kCTFontAttributeName : (__bridge id)font, (id)kCTKernAttributeName : @(tracking * pt)};
  CTLineRef line = CTLineCreateWithAttributedString((__bridge CFAttributedStringRef)[[NSAttributedString alloc] initWithString:s attributes:attrs]);
  CGFloat width = CTLineGetTypographicBounds(line, NULL, NULL, NULL) - tracking * pt;
  CGFloat ox = X(x) - (align == Center ? width / 2 : align == Right ? width : 0);
  setFill(ctx, c);
  for (id r in (__bridge NSArray *)CTLineGetGlyphRuns(line)) {
    CTRunRef run = (__bridge CTRunRef)r;
    CTFontRef rf = CFDictionaryGetValue(CTRunGetAttributes(run), kCTFontAttributeName);
    for (CFIndex i = 0; i < CTRunGetGlyphCount(run); i++) {
      CGGlyph g; CGPoint p;
      CTRunGetGlyphs(run, CFRangeMake(i, 1), &g);
      CTRunGetPositions(run, CFRangeMake(i, 1), &p);
      CGAffineTransform t = CGAffineTransformMakeTranslation(ox + p.x, Y(baseline) + p.y);
      CGPathRef path = CTFontCreatePathForGlyph(rf, g, &t);
      if (path) { CGContextAddPath(ctx, path); CGPathRelease(path); }
    }
  }
  CGContextFillPath(ctx);
  CFRelease(line); CFRelease(font);
  return width / MM;
}

// ── ワードマーク（サイトと同じ SVG のパスをそのまま使う。M / C / Z のみ）──
static void wordmark(CGContextRef ctx, CGFloat x, CGFloat y, CGFloat w, Color c) {
  NSString *svg = [NSString stringWithContentsOfFile:kSVG encoding:NSUTF8StringEncoding error:nil];
  NSRange a = [svg rangeOfString:@" d=\""];
  NSCAssert(a.location != NSNotFound, @"SVG のパスが読めません");
  NSString *rest = [svg substringFromIndex:NSMaxRange(a)];
  NSString *d = [rest substringToIndex:[rest rangeOfString:@"\""].location];
  CGFloat s = w * MM / 1000.0;
  CGAffineTransform t = CGAffineTransformMake(s, 0, 0, -s, X(x), Y(y));
  NSScanner *sc = [NSScanner scannerWithString:d];
  sc.charactersToBeSkipped = [NSCharacterSet characterSetWithCharactersInString:@" ,\n"];
  NSCharacterSet *cmds = [NSCharacterSet characterSetWithCharactersInString:@"MCZ"];
  CGMutablePathRef path = CGPathCreateMutable();
  unichar cmd = 0;
  while (!sc.isAtEnd) {
    NSString *found = nil;
    if ([sc scanCharactersFromSet:cmds intoString:&found]) {
      cmd = [found characterAtIndex:found.length - 1];
      if ([found characterAtIndex:0] == 'Z') CGPathCloseSubpath(path);
      continue;
    }
    double v[6]; int n = cmd == 'M' ? 2 : 6;
    for (int i = 0; i < n; i++) NSCAssert([sc scanDouble:&v[i]], @"SVG の数値が読めません");
    if (cmd == 'M') CGPathMoveToPoint(path, &t, v[0], v[1]);
    else CGPathAddCurveToPoint(path, &t, v[0], v[1], v[2], v[3], v[4], v[5]);
  }
  setFill(ctx, c);
  CGContextAddPath(ctx, path);
  CGContextEOFillPath(ctx);
  CGPathRelease(path);
}

// ── ロゴ原画の5段目（手をつなぐ図）を1色のベクターにする ────────
static const CGRect kHands = {{40, 1466}, {1520, 425}}; // 原画 1600×2000 上の切り抜き

// 面積が minArea 未満の塊（紙目の粒）を反対の色で埋める
static void despeckle(uint8_t *px, size_t w, size_t h, size_t minArea) {
  NSMutableData *seenData = [NSMutableData dataWithLength:w * h];
  NSMutableData *queueData = [NSMutableData dataWithLength:w * h * sizeof(size_t)];
  uint8_t *seen = seenData.mutableBytes;
  size_t *q = queueData.mutableBytes;
  for (size_t start = 0; start < w * h; start++) {
    if (seen[start]) continue;
    uint8_t v = px[start];
    size_t head = 0, tail = 0;
    q[tail++] = start; seen[start] = 1;
    while (head < tail) {
      size_t i = q[head++];
      size_t next[4] = {i % w ? i - 1 : i, i % w < w - 1 ? i + 1 : i, i >= w ? i - w : i, i + w < w * h ? i + w : i};
      for (int k = 0; k < 4; k++)
        if (!seen[next[k]] && px[next[k]] == v) { seen[next[k]] = 1; q[tail++] = next[k]; }
    }
    if (tail < minArea)
      for (size_t i = 0; i < tail; i++) px[q[i]] = 255 - v;
  }
}

// 0 = 墨、255 = 紙 の2値画素
static NSData *handsBits(size_t *outW, size_t *outH) {
  CGImageSourceRef src = CGImageSourceCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:kPoster], NULL);
  CGImageRef full = CGImageSourceCreateImageAtIndex(src, 0, NULL);
  CGImageRef crop = CGImageCreateWithImageInRect(full, kHands);
  // 3倍に拡大 → 紙目を軽くぼかす → 2値化
  CIImage *ci = [CIImage imageWithCGImage:crop];
  ci = [ci imageByApplyingFilter:@"CILanczosScaleTransform" withInputParameters:@{kCIInputScaleKey : @3}];
  CGRect ext = ci.extent;
  ci = [[[ci imageByClampingToExtent] imageByApplyingGaussianBlurWithSigma:2.6] imageByCroppingToRect:ext];
  size_t w = ext.size.width, h = ext.size.height;
  CGImageRef big = [[CIContext context] createCGImage:ci fromRect:ext];
  NSMutableData *gray = [NSMutableData dataWithLength:w * h];
  CGColorSpaceRef gs = CGColorSpaceCreateDeviceGray();
  CGContextRef g = CGBitmapContextCreate(gray.mutableBytes, w, h, 8, w, gs, (CGBitmapInfo)kCGImageAlphaNone);
  CGContextDrawImage(g, CGRectMake(0, 0, w, h), big);
  uint8_t *px = gray.mutableBytes;
  for (size_t i = 0; i < w * h; i++) px[i] = px[i] < 135 ? 0 : 255;
  // 切り抜き上端に触れている塊（4段目の切れ端）を消す
  NSMutableData *stackData = [NSMutableData dataWithLength:w * h * sizeof(size_t)];
  size_t *stack = stackData.mutableBytes, top = 0;
  for (size_t i = 0; i < w; i++) if (!px[i]) { px[i] = 255; stack[top++] = i; }
  while (top) {
    size_t i = stack[--top];
    size_t next[4] = {i % w ? i - 1 : i, i % w < w - 1 ? i + 1 : i, i >= w ? i - w : i, i + w < w * h ? i + w : i};
    for (int k = 0; k < 4; k++) if (!px[next[k]]) { px[next[k]] = 255; stack[top++] = next[k]; }
  }
  despeckle(px, w, h, 900);
  CGContextRelease(g); CGColorSpaceRelease(gs);
  CGImageRelease(big); CGImageRelease(crop); CGImageRelease(full); CFRelease(src);
  *outW = w; *outH = h;
  return gray;
}

// 2値画素の境界をたどってベクターの輪郭にする（画素単位の座標）
static CGPathRef handsPath(void) {
  static CGPathRef cached = NULL;
  if (cached) return cached;
  size_t w, h;
  NSData *bits = handsBits(&w, &h);
  const uint8_t *px = bits.bytes;
  size_t vw = w + 1, count = vw * (h + 1);
  NSMutableData *nextData = [NSMutableData dataWithLength:count * 2 * sizeof(int32_t)];
  int32_t *next = nextData.mutableBytes; // 頂点ごとに出ていく辺は最大2本（0 = なし）
  void (^edge)(size_t, size_t) = ^(size_t from, size_t to) { next[from * 2 + (next[from * 2] ? 1 : 0)] = (int32_t)to; };
  for (size_t y = 0; y < h; y++)
    for (size_t x = 0; x < w; x++) {
      if (px[y * w + x]) continue;
      size_t tl = y * vw + x, tr = tl + 1, bl = tl + vw, br = bl + 1;
      if (y == 0 || px[(y - 1) * w + x]) edge(tl, tr);
      if (x == w - 1 || px[y * w + x + 1]) edge(tr, br);
      if (y == h - 1 || px[(y + 1) * w + x]) edge(br, bl);
      if (x == 0 || px[y * w + x - 1]) edge(bl, tl);
    }
  CGMutablePathRef path = CGPathCreateMutable();
  NSMutableData *loopData = [NSMutableData dataWithLength:count * sizeof(int32_t)];
  int32_t *loop = loopData.mutableBytes;
  for (size_t v = 0; v < count; v++)
    while (next[v * 2]) {
      size_t n = 0, cur = v;
      while (next[cur * 2]) {
        int slot = next[cur * 2 + 1] ? 1 : 0;
        size_t to = next[cur * 2 + slot];
        next[cur * 2 + slot] = 0;
        loop[n++] = (int32_t)cur;
        cur = to;
      }
      // 移動平均で階段状のギザつきをならし、4点おきに間引く
      BOOL first = YES;
      for (size_t i = 0; i < n; i += 4) {
        CGFloat sx = 0, sy = 0;
        for (int k = -4; k <= 4; k++) {
          size_t j = (size_t)(((long)i + k + (long)n * 9) % (long)n);
          sx += loop[j] % vw; sy += loop[j] / vw;
        }
        if (first) CGPathMoveToPoint(path, NULL, sx / 9, sy / 9);
        else CGPathAddLineToPoint(path, NULL, sx / 9, sy / 9);
        first = NO;
      }
      CGPathCloseSubpath(path);
    }
  cached = path;
  return cached;
}

static void hands(CGContextRef ctx, CGFloat x, CGFloat y, CGFloat w, Color c) {
  CGFloat s = w * MM / (kHands.size.width * 3); // handsBits は原画の3倍
  CGAffineTransform t = CGAffineTransformMake(s, 0, 0, -s, X(x), Y(y));
  CGPathRef path = CGPathCreateCopyByTransformingPath(handsPath(), &t);
  setFill(ctx, c);
  CGContextAddPath(ctx, path);
  CGContextEOFillPath(ctx);
  CGPathRelease(path);
}

// ── QR コード（ベクター矩形で描く）──────────────────────
static void qr(CGContextRef ctx, NSString *s, CGFloat x, CGFloat y, CGFloat size, Color c) {
  CIFilter *f = [CIFilter filterWithName:@"CIQRCodeGenerator"];
  [f setValue:[s dataUsingEncoding:NSUTF8StringEncoding] forKey:@"inputMessage"];
  [f setValue:@"M" forKey:@"inputCorrectionLevel"];
  CIImage *img = f.outputImage;
  int n = img.extent.size.width;
  NSMutableData *buf = [NSMutableData dataWithLength:n * n * 4];
  CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
  [[CIContext context] render:img toBitmap:buf.mutableBytes rowBytes:n * 4 bounds:img.extent format:kCIFormatRGBA8 colorSpace:cs];
  CGColorSpaceRelease(cs);
  const uint8_t *p = buf.bytes; // 先頭行が上
  int lo = n, hi = 0;
  for (int r = 0; r < n; r++) for (int col = 0; col < n; col++)
    if (p[(r * n + col) * 4] < 128) { lo = MIN(lo, MIN(r, col)); hi = MAX(hi, MAX(r, col)); }
  int m = hi - lo + 1;
  CGFloat u = size / m;
  setFill(ctx, c);
  for (int r = 0; r < m; r++) for (int col = 0; col < m; col++)
    if (p[((r + lo) * n + col + lo) * 4] < 128)
      CGContextAddRect(ctx, CGRectMake(X(x + col * u), Y(y + (r + 1) * u), u * MM, u * MM));
  CGContextFillPath(ctx);
}

// ── 各面 ─────────────────────────────────────────────
static NSString *const Mincho = @"HiraMinProN-W3";
static NSString *const MinchoBold = @"HiraMinProN-W6";
static NSString *const Gothic = @"HiraginoSans-W3";
static NSString *const Latin = @"Baskerville";

static void logoFace(CGContextRef ctx, Color bg, Color fg, Color sub) {
  background(ctx, bg);
  CGFloat w = 58;
  wordmark(ctx, (W - w) / 2, 15.5, w, fg);
  text(ctx, kTagline, Mincho, 7.5, W / 2, 40.5, .18, sub, Center);
}
static void faceA(CGContextRef ctx) { logoFace(ctx, PAPER, INK, INK); }
static void faceB(CGContextRef ctx) { logoFace(ctx, INK, PAPER, PAPER); }
static void faceC(CGContextRef ctx) {
  background(ctx, PAPER);
  wordmark(ctx, (W - 40) / 2, 6.5, 40, INK);
  hands(ctx, 6, 21.5, 79, INK);
  text(ctx, kTagline, Mincho, 6.5, W / 2, 50, .18, INK, Center);
}

static void infoFace(CGContextRef ctx) {
  background(ctx, RAISED);
  wordmark(ctx, 7, 6.5, 21, INK);
  text(ctx, kService1, Gothic, 6.2, 84, 8.8, .04, MUTED, Right);
  text(ctx, kService2, Gothic, 6.2, 84, 12.6, .04, MUTED, Right);

  text(ctx, kTitle, Mincho, 7, 7, 19, .2, MUTED, Left);
  CGFloat nw = text(ctx, kName, MinchoBold, 15, 7, 26, .12, INK, Left);
  text(ctx, kRomaji, Latin, 7.5, 7 + nw + 3.5, 26, .1, MUTED, Left);

  fillRect(ctx, 7, 31, 77, .18, LINE);

  NSArray *rows = @[ @[ @"TEL", kPhone ], @[ @"MAIL", kEmail ], @[ @"WEB", kWebLabel ] ];
  CGFloat y = 38.3;
  for (NSArray *r in rows) {
    text(ctx, r[0], Gothic, 5.2, 7, y, .14, MUTED, Left);
    text(ctx, r[1], Gothic, 7.5, 16, y, .03, INK, Left);
    y += 4.8;
  }
  qr(ctx, kWebURL, 70.5, 35.2, 13.5, INK);
}

// ── 出力 ─────────────────────────────────────────────
typedef void (*Face)(CGContextRef);

static void writePDF(NSString *path, Face front, Face back) {
  CGRect media = CGRectMake(0, 0, (W + BLEED * 2) * MM, (H + BLEED * 2) * MM);
  CGRect trim = CGRectInset(media, BLEED * MM, BLEED * MM);
  CGContextRef ctx = CGPDFContextCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:path], &media, NULL);
  NSDictionary *info = @{
    (id)kCGPDFContextMediaBox : [NSData dataWithBytes:&media length:sizeof media],
    (id)kCGPDFContextBleedBox : [NSData dataWithBytes:&media length:sizeof media],
    (id)kCGPDFContextTrimBox : [NSData dataWithBytes:&trim length:sizeof trim],
  };
  for (int i = 0; i < 2; i++) {
    CGPDFContextBeginPage(ctx, (__bridge CFDictionaryRef)info);
    (i ? back : front)(ctx);
    CGPDFContextEndPage(ctx);
  }
  CGPDFContextClose(ctx);
  CGContextRelease(ctx);
}

// 仕上がり寸法だけを切り出した画面確認用ビットマップ
static CGImageRef render(Face face, CGFloat pxPerMM) {
  size_t w = llround(W * pxPerMM), h = llround(H * pxPerMM);
  CGColorSpaceRef cs = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  CGContextRef ctx = CGBitmapContextCreate(NULL, w, h, 8, 0, cs, (CGBitmapInfo)kCGImageAlphaPremultipliedLast);
  CGContextScaleCTM(ctx, pxPerMM / MM, pxPerMM / MM);
  CGContextTranslateCTM(ctx, -BLEED * MM, -BLEED * MM);
  gPrint = NO; face(ctx); gPrint = YES;
  CGImageRef img = CGBitmapContextCreateImage(ctx);
  CGContextRelease(ctx); CGColorSpaceRelease(cs);
  return img;
}

static void writePNG(CGImageRef img, NSString *path) {
  CGImageDestinationRef d = CGImageDestinationCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:path], CFSTR("public.png"), 1, NULL);
  CGImageDestinationAddImage(d, img, NULL);
  CGImageDestinationFinalize(d);
  CFRelease(d);
}

// 2×2 の一覧（A / B / C / 情報面）
static void writeSheet(NSString *path) {
  Face faces[] = {faceA, faceB, faceC, infoFace};
  NSString *labels[] = {@"A　紙地にロゴ", @"B　墨ベタ反転", @"C　手をつなぐ", @"情報面（全案共通）"};
  CGFloat s = 9, cw = W * s, ch = H * s, pad = 50, lab = 48;
  size_t sw = cw * 2 + pad * 3, sh = (ch + lab) * 2 + pad * 3;
  CGColorSpaceRef cs = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  CGContextRef ctx = CGBitmapContextCreate(NULL, sw, sh, 8, 0, cs, (CGBitmapInfo)kCGImageAlphaPremultipliedLast);
  CGContextSetRGBFillColor(ctx, .55, .52, .48, 1);
  CGContextFillRect(ctx, CGRectMake(0, 0, sw, sh));
  for (int i = 0; i < 4; i++) {
    CGFloat x = pad + (i % 2) * (cw + pad);
    CGFloat top = pad + (i / 2) * (ch + lab + pad);
    CTFontRef f = CTFontCreateWithName(CFSTR("HiraginoSans-W4"), 24, NULL);
    CGColorRef white = CGColorCreateGenericRGB(1, 1, 1, 1);
    CTLineRef line = CTLineCreateWithAttributedString((__bridge CFAttributedStringRef)[[NSAttributedString alloc]
        initWithString:labels[i] attributes:@{(id)kCTFontAttributeName : (__bridge id)f, (id)kCTForegroundColorAttributeName : (__bridge id)white}]);
    CGContextSetTextPosition(ctx, x, sh - top - 30);
    CTLineDraw(line, ctx);
    CFRelease(line); CFRelease(f); CGColorRelease(white);
    CGImageRef img = render(faces[i], s);
    CGContextDrawImage(ctx, CGRectMake(x, sh - top - lab - ch, cw, ch), img);
    CGImageRelease(img);
  }
  CGImageRef out = CGBitmapContextCreateImage(ctx);
  writePNG(out, path);
  CGImageRelease(out); CGContextRelease(ctx); CGColorSpaceRelease(cs);
}

int main(void) {
  @autoreleasepool {
    NSString *draft = [kPhone hasPrefix:@"000-"] ? @"-DRAFT" : @"";
    Face fronts[] = {faceA, faceB, faceC};
    NSString *keys[] = {@"A", @"B", @"C"};
    for (int i = 0; i < 3; i++)
      writePDF([NSString stringWithFormat:@"%@/kipwork-meishi-%@%@.pdf", kOut, keys[i], draft], fronts[i], infoFace);
    writeSheet([kOut stringByAppendingString:@"/preview.png"]);

    // QR が実際に読めるかを、印刷解像度(350dpi)相当の描画で確認する
    CGImageRef back = render(infoFace, 350 / 25.4);
    CIDetector *det = [CIDetector detectorOfType:CIDetectorTypeQRCode context:nil options:@{CIDetectorAccuracy : CIDetectorAccuracyHigh}];
    NSArray *found = [det featuresInImage:[CIImage imageWithCGImage:back]];
    printf("QR decode: %s\n", found.count ? ((CIQRCodeFeature *)found[0]).messageString.UTF8String : "FAILED");
    CGImageRelease(back);
  }
  return 0;
}
