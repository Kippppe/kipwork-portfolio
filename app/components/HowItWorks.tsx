import FadeIn from "./FadeIn";
import Eyebrow from "./Eyebrow";
import { howItWorks } from "../lib/content";

/** 進め方：対話から必要なものを探す、という順番そのものを見せる。沈んだ紙の上では --muted のコントラストが足りないので accent に替える。 */
export default function HowItWorks() {
  return (
    <section id="process" className="border-t border-line bg-paper-sunk [--muted:var(--accent)]">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <FadeIn>
          <Eyebrow>{howItWorks.eyebrow}</Eyebrow>
          <h2 className="font-mincho text-balance text-[clamp(1.6rem,3.6vw,2.5rem)] font-bold leading-[1.45] text-foreground">
            {howItWorks.title}
          </h2>
        </FadeIn>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {howItWorks.steps.map((s, i) => (
            <li key={s.title}>
              <FadeIn delay={i * 0.06} className="border-t border-line-strong pt-4">
                <h3 className="font-mincho text-xl font-bold text-foreground">
                  <span className="mr-3 tabular-nums text-accent">{i + 1}</span>
                  {s.title}
                </h3>
                <p className="mt-3 text-[15px] leading-7 text-foreground">{s.body}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
