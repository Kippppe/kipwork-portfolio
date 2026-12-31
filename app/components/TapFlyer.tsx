import FadeIn from "./FadeIn";
import TapScene from "./TapScene";
import { tapFlyer } from "../lib/content";

/** 文節の途中で折り返さないように、かたまりごとに区切る */
const phrases = (parts: readonly string[]) =>
  parts.map((p) => (
    <span key={p} className="inline-block">
      {p}
    </span>
  ));

function Steps({ items, strong = false }: { items: readonly string[]; strong?: boolean }) {
  return (
    <ol className={`tap-steps${strong ? " tap-steps--strong" : ""}`}>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ol>
  );
}

const ITEM_ART = {
  // 会計トレーに載ったカード
  card: (
    <>
      <path fill="var(--ink)" d="M14 92 C50 87 110 88 146 91 C151 92 151 97 146 98 C110 101 50 101 14 98 C9 97 9 93 14 92 Z" />
      <g transform="rotate(-7 80 56)">
        <path fill="var(--accent)" d="M34 27 C64 23 98 23 126 27 C131 28 133 31 133 35 C135 49 135 63 133 77 C133 82 130 84 126 85 C98 88 64 88 34 85 C30 84 27 82 27 77 C25 63 25 49 27 35 C27 31 29 28 34 27 Z" />
        <circle cx="54" cy="56" r="13" fill="none" stroke="var(--paper)" strokeWidth="3.5" />
        <path d="M80 50 H118 M80 63 H106" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
  // メニュー表に貼った丸いステッカー
  sticker: (
    <>
      <path fill="var(--line-strong)" d="M42 7 C62 4 88 4 107 7 C111 8 113 10 113 14 C115 42 115 70 113 98 C113 102 111 104 107 105 C88 108 62 108 42 105 C38 104 36 102 36 98 C34 70 34 42 36 14 C36 10 38 8 42 7 Z" />
      <path d="M59 22 H90 M48 40 H101 M48 53 H92 M48 66 H70" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="101" cy="78" r="29" fill="var(--ink)" stroke="var(--surface)" strokeWidth="3" />
      <circle cx="101" cy="78" r="15" fill="none" stroke="var(--paper)" strokeWidth="3.5" />
    </>
  ),
  // レジ横のスタンド。QRコード付き
  stand: (
    <>
      <path fill="var(--ink)" d="M14 98 C50 94 110 95 146 97 C151 98 151 103 146 104 C110 106 50 106 14 104 C9 103 9 99 14 98 Z" />
      <path fill="var(--ink)" d="M50 12 C68 9 94 9 111 12 C115 13 117 15 117 19 C115 41 116 64 118 82 C119 88 124 90 127 94 C129 97 127 100 122 100 C98 98 62 98 38 100 C33 100 31 97 34 94 C37 90 42 88 42 82 C45 64 45 41 44 19 C44 15 46 13 50 12 Z" />
      <circle cx="80" cy="35" r="13" fill="none" stroke="var(--paper)" strokeWidth="3.5" />
      <rect x="66" y="58" width="28" height="28" rx="2" fill="var(--paper-raised)" />
      <path fill="var(--ink)" d="M69 61h8v8h-8z M83 61h8v8h-8z M69 75h8v8h-8z M80 72h4v4h-4z M87 72h4v4h-4z M83 79h4v4h-4z M88 79h3v4h-3z" />
      <path fill="var(--paper-raised)" d="M71.500 63.500h3v3h-3z M85.500 63.500h3v3h-3z M71.500 77.500h3v3h-3z" />
    </>
  ),
};

/** 自社開発の道具。お店に渡す営業用チラシと同じ紙面を、画面に組み直したもの。 */
export default function TapFlyer() {
  const { steps } = tapFlyer;
  return (
    <section id="tap" className="border-t border-line bg-paper-sunk px-3 py-14 sm:px-6 md:py-24">
      <div className="mx-auto max-w-5xl overflow-hidden border border-line-strong bg-background shadow-[0_14px_34px_rgba(46,34,25,0.10)]">
        {/* 何の道具か */}
        <div className="grid items-end gap-8 pt-9 md:grid-cols-2 md:gap-4 md:pt-14">
          <div className="px-5 sm:px-10 md:self-center md:pr-0 lg:pl-14">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-bold text-foreground">{tapFlyer.name}</span>
              <span className="text-[13px] text-accent">{tapFlyer.status}</span>
            </p>
            <h2 className="font-mincho mt-4 text-[clamp(1.75rem,8.4vw,2.9rem)] font-semibold leading-[1.36] text-foreground md:text-[clamp(1.9rem,4.2vw,2.9rem)]">
              {tapFlyer.title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="mt-5 max-w-[27em] text-[15px] font-medium leading-8 text-foreground">{tapFlyer.lead}</p>
          </div>
          <div className="pl-5 sm:pl-10 md:pl-0">
            <TapScene />
          </div>
        </div>

        <div className="px-5 pb-10 sm:px-10 md:pb-14 lg:px-14">
          {/* 手間の比較 */}
          <FadeIn>
            <h3 className="font-mincho mt-10 text-[clamp(1.1rem,5.8vw,1.6rem)] font-semibold leading-[1.5] text-foreground">
              {phrases(steps.title)}
            </h3>
            <dl className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-[7.5rem_1fr] sm:gap-y-5">
              <dt className="text-[14px] font-bold leading-6 text-foreground">{steps.usual.label}</dt>
              <dd>
                <Steps items={steps.usual.items} />
              </dd>
              <dt className="mt-3 text-[14px] font-bold leading-6 text-foreground sm:mt-0">{steps.withTap.label}</dt>
              <dd>
                <Steps items={steps.withTap.items} strong />
              </dd>
            </dl>
          </FadeIn>

          {/* お店にとっての理由 */}
          <FadeIn>
            <ul className="mt-9 grid gap-7 border-t border-line-strong pt-8 md:grid-cols-[1.35fr_1fr_1fr] md:gap-8">
              {tapFlyer.points.map((p) => (
                <li key={p.title}>
                  <h3 className="font-mincho text-[17px] font-semibold leading-[1.5] text-foreground">{p.title}</h3>
                  <p className="mt-2 text-[14px] leading-7 text-foreground">{p.body}</p>
                  {"source" in p && (
                    <a
                      href={p.source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block whitespace-nowrap text-[11px] leading-6 text-accent sm:text-[12px] underline underline-offset-2 hover:text-foreground"
                    >
                      {p.source.label} <span aria-hidden>↗</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </FadeIn>

          {/* 3種類 */}
          <FadeIn>
            <ul className="mt-10 grid gap-px border border-line-strong bg-line-strong sm:grid-cols-3">
              {tapFlyer.items.map((it) => (
                <li key={it.kind} className="flex items-center gap-5 bg-surface px-5 py-5 sm:flex-col sm:gap-3 sm:py-7 sm:text-center">
                  <svg viewBox="0 0 160 112" aria-hidden className="h-auto w-28 shrink-0 sm:w-36">
                    {ITEM_ART[it.kind]}
                  </svg>
                  <div>
                    <p className="font-bold text-foreground">{it.name}</p>
                    <p className="mt-1 text-[13px] leading-6 text-foreground">{it.place}</p>
                  </div>
                </li>
              ))}
            </ul>
          </FadeIn>

          {/* 細かい決まりごと */}
          <div className="mt-8 border-t border-line-strong">
            {tapFlyer.details.map((d) => (
              <details key={d.title} className="group border-b border-line-strong">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-foreground transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                  {d.title}
                  <span aria-hidden className="text-accent transition-transform duration-200 group-open:rotate-45">
                    ＋
                  </span>
                </summary>
                <p className="max-w-[44em] pb-5 text-[14px] leading-7 text-foreground">{d.body}</p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-[12px] leading-6 text-muted">{tapFlyer.note}</p>
        </div>
      </div>
    </section>
  );
}
