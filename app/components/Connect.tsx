"use client";

import { connect } from "../lib/content";
import FadeIn from "./FadeIn";

export default function Connect() {
  return (
    <section id="connect" className="border-t border-line">
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <FadeIn>
          <p className="mb-6 text-xs uppercase tracking-[0.25em] text-muted">
            {connect.eyebrow}
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h2 className="font-mincho text-[clamp(1.75rem,4vw,2.75rem)] font-medium leading-snug tracking-tight text-foreground">
            {connect.title}
          </h2>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="mx-auto mt-6 max-w-prose leading-8 text-muted">
            {connect.lead}
          </p>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="mt-10">
            <a
              href={connect.primaryCta.href}
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 text-sm font-medium text-paper-raised transition-colors hover:bg-accent-hover active:scale-[0.98]"
            >
              {connect.primaryCta.label}
            </a>
          </div>
        </FadeIn>

        <FadeIn delay={0.4}>
          <div className="mt-6">
            <a
              href={`mailto:${connect.email}`}
              className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              {connect.email}
            </a>
          </div>

          <div className="mt-6 space-y-2">
            <p className="text-[12px] text-muted leading-6">{connect.scarcity}</p>
            <p className="text-[12px] text-muted leading-6">{connect.pricePolicy}</p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
