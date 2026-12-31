import type { Metadata } from "next";
import Link from "next/link";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import TapFlyer from "../components/TapFlyer";
import { brand, SITE_URL, tapFlyer, work } from "../lib/content";

const title = `実績：ホームページ制作と、お店で使うクチコミカード｜${brand.name}`;
const description =
  "kipwork の仕事の紹介です。ホテルの公式サイト（5言語）の改善と更新、小さな宿の公式サイト（3言語）の制作、スマホをかざすとGoogleのクチコミ投稿画面が開くカード・ステッカー・スタンド。";

// openGraph は layout のものと丸ごと入れ替わるので、必要な項目はここですべて書く
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/work` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/work`,
    siteName: brand.name,
    locale: "ja_JP",
    type: "website",
    images: "/opengraph-image",
  },
  twitter: { card: "summary_large_image", title, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: brand.name, item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "実績", item: `${SITE_URL}/work` },
  ],
};

const INDEX = [
  ...work.projects.map((p) => ({ href: `#${p.id}`, label: p.index })),
  { href: "#tap", label: tapFlyer.name },
];

export default function WorkPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />
      <main className="flex-1">
        {/* ページ見出し */}
        <div className="mx-auto w-full max-w-6xl px-6 pt-16 pb-14 sm:pt-24 sm:pb-16">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            ← {brand.name}
          </Link>
          <h1 className="font-mincho mt-8 text-[clamp(2rem,7vw,3.25rem)] font-bold leading-[1.1] tracking-tight text-[color:var(--foreground)]">
            これまでの仕事
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-8 text-foreground sm:text-base">{work.lead}</p>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {INDEX.map((x) => (
              <li key={x.href}>
                <a href={x.href} className="border-b border-accent pb-0.5 text-[14px] text-accent transition-colors hover:border-foreground hover:text-foreground">
                  {x.label} <span aria-hidden>↓</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {work.projects.map((p) => (
          <section key={p.id} id={p.id} className="border-t border-line">
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-2 md:gap-10 md:py-24">
              <div>
                <p className="text-[12px] tracking-[0.12em] text-accent">
                  {p.year} ／ {p.role}
                </p>
                <h2 className="font-mincho mt-3 text-balance text-[clamp(1.5rem,3.5vw,2.1rem)] font-bold leading-[1.4] text-foreground">
                  {p.title}
                </h2>
                {p.url ? (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-block border-b border-accent pb-0.5 text-[14px] text-accent transition-colors hover:border-foreground hover:text-foreground"
                  >
                    実際のサイトを見る <span aria-hidden>↗</span>
                  </a>
                ) : (
                  <p className="mt-4 text-[13px] text-muted">※ {work.note}</p>
                )}
              </div>
              <div>
                <p className="text-[15px] leading-8 text-foreground">{p.summary}</p>
                <ul className="mt-6 divide-y divide-line border-y border-line">
                  {p.points.map((x) => (
                    <li key={x} className="py-3 text-[15px] text-foreground">
                      {x}
                    </li>
                  ))}
                </ul>
                {p.credit && <p className="mt-4 text-[13px] leading-6 text-muted">※ {p.credit}</p>}
              </div>
            </div>
          </section>
        ))}

        <TapFlyer />

        {/* 相談への導線 */}
        <section className="border-t border-[color:var(--line)]">
          <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
            <h2 className="font-mincho text-balance text-2xl leading-snug tracking-tight text-[color:var(--foreground)] sm:text-3xl">
              {work.closing.title}
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-8 text-foreground">{work.closing.body}</p>
            <Link
              href="/#connect"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-accent px-6 py-3 text-sm font-medium text-accent transition-colors hover:border-foreground hover:text-foreground"
            >
              {work.closing.cta} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
