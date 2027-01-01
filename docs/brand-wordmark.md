# ブランド・ワードマーク（kipwork）

## 正本

| もの | 置き場所 |
|---|---|
| ロゴ原画（決定版・ラスタ） | `design-system/kipwork/logo/kipwork-logo-master.webp` |
| ワードマーク SVG（サイトが使う本体） | `public/brand/kipwork-wordmark.svg` — `fill="currentColor"` |
| 同・墨固定 / ブラウン固定 | `kipwork-wordmark-ink.svg` (`#2E2219`) / `kipwork-wordmark-mono.svg` (`#6B4A2A`) |
| ファビコン | `app/icon.svg` — ワードマークの `k` を紙地の角丸正方形に載せたもの |
| 配色トークン | `app/globals.css` の `:root`（仕様は `design-system/kipwork/MASTER.md`） |

原画はポスター版で、同じ語を5段階に歪ませた5行が入っている。**静止した状態でサイトに出すのは最上段（歪みのない素の字形）だけ**。
2〜4段目と5段目の手は、ヒーローのロゴアニメーションの途中にだけ現れる（`docs/superpowers/specs/2026-12-25-logo-animation-design.md`）。

## サイト側の使い方

`app/components/Wordmark.tsx` が唯一の入口。

```tsx
<Wordmark className="text-foreground" width="clamp(78px, 8vw, 104px)" />
```

- 実体は `.wordmark`（`app/globals.css`）が SVG を **CSS `mask`** で抜いた面。塗りは `currentColor` なので `text-*` でそのまま色が変わる。
- inline SVG にしないのは、パスが約 20KB あり Nav とヒーローで HTML に二重に乗るため。mask なら 1 リクエスト＋キャッシュで済む。
- 高さは `.wordmark` の `aspect-ratio: 1000 / 257.77` が決める。**SVG を再生成して viewBox が変わったら、この比も必ず合わせること。**
- mask 非対応時は面が消えるだけなので、コンポーネントは読み上げ用の隠しテキストを必ず同梱している。

使用箇所：ナビのロックアップ（`Nav.tsx`）、ヒーローの静止ロゴ（`HeroSequence.tsx` の `.hero-mark`）。

### ヒーローだけの例外：灯りのともった i

ヒーローでは、i の点が灯りの色（`--ember`）になり、周りの紙が明るくなる（`--ember-glow`）。**他の場所のロゴは一色のまま**にする（動画のエンドカードを除く）。

- ふだん見えるのは canvas の描画（`app/components/logo-motion/`）。描けない環境では、同じ位置に重ねた `.hero-mark` の静止ロゴが見える。
- 静止ロゴの点は、墨の点を覆う楕円（`.hero-dot`）。中心はロゴの左から 20.54%、上から 13.57%、傾き −21.8度。

### 動画のエンドカードとサウンドロゴ

動画の最後に付ける 5.7 秒のカード。ヒーローと同じ描画なので、i の点に灯りの色が付くもう1つの例外になる。文字は `kipwork.jp` だけにして、仕事の動画にも個人の動画にも使えるようにしている。

```bash
scripts/add-endcard.mjs 動画.mp4   # 同じ場所に「動画_endcard.mp4」を作る。元の動画は変えない
scripts/build-endcard.mjs          # design-system/kipwork/endcard/ の素材を作り直す
```

- 素材：`kipwork-endcard-16x9.mp4`・`kipwork-endcard-9x16.mp4`（音入り、60fps）、`kipwork-soundlogo.wav`（音だけ）。CapCut などに置いて使う。
- 絵の正本はヒーロー（`app/components/logo-motion/`）、音は `scripts/endcard/sound.mjs`。時間はどちらも `timeline.ts` の `T` に従う。ヒーローを変えたら素材も作り直す。
- 音は計算で作っているので、音源の権利はかからない。
- 必要なもの：Google Chrome、ffmpeg、Node 22.18 以上。

## 再生成

potrace は使わない（依存を増やさないため）。トレーサは Pillow だけで動く自前実装。

```bash
python3 scripts/trace-wordmark.py design-system/kipwork/logo/kipwork-logo-master.webp /tmp/kipwork.svg
```

処理の流れ：ガウシアンぼかし＋2値化 → 連結成分ラベリング → 最上段のグリフだけ残す → Moore 近傍で輪郭追跡 → 移動平均で紙目のギザつきを除去 → RDP で間引き → Catmull-Rom を3次ベジェに変換 → `fill-rule="evenodd"` の単一パスに出力。

主なパラメータ（スクリプト冒頭の定数）：

| 定数 | 値 | 効き方 |
|---|---|---|
| `CROP` | `(0, 50, 1600, 470)` | 原画の最上段を囲む矩形 |
| `ROW1_MAX_TOP` | `350` | これより下から始まる成分は2段目とみなし捨てる |
| `SMOOTH_WIN` / `SMOOTH_PASSES` | `7` / `2` | 大きくすると滑らかだが角が丸まる |
| `RDP_EPS` | `0.7` | 大きくするとノード数が減り、形が痩せる |

現行の出力：リング 10（グリフ8＋`p`/`o` のカウンター2）、ノード 575、約 20KB（gzip 約 8.3KB）。

### ロゴアニメーションの形データ

ワードマーク SVG か原画を変えたら、アニメーション用の形データも作り直す。

```bash
pip install numpy pillow scipy
python3 scripts/build-logo-fields.py app/components/logo-motion/fields.webp
```

表示された値が `app/components/logo-motion/timeline.ts` の `SHAPE` と違っていたら、`SHAPE` を直して `npm test` を実行する。

### 精度の確認

スクリプトは `<出力名>_mask.png` にトレース元の2値マスクも書き出す。これと出力SVGのラスタライズ結果を重ねて不一致ピクセルを数えると、現行設定で **インク面積の約 1.35%**（ほぼ輪郭1px分の差）。設定を変えたらこの値が悪化していないか見ること。

## やらないこと

- ワードマークを**フォントで組み直さない**。以前はヒーローで Fraunces を使っていたが、ロゴとは別の字形になるため廃止した。Latin のディスプレイ書体はもう読み込んでいない。
- 原画の2〜5段目（歪み版）を、静止した状態でサイトに出さない。例外はヒーローのロゴアニメーションの途中だけで、最後は必ず最上段で止める。
- ヒーローと動画のエンドカード以外で、i の点に色を付けない。
- 原画にある紙のざらつき（グレイン）はパスに焼き込まない。質感が要るなら背景側で別レイヤとして足す。
