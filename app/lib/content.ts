// 単一情報源（Single source of truth）— コピーはここを編集すれば全セクションに反映される。

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kipwork.jp";

export const CONTACT_EMAIL = "kippeifujita81@gmail.com";

export const brand = {
  name: "kipwork",
  initials: "K",
  role: "お店・会社のホームページ制作と業務の自動化",
};

/** 検索結果・SNS・JSON 形式の事業者情報で使う説明文 */
export const SITE_DESCRIPTION =
  "お店や会社の困りごと、何でもご相談ください！話した本人がそのままつくるから、安くて早い。どの言語にも対応できるホームページ制作から、クチコミ集めの道具、帳簿づけの自動化まで、かゆいところまで一緒に解決します。";

// ワードマーク本体は public/brand/kipwork-wordmark.svg（= Wordmark コンポーネント）。
// ここに残すのはその下に添えるディスクリプタのみ。詳細は docs/brand-wordmark.md。
export const logo = {
  descriptor: "WEB & TOOLS FOR SMALL BUSINESS", // 極小ゴシック・トラッキング大
  descriptorShort: "WEB & TOOLS", // モバイル用（フル表記だと3行に折り返してヘッダーが崩れる）
};

// SNS / 外部リンク（差し替えてください）
export const social = {
  github: "https://github.com/Kippppe",
  x: "https://x.com/kipwork_jp",
  note: "https://note.com/kipwork_0107",
  linkedin: "", // 空ならフッターから自動で除外
};

// グローバルナビ。モバイル1行に収まる3項目まで（最後の1つはCTA扱い）。
// 実績は /work（独立ページ）。「できること」と「私について」の中のリンクから辿る。
// ルート絶対 + フラグメント（/#id）にしているので、/work など下層からも機能する。
export const nav = [
  { href: "/#services", label: "できること" },
  { href: "/#about", label: "私について" },
  { href: "/#connect", label: "相談する" },
];

// SERVICES ─ トップの本題。「何を頼めるか」を3つに絞って見せる。
// status は「どこまで進んでいるか」。できていないものを、できているように見せない。
const TAP_NAME = "かざしてクチコミ"; // 商品名（仮）。変えるときはここと opengraph-image.tsx

export const services = {
  eyebrow: "できること",
  title: "「何とかしたい」を、具体的な方法に変えます。",
  lead: "毎日の作業をもっと楽にしたい。デジタル化を進めたいけれど、何から始めればいいか分からない。そんな段階から、何でもご相談ください。お話を聞いて、具体的な改善方法をこちらからご提案します。まずはお話ししましょう！",
  // 実際の案件だけを載せる。まだ終わっていないものは status にそう書く。お客様が特定できる名前や数字は書かない。
  casesTitle: "これまでに向き合ってきた困りごと",
  cases: [
    {
      who: "ホテル",
      status: "公開中",
      before: "予約の方法、空港からの行き方、支払い方法。泊まる前に確かめたいことが多く、海外のお客様には言葉の壁もある。",
      after: "30問以上の答えをまとめた「よくある質問」のページを、5つの言語で用意しました。",
    },
    {
      who: "小さな宿",
      status: "公開中",
      before: "予約サイトに頼りきらず、公式サイトからも予約してもらいたい。",
      after: "デザインを7案つくり、一緒に選んで3言語の公式サイトに。予約ボタンがどこで押されたかも、数えられるようにしました。",
    },
    {
      who: "飲食店",
      status: "取り組み中",
      before: "毎日の売上を税率ごとに分けて、表計算に書き写すのが大変。",
      after: "レシートの写真から売上を読み取り、いまの帳簿にそのまま記録する仕組みを、お店と一緒に設計しています。",
    },
  ],
  items: [
    {
      index: "01",
      title: "ホームページ制作",
      status: "ホテル・宿のサイトを担当",
      body: "打ち合わせからデザイン、制作、公開後の更新まで、私が直接担当します。間に人が入らないので、費用を抑えて、早くお届けできます。",
      points: [
        "「ここだけ直したい」も歓迎。かゆいところまで手が届く",
        "英語・中国語・韓国語など、どの言語にも対応できます",
        "Googleの検索と地図で見つかる土台づくり",
        "予約や問い合わせまで、迷わない道すじ",
      ],
      link: { label: "つくったサイトを見る", href: "/work" },
    },
    {
      index: "02",
      title: TAP_NAME,
      status: "自社開発",
      body: "スマホをかざすと、Googleのクチコミ投稿画面が開くカード・ステッカー・スタンドです。",
      points: [
        "お客様のアプリは不要。QRコードでも開ける",
        "どこに置いたものが何回使われたかを記録。よく使われる場所に置き直して、クチコミをもらえる機会を増やせます",
        "Googleの決まりに沿った使い方もご案内",
      ],
      link: { label: "チラシの内容を見る", href: "/work#tap" },
    },
    {
      index: "03",
      title: "帳簿・事務の自動化",
      status: "飲食店と一緒に設計中",
      body: "レシートを写真に撮ると、売上が帳簿に入る。そんな仕組みを、お店のやり方に合わせて考えています。",
      points: [
        "いま使っているレジや表計算を活かす",
        "お金のデータは、お店のアカウントに保管",
        "税務の判断はせず、税理士さんに渡せる形に",
      ],
      link: { label: "こういう相談をする", href: "/#connect" },
    },
  ],
  closing: "どれにも当てはまらない困りごとも、まずは聞かせてください。",
};

