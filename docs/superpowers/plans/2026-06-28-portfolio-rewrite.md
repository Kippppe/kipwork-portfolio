# kipwork ポートフォリオ刷新 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 現行のダーク/専門用語だらけのエンジニア向けポートフォリオを、非技術オーナー向けの「プレミアムなブランド体験」サービスサイトへ全面刷新する。

**Architecture:** Next.js 16 App Router の単一ページ。`app/lib/content.ts` を唯一の情報源にコピー/データを集約し、各セクションは focused なコンポーネントとして `app/components/` に置く。デザインは Tailwind v4 のトークン（`globals.css` の `@theme inline`）＋ Adobe Fonts。視覚は「左=言葉／右=実物ビジュアル」のリッチブロックを縦積み。

**Tech Stack:** Next.js 16.2.6・React 19・TypeScript・Tailwind CSS v4・framer-motion 12・lenis・lucide-react・Adobe Fonts(Typekit)。

**設計の正典（必読）:** `docs/superpowers/specs/2026-06-28-portfolio-rewrite-design.md`（commit 済）。本プランは実装手順、design doc は確定コピー・配色・AD の詳細。食い違ったら design doc を正とする。

## Global Constraints

これらは全タスクに暗黙に適用される。値は design doc からの逐語コピー。

- **配色（固定・1アクセント）**: 地 `#FCFBF8`／サーフェス `#FFFFFF`／本文 `#1F1F1F`／二次 `#6B6B6B`／罫線 `#E9E6E2`／罫線強 `#D7D5D0`／**アクセント＝ウォルナット `#6B5A48`（hover `#5A4B3C`・唯一）**。ネイビー・緑・サービス別の色分けは**使わない**。茶は写真と一点アクセントのみ（UI 全面に塗らない）。比率 ≈ 白/中立85 : 黒10 : ウォルナット5。
- **書体**: 見出し＝源ノ明朝（`--font-mincho`）／本文＝ゴシック（`--font-gothic`）／ロゴのみ＝TOT-雫花明朝にじみ（`--font-shizuka`）。Adobe Fonts kitId **`cay7yaf`**。本文 16–17px・行間 ≈1.8。`font-display: swap`。
- **ボタンは静か**: 塗りつぶしの大ボタンを並べない。主CTAは各画面1つだけ控えめに。サブはテキストリンク＋矢印。
- **コピーは非専門用語・効果保証ゼロ**: 「実装/hreflang/Schema/MEO/構造化」等を**ユーザー向け文言に出さない**。主CTAは「無料で相談する」。「予約が増える/応募が必ず来る/売上が上がる/集客できる/回収」等の効果保証・因果断定を書かない（capability 表現のみ）。「実績豊富な業者」等の誇張をしない。
- **real-or-omit（本番にプレースホルダを出さない）**: 「準備中/撮影予定」枠を本番に出さない。実在素材が揃う箇所だけ公開し、無い箇所は画像不要のレイアウトにするかブロックごと出さない。`PlaceholderBadge` は開発時のみ。描画した数値（`ScoreDonut`）を「実測スクリーンショット」と呼ばない。
- **主役ビジュアルは大きく読める実物**: Hero/実績の主役は1つの大きく読める実スクショ/実写。小さく潰れた飾りモックにしない。
- **サービス**: v1 はインバウンドが完成形・**求人/採用支援は文章中心（画像なし）**。実図版は Phase2。ナビに「採用」単独ラベルを置かない（「求人・採用支援」）。
- **参考比率**: Stripe 60%（情報設計）／Aesop 20%（余白・タイポ）／Kinfolk 20%（エディトリアル）。
- **実在素材（即使用可）**: `public/work/otherspace.png`（EN 1枚）／`public/proof/schema-en|room|faq.png`（3枚）／content.ts の実数値（SEO100・BP96・Schema 7型0エラー・hreflang 5言語）。`public/me.jpg` は当面**使わない**（本物が入るまで About に顔写真枠を出さない）。
- **暫定ホテル写真**: OTHER SPACE 実写が入るまで**無料ライセンスの実ホテル写真**（Unsplash 等）で代用（"準備中"枠ではなく実画像）。本番確定前に差替え。
- **アクセシビリティ**: コントラスト 4.5:1 以上・focus-visible・alt・aria-label・`prefers-reduced-motion` 尊重・タッチ44px。
- **コマンド**: `npm run dev`／`npm run build`／`npm run lint`（root: `kipwork-portfolio/`）。

---

## File Structure

