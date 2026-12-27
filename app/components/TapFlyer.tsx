import FadeIn from "./FadeIn";
import { tapFlyer } from "../lib/content";

/** 自社開発の道具と、お店に渡すチラシ。画像ではなく文字で組む（検索・読み上げ・拡大に対応するため）。 */
export default function TapFlyer() {
  const { sheet } = tapFlyer;
  return (
    <section id="tap" className="border-t border-line bg-paper-sunk">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-6 py-20 md:grid-cols-[5fr_7fr] md:py-28">
        <FadeIn>
          <p className="text-[12px] tracking-[0.12em] text-accent">{tapFlyer.role}</p>
          <h2 className="font-mincho mt-3 text-balance text-[clamp(1.5rem,3.5vw,2.1rem)] font-bold leading-[1.4] text-foreground">
            {tapFlyer.title}
          </h2>
          <p className="mt-2 text-sm text-foreground">{tapFlyer.subtitle}</p>
          <p className="mt-5 max-w-[34em] text-[15px] leading-8 text-foreground">{tapFlyer.summary}</p>
        </FadeIn>

        <FadeIn amount={0.1}>
          <figure>
            <div className="border border-line-strong bg-surface px-5 py-8 shadow-[0_14px_34px_rgba(46,34,25,0.10)] sm:px-10 sm:py-11">
              <h3 className="font-mincho border-b-2 border-foreground pb-3 text-xl font-bold text-foreground sm:text-2xl">
                {sheet.heading}
              </h3>

              <dl className="mt-6 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
                {sheet.items.map((it) => (
                  <div key={it.name} className="bg-surface px-4 py-4">
                    <dt className="font-bold text-foreground">{it.name}</dt>
                    <dd className="mt-1 text-[13px] leading-6 text-muted">{it.use}</dd>
                    <dd className="text-[13px] leading-6 text-muted">置き場所：{it.place}</dd>
                  </div>
                ))}
              </dl>

              {sheet.sections.map((s, i) => (
                <div key={s.title} className="mt-8">
                  <h4 className="border-l-4 border-accent pl-3 font-bold text-foreground">
                    {i + 1}. {s.title}
                  </h4>
                  <p className="mt-3 text-[14px] leading-7 text-foreground">{s.body}</p>
                  {s.list.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] leading-7 text-foreground marker:text-accent">
                      {s.list.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <figcaption className="mt-3 text-[12px] leading-6 text-foreground">{sheet.caption}</figcaption>
          </figure>
        </FadeIn>
      </div>
    </section>
  );
}
