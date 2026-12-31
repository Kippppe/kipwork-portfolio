"use client";

import { hero } from "../lib/legacy-content";
import MultilingualHeadline from "./MultilingualHeadline";
import FadeIn from "./FadeIn";
import { ArrowDown } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col items-center justify-center bg-background px-6 text-center"
    >
      {/* Eyebrow — 誰が（一目で） */}
      <FadeIn delay={0} y={8}>
        <p className="mb-7 sm:mb-9 text-[11px] sm:text-[12px] uppercase tracking-[0.22em] text-muted">
          {hero.eyebrow}
        </p>
      </FadeIn>

      {/* 大見出し（3行・2行目は5言語循環）*/}
      <FadeIn delay={0.12} y={14}>
        <h1 className="font-mincho text-foreground leading-[1.32] text-[clamp(2rem,7.5vw,4.6rem)]">
          <span className="block">{hero.headlineLines[0]}</span>
          <span className="block text-accent">
            <MultilingualHeadline
              variants={hero.headlineCycle}
              dwell={hero.cycleDwell}
              swap={hero.cycleSwap}
            />
          </span>
          <span className="block">{hero.headlineLines[2]}</span>
        </h1>
      </FadeIn>

      {/* 何の人・何のサイトか（平易な一文）*/}
      <FadeIn delay={0.38} y={10}>
        <p className="mt-9 sm:mt-11 max-w-[42rem] text-[14px] sm:text-[15px] leading-[2] text-muted">
          {hero.whatLine}
        </p>
      </FadeIn>

      {/* スクロール誘導 */}
      <FadeIn delay={0.55} y={6}>
        <a
          href="#choose"
          className="group mt-14 inline-flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted transition-colors duration-200 hover:text-foreground"
        >
          あなたのお困りごとは？
          <ArrowDown className="h-4 w-4 text-accent motion-safe:animate-bounce" aria-hidden />
        </a>
      </FadeIn>
    </section>
  );
}
