// ヒーローの文言（単一情報源）。ロゴは Wordmark と logo-motion が描くので、ここに文字列は持たない。
// 灯りがともった直後に読む文。「誰の・何を・どうする人か」がこれだけで分かるようにする。

/** 見出し（h1）。1要素＝折り返さないひとかたまり。 */
export const HEADLINE = ["その困りごと、", "一緒に片づけましょう！"] as const;

/** 見出しに添える一言。どんな人が引き受けるか。 */
export const TAGLINE = ["〜話した人が、そのままつくる。", "安くて、早い、なんでも屋。〜"] as const;

/** その下の1文。具体的に何をつくるか。 */
export const SUBLINE = ["お店と会社のホームページ制作から、", "クチコミ集め、事務の自動化まで。"] as const;

export const CTAS = [
  { href: "#connect", label: "無料で相談する", primary: true },
  { href: "#services", label: "できることを見る", primary: false },
] as const;
