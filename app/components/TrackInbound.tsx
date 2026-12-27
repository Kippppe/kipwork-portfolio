import FadeIn from "./FadeIn";
import { trackInbound } from "../lib/legacy-content";

/**
 * トラック①：海外集客。
 * 実在案件（ホテル名・サイト画面）は Top では出さず、実績ページ（/work）に集約している。
 * ここではサービスの中身だけを語り、証拠は「実績を見る」で受け渡す。
 * レイアウトは TrackRecruiting と揃えた1カラム。
 */
export default function TrackInbound() {
  return (
    <section id="inbound" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <FadeIn>
          <p className="text-[11px] tracking-[0.12em] text-accent">
            {trackInbound.index} ／ {trackInbound.eyebrow}
          </p>
          <h2 className="font-mincho mt-3 text-[clamp(1.5rem,3.5vw,2.1rem)] leading-[1.5] text-foreground">
            {trackInbound.title}
          </h2>
          <p className="mt-4 max-w-[34em] text-[15px] leading-8 text-muted">{trackInbound.value}</p>
          <ul className="mt-5 space-y-1.5">
            {trackInbound.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] text-foreground">
                <span className="text-accent">—</span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
            <a
              href={trackInbound.cta.href}
              className="inline-block border-b border-accent pb-0.5 text-[14px] text-accent"
            >
              {trackInbound.cta.label} →
            </a>
            <a
              href="/work"
              className="inline-block border-b border-line pb-0.5 text-[14px] text-muted transition-colors hover:border-foreground hover:text-foreground"
            >
              実際につくったものを見る →
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
