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
import { CENTRAL_LINES, NETWORK_LABELS, CTAS, BRAND, type HeroLabel, type HeroConcept } from "./heroContent";

/**
 * ヒーロー v4 — 「Walnut PCB Convergence」。
 * Swiss格子に約100の多言語ラベルを均等配置し、中央キーフレーズへ直交(PCB)配線。
 * 中央→各語へパルス（コメット）が走り、配線が描かれ、到達でラベルが点灯。
 * 全工程 ~2.8s で完了し、以後は完全静止。ライト×ウォルナットに統一。
 *
 * アニメは CSS キーフレーム駆動（per-element animation-delay）。React は
 * `.is-playing` / `.hero-done` クラスとスクロールロックのみ管理し、60fps を確保。
 * 最終状態は `.hero-done` が rAF 非依存で確実にピン留めする（背景タブ停止・reduced・再訪の保険）。
 */

// ── 設定（決定的）─────────────────────────────────────────────
const q = (n: number) => Math.round(n * 100) / 100;

type KO = { x0: number; x1: number; y0: number; y1: number };
type GridCfg = {
  cols: number;
  rows: number;
  koCols: [number, number]; // 除外する列レンジ（含む）
  koRows: [number, number]; // 除外する行レンジ（含む）
  keep: number; // 実際にラベルを置くセル数（中心に近い順に採用）— ノイズ抑制
  ko: KO;
};

function makeCfg(
  cols: number,
  rows: number,
  kc: [number, number],
  kr: [number, number],
  keep: number,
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
  };
}

// デスクトップ：13×10 格子のうち、中央KO を除く 102 セルから「中心に近い 40」だけにラベルを置く。
// 102はノイズ、40は「多言語が見出しの周りに集う」ハロー。収束で中心へ吸われ消費される。
const DESKTOP_CFG = makeCfg(13, 10, [3, 9], [3, 6], 40);
// モバイル：6×10 格子・全幅KO。30セルから中心に近い 20 だけ採用（active cfg から決定的に間引き）。
const MOBILE_CFG = makeCfg(6, 10, [0, 5], [3, 7], 20);

