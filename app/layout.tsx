import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_URL, brand } from "./lib/content";
import LenisProvider from "./components/LenisProvider";

// ワードマークはロゴのトレースSVG（public/brand/kipwork-wordmark.svg）を
// Wordmark コンポーネントが mask で描くため、Latin ディスプレイ書体は不要になった。

const title = `${brand.name} — ${brand.role}`;
const description =
  "浅草のホテルのフロント現場から、海外集客の多言語サイトと、求人・採用ページの改善をお手伝いします。";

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
    <html lang="ja" className="h-full antialiased">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/cay7yaf.css" />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <LenisProvider />
        {children}
      </body>
    </html>
  );
}
