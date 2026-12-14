// 単一情報源（Single source of truth）— コピーはここを編集すれば全セクションに反映される。

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kipwork.jp";

export const CONTACT_EMAIL = "kippeifujita81@gmail.com";

export const brand = {
  name: "Kip Work",
  initials: "K",
  role: "現場を知る Web コンサル｜浅草・インバウンド/採用のWeb支援",
};

// ワードマーク本体は public/brand/kipwork-wordmark.svg（= Wordmark コンポーネント）。
// ここに残すのはその下に添えるディスクリプタのみ。詳細は docs/brand-wordmark.md。
export const logo = {
  descriptor: "WEB GROWTH STUDIO — ASAKUSA", // 極小ゴシック・トラッキング大
  descriptorShort: "ASAKUSA",      // モバイル用（フル表記だと3行に折り返してヘッダーが崩れる）
};

// SNS / 外部リンク（差し替えてください）
export const social = {
  github: "https://github.com/Kippppe",
  x: "https://x.com/kipwork_jp",
  note: "https://note.com/kipwork_0107",
  linkedin: "", // 空ならフッターから自動で除外
};

// グローバルナビ。モバイル1行に収まる3項目まで（最後の1つはCTA扱い）。
// 実績は /work（独立ページ）に移したため、ナビからは外し About のボタンから辿る。
// ルート絶対 + フラグメント（/#id）にしているので、/work など下層からも機能する。
export const nav = [
  { href: "/#inbound", label: "海外集客" },
  { href: "/#about", label: "私について" },
  { href: "/#connect", label: "相談する" },
];

// HERO ─ サービス主役ポジション。現場を知るWebコンサルとして2事業を共通の一言で提示。
// 2行目は5言語で循環。サイト自身が多言語対応の自己証明。
export const hero = {
  eyebrow: "現場を知る Web コンサル ／ 浅草",
  headlineLines: ["現場を知っている。", `だから、“来てほしい人”に`, "届くサイトがつくれる。"],
  // 2行目に 5言語循環（多言語の自己証明）。意味は「来てほしい人」と整合する語に。
  headlineCycle: [
    { lang: "ja", text: "来てほしい人に" },
    { lang: "en", text: "the right people" },
    { lang: "ko", text: "원하는 손님에게" },
    { lang: "zh-CN", text: "想来的客人" },
    { lang: "zh-TW", text: "想來的客人" },
  ],
  cycleDwell: 2.6,
  cycleSwap: 0.55,
  subhead:
    "浅草のホテル（92室ほどの規模）のフロントに立ちながら、その宿のホームページと海外向けの案内を、ひとりで受け持ってきました。現場とネット、両方が分かる人間です。",
  whatLine:
    "現場を知るWeb屋です。浅草から、お店の海外集客と、会社の求人・採用を、現場の言葉でお手伝いします。",
  proof: ["5言語対応", "検索評価 100点", "全ページ 表示の誤り0"], // ヘアラインのインライン列・専門語を出さない
  primaryCta: { label: "無料で相談する", href: "#connect" },
  secondaryCta: { label: "実績を見る", href: "/work" },
  // 実在のホテルサイト画面（大きく）
  heroShot: { src: "/work/otherspace.png", url: "otherspacehotel.com/en", alt: "OTHER SPACE Hotel 浅草の英語版サイト画面" },
};

// ABOUT
export const about = {
  eyebrow: "About",
  // \u200B は折り返してよい位置（見えない）。句読点以外ではここでだけ改行する。
  title: "現場の困りごとと、ネットの仕組み。その両方が\u200B分かる人間です",
  // /public/me.jpg にファイルを置けば自動で表示される（未設定時はイニシャル「K」フォールバック）
  portrait: "/me.jpg",
  body: [
    "私は今も、浅草のホテル（92室ほどの規模）のフロントに立っています。チェックインのお客様を迎え、外国の方の問い合わせに応じ、そのかたわらで、同じ宿のホームページと海外向けの発信も受け持ってきました。だから、現場の忙しさも、人手の悩みも、ネットがうまくいかないもどかしさも、頭ではなく身体で分かっているつもりです。",
    "翻訳だけの会社でも、機械のことだけ分かる技術屋でもありません。お客様と直接向き合う現場と、その裏側の仕組み。そのちょうど間に立って、あなたの言葉でお話しできる——そこが私の取り柄です。だから、横文字や専門用語であなたを置いていくことはしません。",
    "正直にお伝えします。私は「たくさんの会社を成功させてきた大ベテラン」ではありません。実物と、確かめられる事実だけを持って、一軒ずつ向き合っている途中です。だからこそ、できないことを「できます」とは言いません。やることと、整う状態を、その都度はっきりお伝えします。",
  ],
  trustLine: "大きなことは言いません。やったことと、後から確かめられることだけを、お見せします。",
  skills: [
    "多言語サイトの制作",
    "検索・地図で見つかる対策",
    "サイトの高速化",
    "予約・問い合わせ導線づくり",
    "Googleビジネスプロフィール運用",
    "ホテルのフロント実務",
  ],
};

