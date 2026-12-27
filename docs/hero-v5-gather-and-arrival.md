# kipwork.jp ヒーロー再設計 — 統合設計書 v5「Gather & Arrival」

> **旧版（2026-12-27 廃止）。** 今のヒーローは `docs/superpowers/specs/2026-12-25-logo-animation-design.md` に従う。下の「WebGL は入れない」も効力を持たない。

担当: リード・デザイナー兼エンジニア / 対象: Kip（藤田）/ 形式: 考察 → 計画書 → 実装プロンプト
根拠: 実コード全行読込（`HeroSequence.tsx` 443行 / `heroContent.ts` 152行 / `globals.css` 327行）＋ locked identity（`~/Downloads/kipwork-identity-v1.html` 869行）＋ 専門4レンズ（モーション/ブランド/フロント実装/参照）＋ 敵対的レビュー1本。行番号は実ファイル準拠。

> **設計の一行サマリ:** いまのヒーローは「**発散して、散らかったまま止まる**」設計。あなたの構想は「**収束して、Kipworkに生まれ変わって終わる**」設計。両者は鏡像です。**ごちゃごちゃは"演出の途中"なら許される——最後に"無＋ブランド"へ解決するなら。** この反転が改修の核。

---

## 【0. 着手前に1つだけ確定が必要な分岐】（ブロッカー）

実装前に**あなたしか答えを出せない問いが1つ**ある。コードに2つのブランド世界が併存している（両方とも実在を確認済み）:

- **v4実装**（`globals.css` L4–18）= 背景クリーム `#FCFBF8` / アクセント=ウォルナット `#6B5A48` / 見出し=明朝。
- **locked identity**（`~/Downloads/kipwork-identity-v1.html`・"Decisions locked"）= 墨 `#1a1814` / 朱 `#8b2820` / 生成り `#f4ede1` / Fraunces / 判子（朱の角印・-2°傾き）/ 確定タグライン "Hospitality web, by someone who's worked the front desk."

| | **Track A（推奨・低リスク）** | **Track B（ブランド統合）** |
|---|---|---|
| 中身 | v4のクリーム×ウォルナットを**維持**して収束→出現に作り替え | locked identity（墨/朱/生成り・Fraunces・判子）へ寄せる |
| ブランド出現 | 「Kipwork」ワードマーク（**Fraunces**）+ ウォルナット下線 | 朱の判子が「ポンッ」と着地 → Fraunces "kipwork" |
| 利点 | 他セクションと色が揃う・即着手・最小リスク | 判子＝承認/署名で意味が一発・最高の高級感 |
| リスク | 判子ほどの即伝達は無い | **サイト全体の再配色とセット**で判断が必要 |

**本書の既定は Track A**（ヒーロー単体完結・サイト全体を巻き込まない）。Track B 差分は §末尾に明記。**この1問だけ先に決めてください。**

---

## 【1. 考察 / Professional diagnosis】

なぜ現ヒーローは失敗しているか（motion-design / brand の語彙で）。

1. **根本原因＝矢印が逆。意図と構造が鏡像。** `heroComet`（`globals.css` L128–133）は `stroke-dashoffset 1→-0.12`、幾何は `buildNodes` で **dock(中心)→label(外周)**（`HeroSequence.tsx` L229–241）。コメットは**中心から外へ発散**する。作品で最も重要な運動ベクトルが意図と真逆。

2. **恒久の最終状態が「散らかり」そのもの。** `.hero-done`（L270–281）は102ラベル＋見出しを**永久ピン留め**。Kipwork出現のコードはDOM/CSSに**存在しない**。高級イントロは最後の600msが全て——ここは最後のフレームが「テクスチャ・ノイズ」で終わる。「ごちゃごちゃ」は事故ではなく**設計された終着点**。

3. **焦点が無い＝同時に動く要素が多すぎる。** ピーク（~600–1400ms）で base描画＋コメット＋ブルーム＋ラベル点灯が102セルで一斉発火（L116–120,166）。生きたSVGノードが300超。「一度に主役は1つ」を満たすビートが皆無。

4. **サブテキスト＝意味を成さない極小テクスチャ（あなたの実クレーム）。** `clamp(9px,0.8vw,11.5px)` / `#6B6B6B` / `opacity 0.55`（L155–157, L64）。`reach/connect/visit` の3動線ゾーニング（`conceptFor` L211–218）は**視聴者に知覚不能**。言語でなく視覚ノイズ。「世界中から選ばれる」が刺さらないのは、「世界」がノイズに見えるから。

