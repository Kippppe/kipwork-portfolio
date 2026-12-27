import type { Metadata, Viewport } from "next";
import { Noto_Serif_JP } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_URL, brand } from "./lib/content";
import LenisProvider from "./components/LenisProvider";

// 見出しの明朝 Noto Serif JP（源ノ明朝と同じデザイン）。どちらも自分のサイトから配るので、
// 閲覧者のブラウザは外部へ通信しない。
// 1つ目は見出しに使う文字だけの小さな1ファイル。作り直し方は scripts/subset-mincho.mjs。
const minchoSubset = localFont({
  src: "./fonts/noto-serif-jp-subset.woff2",
  weight: "400 700",
  variable: "--font-mincho-subset",
  display: "swap",
  preload: false, // 先読みすると、ヒーローのアニメーションの読み込みと取り合う
  adjustFontFallback: false, // 代わりの書体は globals.css の日本語明朝を使う
});
// 2つ目は、1つ目にない文字が出たときだけ読み込まれる分割版。
const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

// ワードマークはロゴのトレースSVG（public/brand/kipwork-wordmark.svg）を
// Wordmark コンポーネントが mask で描くため、Latin ディスプレイ書体は不要になった。

const title = `${brand.name}｜${brand.role}`;
const description = SITE_DESCRIPTION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: brand.name,
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: "#EDDEC5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${minchoSubset.variable} ${notoSerifJP.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <LenisProvider />
        {children}
      </body>
    </html>
  );
}
