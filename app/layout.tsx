import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";
import { SITE_URL, brand } from "./lib/content";
import LenisProvider from "./components/LenisProvider";

// ブランド・ワードマーク（Kipwork）専用ディスプレイ書体。Beat6 のリビールでのみ使用。
// self-host・display:swap で FOUT/CLS を最小化（クライマックスの字形が崩れない）。
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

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
  themeColor: "#FCFBF8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`h-full antialiased ${fraunces.variable}`}>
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