// FORK ─ Hero直下の2事業分岐カード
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

// TRACK INBOUND ─ トラック①：インバウンド集客
export const trackInbound = {
  index: "01",
  eyebrow: "海外集客",
  title: "世界中から、見つけてもらう。",
  value: "海外のお客様が自国の言葉で見つけ、地図にも正しく出る土台を整えます。",
  points: ["多言語で正しく表示される", "検索・地図・AIに見つかる", "地図・口コミに多言語で出る"],
  cta: { label: "海外集客の相談をする", href: "#connect" },
};

// TRACK RECRUITING ─ トラック②：採用ページ改善
export const trackRecruiting = {
  index: "02",
  eyebrow: "求人・採用支援",
  title: "応募が来る原稿に、書き直す。",
  value: "求人を出しても応募が来ない会社に、応募したくなる求人原稿と、即時の自動返信を用意します。",
  points: ["応募が来る求人原稿に書き直す", "応募者へその場で自動返信", "求人票の的確表示チェック"],
  honest: "事例はこれから。だからこそ最初の1社として、誠実に伴走します。",
  cta: { label: "求人・採用の相談をする", href: "#connect" },
};

// WORK
export const work = {
  eyebrow: "Selected Work",
  title: "実装実績",
  projects: [
    {
      slug: "otherspace",
      title: "OTHER SPACE Hotel Asakusa",
      subtitle: "多言語ホテルサイト実装（5言語 / Schema 7型）",
      year: "2025",
      role: "Web / SEO / 実装",
      cover: "/work/otherspace.png",
      tech: ["Next.js", "App Router", "Schema.org", "hreflang", "tripla"],
      stats: [
        { value: "5", label: "言語" },
        { value: "7", label: "Schema型" },
        { value: "0", label: "Validatorエラー" },
      ],
      url: "https://otherspacehotel.com",
      summary:
        "OTHER SPACE Hotel Asakusa向けに Next.js (App Router) で5言語サイトを実装。Schema.org 7タイプを検証エラー0で全ページ展開、hreflang で訪日インバウンドの多言語導線を整備。",
    },
  ],
};

