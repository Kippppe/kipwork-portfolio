"use client";

import { logo, nav } from "../lib/content";

export default function Nav() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur border-b border-line">
      <nav
        aria-label="グローバル"
        className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6"
      >
        {/* Logo lockup */}
        <a href="#top" className="flex flex-col leading-none cursor-pointer">
          <span className="font-shizuka text-[17px] text-foreground tracking-[0.05em]">
            {logo.wordmark}
          </span>
          <span className="text-[8px] text-muted tracking-[0.3em] mt-0.5">
            {logo.descriptor}
          </span>
        </a>

        {/* Nav links */}
        <ul className="flex items-center gap-1 flex-wrap justify-end">
          {nav.map((item, i) => {
            const isLast = i === nav.length - 1;
            return (
              <li key={item.href}>
                {isLast ? (
                  <a
                    href={item.href}
                    className="text-[12px] text-accent border border-accent rounded-[7px] px-2.5 py-1 transition-colors hover:text-foreground hover:border-foreground cursor-pointer"
                  >
                    {item.label}
                  </a>
                ) : (
                  <a
                    href={item.href}
                    className="text-[12px] text-muted transition-colors hover:text-foreground cursor-pointer px-2 py-1"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
