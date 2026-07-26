# KIPWORK — Hero Animation Screenplay for HIGGSFIELD AI

> **Working title:** 「選ばれる、の重力」/ *Gravity of Being Chosen*
> **Branch:** `claude/higgsfield-hero-animation-1ms1fj`
> **Art direction source:** 添付リファレンス画像（warm ivory × espresso 明朝 × 多言語ワードマップ）
> **Director's role:** Senior Web Animation Designer
> **Deliverable:** Hero用モーション（Higgsfield生成の「光プレート」＋コード合成の実テキスト/ロゴを想定）

---

## 0. LOGLINE（この15秒で語る一文）

> 中央の約束「届けたい人に、届く。世界中から、選ばれる。」から光の糸が世界中へ伸び、
> それぞれの言語の「選ばれる」に着地する。やがて光は来た道を辿って中央へ還り、
> すべてが一点に収束して **KIPWORK** へと結晶する。「世界と繋がる中心＝KIPWORK」を、
> 引き伸ばし→放射→帰還→収束→結晶→解錠の6拍で体感させる。

---

## 1. 現状の3問題 → 3つの設計原則（Director's Note）

| 現状の問題 | 原因 | 本脚本での解決原則 |
|---|---|---|
| ① 周囲の言葉が小さく意味不明 | 言葉が「環境ノイズ」として散在。役割がない | **言葉は"線の終着駅"**。各線が停止した先に、読める大きさで1語ずつ着弾（burst-in）。1語=1言語の「選ばれる/届く」。意味が即伝わる |
| ② アニメが短い・構成が違う | 単発フェードで物語がない | **6拍・約15秒の起承転結**（Hold → 放射 → 帰還 → 収束 → 結晶 → 解錠）。緩急とタメで"体験"にする |
| ③ 線が言葉と繋がっていない | 線と語が別レイヤーで無関係 | **中心→線→ノード→語 を物理的に接続**。線は必ず語の直前で停止し、その停止点に語が生まれる。「接続」こそ主役 |

---

## 2. TECHNICAL SPEC

| 項目 | 値 |
|---|---|
| Aspect ratio | 16:9（デスクトップHero）／別途 9:16 モバイル版 |
| Duration | **16s**（フル）／ 12s（タイト版）／ 10s（ループ用プレート） |
| Frame rate | 24fps（シネマティック）or 30fps |
| Resolution | 4K生成 → 1080p納品（Hero背景は軽量化必須） |
| Loop | Beat 6 の状態からBeat 1へシームレス復帰可能に設計 |
| 生成方針 | **テキスト/ロゴは映像内では"光の抽象形"**として生成し、実文字はコードで合成（後述 §9） |

---

## 3. ART DIRECTION（添付画像に厳密準拠）

**Palette**（画像実測に基づく近似・実装時はトークン確定）
- 地色 / paper: `#F3EEE4`（warm ivory, matte）— ごく薄いヴィネットと紙目
- 主見出し / espresso: `#3B2D1E`（1行目「届けたい人に、届く。」）
- 副見出し / antique gold-brown: `#6B573C`（2行目「世界中から、選ばれる。」）
- 結線・微細語 / taupe: `#C9BEA8`（hairline）〜 `#B4A88F`（faint words）
- 光 / warm gold: `#E8C98B` → コア発光 `#FFF4DC`
- CTA塗り / mocha: `#5C4A33`（cream文字）

**Type feel:** 高コントラストの明朝（Mincho / Didone系のセリフ）。上品・editorial・"quiet luxury"。
**Texture:** 印刷紙のような微粒子グレイン、極浅い被写界深度、macro bokeh。
**Light:** ネオン厳禁。**温かい金色のvolumetric light**のみ。ロウソク〜朝日の色温度。
**Mood refs:** Aesop × Kinfolk × 星図(constellation) × 回路図(PCB routing)。calm → awe → resolve。

---

## 4. SOUND DESIGN（Kling等 audio対応モデル使用時）

- **Bed:** 低く広がるwarm ambient pad（無音に近い緊張）
- **Beat 2:** 線が伸びるたび、細い"shimmer/tick"がステレオに散る（着弾でsoft pluck）
- **Beat 4:** 帰還の上昇スワイプ（reverse swell、中心へパン集約）
- **Beat 5:** ロゴ結晶で **単発の澄んだchime**（resonant bell、少しのbloom）
- **Beat 6:** ボタン出現で **soft "unlock" click** → padが安定して定常へ

---

## 5. MOTION LANGUAGE（イージング語彙）

