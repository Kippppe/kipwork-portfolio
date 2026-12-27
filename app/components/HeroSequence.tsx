"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { preload } from "react-dom";
import { CTAS, HEADLINE, SUBLINE, TAGLINE } from "./heroContent";
import { FIELDS_URL, playLogoMotion } from "./logo-motion/player";
import Wordmark from "./Wordmark";

/**
 * ヒーロー：両手が握り合い、その間から出た灯りが i の点に収まって kipwork になる。
 * 灯りがともったら、文とボタンを出す。スクロールは止めない。
 * 設計は docs/superpowers/specs/2026-12-25-logo-animation-design.md。
 */

type Phase = "waiting" | "playing" | "lit" | "still";

const SEEN = "heroSeen"; // 同じセッションの2回目からは動かさない
const PATIENCE_MS = 2500; // 形データがこれより遅ければ、動かさずに最終状態を出す

const wasSeen = () => {
  try {
    return !!sessionStorage.getItem(SEEN);
  } catch {
    return false; // ストレージが使えない設定
  }
};
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN, "1");
  } catch {
    /* 同上 */
  }
};

export default function HeroSequence() {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [drawn, setDrawn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLHeadingElement>(null);
  const firstCtaRef = useRef<HTMLAnchorElement>(null);
  const playerRef = useRef<ReturnType<typeof playLogoMotion>>(null);

  preload(FIELDS_URL, { as: "image" });

  useEffect(() => {
    const canvas = canvasRef.current;
    const mark = markRef.current;
    const tag = tagRef.current;
    if (!canvas || !mark || !tag) return;

    const play =
      !wasSeen() &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      getComputedStyle(tag).visibility === "hidden"; // 保険（globals.css）がもう出した画面は、動かし直さない

    const player = playLogoMotion(canvas, {
      mark,
      play,
      onDrawn: () => {
        clearTimeout(patience);
        setDrawn(true);
        setPhase(play ? "playing" : "still");
      },
      onLit: () => {
        markSeen();
        setPhase((p) => (p === "playing" ? "lit" : p));
      },
      onUnavailable: () => {
        setDrawn(false);
        setPhase("still");
      },
    });
    playerRef.current = player;

    // 動かさないときは、描画を待たずに静止ロゴを出す
    const patience = window.setTimeout(
      () => {
        if (play) player.destroy();
        setPhase("still");
      },
      play ? PATIENCE_MS : 0,
    );

    return () => {
      clearTimeout(patience);
      player.destroy();
    };
  }, []);

  const skip = () => {
    setPhase("still");
    playerRef.current?.finish();
    requestAnimationFrame(() => firstCtaRef.current?.focus()); // 押したボタンは消えるので、次の操作先へ移す
  };

  return (
    <section id="top" className={`hero hero--${phase}${drawn ? " hero--drawn" : ""} -mt-14`}>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden />

      {phase === "playing" && (
        <button type="button" onClick={skip} className="hero-skip" aria-label="イントロをスキップ">
          スキップ →
        </button>
      )}

      <div className="hero-stage">
        <div ref={markRef} className="hero-mark" aria-hidden>
          <span className="hero-glow" />
          <Wordmark />
          <span className="hero-dot" />
        </div>

        <h1 ref={tagRef} className="hero-title font-mincho">
          {HEADLINE.map((line) => (
            <span key={line} className="inline-block">
              {line}
            </span>
          ))}
        </h1>
        <p className="hero-tagline font-mincho">
          {TAGLINE.map((line) => (
            <span key={line} className="inline-block">
              {line}
            </span>
          ))}
        </p>
        <p className="hero-sub">
          {SUBLINE.map((line) => (
            <span key={line} className="inline-block">
              {line}
            </span>
          ))}
        </p>

        <div className="hero-cta-row">
          {CTAS.map((c, i) => (
            <a
              key={c.href}
              href={c.href}
              ref={i === 0 ? firstCtaRef : undefined}
              className={`hero-cta ${c.primary ? "hero-cta--primary" : "hero-cta--secondary"}`}
              style={{ "--rise-delay": `${0.46 + i * 0.08}s` } as CSSProperties}
            >
              {c.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
