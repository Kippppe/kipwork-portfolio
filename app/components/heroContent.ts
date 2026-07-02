// ヒーローアニメーションのコピー（単一情報源）。
// 中央＝日本語キーフレーズ2行（恒久アンカー）。
// 周囲＝約100言語のラベルを「3つの動線」で配置：
//   届く（reach）→ つながる（connect）→ きてくれる（visit）。
// HeroSequence 側が中央キープアウトからの距離でゾーン分けし、
//   内周＝きてくれる / 中間＝つながる / 外周＝届く に割り当てる。

/** Phase 0 で中央に出す日本語キーフレーズ（2行・恒久表示）。 */
export const CENTRAL_LINES = ["届けたい人に、届く。", "世界中から、選ばれる。"] as const;

/** 周囲ラベルが表す3つの動線（中央→外周の段階）。 */
export type HeroConcept = "reach" | "connect" | "visit";

/**
 * 周囲に並べる多言語ラベル（約100言語）。各語は concept で動線を持つ。
 * - reach（届く）  ：発信が「届く／到達する」。外周（画面端）に配置。
 * - connect（つながる）：関係が「つながる／結ばれる」。中間に配置。
 * - visit（きてくれる）：相手が「来てくれる／訪れる」。内周（見出し近傍）に配置。
 * グリッドのセル幅に収まるよう短縮（1〜2語）。装飾（aria-hidden）。
 * ⚠ 長尾言語は語感・文法のネイティブ最終確認推奨（装飾用途・confidence low）。
 */
export type HeroLabel = { lang: string; text: string; concept: HeroConcept };

