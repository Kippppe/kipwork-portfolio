"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { lockScroll, unlockScroll } from "../lib/lenisBus";
import {
  CENTRAL_LINES,
  NETWORK_LABELS,
  STREAM_CAPTIONS,
  CTAS,
  BRAND,
  type HeroLabel,
  type HeroStream,
} from "./heroContent";
import Wordmark from "./Wordmark";

/**
 * ヒーロー v6 — 「Two Arrivals」。
 * 周囲に「到来する人の声」を2ストリームで配置：
 *   inbound（海外のお客様の声・多言語）／ recruit（応募者の声・日本語）。
 * デスクトップは左右・モバイルは上下でゾーン分けし、各ゾーンに見出し（caption）を添える
 * ＝「何が集まるのか」を動きの中で明示する（動き＝メッセージ）。
 * 声は中央キーフレーズ「届けたい人に、届く。」へ吸い込まれ、Kipwork に結実。
 * 2ストリームは最終CTA（inbound / recruiting）と 1:1 対応＝CTAが収束の受け皿になる。
 *
 * 可読性バジェット：ラベルは少数・大きめ・濃いめ・滞留 ~1.2s（v5 の ~0.5s から拡大）。
 * アニメは CSS キーフレーム駆動（per-element animation-delay）。React は
 * `.is-playing` / `.hero-done` クラスとスクロールロックのみ管理し、60fps を確保。
 * 最終状態は `.hero-done` が rAF 非依存で確実にピン留めする（背景タブ停止・reduced・再訪の保険）。
 */

// ── 設定（決定的）─────────────────────────────────────────────
const q = (n: number) => Math.round(n * 100) / 100;

type KO = { x0: number; x1: number; y0: number; y1: number };
type Pt = { x: number; y: number };
type GridCfg = {
  cols: number;
  rows: number;
  koCols: [number, number]; // 除外する列レンジ（含む）
  koRows: [number, number]; // 除外する行レンジ（含む）
  keep: number; // 実際にラベルを置くセル数（各ストリーム keep/2・中心に近い順）
  ko: KO;
  captions: Record<HeroStream, Pt>; // ゾーン見出しの位置（0..1000）
};

function makeCfg(
  cols: number,
  rows: number,
  kc: [number, number],
  kr: [number, number],
  keep: number,
  captions: Record<HeroStream, Pt>,
): GridCfg {
  const colPitch = 1000 / cols;
  const rowPitch = 1000 / rows;
  return {
    cols,
    rows,
    koCols: kc,
    koRows: kr,
    keep,
    ko: {
      x0: q(kc[0] * colPitch),
      x1: q((kc[1] + 1) * colPitch),
      y0: q(kr[0] * rowPitch),
      y1: q((kr[1] + 1) * rowPitch),
    },
    captions,
  };
}

// デスクトップ：10×10 格子・中央KO。左半分＝inbound／右半分＝recruit、各11声＝計22。
// 見出しは各ゾーン上部（声の群れの「題」として最初に読まれる位置）。
const DESKTOP_CFG = makeCfg(10, 10, [2, 7], [3, 6], 22, {
  inbound: { x: 250, y: 130 },
  recruit: { x: 750, y: 130 },
});
// モバイル：3×10 格子・全幅KO。上帯＝inbound／下帯＝recruit、各3声＝計6（少数・完全可読）。
// 見出しは帯とKOの境界＝見出しが群れと中央を橋渡しする位置。
const MOBILE_CFG = makeCfg(3, 10, [0, 2], [3, 7], 6, {
  inbound: { x: 500, y: 310 },
  recruit: { x: 500, y: 790 },
});

// ── v6「Two Arrivals」タイムライン（ms・全ビート整合済み）──────────────
// v5 比 +0.7s は全て「声の滞留」に投資（ラベルが読める時間 ~0.5s → ~1.2s）。
const GATHER_MS = 2300; // Beat4 開始＝.is-gathering 付与（吸い込み）
const UNLOCK_MS = 3840; // Beat7 開始＝スクロール解除（ブランドは出現済み）
const DONE_MS = 4300; // 最終静止へピン留め（ブランド＋CTA）
const WATCHDOG_MS = 5600; // DONE + 余裕（遅い端末のタイマードリフト保険）
const TIERS = [0.5, 0.62, 0.75]; // 声の3階調（v5比で濃く＝声は文脈でなくメッセージ本体）

