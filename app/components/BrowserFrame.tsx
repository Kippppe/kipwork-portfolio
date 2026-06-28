import Image from "next/image";

export default function BrowserFrame({
  src, alt, url, priority = false,
}: { src: string; alt: string; url: string; priority?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-[0_1px_2px_rgba(31,31,31,0.03),0_14px_34px_rgba(31,31,31,0.07)]">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
        <span className="ml-2 font-mono text-[11px] text-muted">{url}</span>
      </div>
      <div className="relative aspect-[16/10] w-full">
        <Image src={src} alt={alt} fill priority={priority} sizes="(min-width:768px) 42vw, 100vw" className="object-cover object-top" />
      </div>
    </figure>
  );
}
