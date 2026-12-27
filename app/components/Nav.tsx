"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logo, nav } from "../lib/content";
import Wordmark from "./Wordmark";

/**
 * グローバルナビ。
 * overlay=true（ホームの v3 ライトヒーロー上）では、ヒーローを覆っている間は
 * 透明バー（地のウォルナット世界観に溶ける）にし、ヒーローを過ぎたら通常のライトバー
 * （背景＋ボーダー）へ。文字色は一貫してライトテーマ（foreground/muted/accent）。
 * overlay 無指定なら従来どおり常時ライトバー（他ページ向けに非破壊）。
 */
export default function Nav({ overlay = false }: { overlay?: boolean }) {
  const [overHero, setOverHero] = useState(overlay);
  const isHome = usePathname() === "/";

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

  const logoLabel = "kipwork — ホームへ";
  const logoClass = "flex flex-col leading-none cursor-pointer";
  const lockup = (
    <>
      {/* 幅は可変。固定 104px だと 320px 幅でナビCTAがはみ出す（旧テキスト版は約72px幅だった）。 */}
      <Wordmark className="text-foreground" width="clamp(78px, 8vw, 104px)" />
      <span className="mt-0.5 whitespace-nowrap text-[8px] tracking-[0.3em] text-muted transition-colors">
        <span className="sm:hidden">{logo.descriptorShort}</span>
        <span className="hidden sm:inline">{logo.descriptor}</span>
      </span>
    </>
  );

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
        className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6 max-[359px]:px-4"
      >
        {/* Logo lockup — トップでは「先頭へ戻る」、他のページではトップへ移動。
            トップを Link にすると何度押しても先頭に戻るとは限らないので素の <a>。 */}
        {isHome ? (
          <a href="#top" aria-label={logoLabel} className={logoClass}>
            {lockup}
          </a>
        ) : (
          <Link href="/" aria-label={logoLabel} className={logoClass}>
            {lockup}
          </Link>
        )}

        {/* Nav links — 3項目。モバイルでも折り返さず1行に収める */}
        <ul className="flex flex-nowrap items-center gap-1 max-[359px]:gap-0 sm:gap-2">
          {nav.map((item, i) => {
            const isLast = i === nav.length - 1;
            return (
              <li key={item.href}>
                {isLast ? (
                  <a
                    href={item.href}
                    className="whitespace-nowrap rounded-[7px] border border-accent px-2.5 max-[359px]:px-2 py-1 text-[12px] text-accent transition-colors cursor-pointer hover:text-foreground hover:border-foreground"
                  >
                    {item.label}
                  </a>
                ) : (
                  <a
                    href={item.href}
                    className="whitespace-nowrap px-1.5 max-[359px]:px-1 py-1 text-[12px] text-muted transition-colors cursor-pointer hover:text-foreground sm:px-2"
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