5. **PCB直交配線は「テック/基板」であって高級感ではない。** `buildPath`（L94–117・丸角R=8）の直角トレース＋「コメット」は回路基板の語彙。高級語彙は有機的・暖かい・手の速度。メタファーがブランドと喧嘩。

6. **ブランド変身ビートが皆無。** 見出しは `heroHead`（L202–205）で一度フェードして「恒久」。あなたの8ステップのうち **Step 2(点火)・5(光の収集)・6(吸い込み)・7(Kipwork出現)** がコード上に1つも無い。作品はクライマックスの**手前で終わっている**。

7. **ペーシングが平坦。** すべて 0.34–0.56s・ほぼ対称イーズ（`cubic-bezier(0.45,0,0.55,1)`）。加速も溜めもキレも無い。高級リビールは「呼吸」する——ゆっくり溜め、一拍の静寂、キレのある到着。

8. **CTA（最強の資産）がノイズの下に埋もれている。** 自己選別フォーク（「海外のお客様に/来てほしい」「求人に/応募が来ない」）が2.8秒のテクスチャの後にようやく出る。

> **総括（高級モーションの第一原理）:** 視覚的質量は1750ms以降**単調減少**しなければならない。「散らかりは消費されて空に解決される時だけ許される」。現状はその逆。これを反転させるだけで「忙しい」が「高級」に変わる。

---

## 【2. 計画書 / Refined animation spec — v5「Gather & Arrival」】

**設計原理:** 光は内へ流れ、最終フレームは「ほぼ空のクリーム＋Kipwork＋CTA」。全ビートで主役は1つ。**いかなる250msでもアニメ中ラベルは≤24枚**（残りは静止フィールド＝文脈であってイベントではない）。総尺 **3460ms（≤3.5s）**。

### 2-1. ビートシート（時間ms・開始0起点・全ビート整合済み）

| Beat | 時間(ms) | 画面に見えるもの | 何が動く | イージング | 高級感の要点 | 同時数 |
|---|---|---|---|---|---|---|
| **0 静寂** | 0–200 | 空のクリーム | なし | — | 沈黙で注意を獲得 | **0** |
| **1 見出し執筆** | 200–820 | 2行が浮上。L1`届けたい人に、届く。`→L2`世界中から、選ばれる。`を160ms差 | 行ごと opacity0→1 / translateY14→0 / blur4→0。**L1=200–640・L2=360–800（各440ms・820までに完全静止）** | `cubic-bezier(0.16,1,0.3,1)` | 見出しだけが主役 | **2** |
| **2 点火** | 820–1160 | 見出しに金のシーンがL→R一閃 | sheen 320ms直線 + text-shadow 0→18px(1000ms peak)→6px、scale1→1.01 | sheen linear / glow ease-out | 真鍮の燭光（LEDではない）。トリガー | **1** |
| **3 フィラメント＋フィールド** | 1160–1660 | 背後から細い線が外へ描かれ、先端到達でラベル点灯 | base線 dashoffset1→0(420ms,opacity0→0.18)＋ラベル opacity0→0.32/scale0.96→1（先端到達に同期） | 線=ease-out / ラベル=`cubic-bezier(0.16,1,0.3,1)` | **唯一の発散・だが静か**（線0.18・ラベル0.32） | **≤24/250ms** |
| **4 収集／吸い込み（★ヒーロー）** | 1660–2440 | 光がラベル→中心へ逆走し、ラベルが中心へ吸われ消える | **(a)内向き光** dashoffset0→+1（現状の逆）/accent→金/460ms(1660–2120)/外周先・到達窓~150ms　**(b)吸込** translate→中心/scale1→0.6/opacity0.32→0（**移動65–70%で0＝中心手前で消費**）/各280ms・stagger窓360ms(1800–2160start)/光に~140ms追従　**(c)見出し充電** glow6→24px・scale1→1.03 | 光=ease-out / 吸込=`cubic-bezier(0.7,0,0.84,0)`（ease-IN＝真空） | 全要素が**退場中**＝質量毎フレーム減 | 退場中 |
| **5 吸収＋沈黙** | 2440–2700 | 見出しが一度膨張→崩壊。60msの空 | glow24→0/scale1.03→0.97/opacity1→0/blur0→8px（**200ms:2440–2640**）→**沈黙60ms:2640–2700** | ease-in | 「全部吸収」の溜め | **1→0** |
| **6 ブランド到着** | 2700–3180 | 中心に「Kipwork」が結実 | `.hero-brand` opacity0→1/scale0.92→1/blur6→0(60%で消) ＋金sheen L→R 320ms→無地ウォルナット`#6B5A48`定着。直下に小タグライン0.55 | `cubic-bezier(0.16,1,0.3,1)` | **Kipworkだけ。Fraunces** | **1(+タグ1)** |
| **7 CTA** | 3180–3460 | CTA2本がブランド下に上昇 | opacity0→1/translateY10→0、primary先・90ms差。**ここでunlockScroll()** | `cubic-bezier(0.22,1,0.36,1)` | 自己選別フォーク | **2** |

