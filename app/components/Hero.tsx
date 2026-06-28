"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { hero } from "../lib/content";
import { EASE_OUT } from "../lib/motion";
import BrowserFrame from "./BrowserFrame";
import MultilingualHeadline from "./MultilingualHeadline";
import FadeIn from "./FadeIn";

export default function Hero() {
  const reduce = useReducedMotion();

  return (
    <section id="top" className="relative bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 pt-32 pb-24 sm:pt-40 sm:pb-32 flex min-h-[90svh] items-center">
        <div className="grid w-full gap-x-12 gap-y-16 md:grid-cols-[1.25fr_1fr] md:items-center">

          {/* ── LEFT: テキスト列 ── */}
          <div className="flex flex-col gap-y-8">

            {/* Eyebrow */}
            <FadeIn delay={0} y={8}>
              <div className="flex items-center gap-3">
                <span className="block h-px w-[18px] bg-accent" aria-hidden />
                <span className="text-[11px] tracking-[0.14em] text-muted uppercase">
                  {hero.eyebrow}
                </span>
              </div>
            </FadeIn>

            {/* H1 — 3行見出し。2行目のみ MultilingualHeadline で5言語循環 */}
            <FadeIn delay={0.1} y={10}>
              <h1 className="font-mincho text-[clamp(1.9rem,5vw,2.9rem)] leading-[1.45] text-foreground">
                {/* 1行目 */}
                <span className="block">{hero.headlineLines[0]}</span>
                {/* 2行目: 5言語循環（唯一のアクセントモーション） */}
                <span className="block">
                  <MultilingualHeadline
                    variants={hero.headlineCycle}
                    dwell={hero.cycleDwell}
                    swap={hero.cycleSwap}
                    className="text-accent"
                  />
                </span>
                {/* 3行目 */}
                <span className="block">{hero.headlineLines[2]}</span>
              </h1>
            </FadeIn>

            {/* Subhead */}
            <FadeIn delay={0.2} y={8}>
              <p className="text-[13px] leading-[1.85] text-muted max-w-[34em]">
                {hero.subhead}
              </p>
            </FadeIn>

            {/* CTAs */}
            <FadeIn delay={0.3} y={8}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={hero.primaryCta.href}
                  className="inline-flex items-center gap-1.5 text-sm text-accent border-b border-accent pb-0.5 hover:opacity-70 transition-opacity duration-200"
                >
                  {hero.primaryCta.label}
                </Link>
                <span className="hidden sm:block text-[color:var(--line)] text-xs" aria-hidden>
                  |
                </span>
                <Link
                  href={hero.secondaryCta.href}
                  className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground transition-colors duration-200"
                >
                  {hero.secondaryCta.label}
                </Link>
              </div>
            </FadeIn>

            {/* Proof — hairline inline list */}
            <FadeIn delay={0.4} y={6}>
              <ul className="flex flex-wrap items-center gap-0" aria-label="実績サマリー">
                {hero.proof.map((item, i) => (
                  <li key={item} className="flex items-center">
                    {i > 0 && (
                      <span className="mx-2.5 text-[10px] text-muted" aria-hidden>
                        |
                      </span>
                    )}
                    <span className="text-[10px] text-muted">{item}</span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>

          {/* ── RIGHT: ブラウザフレーム（大） ── */}
          <div className="flex flex-col gap-y-3 md:order-last order-first">
            <FadeIn delay={0.15} y={12} once amount={0.2}>
              <BrowserFrame
                src={hero.heroShot.src}
                alt={hero.heroShot.alt}
                url={hero.heroShot.url}
                priority
              />
            </FadeIn>
            <FadeIn delay={0.25} y={6}>
              <p className="text-[10px] text-muted text-center">
                OTHER SPACE Hotel 浅草／実在の5言語サイト
              </p>
            </FadeIn>
          </div>

        </div>
      </div>
    </section>
  );
}
