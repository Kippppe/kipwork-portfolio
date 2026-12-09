"use client";

import { useEffect, useRef } from "react";

/**
 * 背景パーティクル（ライブラリ不要の生 Canvas 2D）。
 * - 通常時：粒がゆっくり浮遊。
 * - converge=true：全粒が画面中央へ吸引されながらフェード（フェーズ2の「吸い込み」）。
 * - prefers-reduced-motion：一切描画しない（空の透明 canvas）。
 *
 * Three.js / WebGL は使わない。ブランド3色のみ：ember(#C2662B)・紙(#F6EFE1)・墨薄め(#6E5D48)。
 */
export default function ParticleField({ converge }: { converge: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const convergeRef = useRef(converge);

  // 最新の converge を rAF ループ（下の setup effect）から参照できるよう同期。
  // render 中の ref 書き込みは禁止なので effect で行う。
  useEffect(() => {
    convergeRef.current = converge;
  }, [converge]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const setup = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); // 累積を防ぐ
      ctx.scale(dpr, dpr);
    };
    setup();

    const COLORS = ["#C2662B", "#F6EFE1", "#6E5D48"];
    const COUNT = Math.min(220, Math.max(40, Math.floor((vw * vh) / 8000))); // 画面サイズで動的調整
    const cx = () => vw / 2;
    const cy = () => vh / 2;

    const particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 0.6,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      a: Math.random() * 0.4 + 0.12,
    }));

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, vw, vh);
      for (const p of particles) {
        if (convergeRef.current) {
          p.x += (cx() - p.x) * 0.05; // 中央へ吸引
          p.y += (cy() - p.y) * 0.05;
          p.a *= 0.95; // フェード
        } else {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > vw) p.vx *= -1;
          if (p.y < 0 || p.y > vh) p.vy *= -1;
        }
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener("resize", setup);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", setup);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
