import { fork, logo } from "../lib/content";
import FadeIn from "./FadeIn";

const items = [
  { ...fork.inbound, n: "01" },
  { ...fork.recruiting, n: "02" },
];

export default function ServiceFork() {
  return (
    <section
      id="choose"
      className="border-t border-line bg-background px-6 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        {/* ブランドの一撃 */}
        <FadeIn>
          <p className="text-center font-shizuka leading-none tracking-tight text-foreground text-[clamp(2.6rem,10vw,5.5rem)]">
            {logo.wordmark}
          </p>
          <p className="mt-5 text-center text-[13px] sm:text-[15px] text-muted">
            浅草の「現場を知るWeb屋」。あなたのお困りごとは、どちらですか？
          </p>
        </FadeIn>

        {/* 2つの大きな入口 */}
        <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-2">
          {items.map((it, i) => (
            <FadeIn key={it.href} delay={0.1 + i * 0.1}>
              <a
                href={it.href}
                className="group flex h-full min-h-[210px] cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface px-7 py-9 text-left transition-colors duration-200 hover:border-accent hover:bg-accent"
              >
                <span className="text-[12px] tracking-[0.2em] text-accent transition-colors group-hover:text-white/75">
                  {it.n}
                </span>
                <span className="mt-6 block">
                  <span className="block font-mincho leading-snug text-foreground transition-colors group-hover:text-white text-[clamp(1.4rem,4.5vw,2rem)]">
                    {it.title}
                  </span>
                  <span className="mt-3 block text-[13px] text-muted transition-colors group-hover:text-white/85">
                    — {it.sub} —
                  </span>
                </span>
                <span className="mt-7 inline-flex items-center gap-2 text-[14px] text-accent transition-colors group-hover:text-white">
                  {it.cta}
                  <span aria-hidden>→</span>
                </span>
              </a>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
