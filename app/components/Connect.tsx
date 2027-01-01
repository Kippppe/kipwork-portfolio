import { connect } from "../lib/content";
import ContactForm from "./ContactForm";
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
          <h2 className="font-mincho text-balance text-[clamp(1.6rem,4vw,2.5rem)] font-medium leading-snug tracking-tight text-foreground">
            {connect.title}
          </h2>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="mx-auto mt-6 max-w-prose leading-8 text-muted">
            {connect.lead}
          </p>
        </FadeIn>

        <FadeIn delay={0.3}>
          <p className="mt-6 text-balance text-[13px] leading-6 text-muted">{connect.pricePolicy}</p>
        </FadeIn>

        <FadeIn amount={0.05} className="mx-auto mt-12 max-w-xl">
          <ContactForm />
        </FadeIn>

        <FadeIn>
          <p className="mt-10 text-sm text-muted">
            {connect.emailLead}
            <a
              href={`mailto:${connect.email}`}
              className="block underline-offset-4 hover:text-foreground hover:underline"
            >
              {connect.email}
            </a>
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
