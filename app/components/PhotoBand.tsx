import Image from "next/image";

export default function PhotoBand({
  src, alt, quote, caption,
}: { src: string; alt: string; quote: string; caption?: string }) {
  return (
    <section className="relative isolate flex min-h-[42vh] items-center justify-center overflow-hidden px-6 py-24 text-center">
      <Image src={src} alt={alt} fill sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-ink-band/65" aria-hidden />
      <div className="max-w-2xl">
        {/* quote の \n で改行し、狭い幅では句読点か空白でだけ折り返す */}
        <p className="font-mincho whitespace-pre-line break-keep text-2xl leading-relaxed text-paper-raised [overflow-wrap:anywhere] sm:text-3xl">{quote}</p>
        {caption ? <p className="mt-5 text-[11px] tracking-[0.2em] text-line-strong">{caption}</p> : null}
      </div>
    </section>
  );
}
