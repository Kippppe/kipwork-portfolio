"use client";

import { experience } from "../lib/content";
import FadeIn from "./FadeIn";
import Eyebrow from "./Eyebrow";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "../lib/motion";

export default function Experience() {
  const reduce = useReducedMotion();

  return (
    <section id="experience" className="border-t border-line px-6 py-24 sm:py-32">
      <div className="mx-auto w-full max-w-6xl">
        <FadeIn>
          <Eyebrow>{experience.eyebrow}</Eyebrow>
        </FadeIn>
        <FadeIn delay={0.08}>
          <h2 className="font-mincho text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {experience.title}
          </h2>
        </FadeIn>

        <div className="relative mt-16 max-w-3xl">
          {/* 縦線 */}
          <motion.div
            initial={{ scaleY: reduce ? 1 : 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 1.2, ease: EASE_OUT }}
            style={{ transformOrigin: "top" }}
            className="absolute left-3 top-2 h-full w-px bg-line"
          />

          <ul className="space-y-12">
            {experience.items.map((item, i) => (
              <li key={i} className="relative pl-12">
                {/* ノード */}
                <motion.span
                  initial={{ scale: reduce ? 1 : 0.4, opacity: reduce ? 1 : 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{
                    duration: 0.4,
                    delay: reduce ? 0 : 0.1 + i * 0.1,
                    ease: EASE_OUT,
                  }}
                  className="absolute left-0 top-1.5 grid h-7 w-7 place-items-center rounded-full border border-line bg-background"
                >
                  <span className="h-2 w-2 rounded-full bg-accent" />
                </motion.span>

                <FadeIn delay={i * 0.05}>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted tabular-nums">
                    {item.period}
                  </p>
                  <h3 className="font-mincho mt-2 text-xl font-bold text-foreground sm:text-2xl">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{item.org}</p>
                  <p className="mt-4 text-sm leading-7 text-foreground">{item.summary}</p>
                  {item.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </FadeIn>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