| File | 役割 |
|---|---|
| `app/globals.css` | トークンを light/walnut へ全面置換。ダーク装飾（bg-grid/bg-noise/glow-orb/cursor:none/glitch）を撤去。フォント変数・browser-frame・photo-band ユーティリティを追加 |
| `app/layout.tsx` | Adobe Fonts kit の `<link>`・`html lang="ja"`・color-scheme light・metadata 更新・`CustomCursor` 撤去 |
| `app/lib/content.ts` | 確定コピー（hero/fork/track/proof/about/connect/nav/brand/logo）。専門用語・効果保証を排除 |
| `scripts/check-copy.mjs` | コピーの禁止語（専門用語/効果保証）を機械チェック。`npm run check:copy` |
| `app/components/Nav.tsx` | ロゴロックアップ＋日本語ラベル＋light |
| `app/components/Hero.tsx` | 全面リライト（強い見出し・実 otherspace.png 大・静かなCTA・5言語循環・ダーク装飾撤去） |
| `app/components/BrowserFrame.tsx` | 新規・スクショ用の上品なブラウザ枠（再利用） |
| `app/components/PhotoBand.tsx` | 新規・全幅写真＋インクのオーバーレイ＋pull-quote（リズムの休符） |
| `app/components/ServiceFork.tsx` | 新規・2入口プレート（①写真／②タイポ） |
| `app/components/ServiceTrack.tsx` | 新規・リッチブロック汎用（左言葉／右ビジュアル・reverse 対応） |
| `app/components/TrackInbound.tsx` | ①海外集客（ServiceTrack＋実スクショ＋HreflangDiagram 再配色） |
| `app/components/TrackRecruiting.tsx` | ②求人・採用支援（文章中心・画像なし） |
| `app/components/Proof.tsx` | `Work`＋`TechProof` を統合・二層化・再配色 |
| `app/components/About.tsx` | エディトリアル化・顔写真は出さない（real-or-omit）・skills をヘアライン一覧・pull-quote |
| `app/components/Experience.tsx` | 縦タイムライン再配色 |
| `app/components/Connect.tsx` | 静かなCTA・`connect.lead`・グリッチ撤去 |
| `app/components/Footer.tsx` | 再配色 |
| `app/page.tsx` | 再構成＋JSON-LD 更新＋`CustomCursor`/`Work`/`TechProof` 撤去 |
| (削除) `app/components/CustomCursor.tsx` | 使用停止（import 除去・ファイルは残置可） |

---

## Task 1: デザイントークンと global styles を light/walnut へ置換

**Files:**
- Modify: `app/globals.css`（全置換）

**Interfaces:**
- Produces: CSS変数 `--background #FCFBF8`/`--surface #FFFFFF`/`--foreground #1F1F1F`/`--muted #6B6B6B`/`--line #E9E6E2`/`--line-strong #D7D5D0`/`--accent #6B5A48`/`--accent-hover #5A4B3C`/`--ink-band #2A2620`/`--ease-out`、フォント変数 `--font-mincho`/`--font-shizuka`/`--font-gothic`、ユーティリティ `.font-mincho`/`.tabular`/`.scroll-hint`。Tailwind トークン `bg-background`/`bg-surface`/`text-foreground`/`text-muted`/`border-line`/`text-accent`/`bg-accent`/`font-mincho`/`font-gothic`。

- [ ] **Step 1: `app/globals.css` を以下で全置換**

```css
@import "tailwindcss";

:root {
  --background: #FCFBF8;
  --surface: #FFFFFF;
  --foreground: #1F1F1F;
  --muted: #6B6B6B;
  --line: #E9E6E2;
  --line-strong: #D7D5D0;
  --accent: #6B5A48;
  --accent-hover: #5A4B3C;
  --ink-band: #2A2620; /* 写真オーバーレイ帯 */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);

  /* Adobe Fonts(kit cay7yaf) — 正確な family 名は Task 2 で kit 読込後に確定し差替える */
  --font-mincho: "source-han-serif-japanese", "Hiragino Mincho ProN", "Yu Mincho", "YuMincho", serif;
  --font-shizuka: var(--font-mincho); /* Task 2 で TOT-雫花の family に差替え */
  --font-gothic: "source-han-sans-japanese", "Hiragino Kaku Gothic ProN", "Noto Sans JP", system-ui, sans-serif;
}

@theme inline {
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-foreground: var(--foreground);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-ink-band: var(--ink-band);
  --font-mincho: var(--font-mincho);
  --font-gothic: var(--font-gothic);
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 4.5rem;
  background: var(--background);
  color-scheme: light;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-gothic);
  font-size: 16px;
  line-height: 1.8;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  overflow-x: hidden;
}

.font-mincho { font-family: var(--font-mincho); }
.font-shizuka { font-family: var(--font-shizuka); }

::selection { background: var(--accent); color: #ffffff; }

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 4px;
}

.tabular { font-variant-numeric: tabular-nums; }

/* スクロールヒント（静か） */
@keyframes scroll-hint {
  0% { transform: translateY(0); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translateY(14px); opacity: 0; }
}
.scroll-hint span { animation: scroll-hint 1.8s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```

- [ ] **Step 2: ビルドが通ることを確認**

Run: `npm run build`
Expected: 成功（この時点で Hero 等がまだ旧クラス `bg-grid` 等を参照していてもビルド自体は通る。失敗する場合は Task 7 以降で参照が消えるまで一時的に該当ページのみ後回し。まずは CSS 単体の構文エラーが無いことを確認）。

- [ ] **Step 3: コミット**

```bash
git add app/globals.css
git commit -m "feat(design): swap tokens to light/walnut system, remove dark decorations"
```

---

## Task 2: Adobe Fonts kit の読み込み・layout 整備・CustomCursor 撤去

**Files:**
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `globals.css` のフォント変数（Task 1）。
- Produces: kit CSS を `<head>` で読み込み、`<html lang="ja">`、`CustomCursor` 不使用。

- [ ] **Step 1: kit の許可ドメイン設定（手動・前提）**

Adobe Fonts のキット `cay7yaf` の許可ドメインに `localhost` と本番ドメイン（例 `www.kipwork.jp`）を追加（Adobe Fonts 管理画面）。未設定だと kit が 403/412 になり Web フォントが出ない（fallback の system 明朝/ゴシックで表示はされる）。

- [ ] **Step 2: `app/layout.tsx` の `<head>` に kit を追加し、html/ボディを整える**

`app/layout.tsx` の `<html>`/`<head>` 周辺を以下のように修正（既存の metadata/JSON-LD 構造は保持しつつ、lang と stylesheet を反映）:

