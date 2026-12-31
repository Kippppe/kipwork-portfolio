// 旧構成（2事業の二枚看板）の文言。画面には出ていない。
// Hero / ServiceFork / TrackInbound / TrackRecruiting が参照しているだけなので、
// それらを消すときに一緒に消してよい。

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