**最終静止（3460ms→∞）:** クリーム地・中央「Kipwork」・小タグライン・2 CTA のみ。ラベル0・線0・モーション0・ループ0。画面の約90%が空。

**整合チェック（敵対レビュー反映済み）:** Beat1各行≤440msで点火(820)前に静止／Beat4の最終吸込は1800+360+280=**2440で閉じる**／Beat5は200ms崩壊+60ms沈黙=**260msがBeat6(2700)前に収まる**／総尺**3460ms**・スクロール解除3180ms。

### 2-2. サブテキストの決定（「小さすぎ／意味不明」への直接回答）

- **本数: 102 → 40（デスクトップ）/ ≤20（モバイル）。** 13×10格子は維持し**内側2リング＋外周まばら**に。102はノイズ、40は「多くの言語」に読める。
- **最小サイズ引き上げ: `clamp(9px,0.8vw,11.5px)` → `clamp(11px,1vw,14px)`。** 安静 opacity 0.32 → 光通過時に瞬間 0.85 → 消費されて0。**0.5秒だけ「他言語の語」として読める**ことが収束のエモーション（「世界があなたに集まる」）の必須条件。**速くしすぎ/薄くしすぎは"意味不明テクスチャ"へ逆戻り＝非交渉項目。**
- **3動線（届く/つながる/きてくれる）の可視化はしない。** 知覚不能なゾーニングは費用対効果ゼロ。`concept` フィールドは決定的SSRのため**残すが、視覚特徴量としては捨てる**。意味は「同じ約束＝届く／Reach／닿는다／送達…が多言語で四方から中心へ集まる」という**収束の絵そのもの**で伝える。
- **中心の山積み防止（敵対レビュー指摘）:** ラベルは移動の**65–70%地点で opacity 0**に達し、中心の手前で消費される（literal中心に40枚が積もらない）。

### 2-3. Kipwork ブランドリビール

- **ワードマークは Fraunces で組む（Track A でも）。** ※敵対レビュー指摘: Latinワードマークを明朝（source-han-serif）で出すと**フォールバックLatin字形＝拡大した本文に見える**。クライマックスが安っぽくなる。Fraunces はlocked identityの確定ディスプレイ書体——ワードマーク1語だけ読み込めば低コストで、A/Bを橋渡しする。
- **演出:** `blur-in + scale-up-to-1 + 金sheen 1スイープ` → その後**完全静止**、最終色は無地ウォルナット `#6B5A48`。
- **見出し→Kipworkの置換:** 真の字形モーフではなく、**同一中心ボックスに重ねた2要素のblur-cross-dissolve**（`.hero-central`退場 / `.hero-brand`入場・120msオーバーラップ）。両方 `position:absolute`・transform専用で **CLS=0**。
- **タグライン（可視・推奨＝中立）:** **「現場を知る人がつくるWeb。」** を `opacity 0.55` で小さく直下に。※CTAが既に inbound/recruiting に二分するため、ブランドのタグラインは**ホテルに寄せず中立**が良い（「現場を知る、ホテルのためのWeb。」だと求人事業を切り捨てて見える——要あなた判断）。EN locked tagline "Hospitality web, by someone who's worked the front desk." は **sr-only / footer** に温存。

### 2-4. 最終静止状態（4経路すべての終着点）

クリーム地に **Kipwork（Fraunces）+ 小タグライン + 2 CTA** のみ。これが `.hero-done`・reduced-motion・再訪(sessionStorage)・`scripting:none` の**4経路すべての終着点**（旧グリッドではない）。隠し `<h1 class="sr-only">`（L342–344）は**逐語保持**。

### 2-5. 技術アプローチ（選定と理由）