```tsx
// app/layout.tsx（該当箇所）
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/cay7yaf.css" />
      </head>
      <body className="min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 3: `CustomCursor` の使用を除去**

`app/layout.tsx`（または使用箇所）で `CustomCursor` の import と JSX を削除。`LenisProvider`（スムーススクロール）は残す。`app/components/CustomCursor.tsx` ファイル自体は削除不要（未使用化でよい）。

- [ ] **Step 4: kit の実際の font-family 名を確認し `globals.css` を確定**

`npm run dev` → ブラウザの DevTools Network で `cay7yaf.css` を開き、`@font-face`/`font-family` の実名を確認。`--font-mincho`（源ノ明朝）・`--font-shizuka`（TOT-雫花明朝 StdN）・`--font-gothic`（指定ゴシック）を実名へ差替える。例: 源ノ明朝＝`source-han-serif-japanese`、源ノ角ゴシック＝`source-han-sans-japanese`、TOT-雫花＝kit記載の family。**推測で確定しない（必ず kit CSS の実名を使う）。**

- [ ] **Step 5: ビルド & 目視確認**

Run: `npm run build` → 成功。`npm run dev` で見出しが明朝、本文がゴシックで表示されることを確認（kit 未許可時は fallback でも可）。

- [ ] **Step 6: コミット**

```bash
git add app/layout.tsx app/globals.css
git commit -m "feat(fonts): load Adobe Fonts kit cay7yaf, set lang ja, drop CustomCursor"
```

---

## Task 3: `content.ts` を確定コピーへ全面更新（唯一の情報源）

**Files:**
- Modify: `app/lib/content.ts`

**Interfaces:**
- Produces: `brand`/`logo`/`nav`/`hero`/`fork`/`trackInbound`/`trackRecruiting`/`proof`/`about`/`experience`/`connect` を export。コピーは design doc §7 と §6.5 を逐語反映。後続タスクはこれらを consume する。

> 値は design doc §7（確定コピー）から逐語。下記は主要フィールドの定義。`hero.headlineCycle`/`techProof` の証拠データ等の既存構造は流用しつつ、ユーザー向け文言から専門用語を除去。

- [ ] **Step 1: `content.ts` を更新（主要フィールド）**

```ts
export const brand = {
  name: "Kip Work",
  initials: "K",
  role: "現場を知る Web コンサル｜浅草・インバウンド/採用のWeb支援", // 専門用語を出さない平易表現
};

export const logo = {
  wordmark: "Kip Work",            // 源ノ明朝
  descriptor: "WEB GROWTH STUDIO — ASAKUSA", // 極小ゴシック・トラッキング大
  mark: "Kip",                     // TOT-雫花明朝にじみ（ファビコン/フッター用）
};

export const nav = [
  { href: "#inbound", label: "海外集客" },
  { href: "#recruiting", label: "求人・採用支援" },
  { href: "#proof", label: "実績" },
  { href: "#about", label: "私について" },
  { href: "#connect", label: "相談する" },
];

export const hero = {
  eyebrow: "現場を知る Web コンサル ／ 浅草",
  headlineLines: ["現場を知っている。", "だから、“来てほしい人”に", "届くサイトがつくれる。"],
  // 2行目に 5言語循環（多言語の自己証明）。意味は「来てほしい人」と整合する語に。
  headlineCycle: [
    { lang: "ja", text: "来てほしい人に", hreflang: "ja" },
    { lang: "en", text: "the right people", hreflang: "en" },
    { lang: "ko", text: "원하는 손님에게", hreflang: "ko" },
    { lang: "zh-CN", text: "想来的客人", hreflang: "zh-CN" },
    { lang: "zh-TW", text: "想來的客人", hreflang: "zh-TW" },
  ],
  cycleDwell: 2.6,
  cycleSwap: 0.55,
  subhead:
    "浅草のホテル（92室ほどの規模）のフロントに立ちながら、その宿のホームページと海外向けの案内を、ひとりで受け持ってきました。現場とネット、両方が分かる人間です。",
  proof: ["5言語", "Schema 0エラー", "検索評価 100点"], // ヘアラインのインライン列。専門語は最小
  primaryCta: { label: "無料で相談する", href: "#connect" }, // 「実装」を使わない
  secondaryCta: { label: "実績を見る", href: "#proof" },
  // 実在のホテルサイト画面（大きく）
  heroShot: { src: "/work/otherspace.png", url: "otherspacehotel.com/en", alt: "OTHER SPACE Hotel 浅草の英語版サイト画面" },
};

export const fork = {
  inbound: {
    href: "#inbound",
    title: "海外のお客様に来てほしい",
    sub: "宿・飲食・体験のお店の方へ",
    cta: "詳しく見る",
  },
  recruiting: {
    href: "#recruiting",
    title: "求人に応募が来ない",
    sub: "人を探している会社の方へ",
    cta: "詳しく見る",
  },
};

export const trackInbound = {
  index: "01",
  eyebrow: "海外集客",
  title: "世界中から、見つけてもらう。",
  value: "海外のお客様が自国の言葉で見つけ、地図にも正しく出る土台を整えます。",
  points: ["多言語で正しく表示される", "検索・地図・AIに見つかる", "地図・口コミに多言語で出る"],
  cta: { label: "海外集客の相談をする", href: "#connect" },
};

export const trackRecruiting = {
  index: "02",
  eyebrow: "求人・採用支援",
  title: "応募が来る原稿に、書き直す。",
  value: "求人を出しても応募が来ない会社に、応募したくなる求人原稿と、即時の自動返信を用意します。",
  points: ["応募が来る求人原稿に書き直す", "応募者へその場で自動返信", "求人票の的確表示チェック"],
  honest: "事例はこれから。だからこそ最初の1社として、誠実に伴走します。",
  cta: { label: "求人・採用の相談をする", href: "#connect" },
};