- 線の描画: `expo.out`（一気に伸びて終端で急減速＝"止まった先"を強調）
- 語の着弾: `back.out(1.6)`（わずかなオーバーシュートで"バッ"と現れる）
- 帰還/収束: `power3.in`（磁力に吸われるように加速して中心へ）
- ロゴ結晶: `spring(settle)`（一瞬のバウンドの後、凛と静止）
- 全体呼吸: 中心は常に微かに脈動（±1〜2%スケール、breathing）

---

## 6. THE SCREENPLAY — 6拍構成（Shot List）

### BEAT 0 — 無 → 呼吸（0.0–0.8s）｜*header非表示*
- **画面:** 真っ新なアイボリー地がふわりと明度を得る。ヘッダー/ナビは無し。紙目の微粒子だけが呼吸。
- **カメラ:** ごく緩いpush-in（1.00→1.02）。
- **狙い:** 「まだ何も始まっていない」静寂。ユーザーの視線を中央へ誘導。

### BEAT 1 — 中心の約束（0.8–3.5s）｜*大きな見出し*
- **画面:** 画面中央に**大きく**、濃い明朝で
  「**届けたい人に、届く。／世界中から、選ばれる。**」がインクの滲み（ink-bleed mask）で1文字ずつ立ち上がる。2行目はgold-brownで温度差。
- **カメラ:** 静止＋微呼吸。文字が結んだ瞬間に極僅かなscale-settle。
- **光:** 見出しの内側に淡い金の内照。ここが物語の"重力源"。

### BEAT 2 — 放射と着弾（3.5–7.0s）｜*問題①③を解決*
- **画面:** 見出しの各文字から、**細いhairlineの光糸が数十本、直角に折れる回路状のルート**で四方へ射出。
  各糸は`expo.out`で伸び、散在するノードで**ピタッと停止**。停止した瞬間、その先に
  **各言語の"選ばれる/届く"が1語ずつ、読める大きさでburst-in**（英/한국어/中文/繁體/ไทย/العربية/Русский/हिन्दी/Español…）。
  中心→線→ノード→語 が視覚的に一本で繋がる。着弾は時間差でカスケード＝「バーーーっ」。
- **カメラ:** ゆっくりparallax pan（層が奥行きで分離）。
- **光:** 糸の先端が進むほど金に灯る。

### BEAT 3 — 満点の一瞬（7.0–9.0s）｜*タメ*
- **画面:** 星図が完成。全ノード先端が同時に**warm goldで一拍パルス**。語が呼吸する。
- **狙い:** 放射の頂点で一度"止める"。次の帰還を際立たせる静。

### BEAT 4 — 光の帰還（9.0–12.0s）｜*通ってきた線に光を返す*
- **画面:** 反転。各語から**来た線を逆走して光が中心へ還る**（電流が源へ戻るように）。語は光を吸われて静かに減光。
  エネルギーが見出しへ集中し、見出しが白熱コアへと増光。
- **カメラ:** 全レイヤーが中心へslow zoom集約。
- **音:** reverse swell、中央へパン。

### BEAT 5 — 結晶（12.0–14.5s）｜*KIPWORKへ変身*
- **画面:** 吸い込まれた光＋見出しが**一点に潰れて眩い点**になり、次の瞬間bloomで外へ開いて
  ワードマーク「**KIPWORK**」に**解像**。cream地にbrownのロゴ、金のrim-lightがすっと収まりcrispへ。粒子が沈殿。
- **カメラ:** 微小pull-back（点→ロゴの"引き"）。
- **音:** 澄んだchime＋僅かなbloom。

### BEAT 6 — 解錠（14.5–16.0s）｜*ボタン出現＋header復帰*
- **画面:** ロゴ下に**判断カード/主CTA**（「海外のお客様に来てほしい」/「求人に応募が来ない」 or 主ボタン）がfade-and-riseで着地。
  同時に上部の**header/navが静かにフェードイン**。全体が定常＝操作可能状態へ。
- **音:** soft unlock click → padが安定。
- **ループ:** この状態からBeat 1へ戻せるよう、地色と光量を初期値へ整える。

---

## 7. MASTER PROMPT（Higgsfieldに貼る英語・1ブロック）

> 生成では**テキストは"光の抽象形"**として扱う（正確なCJK/ロゴは描かせない）。文字はコードで合成する前提。