**結論: 現行の CSS @keyframes + SVG を「進化」させる。GSAP/Framer/canvas/WebGL は入れない。**

現行は既に**決定的タイムラインエンジン**（`.is-playing`/`.hero-done` ゲート、per-element `--cd`/`--ld` 遅延、rAF非依存の `.hero-done` ピン留め、3フォールバック）。全アニメが `transform`/`opacity`/`stroke-dashoffset`（コンポジタ専用）で既に60fps。8ステップは**同じプリミティブの再振付＋新DOM2ノード**であって技術交換ではない。ライブラリは~50–120KB＋hydration境界を足すだけ。

実装手段の要点:

- **吸い込み（N枚を60fps）:** ラベルは `left/top` が**percent絶対配置**（L402–403）。**これは絶対にアニメしない**（毎フレームlayout×40でジャンク）。`buildNodes` で中心(50/50)への%デルタ `--dx=(500-cx)/10` `--dy=(500-cy)/10` と吸込遅延 `--sd`（外周先）を span に事前付与。新keyframe `heroGather` で `transform: translate(calc(-50% + var(--dx)*1%), calc(-50% + var(--dy)*1%)) scale(0.6)`。**transform/opacityのみ。**
- **blur方針（敵対レビュー指摘＝all-or-none）:** **ラベルの吸込みは blur を一切かけない**（40枚中3枚だけblurは不整合な滲み）。blurは**見出し崩壊（Beat5）とブランド入場（Beat6）の数要素のみ**に限定（同時≤3）。
- **見出し→Kipworkモーフ:** 同一中心ボックスの2要素 crossfade（`.hero-central` opacity1→0+scale1→0.92 / `.hero-brand` opacity0→1+scale0.92→1、120msオーバーラップ）。両方 `position:absolute`・transform専用で **CLS=0**。
- **線が中心へ供給:** `buildNodes` の `pts` を `label→dock` に**反転**して `buildPath`（推奨・幾何反転）。または `heroComet` を `dashoffset 0→1`/`animation-direction:reverse`。**到達ウィンドウを~150ms に圧縮**し「収集」に見せる（広いと内向き点滅＝スクリーンセーバーに見える＝load-bearing）。
- **金の視認性（敵対レビュー指摘）:** 旅する sheen は **`#B8935A`・peak alpha ~0.55**（薄暗いノートPCでも見える下限）。安静グローは控えめ `0 0 6px rgba(184,147,90,0.35)`。白・ネオンは禁止。
- **will-change 衛生:** 現行 `.is-playing` スコープ（L142–147・done でクラス除去→自動解放）を踏襲。吸込中だけ `.is-gathering` をラベルに付け、done で外す。**安静時の40ノードに will-change を残さない。**
- **SEO/LCP/CLS（敵対レビュー反映）:** `<h1 class="sr-only">` 逐語温存（真のSEOアンカー・装飾層は `aria-hidden`）。**LCPは可視見出し（Beat1で~820msに実描画される大きな文字）が取る想定＝~0.8–1.0sで高速**。「後で消える」要素でもLCPは描画時点で確定するため問題なし。`.hero-brand` は**SSRマークアップに opacity:0・実寸でレンダ**（遅延マウント禁止＝CLS/遅延LCP回避）。`.hero-central` のボックス高を先に確保。Lighthouseでどの要素がLCPか実測すること。

### 2-6. リスク表