export const connect = {
  eyebrow: "Get in touch",
  title: "まずは無料で、あなたのお店・求人を見せてください。",
  lead:
    "あなたの実際のホームページ、または今出している求人を、私が拝見します。そして“見つけてもらえていない理由”を3つ、直し方を添えて、無料でお見せします。売り込みの長話はしません。お名前と、見てほしいページのアドレスだけ送っていただければ、あとは私が見ます。",
  scarcity:
    "一軒ずつ手で見るので、お受けできるのは少しの数社だけです。今は特に、浅草・近隣の宿やお店、求人でお困りの中小企業の方を先着で承っています。",
  pricePolicy:
    "料金はこの場では出していません。何にいくらかかるか、本当に必要かどうかは、一度ゆっくりお話ししたうえでご相談させてください。",
  primaryCta: { label: "無料で相談する", href: "mailto:kippeifujita81@gmail.com" },
  email: "kippeifujita81@gmail.com",
};
```

`about`/`experience`/`proof(techProof)` は既存値を流用しつつ、ユーザー向けキャプションを design doc §7 の平易版へ更新（About body 3段・trustLine、Experience 3項目、proof の平易キャプションは Task 11/12 で参照）。`hero.headlineJa`/旧 `headlineEn` 等の旧フィールドは削除。

- [ ] **Step 2: 型エラーが無いことを確認**

Run: `npm run build`
Expected: 成功（content.ts を参照する各コンポーネントは後続タスクで更新するため、未更新コンポーネントが旧フィールドを参照してビルドが落ちる場合は、そのコンポーネントの該当 import を一時コメントアウトするのではなく、後続タスクの順序で解消する。まず content.ts 単体の TS 構文・型が正しいことを確認）。

- [ ] **Step 3: コミット**

```bash
git add app/lib/content.ts
git commit -m "feat(content): rewrite copy to plain-language service-first source of truth"
```

---

## Task 4: コピー・ガード（禁止語の機械チェック）

**Files:**
- Create: `scripts/check-copy.mjs`
- Modify: `package.json`（`scripts` に `check:copy` を追加）

**Interfaces:**
- Produces: `npm run check:copy` — `app/lib/content.ts` に禁止語（専門用語/効果保証）が含まれると exit 1。

- [ ] **Step 1: 失敗するチェックを作る（`scripts/check-copy.mjs`）**

```js
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../app/lib/content.ts", import.meta.url), "utf8");

// ユーザー向け文言に出してはいけない語（design doc Global Constraints）
const BANNED = [
  "実装の相談", "hreflang", "Schema", "スキーマ", "MEO", "構造化", "JSON-LD",
  "予約が増え", "応募が必ず", "売上が上がる", "集客できる", "回収", "費用対効果",
  "実績豊富", "実績ある業者", "準備中", "撮影予定",
];

const hits = BANNED.filter((w) => src.includes(w));
if (hits.length) {
  console.error("コピー・ガード違反（禁止語が content.ts に存在）:", hits.join(", "));
  process.exit(1);
}
console.log("copy guard OK");
```

注: `"Schema"` 等は技術データ用のキー名に使うと誤検知し得る。`content.ts` のユーザー向け文字列にこれらが無いことを保証する設計（技術名は Proof の `<details>` 内に直接 JSX で書く＝content.ts には置かない）。

- [ ] **Step 2: チェックを実行して、現状で通る/落ちるを確認**

Run: `node scripts/check-copy.mjs`
Expected: Task 3 のコピーは禁止語を含まない想定 → `copy guard OK`。もし落ちたら、該当語を平易語へ修正してから次へ。

- [ ] **Step 3: `package.json` に script を追加**

`scripts` に追記:

```json
"check:copy": "node scripts/check-copy.mjs"
```

- [ ] **Step 4: npm 経由で実行**

Run: `npm run check:copy`
Expected: `copy guard OK`

- [ ] **Step 5: コミット**

```bash
git add scripts/check-copy.mjs package.json
git commit -m "test(copy): add jargon/effect-claim guard for content.ts"
```

---

## Task 5: Nav — ロゴロックアップ＋日本語ラベル

**Files:**
- Modify: `app/components/Nav.tsx`

**Interfaces:**
- Consumes: `logo`（wordmark/descriptor）、`nav`（Task 3）。

- [ ] **Step 1: Nav を light＋ロックアップへ書き換え**

要件（design doc §6.5）:
- 左: ロゴロックアップ = `logo.wordmark`（`.font-mincho` 17px `text-foreground` letter-spacing .05em）＋直下に `logo.descriptor`（7.5px `text-muted` letter-spacing .34em）。
- 右: `nav` をテキストリンク（11–13px `text-muted`、hover で `text-foreground`）。最後の「相談する」のみ控えめなアウトライン（`border border-accent text-accent rounded-[7px] px-2.5 py-1`）。
- バー: 地 `bg-background/質感`、下に `border-b border-line` の hairline、スクロールで微かに不透明度↑（影は落とさない）。`position: sticky; top:0; z-50`。塗りつぶし背景ボタンを並べない。
- a11y: `<nav aria-label="グローバル">`、各リンクは実アンカー。

- [ ] **Step 2: ビルド & 目視**

Run: `npm run build` → 成功。`npm run dev` で Nav が白地・ロックアップ表示。

- [ ] **Step 3: コミット**

```bash
git add app/components/Nav.tsx
git commit -m "feat(nav): logo lockup + plain Japanese labels, light theme"
```

---

## Task 6: 再利用コンポーネント `BrowserFrame` と `PhotoBand`

**Files:**
- Create: `app/components/BrowserFrame.tsx`
- Create: `app/components/PhotoBand.tsx`

**Interfaces:**
- Produces:
  - `BrowserFrame({ src, alt, url, priority? }: { src: string; alt: string; url: string; priority?: boolean })` — 上品なブラウザ枠（角丸12px・`border border-line`・ごく薄い影）に `next/image` を**大きく読めるサイズ**で表示。上部に `•••` と `url`（mono 極小 `text-muted`）。
  - `PhotoBand({ src, alt, quote, caption }: { src: string; alt: string; quote: string; caption?: string })` — 全幅写真＋ `bg-ink-band/55%` のインク・オーバーレイ＋中央に `.font-mincho` の pull-quote（`#F1ECE4`）＋極小キャプション。リズムの「深い休符」。