export const techProof = {
  eyebrow: "Proof",
  title: "主張ではなく、検証可能性で示す。",
  lead:
    "下記の証拠はすべて公開ソースとライブ検証ツールで第三者が再確認できます。スクリーンショットは結果、リンクはその再現手段です。",
  schema: {
    title: "Schema.org — 全ページ エラー0・警告0",
    body:
      "JSON-LD で7型を宣言し、全ページを validator.schema.org で検証。3ページとも エラー0・警告0で通過しています。",
    caption:
      "JSON-LD で7型を宣言（WebSite / Hotel / LodgingBusiness / Restaurant / BreadcrumbList / HotelRoom / FAQPage）。validator はカード表示で LodgingBusiness を Hotel のサブタイプに統合するため、表示上は6種になります。",
    pages: [
      { path: "/en/room", count: 12, highlight: "HotelRoom ×8 + BreadcrumbList", img: "/proof/schema-room.png", star: true },
      { path: "/en", count: 3, highlight: "WebSite / Hotel / Restaurant", img: "/proof/schema-en.png", star: false },
      { path: "/en/faq", count: 4, highlight: "+ FAQPage", img: "/proof/schema-faq.png", star: false },
    ],
    verify: [
      { label: "Rich Results Test で再検証（/en）", href: "https://search.google.com/test/rich-results?url=https%3A%2F%2Fotherspacehotel.com%2Fen" },
      { label: "Schema Markup Validator（/en/room）", href: "https://validator.schema.org/#url=https%3A%2F%2Fotherspacehotel.com%2Fen%2Froom" },
    ],
    self: "このポートフォリオ自身も ProfessionalService 型で構造化済み（View Source で確認可）。",
  },
  hreflang: {
    title: "hreflang — 5言語 + x-default を全ページ相互リンク",
    body:
      "ロケール接頭辞ルーティング（/en /ja /ko /zh-CN /zh-TW）。各ページが x-default を含む全ロケールを相互参照し、検索エンジンに言語シグナルを明示します。",
    locales: ["x-default", "en", "ja", "ko", "zh-CN", "zh-TW"],
    code: `<link rel="alternate" hreflang="x-default" href="https://otherspacehotel.com/en" />
<link rel="alternate" hreflang="en"        href="https://otherspacehotel.com/en" />
<link rel="alternate" hreflang="ja"        href="https://otherspacehotel.com/ja" />
<link rel="alternate" hreflang="ko"        href="https://otherspacehotel.com/ko" />
<link rel="alternate" hreflang="zh-CN"     href="https://otherspacehotel.com/zh-CN" />
<link rel="alternate" hreflang="zh-TW"     href="https://otherspacehotel.com/zh-TW" />`,
  },
  metrics: {
    title: "Lighthouse — 検索最適化カテゴリ",
    target: "otherspacehotel.com（モバイル・PageSpeed Insights 実測）",
    items: [
      { label: "SEO", value: 100 },
      { label: "Best Practices", value: 96 },
    ],
    note:
      "構造化データ・メタ・hreflang の最適化を、検索に直結する SEO 100 / Best Practices 96 で裏付け。PageSpeed Insights で誰でも再計測できます。",
  },
};

// EXPERIENCE ─ 縦タイムライン。About 近傍に配置し「私が何者か」の信頼裏付けとして機能。
export const experience = {
  eyebrow: "Experience",
  title: "経歴",
  items: [
    {
      period: "2023 — 2025",
      role: "Marketing & Sales",
      org: "Canada Toronto",
      summary: "カナダ留学にて Marketing & Sales を専攻。マーケティング、営業、消費者分析、ビジネス戦略を学習。多文化環境でのプロジェクトワークを通じ、英語でのコミュニケーション力とビジネス理解を強化。",
      tags: ["Marketing Strategy","Sales","Business Communication","Cross-cultural Collaboration"],
    },
    {
      period: "2025 — 2026",
      role: "LP / SEO / コンテンツマーケティング Intern",
      org: "Aied",
      summary: "インターンとしてブログコンテンツ作成、営業補佐、LP作成、SEO施策を担当。Webコンテンツ運用とマーケティング支援を通じ、集客・情報発信業務に従事。",
      tags: ["LP Creation", "SEO", "Content Writing", "Sales Support"],
    },
    {
      period: "2025 — 現在",
      role: "Web / SEO / オペレーション",
      // Top（経歴）では取引先名を出さない方針。実名・実物は /work（実績ページ）に集約。
      org: "浅草のホテル（92室規模）",
      summary:
        "自社サイトの制作・運用、検索と地図での集客、フロント実務。多言語化と地図の整備で、海外のお客様の導線をつくりました。",
      tags: ["多言語サイト制作", "検索・地図対策", "フロント実務"],
    },
  ],
};

// CONNECT ─ 共通CTA。無料teardown申込。
export const connect = {
  eyebrow: "Get in touch",
  title: "まずは無料で、あなたのお店・求人を見せてください。",
  lead:
    `あなたの実際のホームページ、または今出している求人を、私が拝見します。そして"見つけてもらえていない理由"を3つ、直し方を添えて、無料でお見せします。売り込みの長話はしません。お名前と、見てほしいページのアドレスだけ送っていただければ、あとは私が見ます。`,
  scarcity:
    "一軒ずつ手で見るので、お受けできるのは少しの数社だけです。今は特に、浅草・近隣の宿やお店、求人でお困りの中小企業の方を先着で承っています。",
  pricePolicy:
    "料金はこの場では出していません。何にいくらかかるか、本当に必要かどうかは、一度ゆっくりお話ししたうえでご相談させてください。",
  primaryCta: { label: "無料で相談する", href: "mailto:kippeifujita81@gmail.com" },
  email: "kippeifujita81@gmail.com",
};
