import FadeIn from "./FadeIn";
import { trackRecruiting } from "../lib/legacy-content";

export default function TrackRecruiting() {
  return (
    <section id="recruiting" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <FadeIn>
          <p className="text-[11px] tracking-[0.12em] text-accent">{trackRecruiting.index} ／ {trackRecruiting.eyebrow}</p>
          <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] leading-[1.5] text-foreground">
            {trackRecruiting.title}
          </h2>
          <p className="mt-4 max-w-[34em] text-[15px] leading-8 text-muted">{trackRecruiting.value}</p>
          <ul className="mt-5 space-y-1.5">
            {trackRecruiting.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] text-foreground">
                <span className="text-accent">—</span>{p}
              </li>
            ))}
          </ul>
          <p className="font-mincho mt-8 max-w-[34em] text-[15px] leading-8 text-muted">
            {trackRecruiting.honest}
          </p>
          <a href={trackRecruiting.cta.href} className="mt-7 inline-block border-b border-accent pb-0.5 text-[14px] text-accent">
            {trackRecruiting.cta.label} →
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
