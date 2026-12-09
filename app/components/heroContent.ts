// ヒーローアニメーションのコピー（単一情報源）。
// 中央＝日本語キーフレーズ2行（Beat1で出現、Beat5でブランドに吸収）。
// 周囲＝「到来する人の声」を2つのストリームで配置：
//   inbound（海外のお客様の声・多言語）／ recruit（応募者の声・日本語）。
// HeroSequence 側がデスクトップは左右・モバイルは上下でゾーン分けし、
// 各ゾーンに STREAM_CAPTIONS の見出しを添える＝「何が集まるのか」を明示。
// 収束（Gather）で両ストリームが見出しへ吸い込まれ、Kipwork に結実する。
// この構造は最終CTA（inbound / recruiting）の前振りとして1:1で対応する。

/** Phase 0 で中央に出す日本語キーフレーズ（2行）。 */
export const CENTRAL_LINES = ["届けたい人に、届く。", "世界中から、選ばれる。"] as const;

/** 周囲の声が属する2つのストリーム（＝事業の二枚看板と1:1）。 */
export type HeroStream = "inbound" | "recruit";

/** 各ストリームのゾーン見出し（ラベル群の意味を一言で固定するアンカー）。 */
export const STREAM_CAPTIONS: Record<HeroStream, string> = {
  inbound: "海外から、お客様が。",
  recruit: "国内から、応募が。",
};

/**
 * 周囲に散らす「到来する人の声」。
 * - inbound：海外のお客様の一人称の声（多言語・短文）。「行きたい／予約したい」系。
 * - recruit：応募者の一人称の声（日本語）。「応募したい／働きたい」系。
 * 抽象名詞ではなく発話にする＝見た瞬間に「人が来る」と読めるため。
 * グリッドのセル幅に収まるよう短く（〜8字/3語目安）。装飾（aria-hidden）。
 * ⚠ 多言語文はネイティブ最終確認推奨（装飾用途・confidence low）。
 */
export type HeroLabel = { lang: string; text: string; stream: HeroStream };

export const NETWORK_LABELS: HeroLabel[] = [
  // ── inbound（海外のお客様の声）─────────────────────────
  { lang: "en", text: "Can we visit?", stream: "inbound" },
  { lang: "ko", text: "예약할게요", stream: "inbound" },
  { lang: "zh-CN", text: "我们想去", stream: "inbound" },
  { lang: "zh-TW", text: "想去看看", stream: "inbound" },
  { lang: "fr", text: "On y va !", stream: "inbound" },
  { lang: "es", text: "¡Vamos!", stream: "inbound" },
  { lang: "de", text: "Wir kommen!", stream: "inbound" },
  { lang: "it", text: "Ci andiamo!", stream: "inbound" },
  { lang: "th", text: "อยากไป", stream: "inbound" },
  { lang: "id", text: "Mau ke sana", stream: "inbound" },
  { lang: "vi", text: "Muốn đến", stream: "inbound" },
  { lang: "pt-BR", text: "Vamos lá!", stream: "inbound" },
  { lang: "ru", text: "Мы приедем", stream: "inbound" },
  { lang: "hi", text: "हम आएंगे", stream: "inbound" },
  { lang: "tl", text: "Punta tayo!", stream: "inbound" },
  { lang: "ar", text: "نريد الزيارة", stream: "inbound" },

  // ── recruit（応募者の声・日本語）───────────────────────
  { lang: "ja", text: "応募したいです", stream: "recruit" },
  { lang: "ja", text: "働いてみたい", stream: "recruit" },
  { lang: "ja", text: "面接希望です", stream: "recruit" },
  { lang: "ja", text: "見学できますか？", stream: "recruit" },
  { lang: "ja", text: "未経験ですが…", stream: "recruit" },
  { lang: "ja", text: "履歴書を送ります", stream: "recruit" },
  { lang: "ja", text: "求人を見ました", stream: "recruit" },
  { lang: "ja", text: "話を聞きたいです", stream: "recruit" },
  { lang: "ja", text: "仲間に入りたい", stream: "recruit" },
  { lang: "ja", text: "経験を活かしたい", stream: "recruit" },
  { lang: "ja", text: "今日、応募しました", stream: "recruit" },
];

/**
 * Beat6 で中央に結実するブランド・リビール（収束の終着点）。
 * tagline＝中立コピー（CTAが inbound/recruiting に二分するためブランドは特定事業に寄せない）。
 */
export const BRAND = {
  // ワードマークは Wordmark コンポーネント（ロゴのトレースSVG）が描くため、
  // ここに文字列は持たない。docs/brand-wordmark.md 参照。
  tagline: "現場を知る人がつくるWeb。",
} as const;

/** 最終静止状態の2つの分岐CTA（＝アニメの2ストリームの受け皿。シャープな角）。 */
export const CTAS = [
  {
    href: "#inbound",
    title: ["海外のお客様に", "来てほしい"],
    sub: "多言語 × 地図対策 × 現場理解",
    primary: true,
  },
  {
    href: "#recruiting",
    title: ["求人に", "応募が来ない"],
    sub: "刺さる求人票 × 即時自動返信",
    primary: false,
  },
] as const;