| リスク | 影響 | 緩和策 |
|---|---|---|
| **パレット衝突未決**（§0） | Track取り違えで全作り直し | **着手前にA/Bを確定。** 既定A。 |
| Beat4の4アニメ重畳のタイミングが甘いと別箇所で「ごちゃごちゃ」再発 | 中核クレーム再燃 | 全要素**退場中＝質量単調減**を厳守＋ラベルは中心手前で消費。重畳チューニング時間を確保 |
| **中心の山積み**（40枚が一点に集中） | 中心に新たな密集 | ラベルは移動65–70%で opacity0。literal中心に積まない |
| `filter:blur` を40ラベル同時 | フレーム落ち | ラベル吸込は blur 無し。blurは崩壊/入場の≤3要素のみ |
| 光が中心到達**後**にラベル消失（因果破綻） | 「光がラベルを引く」読み崩壊 | 吸込を内向き光に150–250ms追従 |
| 内向き光の到達ウィンドウが広い | 内向き点滅＝スクリーンセーバー | 到達を~150msに圧縮（外周先・内周後で同時着） |
| 金グロー白寄り/低alpha | 安っぽい or 見えない | sheen `#B8935A`・peak alpha~0.55。暗い画面で実機確認 |
| **見出しコピーの不一致** | 可視H1とSEO h1がズレる | 可視L1は `CENTRAL_LINES[0]=「届けたい人に、届く。」` と**逐語一致**を厳守。変えるなら両方を同一コミットで |
| 3460msスクロールロックが初回操作をゲート | 直帰増の可能性 | スキップ温存・再訪 sessionStorage 高速路温存・**解除は3180ms**。直帰高なら3.0s版 |
| `scripting:none` で `.hero-brand` 不可視 | 静的HTML閲覧者が空画面 | フォールバックの**ソース順＋特異性**で `.hero-brand{opacity:1}` を `!important` 無しで勝たせる。JS無効で実測 |
| ラベル40に削る→SEO低下を懸念されがち | （誤解） | SEOは sr-only h1 に在る（装飾ラベルではない）。削っても無影響 |

### 2-7. 段階ビルド順（小さく検証可能に）

1. **フォールバック先反転（最優先・単独で価値）:** `.hero-done`/reduced-motion/`scripting:none` を**新ブランド静止状態**へ。`.hero-brand`（Kipwork+タグライン）を SSR に opacity:0 で追加し `.hero-done` で可視化。→ この時点で「散らかりが終着点」問題が消える。reduced-motion とJS無効で確認。
2. **コメット反転:** `buildNodes` の `pts` を `label→dock` に反転。光が中心へ向かうのを目視。
3. **ラベル間引き＋増サイズ:** 40/20へ、`clamp(11px,1vw,14px)`、安静0.32。
4. **吸い込み実装:** `--dx/--dy/--sd` 事前計算 + `heroGather` + `.is-gathering`。transform専用・中心手前消費を厳守。
5. **見出し点火＋崩壊＋ブランド出現:** `heroHeadIgnite`/`heroHeadCollapse`/`heroBrand` + 金sheen。Beat2,5,6を接続。Fraunces読込。
6. **タイミング統合:** `DONE_MS/WATCHDOG_MS`＋setTimeoutフェーズ機を更新（下記定数）。到達窓圧縮・因果追従を反復チューニング。
7. **検証:** §3受け入れ基準（a11y/SEO/perf）を全通過。

---

## 【3. 実装プロンプト / Implementation prompt（新規セッションへ丸ごと貼付）】

> 以下をそのまま新しいビルドセッションに渡せます。前提知識ゼロで自己完結。**Track A（クリーム×ウォルナット維持）を既定**で記述。