// PROCESS ─ 進め方。ここが他との違い（先に商品を決めず、対話から必要なものを探す）。
export const howItWorks = {
  eyebrow: "進め方",
  title: "いきなり、つくりません。",
  steps: [
    { title: "聞く", body: "いま困っていること、時間を取られていることを、そのまま話してください。" },
    { title: "見つける", body: "何度か話しながら、本当に必要なものを一緒に絞ります。つくらないほうがいいときは、そうお伝えします。" },
    { title: "小さくつくる", body: "まず試せる形にして、実際に使ってもらいます。" },
    { title: "直していく", body: "使ってみて分かったことをもとに、直したり、足したりします。" },
  ],
};

// ABOUT
export const about = {
  eyebrow: "私について",
  // \u200B は折り返してよい位置（見えない）。句読点以外ではここでだけ改行する。
  title: "現場の困りごとと、ネットの仕組み。その両方が\u200B分かる人間です",
  // /public/me.jpg にファイルを置けば自動で表示される（未設定時はイニシャル「K」フォールバック）
  portrait: "/me.jpg",
  body: [
    "ホテル（92室ほどの規模）のフロントで働きながら、同じ宿のホームページと海外向けの発信も受け持ってきました。現場の忙しさも、人手の悩みも、ネットがうまくいかないもどかしさも、自分の仕事として経験してきました。",
    "いまは、宿のホームページ制作のほかに、お店に置く「かざしてクチコミ」や、帳簿づけの手間を減らす仕組みもつくっています。お客様との会話から生まれたものもあれば、自分で考えて形にしたものもあります。",
    "私は「たくさんの会社を成功させてきた大ベテラン」ではありません。だからこそ、できないことを「できます」とは言いません。やることと、整う状態を、その都度はっきりお伝えします。",
  ],
  trustLine: "大きなことは言いません。やったことと、後から確かめられることだけを、お見せします。",
  skills: [
    "ホームページの企画・制作・更新",
    "多言語サイトの制作",
    "検索・地図で見つかる対策",
    "Googleビジネスプロフィール運用",
    "業務の自動化・小さな道具の開発",
    "ホテルのフロント実務",
  ],
};

// WORK ─ /work に載せる案件
export const work = {
  projects: [
    {
      slug: "otherspace",
      title: "OTHER SPACE Hotel",
      subtitle: "ホテルの公式サイト（5言語）",
      year: "2025",
      role: "サイト制作・検索と地図の対策",
      cover: "/work/otherspace.png",
      tech: ["Next.js", "Schema.org", "hreflang", "tripla"],
      stats: [
        { value: "5", label: "言語" },
        { value: "100", label: "検索向けの評価" },
        { value: "0", label: "構造の誤り" },
      ],
      url: "https://otherspacehotel.com",
      summary:
        "ホテルの公式サイトを、英語・日本語・韓国語・中国語（2種）でつくりました。宿の情報が検索エンジンに正しく伝わるように整え、地図の情報もそろえています。",
    },
  ],
};

// お名前を伏せて載せる案件。取引先が特定できる情報（名称・住所・URL・画面）は書かない。
export const privateWork = {
  title: "東京都内の宿",
  subtitle: "全3室の宿の公式サイト（3言語）",
  year: "2026",
  role: "サイト制作・更新",
  note: "お名前は伏せて掲載しています",
  summary:
    "これから泊まる人に、部屋の雰囲気と予約までの道すじが伝わるサイトです。お客様と何度も見せ合いながら、つくっては直し、いまも手を入れ続けています。",
  points: [
    "日本語・英語・中国語の3言語",
    "部屋の案内から、そのまま予約ページへ",
    "予約ボタンがどこで押されたかを計測",
  ],
};

