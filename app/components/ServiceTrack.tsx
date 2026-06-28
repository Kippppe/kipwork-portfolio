import FadeIn from "./FadeIn";

type CTA = { label: string; href: string };
export default function ServiceTrack({
  id, index, eyebrow, title, value, points, cta, reverse = false, children,
}: {
  id: string; index: string; eyebrow: string; title: string; value: string;
  points: string[]; cta: CTA; reverse?: boolean; children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line">
      <div className={`mx-auto grid max-w-6xl items-center gap-x-12 gap-y-8 px-6 py-16 md:grid-cols-2 md:py-24 ${reverse ? "md:[&>*:first-child]:order-2" : ""}`}>
        <FadeIn>
          <p className="text-[11px] tracking-[0.12em] text-accent">{index} ／ {eyebrow}</p>
          <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] leading-[1.5] text-foreground">{title}</h2>
          <p className="mt-4 max-w-[34em] text-[15px] leading-8 text-muted">{value}</p>
          <ul className="mt-5 space-y-1.5">
            {points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] text-foreground"><span className="text-accent">—</span>{p}</li>
            ))}
          </ul>
          <a href={cta.href} className="mt-7 inline-block border-b border-accent pb-0.5 text-[14px] text-accent">{cta.label} →</a>
        </FadeIn>
        <FadeIn delay={0.1}>{children}</FadeIn>
      </div>
    </section>
  );
}