- [ ] **Step 1: `BrowserFrame.tsx` を作成**

```tsx
import Image from "next/image";

export default function BrowserFrame({
  src, alt, url, priority = false,
}: { src: string; alt: string; url: string; priority?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-[0_1px_2px_rgba(31,31,31,0.03),0_14px_34px_rgba(31,31,31,0.07)]">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="ml-2 font-mono text-[11px] text-muted">{url}</span>
      </div>
      <div className="relative aspect-[16/10] w-full">
        <Image src={src} alt={alt} fill priority={priority} sizes="(min-width:768px) 42vw, 100vw" className="object-cover object-top" />
      </div>
    </figure>
  );
}
```

- [ ] **Step 2: `PhotoBand.tsx` を作成**

```tsx
import Image from "next/image";

export default function PhotoBand({
  src, alt, quote, caption,
}: { src: string; alt: string; quote: string; caption?: string }) {
  return (
    <section className="relative isolate flex min-h-[42vh] items-center justify-center overflow-hidden px-6 py-24 text-center">
      <Image src={src} alt={alt} fill sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-ink-band/60" aria-hidden />
      <div className="max-w-2xl">
        <p className="font-mincho text-2xl leading-relaxed text-[#F1ECE4] sm:text-3xl">{quote}</p>
        {caption ? <p className="mt-5 text-[11px] tracking-[0.2em] text-[#B7A98F]">{caption}</p> : null}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: ビルド**

Run: `npm run build`
Expected: 成功（まだ未使用でも型が通る）。

- [ ] **Step 4: コミット**

```bash
git add app/components/BrowserFrame.tsx app/components/PhotoBand.tsx
git commit -m "feat(ui): add BrowserFrame and PhotoBand building blocks"
```

---

## Task 7: Hero 全面リライト

**Files:**
- Modify: `app/components/Hero.tsx`（全置換）

**Interfaces:**
- Consumes: `hero`（Task 3）、`BrowserFrame`（Task 6）、`MultilingualHeadline`（既存）、`FadeIn`/`motion`（既存）。

- [ ] **Step 1: Hero を以下構造で全置換**

要件（design doc §6.5 Hero）:
- ルート: `<section id="top" className="relative">`。**glow-orb / bg-grid / bg-noise / hreflang コードチップ / 英語大見出しを全て削除**。地は `bg-background`。
- 12カラム 2分割（PC `grid md:grid-cols-[1.25fr_1fr]`、SP 縦積み・ビジュアル下）。`max-w-6xl mx-auto px-6`、`min-h-[90svh] items-center`、上下に大きめ padding。
- 左: 
  - Eyebrow = 短い横罫（幅18px `bg-accent`）＋ `hero.eyebrow`（`text-muted` 10–11px tracking 0.14em）。
  - H1 = `.font-mincho text-[clamp(1.9rem,5vw,2.9rem)] leading-[1.45] text-foreground`。`hero.headlineLines` を3行。**2行目だけ `MultilingualHeadline`（`hero.headlineCycle`/dwell/swap）で5言語循環し `text-accent`**（唯一の主役モーション）。
  - サブ = `hero.subhead`（`text-muted` 12–13px leading-[1.85] max-w-[34em]）。
  - CTA = 主 `hero.primaryCta`（ウォルナットの控えめリンク＝`text-accent border-b border-accent pb-0.5`、塗りボタンにしない）＋ サブ `hero.secondaryCta`（`text-muted` テキストリンク）。
  - proof = `hero.proof` をヘアラインのインライン列（`|` 区切り `text-muted` 10px、数値は `.font-mincho text-accent`）。
- 右: `<BrowserFrame src={hero.heroShot.src} url={hero.heroShot.url} alt={hero.heroShot.alt} priority />` を**大きく**。下に極小キャプション「OTHER SPACE Hotel 浅草／実在の5言語サイト」。**小さく潰さない**。
- 入場アニメは既存 `FadeIn`/`motion`（y 8–12 → 0・0.6–0.8・ease-out）。`useReducedMotion` 尊重。

- [ ] **Step 2: ビルド & 目視**

Run: `npm run build` → 成功。`npm run dev` → Hero が「左=強い明朝見出し＋静かなCTA／右=実サイト画面（大）」。glow/grid/コードチップが消えている。

- [ ] **Step 3: コミット**

```bash
git add app/components/Hero.tsx
git commit -m "feat(hero): plain strong headline + real OTHER SPACE screenshot, drop dark FX"
```

---

## Task 8: ServiceFork（2入口プレート）

**Files:**
- Create: `app/components/ServiceFork.tsx`

**Interfaces:**
- Consumes: `fork`（Task 3）、`next/image`（①の暫定ホテル写真）。

- [ ] **Step 1: `ServiceFork.tsx` を作成**

要件（design doc §6.5 分岐）:
- `<section className="mx-auto max-w-6xl px-6 py-20">`、見出し「あなたのお困りごとは、どちらでしょうか」（`text-muted` 小・任意）。
- 2カラム（`grid sm:grid-cols-2 gap-6`）。色で塗り分けない。
- ①海外集客プレート: 上に**暫定ホテル写真**（`next/image`・無料ライセンス画像・`aspect-[16/10]`・角丸12px）＋ `fork.inbound.title`（`.font-mincho`）＋ `fork.inbound.sub`（`text-muted`）＋ `→ fork.inbound.cta`（`text-accent` テキストリンク、`href="#inbound"`）。
- ②求人・採用支援プレート: **写真なし＝タイポ主体**（real-or-omit）。番号「02」薄ウォルナット＋ `fork.recruiting.title`（`.font-mincho`）＋ `fork.recruiting.sub` ＋ `→ cta`（`href="#recruiting"`）。プレースホルダ画像を出さない。
- 各プレート `border border-line rounded-[14px] bg-surface p-5`、hover で `border-line-strong`、`cursor-pointer`。

- [ ] **Step 2: 暫定ホテル写真を配置**

`public/interim/hotel-lobby.jpg` に無料ライセンス（Unsplash 等）の上品なホテルロビー写真を1枚置く（"準備中"枠にしない）。`ServiceFork` の①で参照。alt は内容を説明。**本番前に OTHER SPACE 実写へ差替える TODO を design doc 素材インベントリに準拠**。

- [ ] **Step 3: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。
```bash
git add app/components/ServiceFork.tsx public/interim/hotel-lobby.jpg
git commit -m "feat(fork): two entry plates — inbound photo, recruiting typographic"
```

---

## Task 9: ServiceTrack（汎用リッチブロック）＋ TrackInbound

**Files:**
- Create: `app/components/ServiceTrack.tsx`
- Create: `app/components/TrackInbound.tsx`

**Interfaces:**
- Produces: `ServiceTrack({ id, index, eyebrow, title, value, points, cta, reverse, children })` — 左=言葉／右=ビジュアル（`children`）のリッチブロック。`reverse` で左右反転。
- Consumes: `trackInbound`（Task 3）、`BrowserFrame`（Task 6）、`HreflangDiagram`（既存・再配色）。

- [ ] **Step 1: `ServiceTrack.tsx` を作成**

```tsx
import FadeIn from "./FadeIn";

