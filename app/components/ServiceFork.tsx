import Image from "next/image";
import { fork } from "../lib/content";

export default function ServiceFork() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      {/* Optional small heading */}
      <p className="mb-8 text-[12px] text-muted tracking-wide">
        あなたのお困りごとは、どちらでしょうか
      </p>

      <div className="grid sm:grid-cols-2 gap-6">
        {/* ── Plate ① Inbound（写真あり） ── */}
        <a
          href={fork.inbound.href}
          className="group block border border-line rounded-[14px] bg-surface p-5 cursor-pointer hover:border-line-strong transition-colors duration-200"
        >
          {/* Photo */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] mb-4">
            <Image
              src="/interim/hotel-lobby.jpg"
              alt="OTHER SPACE Hotel のロビー — 落ち着いた照明と木の質感が特徴的なフロントエリア"
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Text */}
          <p className="font-mincho text-[15px] text-foreground leading-snug mb-2">
            {fork.inbound.title}
          </p>
          <p className="text-[12px] text-muted mb-4">
            {fork.inbound.sub}
          </p>
          <span className="text-[13px] text-accent">
            → {fork.inbound.cta}
          </span>
        </a>

        {/* ── Plate ② Recruiting（タイポ主体・写真なし） ── */}
        <a
          href={fork.recruiting.href}
          className="group block border border-line rounded-[14px] bg-surface p-5 cursor-pointer hover:border-line-strong transition-colors duration-200"
        >
          <div className="flex flex-col justify-between min-h-[220px]">
            <div>
              {/* Index number */}
              <p className="text-[11px] text-accent tracking-widest mb-4">02</p>

              {/* Title */}
              <p className="font-mincho text-[15px] text-foreground leading-snug mb-2">
                {fork.recruiting.title}
              </p>
              <p className="text-[12px] text-muted mb-6">
                {fork.recruiting.sub}
              </p>
            </div>

            <span className="text-[13px] text-accent">
              → {fork.recruiting.cta}
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