```
あなたは Next.js App Router(クライアントコンポーネント) + 純CSS @keyframes のフロントエンドエンジニアです。
kipwork.jp ポートフォリオのヒーローアニメ（v4「Walnut PCB Convergence」）を、収束→ブランド出現する
v5「Gather & Arrival」へ作り替えてください。新依存（GSAP/Framer/canvas/WebGL）は追加しないこと。

# 対象ファイル（絶対パス）
- /Users/apple/Documents/Claude/Projects/kipwork/kipwork-portfolio/app/components/HeroSequence.tsx
- /Users/apple/Documents/Claude/Projects/kipwork/kipwork-portfolio/app/components/heroContent.ts
- /Users/apple/Documents/Claude/Projects/kipwork/kipwork-portfolio/app/globals.css
※ コードを書く前に Skill(nextjs) と Skill(react-best-practices) を実行し最新APIを確認すること
  （このリポは新しめのNext.jsで破壊的変更あり）。

# 現状の核心的欠陥（必ず反転する）
1. heroComet(globals.css L128-133)は dashoffset 1→-0.12、パス幾何は dock(中心)→label(外周)。
   光が中心から外へ「発散」。意図は逆＝光は外周から中心へ「収束」。
2. .hero-done(L270-281)が102ラベル/見出しを永久ピン留め＝散らかりが完成形。Kipwork出現が皆無。
3. ラベルは clamp(9px,0.8vw,11.5px)/#6B6B6B/opacity0.55＝意味不明な極小テクスチャ。
4. reduced-motion(L284-291)/scripting:none(L294-301)の終着点も旧グリッド。

# 目標：8ステップの収束ストーリー（総尺3460ms ≤ 3.5s。全ビート整合済み）
各ビートで主役は1つ。いかなる250msでもアニメ中ラベルは≤24枚。視覚質量は1750ms以降「単調減少」。
Beat0  0-200    : 空のクリーム（静寂）。何も動かさない。
Beat1  200-820  : 見出し2行が浮上。L1「届けたい人に、届く。」→L2「世界中から、選ばれる。」160ms差。
                  各行 opacity0→1 / translateY14px→0 / blur4px→0、cubic-bezier(0.16,1,0.3,1)。
                  ★per-line durationは≤440ms（L1=200-640・L2=360-800）。点火(820)前に必ず完全静止。
                  ★コピーは heroContent.ts の CENTRAL_LINES と逐語一致させること（現状=「届けたい人に、届く。」
                    「世界中から、選ばれる。」）。可視見出しと sr-only h1(L342-344)を絶対にズラさない。
Beat2  820-1160 : 見出しに金のsheenがL→R(320ms,linear)、text-shadow 0→18px を1000msでピーク→6pxへ、scale1→1.01。
                  色は #B8935A、peak alpha≤0.55。白・ネオン禁止。
Beat3  1160-1660: 見出し背後からフィラメント(直線/緩曲線)が外へ描かれ(dashoffset1→0,420ms,opacity0→0.18)、
                  先端到達と同期して各ラベルが opacity0→0.32 / scale0.96→1 で出現。
                  唯一の発散・かつ静か。外周ラベルを遅らせ ≤24枚/250ms を厳守。ラベルにblurは不可。
Beat4  1660-2440: ★ヒーロービート＝収集/吸い込み。3つを同期：
                  (a)内向き光: 各フィラメント上の明るいダッシュが label→center へ。dashoffset 0→+1（現状の逆）。
                     accent→金。460ms(1660-2120) ease-out。外周先・内周後で中心に同時到達(到達窓~150ms)。
                  (b)ラベル吸込: 光が去った後、各ラベルが中心へ。
                     transform: translate(calc(-50% + var(--dx)*1%), calc(-50% + var(--dy)*1%)) scale(0.6)、
                     opacity0.32→0（移動65-70%地点で0＝中心手前で消費・山積み防止）、12%で0.85へ瞬間点火。
                     各 suck duration=280ms、stagger窓=360ms(開始1800-2160)→最後は2440で閉じる。
                     ease=cubic-bezier(0.7,0,0.84,0)（ease-IN=真空）。★ラベルにblurはかけない（transform/opacityのみ）。
                     吸込は内向き光に~140ms追従させ「光がラベルを引く」因果を保つ。
                  (c)見出し充電: text-shadow 6→24px(金)・scale1→1.03。
Beat5  2440-2700: 吸収フラッシュ。見出しが glow24→0/scale1.03→0.97/opacity1→0/blur0→8px を
                  200ms(2440-2640) ease-inで。その後60ms(2640-2700)だけ空のクリーム（沈黙）。
Beat6  2700-3180: Kipwork到着。.hero-brand を opacity0→1/scale0.92→1/blur6→0(60%で消)、cubic-bezier(0.16,1,0.3,1)。
                  +金sheen L→R 320ms→無地ウォルナット#6B5A48に定着。
                  ★ワードマークは Fraunces で組む（明朝でLatinを出すと拡大本文に見える＝climaxが安っぽい）。
                  直下に小タグライン「現場を知る人がつくるWeb。」を opacity0.55 でフェードイン。
Beat7  3180-3460: CTA 2本がブランド下に上昇。opacity0→1/translateY10px→0、primary先・90ms差、
                  cubic-bezier(0.22,1,0.36,1)。★ここで unlockScroll()。

# サブテキスト仕様
- ラベル本数 102→40(デスクトップ)/≤20(モバイル)。13×10格子は維持、内側2リング＋外周まばら。
  モバイル(MOBILE_CFG: cols0-5,rows3-7 KO)は決定的ルールで30→≤20に間引く（例: rank偶数のみ採用）。
- font-size を clamp(11px,1vw,14px) に増。安静opacity 0.32、光通過時0.85、その後0へ消費。
- 3動線(reach/connect/visit)ゾーニングは「視覚特徴量としては廃止」。concept は決定的SSRのため残してよいが
  可視ゾーニングはしない。意味は収束の絵で伝える。

# ブランドリビール
- 「Kipwork」ワードマークは Fraunces（ワードマーク用に1ウェイト読込）。
  blur-in + scale-up-to-1 + 金sheen 1スイープ→無地ウォルナット#6B5A48 定着。スイープ後は完全静止。
- 見出し→Kipworkは「真モーフ」ではなく同一中心ボックスの2要素 blur-cross-dissolve
  (.hero-central 退場 / .hero-brand 入場・120msオーバーラップ)。両方 position:absolute・transform専用で CLS=0。
- 可視タグライン=JA「現場を知る人がつくるWeb。」(opacity0.55・中立)。
  EN「Hospitality web, by someone who's worked the front desk.」は sr-only h1 / footer に温存。

# 技術要件（厳守）
- 純CSS @keyframes カスケード＋SVGを維持。GSAP/Framer/canvas/WebGL 追加禁止。
- 吸い込みは transform/opacity のみ。ラベルの left/top(percent絶対配置 L402-403)は絶対にアニメしない。
  buildNodes で中心への%デルタ --dx=(500-cx)/10, --dy=(500-cy)/10 と吸込遅延 --sd(外周先) を事前計算し span に付与。
  ★--dx/--dy は「アクティブな cfg」(desktop/mobileで異なる)から算出すること。desktop幾何のハードコード禁止。
- 線の中心供給は buildNodes の pts を label→dock に反転して buildPath（推奨）、または heroComet を
  dashoffset 0→1 / animation-direction:reverse。到達窓を~150msに圧縮。
- blur は高コスト＝all-or-none。ラベル吸込は blur 無し。blurは見出し崩壊(Beat5)とブランド入場(Beat6)の≤3要素のみ。
- will-change衛生: 既存 .is-playing スコープ(L142-147,done でクラス除去→自動解放)を踏襲。
  吸込中だけ .is-gathering をラベルに付け、done で外す。安静時の40ノードに will-change を残さない。
- 新DOMノード: .hero-brand（Kipwork+タグライン）を SSRマークアップに opacity:0・実寸でレンダ
  （遅延マウント禁止＝CLS/遅延LCP回避）。aria-hidden 付与。.hero-central のボックス高を先に確保。
- ★タイマー定数を必ず更新: HeroSequence.tsx L62-63 を DONE_MS=3460 / WATCHDOG_MS=4800 に。
  setTimeoutフェーズ機を ignite@820 / filaments(.is-playing)@即時 / gather(.is-gathering)@1660 /
  done(.hero-done)@3460 を駆動。unlockScroll() は Beat7開始=3180ms の専用タイマーで（finish()内ではなく前倒し）。
  既存 finish()/watchdog/visibilitychange 終了路は維持し、終着が必ずブランド状態(.hero-done)に着くこと。
- ★CTA出現タイミングは globals.css だけでなく HeroSequence.tsx L428 のインライン --cta-d も変更必須:
  `${2.3 + i * 0.08}s` → `${3.18 + i * 0.09}s`。CSSのみ変更だと2.3sで吸込みに重なり再クラッタ化する。
- パレット: 背景#FCFBF8 / accent ウォルナット#6B5A48 / 金#B8935A(peak alpha≤0.55・白/ネオン禁止) / 文字#1F1F1F。
  CTAはシャープ角(border-radius:0)維持。見出しは明朝、ワードマークのみ Fraunces。

# .hero-done / フォールバックの新終着点（=ブランド・グリッドではない）
globals.css L270-281, L284-291(reduced-motion), L294-301(scripting:none) を全面書換え。共通：
  .hero-label, .hero-base, .hero-pulse, .hero-bloom, .hero-central { opacity:0 !important; animation:none !important; }
  .hero-brand { opacity:1 !important; transform:translate(-50%,-50%) scale(1) !important; animation:none !important; }
  .hero-cta { opacity:1 !important; transform:none !important; animation:none !important; }
★scripting:none は !important 無しで同ターゲット。base .hero-brand{opacity:0} に「ソース順で後・特異性同等以上」で
  勝たせること（順序を間違えるとJS無効で空画面）。JS無効で実機確認すること。
再訪(sessionStorage heroSeen)は setDone(true)即時(L288-291)なので .hero-done を直せば自動修正される。

# 絶対に壊さない制約
- <h1 class="sr-only">(HeroSequence.tsx L342-344)は逐語温存。装飾層は aria-hidden。
- 可視見出しL1/L2は CENTRAL_LINES と逐語一致（sr-only h1 とズラさない）。
- reduced-motion / 再訪(sessionStorage) / scripting:none の3フォールバック維持。終着点を全てブランド静止状態に。
- スキップボタン(hero-skip)維持。スクロールは intro 中ロック→Beat7開始(3180ms)で解除。
- 自然完了(非スキップ)時はフォーカスを自動移動しない（WCAGフォーカス管理）。スキップ時のみ firstCtaRef へ。タグラインは非フォーカス。
- 1ループ禁止・残留クラッタ禁止。最終フレームは画面の約90%が空のクリーム。

# 受け入れ基準（「完了」の定義）
[視覚] 1) 最終静止＝クリーム地+「Kipwork」(Fraunces)+小タグライン+CTA2本のみ。ラベル0・線0・モーション0。
       2) Beat4で光がラベル→中心へ収束し、ラベルが中心手前で消える（発散でない・中心に山積みしない）。
       3) 1750ms以降、各フレームの可視要素数が前フレーム以下（単調減少）。
       4) 金グローは #B8935A 系・peak alpha≤0.55、白/ネオンが一切無い・薄暗い画面でも視認可。
[a11y/SEO] 5) <h1 class="sr-only"> がフル見出しを保持（変更なし）。可視見出しと逐語一致。装飾層は aria-hidden。
       6) prefers-reduced-motion / 再訪 / scripting:none(JS無効) の3経路すべてが即ブランド静止状態を表示
          （旧グリッドが一切出ない）。各経路を実機/DevToolsで確認。
       7) 自然完了時にフォーカスが奪われない。スキップ時のみCTAへ。
[perf] 8) Chrome DevTools Performance(4x CPU throttle・モバイルプロファイル含む)で intro 中 60fps、
          16.7ms超の長フレーム無し。
       9) CLS=0（.hero-brand はSSRで opacity:0 実寸・遅延マウント無し）。LighthouseでLCP要素を実測し、
          可視見出し or .hero-brand の安定要素であることを記録（sr-onlyはLCP対象外）。
       10) will-change が安静時に残らない（done 後にラベル/線/CTAから解放）。
[一般] 11) npm run build と npm run lint がパス。ハイドレーション不一致なし（SSR=DESKTOP維持）。
       12) 総尺3460ms≤3.5s、スクロール解除はBeat7(3180ms)。スキップボタン機能。
```