type CTA = { label: string; href: string };
export default function ServiceTrack({
  id, index, eyebrow, title, value, points, cta, reverse = false, children,
}: {
  id: string; index: string; eyebrow: string; title: string; value: string;
  points: string[]; cta: CTA; reverse?: boolean; children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line">
      <div className={`mx-auto grid max-w-6xl items-center gap-10 px-6 py-24 md:grid-cols-2 md:py-32 ${reverse ? "md:[&>*:first-child]:order-2" : ""}`}>
        <FadeIn>
          <p className="text-[11px] tracking-[0.12em] text-accent">{index} ／ {eyebrow}</p>
          <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] leading-[1.5] text-foreground">{title}</h2>
          <p className="mt-4 max-w-[34em] text-[15px] leading-8 text-muted">{value}</p>
          <ul className="mt-5 space-y-1.5">
            {points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] text-foreground"><span className="text-accent">—</span>{p}</li>
            ))}
          </ul>
          <a href={cta.href} className="mt-7 inline-block border-b border-accent pb-0.5 text-[14px] text-accent">{cta.label} →</a>
        </FadeIn>
        <FadeIn delay={0.1}>{children}</FadeIn>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: `HreflangDiagram` を再配色**

既存 `app/components/`（または TechProof 内）の `HreflangDiagram` の配色を walnut/紙地へ移植（線 `#E2D9C9`・ノード/数値 `var(--accent)`・地 `transparent`）。元の `pathLength` アニメは維持。**この図は支え役**（主役は実スクショ）。

- [ ] **Step 3: `TrackInbound.tsx` を作成**

`ServiceTrack` を `id="inbound"` で使い、`children` に `BrowserFrame`（`hero.heroShot` と同じ実 `otherspace.png`）を**大きく**＋その下に小さく再配色版 `HreflangDiagram`（「5つの言語が、同じ構造で相互にリンク」キャプション）。`trackInbound` の各値を渡す。`reverse={false}`。

- [ ] **Step 4: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。
```bash
git add app/components/ServiceTrack.tsx app/components/TrackInbound.tsx app/components/*HreflangDiagram*
git commit -m "feat(track): reusable rich block + inbound (real screenshot + recolored diagram)"
```

---

## Task 10: TrackRecruiting（文章中心・画像なし）

**Files:**
- Create: `app/components/TrackRecruiting.tsx`

**Interfaces:**
- Consumes: `trackRecruiting`（Task 3）。

- [ ] **Step 1: `TrackRecruiting.tsx` を作成**

要件（design doc §6.5 トラック②・確定）:
- `<section id="recruiting" className="border-t border-line">`、`max-w-6xl px-6 py-24 md:py-32`。
- **画像を一切置かない（real-or-omit）**。エディトリアルなタイポ主体。中央寄せ or 左寄せの1カラムで、余白を広く。
- 構成: 番号 `trackRecruiting.index` ＋ `eyebrow` ／ `.font-mincho` 見出し `title` ／ `value` ／ 箇条書き `points`（行頭ウォルナット「—」）／ 正直な一文 `honest`（`.font-mincho text-muted` の pull-quote 風）／ `→ cta`（テキストリンク `href="#connect"`）。
- 偽の図版・準備中枠を出さない。