```
Cinematic hero motion graphics on a warm ivory paper field (#F3EEE4) with fine
film grain and a soft vignette. A luminous warm-gold core glows at the center of
frame. From the core, dozens of ultra-thin hairline light threads shoot outward
along elegant right-angle circuit-board routes, decelerating sharply and stopping
at scattered nodes across the field; at each stop a small warm glyph-like light
form blooms into place in a staggered cascade. Hold on the completed constellation
as every node tip pulses once in unison. Then reverse: light travels back inward
along every thread toward the center, the nodes dimming as their light drains to
the core, energy concentrating into a brilliant incandescent point. The point
collapses, then blooms outward and resolves into a single clean glowing wordmark
of warm brown light on ivory, a soft gold rim-light settling to crisp. Volumetric
warm-gold lighting only, shallow depth of field, macro bokeh, quiet-luxury
editorial restraint (Aesop / Kinfolk mood), premium high-end 2.5D motion design,
subtle parallax, gentle push-in then pull-back, 24fps, 4K, seamless and refined.
Color palette: warm ivory, espresso brown (#3B2D1E), antique gold-brown (#6B573C),
warm gold light (#E8C98B → #FFF4DC). No neon, no clutter, elegant and calm.
```

**Camera keywords（必要なら追記）:** `slow push-in`, `parallax pan`, `converge zoom to center`, `micro pull-back on reveal`.

---

## 8. NEGATIVE PROMPT

```
gibberish text, warped letters, unreadable characters, misspelled words, random
alphabets, ugly typography, watermark, logo artifacts, neon colors, RGB, cyberpunk,
harsh contrast, cluttered, busy, chaotic, low quality, blurry, jitter, flicker,
morphing faces, deformed shapes, oversaturated, plastic, 3D render look, stock-video
vibe, text overlay, subtitles, UI elements.
```

---

## 9. MODEL & SETTINGS（Higgsfield 推奨）

- **Model:** `kling3_0`（multi-shot＋audio＋motion）でフル尺。速さ優先/単一start-frameなら `kling3_0_turbo`。
- **Start frame:** 添付リファレンス画像（またはそれと同トーンの静止画）を `start_image` に。→ 世界観が固定され、光だけが動く。
- **Segments:** モデルの尺上限に応じ **8s＋8s**（or 10s＋6s）で2ショット生成 → `explainer_video` で連結。プレート単体なら10sループ1本でも可。
- **Audio:** §4のサウンドデザインをprompt末尾に併記（対応モデル時）。
- **Aspect:** `16:9`（PC）と `9:16`（モバイル）を各1本。
- **後処理:** `upscale_video`（bytedance/aigc preset）で仕上げ、必要に応じ `reframe`。
- 生成前に **`balance` / `get_cost:true`** でクレジット確認。

---

## 10. 制作ルート提言（Senior Designerの結論）★重要

**「MP4を丸ごとHeroに挿す」は、この案件では"完成度が下がる"リスクが高い。** 理由：
1. **文字が生成AIでは崩れる** — 「届けたい人に…」も各言語語も**KIPWORKロゴも、正確なCJK/字形をvideoモデルは描けない**（歪み・別字・ちらつき）。Heroの主役が文字なのに、そこが最弱点になる。
2. **重い/非レスポンシブ/非アクセシブル** — 全画面MP4はLCP悪化・モバイル通信負荷・`prefers-reduced-motion`非対応・文字が可変レイアウトに追従しない。

→ **推奨は「ハイブリッド」:**

| レイヤー | 担当 | 内容 |
|---|---|---|
| **背景プレート** | **Higgsfield** | §7の"光・糸・帰還・収束・bloom"の**アトモスフィア**（文字なし、抽象光）。ループ動画 or 連番。 |
| **テキスト/線/ロゴ** | **コード（SVG/Canvas/Framer Motion/GSAP）** | 実文字・多言語ワード・結線・**KIPWORKロゴ結晶**をピクセルパーフェクト＆レスポンシブ＆a11y対応で**プレートに同期合成**。 |

これで「シネマティックな光（AIの強み）」×「正確で軽い文字（コードの強み）」を両取りでき、
**Beat 2の"線→語の接続"やBeat 5の"ロゴ結晶"も破綻なく**表現できる。純コード（動画ファイル無し）でも本脚本は完全再現可能で、Hero軽量化の観点では最良。

---

## 11. 実装ブリッジ（プレート → コード合成マップ）

- 中央コア発光 → CSS `radial-gradient` + `blur` の脈動レイヤー（プレートのコアと位置合わせ）
- 光糸の放射/帰還 → SVG `path` の `stroke-dashoffset` アニメ（`expo.out`→`power3.in`）
- 語の着弾 → 各pathの終点座標に語をマウント、`back.out`でburst-in
- ロゴ結晶 → 収束点でロゴSVGを`scale/opacity/blur`スプリング展開
- 解錠 → CTA/ヘッダーを`stagger`でfade-and-rise、`prefers-reduced-motion`で即時表示にフォールバック

---

*End of screenplay.*