---

## Track B（locked identity 統合）を選んだ場合の差分のみ

§3プロンプトに対し以下を上書き:
- パレットを **墨 `#1a1814`(背景) / 生成り `#f4ede1`(文字) / 朱 `#8b2820`(唯一の彩度アクセント)** に。ラベルは生成り色・約1/7を朱に。金sheenは朱グローに置換。
- Beat6 のブランド出現を「**朱の判子（角印・lowercase k・-2°傾き・白内枠）がポンッと着地**（scale1.08→1.0・~0.35s・朱の下グロー `0 0 16px #8b2820` を判子だけに1回）**→ Fraunces で "kipwork"**」へ。グローは判子のみ・1回（他に一切グロー無し）。
- 可視タグラインは中立JA、EN locked tagline "Hospitality web, by someone who's worked the front desk." は sr-only。
- **注意: ヒーローだけ墨/朱にするとサイト他セクションのクリーム×ウォルナットと衝突する。Track B はサイト全体の再配色とセットで判断すること。**

---

## 関連ファイル（絶対パス）

- `app/components/HeroSequence.tsx`（443行・反転対象: `buildNodes` L135–257, fallback分岐 L288–291, タイマー定数 L62–63, CTA遅延 L428, 装飾DOM L353–412, sr-only h1 L342–344・温存）
- `app/components/heroContent.ts`（152行・`NETWORK_LABELS` 102→40へ間引き, `CENTRAL_LINES` L9 逐語維持, `CTAS` L138–151 維持, `BRAND` 定数を新設）
- `app/globals.css`（327行・反転対象: `heroComet` L128–133/`heroBloom` L134–139, ラベル仕様 L151–157, `.hero-done` L270–281, reduced-motion L284–291, scripting:none L294–301）
- `~/Downloads/kipwork-identity-v1.html`（locked identity・Track B 参照元: sumi `#1a1814`/shu `#8b2820`/kinari `#f4ede1`・Fraunces・判子・locked tagline）

**最重要・要返答1点:** §0 の **Track A（クリーム×ウォルナット維持）か Track B（墨/朱/生成り＋判子へ統合）か**。これを決めてから着手すること。本書既定は最小リスクの Track A。