- [ ] **Step 2: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。
```bash
git add app/components/TrackRecruiting.tsx
git commit -m "feat(track): recruiting as honest text-forward section (no images)"
```

---

## Task 11: Proof（Work＋TechProof を統合・二層化・再配色）

**Files:**
- Create: `app/components/Proof.tsx`
- Modify: 既存 `Work.tsx`/`TechProof.tsx` は `page.tsx` から外す（ファイルは流用パーツとして残置可）

**Interfaces:**
- Consumes: `techProof`（既存 content）、`ScoreDonut`/`ShotImage`/`HreflangDiagram`（既存・再配色）、`next/image`（validator スクショ）。

- [ ] **Step 1: `Proof.tsx` を作成（上段＝結論ストリップ／下段＝技術詳細の折りたたみ）**

要件（design doc §6.5 実績）:
- `<section id="proof" className="border-t border-line">`、見出し `.font-mincho`「言葉ではなく、画面で見せます。」。
- **上段（日常語の結論ストリップ）**: 横並び4つ（`grid sm:grid-cols-2 lg:grid-cols-4`）。各 = 大きな数値（`.font-mincho tabular text-accent`）＋一語ラベル＋平易な一文。
  1. 「5言語」/「同じ宿が5つの言語で表示」
  2. 「100」/「検索評価が満点（Googleの公式ツール実測）」← **`ScoreDonut` は SVG 描画。"実測スクショ"と書かない**。「PageSpeed で誰でも測り直せます ↗」リンク（`techProof.metrics` の値/リンク）。
  3. 「0エラー」/「構造に誤りゼロ」← `proof/schema-room.png` の**実スクショを大きく読めるサイズ**で。
  4. 「多言語MEO」/「地図にも多言語で出る」← GBP は未在庫のため**画像を出さず文言のみ**（real-or-omit）。
- 各ブロックに第三者再検証リンク（↗・`text-accent` 下線、`techProof.schema.verify`/`metrics` の実 URL）。
- **下段（技術詳細・折りたたみ）**: `<details>`「技術的な詳細を見る」。中に hreflang コードブロック・7型カウント表・再配色 `HreflangDiagram`・validator 3枚（en/room/faq）。既定は閉じる。専門用語（hreflang/Schema/JSON-LD）はこの中だけに置く（`content.ts` には出さない＝Task 4 ガードと整合）。
- 既存 `ScoreDonut`/`HreflangDiagram`/`ShotImage` を walnut/紙地へ再配色して流用。`Work` の OTHER SPACE カードは Hero/TrackInbound に役割を移したため、Proof では「実在の旗艦事例」リンクのみ残す。

- [ ] **Step 2: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。`npm run dev` で上段が数値＋平易キャプション、技術詳細が折りたたみ。
```bash
git add app/components/Proof.tsx app/components/*ScoreDonut* app/components/*ShotImage*
git commit -m "feat(proof): merge work+techproof into two-layer plain proof, recolored, honest"
```

---

## Task 12: About（顔写真なし・エディトリアル）＋ Experience（再配色）

**Files:**
- Modify: `app/components/About.tsx`
- Modify: `app/components/Experience.tsx`

**Interfaces:**
- Consumes: `about`/`experience`（content）。

- [ ] **Step 1: About をエディトリアル化（real-or-omit：顔写真枠を出さない）**

要件（design doc §6.5 About）:
- `<section id="about" className="border-t border-line">`、`max-w-6xl px-6 py-24 md:py-32`。
- **`me.jpg` のポートレート枠を出さない**（本物が入るまで）。代わりに左寄せ/中央のテキスト主体エディトリアル。`Image`/`PlaceholderBadge` を About から除去。
- 構成: eyebrow「About」／`.font-mincho` 見出し（`about.title`）／本文3段（`about.body`・`text-[15px] leading-8`）／**pull-quote 1行**（`about.trustLine` を `.font-mincho text-accent` で抜き出し）／skills は**塗りタグをやめ**、ヘアライン区切りの静かな一覧（`text-muted`・`|` 区切り or 2–3列）。

- [ ] **Step 2: Experience を再配色（縦タイムライン）**

既存の縦タイムラインを流用し配色のみ移植: 縦線 `border-line`、ノードのドット `bg-accent`、period `font-mono text-muted`、role `.font-mincho`、tags は `border border-line` の控えめチップ。3項目（Toronto/Aied/OTHER SPACE）はそのまま。誇張を足さない。

- [ ] **Step 3: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。
```bash
git add app/components/About.tsx app/components/Experience.tsx
git commit -m "feat(about): editorial About without portrait (real-or-omit) + recolored timeline"
```

---

## Task 13: Connect（静かなCTA）＋ Footer（再配色）

**Files:**
- Modify: `app/components/Connect.tsx`
- Modify: `app/components/Footer.tsx`

**Interfaces:**
- Consumes: `connect`（Task 3）、`logo`。

- [ ] **Step 1: Connect を静かなCTAへ**

要件（design doc §6.5 CTA）:
- `<section id="connect" className="border-t border-line">`、サイト唯一の「大きな静寂」。`max-w-3xl mx-auto px-6 py-28 text-center`。
- **既存の巨大グリッチ `LET'S CONNECT` を削除**。`.font-mincho` 大見出し `connect.title` ／ `connect.lead` ／ 主CTA `connect.primaryCta`（**各画面1つの控えめなボタン**＝`bg-accent text-white rounded-full h-12 px-7`、hover `bg-accent-hover`、塗りはサイトでここだけ）／ その下に `connect.email` のテキストリンク ／ 小さく `connect.scarcity` と `connect.pricePolicy`（`text-muted` 12px）。
- `glitch-hover` クラス参照を全て除去。

