import type { Metadata } from "next";
import Link from "next/link";
import Nav from "../components/Nav";
import BrowserFrame from "../components/BrowserFrame";
import Proof from "../components/Proof";
import Footer from "../components/Footer";
import { brand, SITE_URL, work } from "../lib/content";

export const metadata: Metadata = {
  title: `実績 — ${brand.name}`,
  description:
    "浅草のホテル「OTHER SPACE Asakusa」で手がけた多言語サイトの実績。5言語対応・検索評価100点・構造化データのエラー0を、誰でも確かめられる形で公開しています。",
  alternates: { canonical: `${SITE_URL}/work` },
  robots: { index: true, follow: true },
};

export default function WorkPage() {
  const project = work.projects[0];

  return (
    <>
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
        </div>

        {/* 案件カード：実名・実物はこのページだけに出す（Top では伏せる方針） */}
        <div className="mx-auto w-full max-w-6xl px-6 pb-4 pt-12">
          <div className="grid items-start gap-10 md:grid-cols-2">
            <div>
              <BrowserFrame
                src={project.cover}
                url="otherspacehotel.com/en"
                alt="OTHER SPACE Hotel 浅草の英語版サイト画面"
                priority
              />
              <p className="mt-2 text-center text-[10px] text-muted">
                OTHER SPACE Hotel 浅草／実在の5言語サイト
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

        {/* 相談への導線 */}
        <section className="border-t border-[color:var(--line)]">
          <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
            <h2 className="font-mincho text-2xl leading-snug tracking-tight text-[color:var(--foreground)] sm:text-3xl">
              同じことを、あなたのお店でも。
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--muted)]">
              いまのサイトのどこが弱いのか、まずは無料でお伝えします。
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
