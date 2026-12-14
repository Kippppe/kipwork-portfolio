"use client";

import Link from "next/link";
import { about } from "../lib/content";
import FadeIn from "./FadeIn";
import Eyebrow from "./Eyebrow";

export default function About() {
  return (
    <section id="about" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <FadeIn>
          <Eyebrow>{about.eyebrow}</Eyebrow>
        </FadeIn>

        <FadeIn delay={0.08}>
          <h2 className="font-mincho mt-0 max-w-2xl break-keep text-3xl leading-snug tracking-tight text-foreground [overflow-wrap:anywhere] sm:text-4xl md:text-5xl">
            {about.title}
          </h2>
        </FadeIn>

        <div className="mt-12 max-w-2xl space-y-6">
          {about.body.map((p, i) => (
            <FadeIn key={i} delay={0.12 + i * 0.08}>
              <p className="text-[15px] leading-8 text-foreground">{p}</p>
            </FadeIn>
          ))}
        </div>

        {/* pull-quote */}
        <FadeIn delay={0.32}>
          <blockquote className="mt-12 border-l-2 border-accent pl-6">
            <p className="font-mincho text-lg leading-relaxed text-accent md:text-xl">
              {about.trustLine}
            </p>
          </blockquote>
        </FadeIn>

        {/* 実績ページへの導線（実績はトップに置かず /work に独立） */}
        <FadeIn delay={0.36}>
          <Link
            href="/work"
            className="mt-10 inline-flex items-center gap-2 rounded-full border border-accent px-6 py-3 text-sm font-medium text-accent transition-colors hover:border-foreground hover:text-foreground"
          >
            これまでの仕事を見る <span aria-hidden>→</span>
          </Link>
        </FadeIn>

        {/* skills — quiet hairline list */}
        <FadeIn delay={0.4}>
          <div className="mt-12">
            <p className="mb-4 text-xs uppercase tracking-[0.25em] text-muted">
              できること
            </p>
            <ul className="flex flex-wrap items-center gap-x-0 gap-y-0 divide-y divide-line border-y border-line">
              {about.skills.map((s, i) => (
                <li
                  key={s}
                  className={`w-full py-3 text-[13px] text-muted sm:w-1/2${
                    i % 2 === 0 ? " sm:pr-6" : " sm:border-l sm:border-line sm:pl-6"
                  }`}
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
