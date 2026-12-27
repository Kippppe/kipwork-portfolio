// ヒーローの文言（単一情報源）。ロゴは Wordmark と logo-motion が描くので、ここに文字列は持たない。

/** CTA が inbound / recruiting に分かれるため、特定の事業に寄せない中立の文にする。 */
export const BRAND = {
  tagline: "現場を知る人がつくるWeb。",
} as const;

/** 2つの入口。 */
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
