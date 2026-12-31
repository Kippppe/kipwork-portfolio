import Link from "next/link";
import FadeIn from "./FadeIn";
import Eyebrow from "./Eyebrow";
import { services } from "../lib/content";

/** できること：頼める3つを横に並べ、ひと目で見渡せるようにする。 */
export default function Services() {
  return (
    <section id="services" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <FadeIn>
          <Eyebrow>{services.eyebrow}</Eyebrow>
          <h2 className="font-mincho text-balance text-[clamp(1.6rem,3.6vw,2.5rem)] font-bold leading-[1.45] text-foreground">
            {services.title}
          </h2>
          <p className="mt-5 max-w-[38em] text-[15px] leading-8 text-muted">{services.lead}</p>
        </FadeIn>

        <FadeIn>
          <h3 className="font-mincho mt-12 text-balance text-[1.2rem] font-bold leading-[1.5] text-foreground md:mt-14">
            {services.casesTitle}
          </h3>
          <ul className="mt-5 border-t border-line">
            {services.cases.map((c) => (
              <li key={c.who} className="grid gap-3 border-b border-line py-6 md:grid-cols-[8rem_1fr_1fr] md:gap-8">
                <p className="flex items-baseline gap-3 md:block">
                  <span className="text-[15px] font-medium text-foreground">{c.who}</span>
                  <span className="text-[12px] text-accent md:mt-1 md:block">{c.status}</span>
                </p>
                <div>
                  <p className="text-[12px] text-accent">困りごと</p>
                  <p className="mt-1 text-[14px] leading-7 text-muted">{c.before}</p>
                </div>
                <div>
                  <p className="text-[12px] text-accent">やったこと</p>
                  <p className="mt-1 text-[15px] leading-7 text-foreground">{c.after}</p>
                </div>
              </li>
            ))}
          </ul>
        </FadeIn>

        <ul className="mt-12 grid gap-12 md:mt-16 md:grid-cols-3 md:gap-10">
          {services.items.map((item, i) => (
            <li key={item.index}>
              <FadeIn delay={i * 0.08} amount={0.15} className="flex h-full flex-col border-t-2 border-accent pt-5">
                <p className="flex items-baseline justify-between gap-3 text-[12px] text-accent">
                  <span className="tabular-nums tracking-[0.12em]">{item.index}</span>
                  <span>{item.status}</span>
                </p>
                <h3 className="font-mincho mt-3 text-balance text-[1.35rem] font-bold leading-[1.5] text-foreground">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-foreground">{item.body}</p>
                <ul className="mt-5 space-y-2">
                  {item.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[14px] leading-6 text-muted">
                      <span aria-hidden className="text-accent">—</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto pt-6">
                  <Link
                    href={item.link.href}
                    className="inline-block border-b border-accent pb-0.5 text-[14px] text-accent transition-colors hover:border-foreground hover:text-foreground"
                  >
                    {item.link.label} <span aria-hidden>→</span>
                  </Link>
                </p>
              </FadeIn>
            </li>
          ))}
        </ul>

        <FadeIn>
          <p className="font-mincho mt-14 text-balance text-lg leading-relaxed text-foreground md:mt-16 md:text-xl">
            {services.closing}
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
