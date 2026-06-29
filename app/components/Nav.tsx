"use client";

import { useEffect, useState } from "react";
import { logo, nav } from "../lib/content";

/**
 * グローバルナビ。
 * overlay=true（ホームの v3 ライトヒーロー上）では、ヒーローを覆っている間は
 * 透明バー（地のウォルナット世界観に溶ける）にし、ヒーローを過ぎたら通常のライトバー
 * （背景＋ボーダー）へ。文字色は一貫してライトテーマ（foreground/muted/accent）。
 * overlay 無指定なら従来どおり常時ライトバー（他ページ向けに非破壊）。
 */
export default function Nav({ overlay = false }: { overlay?: boolean }) {
  const [overHero, setOverHero] = useState(overlay);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => {
      // ヒーロー（約100vh）を 2/3 ほどスクロールしたら通常バーへ。
      setOverHero(window.scrollY < window.innerHeight * 0.66);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  const floating = overlay && overHero; // ヒーロー上＝透明バー（地に溶ける）

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur transition-colors duration-300 ${
        floating
          ? "bg-transparent border-b border-transparent"
          : "bg-background/80 border-b border-line"
      }`}
    >
      <nav
        aria-label="グローバル"
        className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6"
      >
        {/* Logo lockup */}
        <a href="#top" className="flex flex-col leading-none cursor-pointer">
          <span className="font-shizuka text-[17px] tracking-[0.05em] text-foreground transition-colors">
            {logo.wordmark}
          </span>
          <span className="text-[8px] tracking-[0.3em] mt-0.5 text-muted transition-colors">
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
                    className="text-[12px] rounded-[7px] px-2.5 py-1 border text-accent border-accent transition-colors cursor-pointer hover:text-foreground hover:border-foreground"
                  >
                    {item.label}
                  </a>
                ) : (
                  <a
                    href={item.href}
                    className="text-[12px] px-2 py-1 text-muted transition-colors cursor-pointer hover:text-foreground"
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