- [ ] **Step 2: Footer を再配色**

`border-white/5` 等の暗色ユーティリティを `border-line`/`text-muted` へ。ロゴは `logo.mark`（`.font-shizuka`）の一点。SocialIcons は残し色のみ調整。

- [ ] **Step 3: ビルド & 目視 & コミット**

Run: `npm run build` → 成功。`npm run check:copy` → OK。
```bash
git add app/components/Connect.tsx app/components/Footer.tsx
git commit -m "feat(connect): quiet single CTA + plain footer, drop glitch"
```

---

## Task 14: page.tsx 再構成・JSON-LD 更新・最終検証

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: 全セクションコンポーネント（Task 5–13）。

- [ ] **Step 1: `page.tsx` を新構成へ**

```tsx
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import ServiceFork from "./components/ServiceFork";
import TrackInbound from "./components/TrackInbound";
import TrackRecruiting from "./components/TrackRecruiting";
import Proof from "./components/Proof";
import PhotoBand from "./components/PhotoBand";
import About from "./components/About";
import Experience from "./components/Experience";
import Connect from "./components/Connect";
import Footer from "./components/Footer";
import { SITE_URL, brand, CONTACT_EMAIL } from "./lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: brand.name,
  description: "浅草のホテル現場を知る個人のWeb支援。海外集客の多言語サイトと、求人・採用ページの改善。",
  url: SITE_URL,
  email: CONTACT_EMAIL,
  areaServed: "JP",
  knowsAbout: ["多言語ウェブ", "ローカル検索", "Next.js", "ホテルのウェブ", "求人・採用ページ"],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav />
      <main className="flex-1">
        <Hero />
        <ServiceFork />
        <TrackInbound />
        <TrackRecruiting />
        <Proof />
        <PhotoBand src="/interim/hotel-lobby.jpg" alt="浅草のホテルのロビー" quote={"派手さより、丁寧さ。\n現場を知る人間が、つくります。"} caption="KIP FUJITA — ASAKUSA, TOKYO" />
        <About />
        <Experience />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
```

注: `BuildingToJsonLd`/`Work`/`TechProof`/`CustomCursor` の import を削除。`SITE_URL`/`CONTACT_EMAIL` が content.ts に無ければ補う。`PhotoBand` の写真も暫定（本番前に実写へ）。色リズム＝白(Hero/Fork/Track/Proof) → 実写(PhotoBand) → 白(About/Experience/Connect)。

- [ ] **Step 2: 最終検証**

Run: `npm run build` → 成功（型・参照エラー無し）。
Run: `npm run lint` → クリーン。
Run: `npm run check:copy` → `copy guard OK`。
Run: `npm run dev` → 目視で受け入れ基準（design doc §9）を確認:
- 3秒で「誰向け・何をしてくれるか」が分かる（Hero＋Fork）。
- 本文に英語大見出し・コード片・専門用語が無い。効果保証ゼロ。
- 配色はウォルナット1色・白主役。ダーク/グロー/ネオン/ガラスが無い。
- 主役ビジュアルが大きく読める実物。本番にプレースホルダ（"準備中"）が無い（暫定写真は実画像）。About に顔写真枠が無い。
- ボタンが静か（塗りの大ボタンは Connect の1つだけ）。ナビに「採用」単独が無い。
- モバイル（375/768/1024）で横スクロール無し・本文16px+。`prefers-reduced-motion` で破綻しない。

- [ ] **Step 3: コミット**

```bash
git add app/page.tsx app/lib/content.ts
git commit -m "feat(page): recompose sections + plain JSON-LD, remove legacy dark sections"
```

---

## Self-Review（このプラン作成者によるチェック・完了済）

- **Spec coverage**: §5 IA→Task14／§6 配色・書体→Task1,2／§6.5 Hero→T7・分岐→T8・トラック①→T9・②→T10・実績二層→T11・About経歴→T12・CTA→T13・モーション/装飾撤去→T1,2,7・実物主義/real-or-omit→T6,8,10,11,12・ロゴ→T5／§7 確定コピー→T3／§9 検証→T14／誠実ガード→T4。網羅。
- **Placeholder scan**: コード提示タスク（T1,2,4,6,7,9,14）は実コード。構成系タスク（T5,8,10,11,12,13）は「exact file＋design doc 該当節＋トークン/グリッド/要素の具体」で指定（design doc は commit 済の正典）。"TODO/後で" は無し。
- **Type consistency**: `ServiceTrack` の props（index/eyebrow/title/value/points/cta/reverse/children）は T9 で定義し T9/将来で同名利用。`BrowserFrame`/`PhotoBand` の props は T6 定義・T7/T9/T14 で同シグネチャ使用。`content.ts` の export 名（hero/fork/trackInbound/trackRecruiting/connect/nav/logo/brand）は T3 定義・各タスクで一致参照。
- **既知の注意**: kit の font-family 実名は T2 Step4 で確定（推測禁止）。`SITE_URL`/`CONTACT_EMAIL`/`techProof`/`about`/`experience` の既存フィールドは T3 で温存・整形（落とさない）。`HreflangDiagram`/`ScoreDonut`/`ShotImage` の実ファイル所在は実装時に確認（TechProof 配下の可能性）。