// お店に渡すチラシ（A4）を、店名・金額・お店の数字を外して載せたもの。
export const tapFlyer = {
  title: TAP_NAME,
  subtitle: "お店に置くカード・ステッカー・スタンド",
  role: "自社開発",
  summary:
    "「クチコミを書いてほしいけれど、頼みづらい」。そんなお店のために考えました。お客様がスマホをかざすと、Googleのクチコミ投稿画面が開きます。どこに置くとよく使われるかを記録しながら、改良を続けています。",
  sheet: {
    caption: "お店にお渡しするチラシから、店名と金額を外して載せています。",
    heading: "クチコミ導線の設置について",
    sections: [
      {
        title: "これは何をするものか",
        body: "お客様がスマートフォンを、レジ横などに置いた小さなカード・ステッカー・スタンドにかざすと、Googleのクチコミ投稿画面が開きます。",
        list: [
          "お客様側のアプリは不要です（iPhone は XS 以降、Android は NFC 対応機種）",
          "それ以外の機種でも、スタンドの QR コードから同じ画面が開きます",
          "書くかどうかを決めるのは、あくまでお客様です",
        ],
      },
      {
        title: "Googleの決まりについて",
        body: "お店を守るために、次の3つは行わないようお願いしています。",
        list: [
          "「★5でお願いします」など、点数を指定して依頼すること",
          "割引やおまけと引き換えに依頼すること",
          "評価が低くなりそうなお客様を選んで外すこと",
        ],
      },
      {
        title: "お客様の情報について",
        body: "お名前・電話番号・メールアドレス・位置情報は記録しません。Cookie も使いません。アクセス元の IP アドレスも、そのままの形では保存しません。",
        list: [],
      },
    ],
    items: [
      { name: "カード", use: "手に取ってかざす", place: "会計トレー・伝票ばさみ" },
      { name: "ステッカー", use: "上にスマホをかざす", place: "テーブル・メニュー表" },
      { name: "スタンド", use: "かざす／QRを読み取る", place: "レジ横" },
    ],
  },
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
    self: "このサイト自身も、事業者とサービスの情報を構造化しています（ページのソースで確認できます）。",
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
  eyebrow: "これまで",
  title: "経歴",
  items: [
    {
      period: "2023 — 2025",
      role: "マーケティング・営業を専攻（留学）",
      org: "カナダ・トロント",
      summary: "カナダ留学にて Marketing & Sales を専攻。マーケティング、営業、消費者分析、ビジネス戦略を学習。多文化環境でのプロジェクトワークを通じ、英語でのコミュニケーション力とビジネス理解を強化。",
      tags: ["Marketing Strategy","Sales","Business Communication","Cross-cultural Collaboration"],
    },
    {
      period: "2025 — 2026",
      role: "Web集客・コンテンツ制作（インターン）",
      org: "Aied",
      summary: "インターンとしてブログコンテンツ作成、営業補佐、LP作成、SEO施策を担当。Webコンテンツ運用とマーケティング支援を通じ、集客・情報発信業務に従事。",
      tags: ["LP Creation", "SEO", "Content Writing", "Sales Support"],
    },
    {
      period: "2025 — 現在",
      role: "Web / SEO / オペレーション",
      // Top（経歴）では取引先名を出さない方針。実名・実物は /work（実績ページ）に集約。
      org: "ホテル（92室規模）",
      summary:
        "自社サイトの制作・運用、検索と地図での集客、フロント実務。サイトの多言語化と地図の情報の整備を担当。",
      tags: ["多言語サイト制作", "検索・地図対策", "フロント実務"],
    },
    {
      period: "2026 — 現在",
      role: "「かざしてクチコミ」の開発",
      org: "kipwork（自社開発）",
      summary:
        "スマホをかざすとGoogleのクチコミ投稿画面が開く、カード・ステッカー・スタンドを開発。どこに置いたものが何回使われたかを記録する仕組みも、自分でつくっています。",
      tags: ["NFC / QRコード", "利用回数の記録", "印刷物のデザイン"],
    },
    {
      period: "2026 — 現在",
      role: "飲食店の帳簿づけの自動化",
      org: "飲食店（設計中）",
      // お店の名前は出さない。リポジトリ名にも店名が入っているので書かない。
      summary:
        "レシートの写真から売上を読み取り、いま使っている帳簿に記録する仕組みを、お店の方と話し合いながら設計しています。",
      tags: ["業務の聞き取り", "レシートの読み取り", "表計算との連携"],
    },
  ],
};

// CONNECT ─ 共通CTA。
const mailSubject = "ご相談（kipwork）";
const mailBody = "お名前：\nお店・会社名：\nいま困っていること：\nホームページのアドレス（あれば）：\n";

export const connect = {
  eyebrow: "ご相談",
  title: "あなたの課題、一緒に解決しましょう！",
  lead:
    "「ホームページを直したい」「毎日の入力が大変」「何から手をつければいいか分からない」。どんなことでも大丈夫です。接客の現場で働いてきた経験と、自分の手でつくれる強みを活かして、私が一緒に考えます。まずは気軽にメールをください！",
  pricePolicy:
    "ご相談は無料です。料金は、何をどこまでつくるかで変わるため、お話をうかがってから見積もりをお出しします。始めるかどうかは、それを見て決めてください。",
  primaryCta: {
    label: "無料で相談する",
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`,
  },
  email: CONTACT_EMAIL,
};
