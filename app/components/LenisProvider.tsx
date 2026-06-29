"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis } from "../lib/lenisBus";

/**
 * Lenis スムーススクロール。
 * prefers-reduced-motion 時はネイティブスクロールへフォールバック。
 */
export default function LenisProvider() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    // ヒーローのイントロがスクロールロックを要求していれば、生成直後に反映。
    setLenis(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