export const NETWORK_LABELS: HeroLabel[] = [
  // ── reach（届く）：外周 ───────────────────────────────
  { lang: "ja", text: "届く", concept: "reach" },
  { lang: "en", text: "Reaches them", concept: "reach" },
  { lang: "es-MX", text: "Llega", concept: "reach" },
  { lang: "fr", text: "Atteint", concept: "reach" },
  { lang: "it", text: "Arriva", concept: "reach" },
  { lang: "da", text: "Når frem", concept: "reach" },
  { lang: "is", text: "Nær fram", concept: "reach" },
  { lang: "lt", text: "Pasiekia", concept: "reach" },
  { lang: "sk", text: "Dosiahne", concept: "reach" },
  { lang: "hr", text: "Stiže", concept: "reach" },
  { lang: "bg", text: "Достига", concept: "reach" },
  { lang: "be", text: "Дасягае", concept: "reach" },
  { lang: "el", text: "Φτάνει", concept: "reach" },
  { lang: "he", text: "מגיע", concept: "reach" },
  { lang: "ar-EG", text: "يوصل", concept: "reach" },
  { lang: "ckb", text: "دەگات", concept: "reach" },
  { lang: "mr", text: "पोहोचते", concept: "reach" },
  { lang: "bn", text: "পৌঁছায়", concept: "reach" },
  { lang: "gu", text: "પહોંચે", concept: "reach" },
  { lang: "te", text: "చేరుతుంది", concept: "reach" },
  { lang: "si", text: "ළඟා වේ", concept: "reach" },
  { lang: "km", text: "ទៅដល់", concept: "reach" },
  { lang: "vi", text: "Đến nơi", concept: "reach" },
  { lang: "tl", text: "Umaabot", concept: "reach" },
  { lang: "zh-TW", text: "送達", concept: "reach" },
  { lang: "ko-KR", text: "닿는다", concept: "reach" },
  { lang: "sw", text: "Yafika", concept: "reach" },
  { lang: "bs", text: "Stigne", concept: "reach" },
  { lang: "gl", text: "Chega", concept: "reach" },
  { lang: "kk", text: "Жетеді", concept: "reach" },
  { lang: "eo", text: "Atingas", concept: "reach" },
  { lang: "lb", text: "Erreecht", concept: "reach" },
  { lang: "dv", text: "ފޯރާ", concept: "reach" },
  { lang: "yo", text: "Ó dé", concept: "reach" },
  { lang: "xh", text: "Iyafika", concept: "reach" },

  // ── connect（つながる）：中間 ─────────────────────────
  { lang: "ja-x-connect", text: "つながる", concept: "connect" },
  { lang: "en-GB", text: "We connect", concept: "connect" },
  { lang: "pt", text: "Conectamos", concept: "connect" },
  { lang: "fr-CA", text: "On relie", concept: "connect" },
  { lang: "nl", text: "Verbinden", concept: "connect" },
  { lang: "no", text: "Kobler", concept: "connect" },
  { lang: "et", text: "Ühendab", concept: "connect" },
  { lang: "pl", text: "Łączymy", concept: "connect" },
  { lang: "hu", text: "Összeköt", concept: "connect" },
  { lang: "sl", text: "Povežemo", concept: "connect" },
  { lang: "uk", text: "Єднаємо", concept: "connect" },
  { lang: "mk", text: "Поврзува", concept: "connect" },
  { lang: "hy", text: "Կապում", concept: "connect" },
  { lang: "yi", text: "פֿאַרבינדן", concept: "connect" },
  { lang: "fa", text: "پیوند", concept: "connect" },
  { lang: "ps", text: "نښلوي", concept: "connect" },
  { lang: "ne", text: "जोड्छ", concept: "connect" },
  { lang: "as", text: "সংযোগ", concept: "connect" },
  { lang: "or", text: "ସଂଯୋଗ", concept: "connect" },
  { lang: "kn", text: "ಸಂಪರ್ಕ", concept: "connect" },
  { lang: "th", text: "เชื่อมกัน", concept: "connect" },
  { lang: "my", text: "ချိတ်ဆက်", concept: "connect" },
  { lang: "id", text: "Terhubung", concept: "connect" },
  { lang: "jv", text: "Nyambung", concept: "connect" },
  { lang: "zh-HK", text: "連結", concept: "connect" },
  { lang: "am", text: "ማገናኘት", concept: "connect" },
  { lang: "af", text: "Verbind", concept: "connect" },
  { lang: "ca", text: "Connectem", concept: "connect" },
  { lang: "tr", text: "Bağlanır", concept: "connect" },
  { lang: "uz", text: "Bog'laymiz", concept: "connect" },
  { lang: "cy", text: "Cysylltu", concept: "connect" },
  { lang: "haw", text: "Hoʻopili", concept: "connect" },
  { lang: "so", text: "Xidhiidh", concept: "connect" },
  { lang: "ig", text: "Jikọta", concept: "connect" },
  { lang: "fo", text: "Bind", concept: "connect" },

  // ── visit（きてくれる）：内周 ─────────────────────────
  { lang: "ja-x-visit", text: "きてくれる", concept: "visit" },
  { lang: "es", text: "Vienen", concept: "visit" },
  { lang: "pt-BR", text: "Eles vêm", concept: "visit" },
  { lang: "de", text: "Sie kommen", concept: "visit" },
  { lang: "sv", text: "De kommer", concept: "visit" },
  { lang: "fi", text: "He tulevat", concept: "visit" },
  { lang: "lv", text: "Viņi nāk", concept: "visit" },
  { lang: "cs", text: "Přijdou", concept: "visit" },
  { lang: "ro", text: "Ei vin", concept: "visit" },
  { lang: "sr", text: "Долазе", concept: "visit" },
  { lang: "ru", text: "Придут", concept: "visit" },
  { lang: "mn", text: "Тэд ирнэ", concept: "visit" },
  { lang: "ka", text: "მოდიან", concept: "visit" },
  { lang: "ar", text: "يأتون", concept: "visit" },
  { lang: "ur", text: "وہ آتے ہیں", concept: "visit" },
  { lang: "hi", text: "वे आते हैं", concept: "visit" },
  { lang: "sa", text: "आगच्छन्ति", concept: "visit" },
  { lang: "pa", text: "ਉਹ ਆਉਂਦੇ", concept: "visit" },
  { lang: "ta", text: "வருகிறார்", concept: "visit" },
  { lang: "ml", text: "അവർ വരും", concept: "visit" },
  { lang: "lo", text: "ເຂົາມາ", concept: "visit" },
  { lang: "bo", text: "ཡོང་", concept: "visit" },
  { lang: "ms", text: "Mereka datang", concept: "visit" },
  { lang: "zh-CN", text: "他们来了", concept: "visit" },
  { lang: "ko", text: "찾아온다", concept: "visit" },
  { lang: "ti", text: "ይመጹ", concept: "visit" },
  { lang: "sq", text: "Ata vijnë", concept: "visit" },
  { lang: "eu", text: "Datoz", concept: "visit" },
  { lang: "az", text: "Gəlirlər", concept: "visit" },
  { lang: "la", text: "Veniunt", concept: "visit" },
  { lang: "ga", text: "Tagann siad", concept: "visit" },
  { lang: "mi", text: "Ka tae mai", concept: "visit" },
  { lang: "ha", text: "Suna zuwa", concept: "visit" },
  { lang: "zu", text: "Bayeza", concept: "visit" },
  { lang: "ceb", text: "Moabot", concept: "visit" },
];

/**
 * Beat6 で中央に結実するブランド・リビール（収束の終着点）。
 * mark＝Fraunces ワードマーク（明朝でLatinを出すと拡大本文に見えるため専用ディスプレイ書体）。
 * tagline＝中立コピー（CTAが inbound/recruiting に二分するためブランドは特定事業に寄せない）。
 */
export const BRAND = {
  mark: "Kipwork",
  tagline: "現場を知る人がつくるWeb。",
} as const;

/** 最終静止状態の2つの分岐CTA（シャープな角＝border-radius なし）。 */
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