// ── 決定的擬似乱数（tier・ラベル割当のみ。座標文字列には一切入れない）─────
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffledOrder(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  const rng = mulberry32(seed);
  for (let k = n - 1; k > 0; k--) {
    const j = Math.floor(rng() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

// ── 直交(PCB)パス構築（丸角）─────────────────────────────────
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
function toward(from: Pt, to: Pt, r: number): Pt {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: from.x + ((to.x - from.x) / len) * r, y: from.y + ((to.y - from.y) / len) * r };
}
function buildPath(pts: Pt[]): string {
  const R = 8;
  if (pts.length <= 2) {
    return `M ${q(pts[0].x)} ${q(pts[0].y)} L ${q(pts[pts.length - 1].x)} ${q(pts[pts.length - 1].y)}`;
  }
  let d = `M ${q(pts[0].x)} ${q(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const P = pts[i - 1];
    const C = pts[i];
    const N = pts[i + 1];
    const r = Math.min(R, dist(P, C) / 2, dist(C, N) / 2);
    if (r >= 0.5) {
      const a = toward(C, P, r);
      const b = toward(C, N, r);
      d += ` L ${q(a.x)} ${q(a.y)} Q ${q(C.x)} ${q(C.y)} ${q(b.x)} ${q(b.y)}`;
    } else {
      // 角が極小（ほぼ直線/ゼロ長レッグ）なら退化した二次曲線を避け、直線で繋ぐ。
      d += ` L ${q(C.x)} ${q(C.y)}`;
    }
  }
  const last = pts[pts.length - 1];
  d += ` L ${q(last.x)} ${q(last.y)}`;
  return d;
}

type HeroNode = {
  key: number;
  cx: number; // ラベル中心 X（0..1000）
  cy: number; // ラベル中心 Y（0..1000）
  d: string; // ラベル→中心(500,500) の直線フィラメント（KOクリップで内側は描かれず＝見出しに吸収）
  tier: number;
  dx: number; // 吸い込み：中心(50%)への横デルタ（vw）
  dy: number; // 吸い込み：中心(50%)への縦デルタ（vh）
  rd: number; // Beat3 フィラメント描画 遅延 s（内周先）
  cd: number; // Beat4 内向き光 遅延 s（外周先）
  ld: number; // Beat3 ラベル出現 遅延 s
  sd: number; // Beat4 吸い込み 遅延 s（.is-gathering 起点・外周先）
  text: string;
  lang: string;
};

function buildNodes(labels: HeroLabel[], cfg: GridCfg): HeroNode[] {
  const { cols, rows, ko, koCols, koRows, keep, captions } = cfg;
  const colPitch = 1000 / cols;
  const rowPitch = 1000 / rows;
  const centerC = (cols - 1) / 2;
  const centerR = (rows - 1) / 2;
  // モバイル（KOが全幅）は上下split、デスクトップは左右split。
  const splitByY = ko.x0 <= 0 && ko.x1 >= 1000;

  // 中央KO からの正規化距離 g（0=見出し直近, ~0.83=画面端）。
  const gFor = (cx: number, cy: number): number => {
    const gx =
      cx < ko.x0 ? (ko.x0 - cx) / (ko.x0 || 1) : cx > ko.x1 ? (cx - ko.x1) / (1000 - ko.x1 || 1) : 0;
    const gy =
      cy < ko.y0 ? (ko.y0 - cy) / (ko.y0 || 1) : cy > ko.y1 ? (cy - ko.y1) / (1000 - ko.y1 || 1) : 0;
    return Math.max(gx, gy);
  };

  type Cell = { cx: number; cy: number; ring: number; g: number };
  const cells: Cell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c >= koCols[0] && c <= koCols[1] && r >= koRows[0] && r <= koRows[1]) continue;
      const cx = q((c + 0.5) * colPitch);
      const cy = q((r + 0.5) * rowPitch);
      // ゾーン見出しの近傍セルは予約（声と見出しの衝突防止）。
      // dy 閾値はモバイルの帯セル（見出しから dy=60）を残す値に留める。
      const nearCap = (Object.values(captions) as Pt[]).some(
        (p) => Math.abs(cx - p.x) < 110 && Math.abs(cy - p.y) < 55,
      );
      if (nearCap) continue;
      const ring = Math.max(Math.abs(c - centerC), Math.abs(r - centerR));
      cells.push({ cx, cy, ring, g: gFor(cx, cy) });
    }
  }

  // ストリーム別に「中心に近い順（g 昇順）」で keep/2 個ずつ採用＝見出しを挟む2つの群れ。
  // 同 g のタイブレークは決定的に（cy→cx）して SSR/CSR を一致させる。
  const byG = (a: Cell, b: Cell) => a.g - b.g || a.cy - b.cy || a.cx - b.cx;
  const perStream = Math.floor(keep / 2);
  const streamOf = (c: Cell): HeroStream =>
    (splitByY ? c.cy < 500 : c.cx < 500) ? "inbound" : "recruit";
  const keptA = cells.filter((c) => streamOf(c) === "inbound").sort(byG).slice(0, perStream);
  const keptB = cells.filter((c) => streamOf(c) === "recruit").sort(byG).slice(0, perStream);
  const kept = [...keptA, ...keptB];

  // 採用セルでの ring レンジ（遅延正規化用）。
  const minRing = kept.reduce((m, c) => Math.min(m, c.ring), Infinity);
  const maxRing = kept.reduce((m, c) => Math.max(m, c.ring), -Infinity);
  const ringSpan = Math.max(1e-6, maxRing - minRing);
  const tierRng = mulberry32(0x9e3779b9);

  // ── 声のプール（ストリーム別・決定的シャッフルで順番に割当）──
  const pools: Record<HeroStream, HeroLabel[]> = {
    inbound: labels.filter((l) => l.stream === "inbound"),
    recruit: labels.filter((l) => l.stream === "recruit"),
  };
  const poolOrder: Record<HeroStream, number[]> = {
    inbound: shuffledOrder(Math.max(1, pools.inbound.length), 0xa11ce),
    recruit: shuffledOrder(Math.max(1, pools.recruit.length), 0xb0b1e),
  };
  const poolCtr: Record<HeroStream, number> = { inbound: 0, recruit: 0 };
  const pickLabel = (stream: HeroStream): HeroLabel => {
    const pool = pools[stream];
    if (!pool.length) return labels[poolCtr[stream]++ % labels.length]; // フォールバック（stream欠落時）
    return pool[poolOrder[stream][poolCtr[stream]++ % poolOrder[stream].length] % pool.length];
  };

  return kept.map((cell, i) => {
    const { cx, cy, ring } = cell;
    // ラベル→中心(500,500) の直線フィラメント。KO クリップで内側は描かれず「見出しに吸収」される。
    const d = buildPath([
      { x: cx, y: cy },
      { x: 500, y: 500 },
    ]);
    const ringNorm = (ring - minRing) / ringSpan; // 0=内周, 1=外周
    const rd = 0.9 + ringNorm * 0.3; // Beat3 描画（内周先）
    const tr = tierRng();
    const lbl = pickLabel(streamOf(cell));
    return {
      key: i,
      cx,
      cy,
      d,
      tier: TIERS[tr < 0.34 ? 0 : tr < 0.67 ? 1 : 2],
      dx: q(50 - cx / 10), // 中心(50%vw)への横デルタ
      dy: q(50 - cy / 10), // 中心(50%vh)への縦デルタ
      rd: q(rd),
      cd: q(2.3 + (1 - ringNorm) * 0.15), // Beat4 内向き光（外周先・~150ms窓で中心同時到達）
      ld: q(rd + 0.24), // Beat3 声の出現（フィラメント先端到達に同期）→ 滞留 ~1.2s
      sd: q(0.14 + (1 - ringNorm) * 0.36), // Beat4 吸い込み（.is-gathering 起点・外周先・280ms/各）
      text: lbl.text,
      lang: lbl.lang,
    };
  });
}

export default function HeroSequence() {
  const [playing, setPlaying] = useState(false);
  const [gathering, setGathering] = useState(false); // Beat4：吸い込み窓のみ（ラベルの will-change スコープ）
  const [done, setDone] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const firstCtaRef = useRef<HTMLAnchorElement | null>(null);
  const finishRef = useRef<() => void>(() => {});

  const cfg = isMobile ? MOBILE_CFG : DESKTOP_CFG;
  const nodes = useMemo(() => buildNodes(NETWORK_LABELS, cfg), [cfg]);

  // SSR は常に DESKTOP（isMobile=false）でレンダ → ハイドレーション一致。
  // 初回ペイント前（layout effect）に実機判定で切替えるため、入替えは不可視。
  // ⚠ useEffect に変更しないこと：ペイント後に走るとモバイルでレイアウト
  //   シフト（チラつき）が出る。ペイントをブロックする useLayoutEffect が不可欠。
  useLayoutEffect(() => {
    // innerWidth=0 は未レイアウト（prerender/非表示コンテキスト）＝計測不能。
    // その場合は SSR 既定（デスクトップ）を維持する方が安全（誤モバイル化を防ぐ）。
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 計測後の一度きりの確定（ペイント前・フラッシュ回避）。
    setIsMobile(window.innerWidth > 0 && window.matchMedia("(max-width: 680px)").matches);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("heroSeen");
    } catch {
      /* storage 不可 */
    }

    const timers: number[] = [];
    if (reduce || seen) {
      // アニメさせず最終状態へ（ロックなし）。.hero-done が確実にピン留め。
      timers.push(window.setTimeout(() => setDone(true), 0));
      return () => timers.forEach((id) => clearTimeout(id));
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setDone(true);
      setPlaying(false);
      setGathering(false);
      unlockScroll();
      try {
        sessionStorage.setItem("heroSeen", "1");
      } catch {
        /* noop */
      }
    };
    finishRef.current = finish;

    lockScroll();
    timers.push(window.setTimeout(() => setPlaying(true), 0)); // 次tickでカスケード開始
    timers.push(window.setTimeout(() => setGathering(true), GATHER_MS)); // Beat4：吸い込み開始
    timers.push(window.setTimeout(() => unlockScroll(), UNLOCK_MS)); // Beat7：ブランド出現済み・操作解放
    timers.push(window.setTimeout(finish, DONE_MS));
    timers.push(window.setTimeout(finish, WATCHDOG_MS)); // 背景タブ stall の保険
    const onVis = () => {
      if (document.hidden) finish();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      timers.forEach((id) => clearTimeout(id));
      document.removeEventListener("visibilitychange", onVis);
      // finish() が既に解除済みなら二重解除しない（実アンマウント途中のみ解除）。
      if (!finished) unlockScroll();
    };
  }, []);

  const handleSkip = useCallback(() => {
    finishRef.current();
    requestAnimationFrame(() => firstCtaRef.current?.focus());
  }, []);

  const ko = cfg.ko;
  const clip = `M0 0H1000V1000H0Z M${ko.x0} ${ko.y0}H${ko.x1}V${ko.y1}H${ko.x0}Z`;

  return (
    <section
      id="top"
      className={`hero-net relative -mt-14 min-h-[100svh] overflow-hidden bg-background text-foreground${
        playing ? " is-playing" : ""
      }${gathering ? " is-gathering" : ""}${done ? " hero-done" : ""}`}
    >
      {/* 検索・スクリーンリーダー向けの実見出し（LCP）。装飾レイヤーは aria-hidden。 */}
      <h1 className="sr-only">
        届けたい人に、届く。世界中から、選ばれる。 — Kip Work｜浅草の現場を知るWeb屋。海外集客の多言語サイトと、求人・採用ページの改善。
      </h1>

      {!done && (
        <button type="button" onClick={handleSkip} className="hero-skip" aria-label="イントロをスキップ">
          スキップ →
        </button>
      )}

      {/* コネクタ層（0..1000 の正規化座標を preserveAspectRatio=none で全面に伸張） */}
      <svg className="hero-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden>
        <defs>
          <clipPath id="koClip">
            <path d={clip} clipRule="evenodd" />
          </clipPath>
        </defs>
        <g clipPath="url(#koClip)">
          {nodes.map((n) => (
            <path
              key={`b${n.key}`}
              className="hero-base"
              d={n.d}
              pathLength={1}
              style={{ ["--rd" as string]: `${n.rd}s` } as CSSProperties}
            />
          ))}
          {/* ソフトブルーム＝内向き光の下の太く淡い金帯（GPU描画・SVGフィルタ不使用） */}
          {!done &&
            nodes.map((n) => (
              <path
                key={`g${n.key}`}
                className="hero-bloom"
                d={n.d}
                pathLength={1}
                style={{ ["--cd" as string]: `${n.cd}s` } as CSSProperties}
              />
            ))}
          {!done &&
            nodes.map((n) => (
              <path
                key={`p${n.key}`}
                className="hero-pulse"
                d={n.d}
                pathLength={1}
                style={{ ["--cd" as string]: `${n.cd}s` } as CSSProperties}
              />
            ))}
        </g>
      </svg>

      {/* 声の層（到来する人の声＋各ストリームのゾーン見出し） */}
      <div className="hero-labels" aria-hidden>
        {nodes.map((n) => (
          <span
            key={n.key}
            className="hero-label"
            lang={n.lang}
            style={
              {
                left: `${q(n.cx / 10)}%`,
                top: `${q(n.cy / 10)}%`,
                ["--ld" as string]: `${n.ld}s`,
                ["--sd" as string]: `${n.sd}s`,
                ["--dx" as string]: n.dx,
                ["--dy" as string]: n.dy,
                ["--tier" as string]: n.tier,
              } as CSSProperties
            }
          >
            {n.text}
          </span>
        ))}
        {/* ゾーン見出し（声より先に出る「題」＝何が集まるのかを一言で固定）。
            声と同じく吸い込まれる＝2つの流れが Kipwork へ、の画で終える。 */}
        {(Object.keys(STREAM_CAPTIONS) as HeroStream[]).map((s) => {
          const p = cfg.captions[s];
          return (
            <span
              key={s}
              className="hero-zone-cap"
              style={
                {
                  left: `${q(p.x / 10)}%`,
                  top: `${q(p.y / 10)}%`,
                  ["--ld" as string]: "1s",
                  ["--sd" as string]: "0.5s",
                  ["--dx" as string]: q(50 - p.x / 10),
                  ["--dy" as string]: q(50 - p.y / 10),
                  ["--tier" as string]: 0.92,
                } as CSSProperties
              }
            >
              {STREAM_CAPTIONS[s]}
            </span>
          );
        })}
      </div>

      {/* 中央キーフレーズ（Beat1 出現 → Beat5 で吸収・崩壊。恒久ではない） */}
      <div className="hero-central" aria-hidden>
        <span className="hero-line1 font-mincho">{CENTRAL_LINES[0]}</span>
        <span className="hero-line2 font-mincho">{CENTRAL_LINES[1]}</span>
      </div>

      {/* ブランド・リビール（Beat6 出現＝収束の終着点・恒久）。SSRに opacity:0 実寸でレンダ＝CLS回避。 */}
      <div className="hero-brand" aria-hidden>
        <Wordmark className="hero-brand-mark" />
        <span className="hero-brand-tag">{BRAND.tagline}</span>
      </div>

      {/* CTA（シャープ角・Beat7 最終で出現＝2ストリームの受け皿） */}
      <div className="hero-cta-row">
        {CTAS.map((c, i) => (
          <a
            key={c.href}
            href={c.href}
            ref={i === 0 ? firstCtaRef : undefined}
            className={`hero-cta ${c.primary ? "hero-cta--primary" : "hero-cta--secondary"}`}
            style={{ ["--cta-d" as string]: `${3.84 + i * 0.09}s` } as CSSProperties}
          >
            <span className="block text-left leading-snug">
              {c.title[0]}
              <br />
              {c.title[1]}
              <span className={`mt-2 block text-[11px] font-normal ${c.primary ? "opacity-80" : "text-muted"}`}>
                {c.sub} →
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
