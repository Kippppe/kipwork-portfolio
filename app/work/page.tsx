import type { Metadata } from "next";
import Link from "next/link";
import Nav from "../components/Nav";
import BrowserFrame from "../components/BrowserFrame";
import Proof from "../components/Proof";
import Footer from "../components/Footer";
import TapFlyer from "../components/TapFlyer";
import { brand, privateWork, SITE_URL, work } from "../lib/content";

const title = `実績：宿のホームページ制作と自社開発の道具｜${brand.name}`;
const description =
  "kipwork がつくったもの。5言語のホテル公式サイト、3言語の宿の公式サイト、かざすだけでクチコミ画面が開くお店の道具を、確かめられる事実だけで紹介します。";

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
  { href: "#hotel", label: "ホテルの公式サイト" },
  { href: "#inn", label: "宿の公式サイト" },
  { href: "#tap", label: "かざしてクチコミ" },
];

export default function WorkPage() {
  const project = work.projects[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />
      <main className="flex-1">
        {/* ページ見出し */}
        <div className="mx-auto w-full max-w-6xl px-6 pt-16 pb-4 sm:pt-24">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            ← {brand.name}
          </Link>
          <h1 className="font-mincho mt-8 text-[clamp(2rem,7vw,3.25rem)] font-bold leading-[1.1] tracking-tight text-[color:var(--foreground)]">
            これまでの仕事
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[color:var(--muted)] sm:text-base">
            大きなことは言いません。実際に手がけたものと、後から誰でも確かめられる事実だけを載せています。
          </p>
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

        {/* 案件カード：実名・実物はこのページだけに出す（Top では伏せる方針） */}
        <div id="hotel" className="mx-auto w-full max-w-6xl px-6 pb-16 pt-12">
          <div className="grid items-start gap-10 md:grid-cols-2">
            <div>
              <BrowserFrame
                src={project.cover}
                url="otherspacehotel.com/en"
                alt="OTHER SPACE Hotel の英語版サイト画面"
                priority
              />
              <p className="mt-2 text-center text-[10px] text-muted">
                OTHER SPACE Hotel／公開中の5言語サイト
              </p>
            </div>

            <div>
              <p className="text-[11px] tracking-[0.12em] text-accent">
                {project.year} ／ {project.role}
              </p>
              <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] leading-[1.4] text-foreground">
                {project.title}
              </h2>
              <p className="mt-2 text-sm text-muted">{project.subtitle}</p>
              <p className="mt-5 max-w-[34em] text-[15px] leading-8 text-foreground">
                {project.summary}
              </p>

              {/* 数字 */}
              <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
                {project.stats.map((s) => (
                  <div key={s.label} className="bg-background px-3 py-4 text-center">
                    <div className="font-mincho text-2xl font-bold tabular-nums text-accent">
                      {s.value}
                    </div>
                    <div className="mt-1 text-[11px] leading-4 text-muted">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* 技術タグ */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <a
                href={`${project.url}/en`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-block border-b border-accent pb-0.5 text-[14px] text-accent"
              >
                実際のサイトを見る ↗
              </a>
            </div>
          </div>

        </div>

        {/* 実績本体（検証できる数字と画面） */}
        <Proof />

        {/* お名前を伏せて載せる案件 */}
        <section id="inn" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
            <div>
              <p className="text-[11px] tracking-[0.12em] text-accent">
                {privateWork.year} ／ {privateWork.role}
              </p>
              <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] font-bold leading-[1.4] text-foreground">
                {privateWork.title}
              </h2>
              <p className="mt-2 text-sm text-muted">{privateWork.subtitle}</p>
              <p className="mt-6 text-[13px] text-muted">※ {privateWork.note}</p>
            </div>
            <div>
              <p className="text-[15px] leading-8 text-foreground">{privateWork.summary}</p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {privateWork.points.map((p) => (
                  <li key={p} className="py-3 text-[15px] text-foreground">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <TapFlyer />

        {/* 相談への導線 */}
        <section className="border-t border-[color:var(--line)]">
          <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
            <h2 className="font-mincho text-2xl leading-snug tracking-tight text-[color:var(--foreground)] sm:text-3xl">
              あなたの困りごとも、聞かせてください。
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--muted)]">
              何が必要か決まっていなくても大丈夫です。ご相談は無料です。
            </p>
            <Link
              href="/#connect"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-accent px-6 py-3 text-sm font-medium text-accent transition-colors hover:border-foreground hover:text-foreground"
            >
              無料で相談する <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