// ── v5「Gather & Arrival」タイムライン（ms・全ビート整合済み）─────────────
const GATHER_MS = 1660; // Beat4 開始＝.is-gathering 付与（吸い込み）
const UNLOCK_MS = 3180; // Beat7 開始＝スクロール解除（ブランドは出現済み）
const DONE_MS = 3600; // 最終静止へピン留め（ブランド＋CTA）
const WATCHDOG_MS = 4900; // DONE + 余裕（遅い端末のタイマードリフト保険）
const TIERS = [0.26, 0.32, 0.4]; // 安静フィールドの淡い3階調（文脈であってイベントではない）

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
type Pt = { x: number; y: number };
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
  const { cols, rows, ko, koCols, koRows, keep } = cfg;
  const colPitch = 1000 / cols;
  const rowPitch = 1000 / rows;
  const centerC = (cols - 1) / 2;
  const centerR = (rows - 1) / 2;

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
      const ring = Math.max(Math.abs(c - centerC), Math.abs(r - centerR));
      cells.push({ cx, cy, ring, g: gFor(cx, cy) });
    }
  }

  // 中心に近い順（g 昇順）に keep 個だけ採用＝見出しを囲む静かなハロー。残りは捨てる（ノイズ抑制）。
  // 同 g のタイブレークは決定的に（cy→cx）して SSR/CSR を一致させる。
  cells.sort((a, b) => a.g - b.g || a.cy - b.cy || a.cx - b.cx);
  const kept = cells.slice(0, Math.min(keep, cells.length));

  // 採用セルでの ring レンジ（遅延正規化用）。
  const minRing = kept.reduce((m, c) => Math.min(m, c.ring), Infinity);
  const maxRing = kept.reduce((m, c) => Math.max(m, c.ring), -Infinity);
  const ringSpan = Math.max(1e-6, maxRing - minRing);
  const tierRng = mulberry32(0x9e3779b9);

  // ── 3義をゾーン配置（concept は決定的SSRのため保持。視覚的特徴量としては使わない）──
  //   内周 visit（きてくれる）→ 中間 connect（つながる）→ 外周 reach（届く）。
  const pools: Record<HeroConcept, HeroLabel[]> = {
    reach: labels.filter((l) => l.concept === "reach"),
    connect: labels.filter((l) => l.concept === "connect"),
    visit: labels.filter((l) => l.concept === "visit"),
  };
  // 日本語アンカー（届く/つながる/きてくれる）は各ゾーンに必ず1つ出す＝順序の先頭に固定。
  const orderAnchorFirst = (pool: HeroLabel[], seed: number): number[] => {
    const anchor = pool.findIndex((l) => l.lang.startsWith("ja"));
    const rest = shuffledOrder(Math.max(1, pool.length), seed).filter((idx) => idx !== anchor);
    return anchor >= 0 ? [anchor, ...rest] : rest;
  };
  const poolOrder: Record<HeroConcept, number[]> = {
    reach: orderAnchorFirst(pools.reach, 0xa11ce),
    connect: orderAnchorFirst(pools.connect, 0xb0b1e),
    visit: orderAnchorFirst(pools.visit, 0xc0ffee),
  };
  const poolCtr: Record<HeroConcept, number> = { reach: 0, connect: 0, visit: 0 };
  const conceptFor = (g: number): HeroConcept => (g < 0.34 ? "visit" : g < 0.67 ? "connect" : "reach");
  const pickLabel = (g: number): HeroLabel => {
    const concept = conceptFor(g);
    const pool = pools[concept];
    if (!pool.length) return labels[poolCtr[concept]++ % labels.length]; // フォールバック（concept欠落時）
    return pool[poolOrder[concept][poolCtr[concept]++ % poolOrder[concept].length] % pool.length];
  };

  return kept.map((cell, i) => {
    const { cx, cy, ring, g } = cell;
    // ラベル→中心(500,500) の直線フィラメント。KO クリップで内側は描かれず「見出しに吸収」される。
    const d = buildPath([
      { x: cx, y: cy },
      { x: 500, y: 500 },
    ]);
    const ringNorm = (ring - minRing) / ringSpan; // 0=内周, 1=外周
    const rd = 1.16 + ringNorm * 0.3; // Beat3 描画（内周先）
    const tr = tierRng();
    const lbl = pickLabel(g);
    return {
      key: i,
      cx,
      cy,
      d,
      tier: TIERS[tr < 0.34 ? 0 : tr < 0.67 ? 1 : 2],
      dx: q(50 - cx / 10), // 中心(50%vw)への横デルタ
      dy: q(50 - cy / 10), // 中心(50%vh)への縦デルタ
      rd: q(rd),
      cd: q(1.66 + (1 - ringNorm) * 0.15), // Beat4 内向き光（外周先・~150ms窓で中心同時到達）
      ld: q(rd + 0.26), // Beat3 ラベル出現（フィラメント先端到達に同期）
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
  // ⚠ useEffect に変更しないこと：ペイント後に走るとモバイルで 102→30 のレイアウト
  //   シフト（チラつき）が出る。ペイントをブロックする useLayoutEffect が不可欠。
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 計測後の一度きりの確定（ペイント前・フラッシュ回避）。
    setIsMobile(window.matchMedia("(max-width: 680px)").matches);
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

      {/* ラベル層（多言語・グリッドセル中央） */}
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
      </div>

      {/* 中央キーフレーズ（Beat1 出現 → Beat5 で吸収・崩壊。恒久ではない） */}
      <div className="hero-central" aria-hidden>
        <span className="hero-line1 font-mincho">{CENTRAL_LINES[0]}</span>
        <span className="hero-line2 font-mincho">{CENTRAL_LINES[1]}</span>
      </div>

      {/* ブランド・リビール（Beat6 出現＝収束の終着点・恒久）。SSRに opacity:0 実寸でレンダ＝CLS回避。 */}
      <div className="hero-brand" aria-hidden>
        <span className="hero-brand-mark">{BRAND.mark}</span>
        <span className="hero-brand-tag">{BRAND.tagline}</span>
      </div>

      {/* CTA（シャープ角・Beat7 最終で出現） */}
      <div className="hero-cta-row">
        {CTAS.map((c, i) => (
          <a
            key={c.href}
            href={c.href}
            ref={i === 0 ? firstCtaRef : undefined}
            className={`hero-cta ${c.primary ? "hero-cta--primary" : "hero-cta--secondary"}`}
            style={{ ["--cta-d" as string]: `${3.18 + i * 0.09}s` } as CSSProperties}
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
