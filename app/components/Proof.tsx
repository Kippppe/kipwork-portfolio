"use client";

import { techProof } from "../lib/content";
import ShotImage from "./ShotImage";
import FadeIn from "./FadeIn";
import Eyebrow from "./Eyebrow";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "../lib/motion";

// ─── ローカルの ScoreDonut（walnut/紙地に再配色） ────────────────────────────
// TechProof.tsx の ScoreDonut とは別物。ダーク系 rgba を取り除き、
// background をトークンで参照するため独立コピーとして管理。

function ScoreDonut({ label, value }: { label: string; value: number }) {
  const reduce = useReducedMotion();
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 80 80"
        className="h-24 w-24"
        role="img"
        aria-label={`${label} ${value}`}
      >
        {/* トラックリング: 紙地に馴染む薄い線 */}
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--line)"
          strokeWidth="7"
        />
        {/* 値リング: ウォルナット */}
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - value / 100) : c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.4, ease: EASE_OUT }}
          transform="rotate(-90 40 40)"
        />
        {/* 中央の数値 */}
        <text
          x="40"
          y="40"
          dominantBaseline="central"
          textAnchor="middle"
          fill="var(--foreground)"
          className="font-mincho font-bold tabular-nums"
          style={{ fontSize: "22px" }}
        >
          {value}
        </text>
      </svg>
      <span className="mt-2 text-xs uppercase tracking-widest text-[color:var(--muted)]">
        {label}
      </span>
    </div>
  );
}

// ─── ローカルの HreflangDiagram（walnut/紙地に再配色） ──────────────────────
// ダーク前提の rgba(255,255,255,..) を削除し、紙地トークンに統一。

function HreflangDiagram({ locales }: { locales: string[] }) {
  const reduce = useReducedMotion();
  const cx = 320;
  const cy = 130;
  const left = 116;
  const right = 524;
  const ys = [46, 130, 214];
  const pos = [
    { x: left, y: ys[0] },
    { x: left, y: ys[1] },
    { x: left, y: ys[2] },
    { x: right, y: ys[0] },
    { x: right, y: ys[1] },
    { x: right, y: ys[2] },
  ];
  return (
    <svg
      viewBox="0 0 640 260"
      className="h-auto w-full"
      role="img"
      aria-label="5言語ページの相互リンク構造図"
    >
      <defs>
        <marker
          id="proof-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          {/* 矢印: ウォルナット系の薄い色 */}
          <path d="M0,0 L10,5 L0,10 z" fill="var(--line-strong)" />
        </marker>
      </defs>
      {/* 放射線: 紙地の罫線色 */}
      {pos.map((p, i) => (
        <motion.line
          key={`l-${i}`}
          x1={cx}
          y1={cy}
          x2={p.x}
          y2={p.y}
          stroke="var(--line)"
          strokeWidth="1.5"
          markerStart="url(#proof-arrow)"
          markerEnd="url(#proof-arrow)"
          initial={{ pathLength: reduce ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: reduce ? 0 : 0.1 + i * 0.07 }}
        />
      ))}
      {/* 中央ノード: ウォルナット */}
      <g>
        <rect
          x={cx - 56}
          y={cy - 22}
          width="112"
          height="44"
          rx="10"
          fill="var(--accent)"
        />
        <text
          x={cx}
          y={cy}
          dominantBaseline="central"
          textAnchor="middle"
          fill="var(--paper-raised)"
          className="font-semibold"
          style={{ fontSize: "13px" }}
        >
          各ページ
        </text>
      </g>
      {/* 言語ノード: 紙地・罫線ボーダー */}
      {locales.map((loc, i) => {
        const p = pos[i];
        return (
          <g key={loc}>
            <rect
              x={p.x - 52}
              y={p.y - 18}
              width="104"
              height="36"
              rx="8"
              fill="var(--surface)"
              stroke="var(--line)"
              strokeWidth="1"
            />
            <text
              x={p.x}
              y={p.y}
              dominantBaseline="central"
              textAnchor="middle"
              fill="var(--foreground)"
              className="font-mono"
              style={{ fontSize: "12.5px" }}
            >
              {loc}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Proof section ────────────────────────────────────────────────────────────

export default function Proof() {
  const { schema, hreflang, metrics } = techProof;

  // validator の主役ページ（room） ← 「0エラー」の主役スクショに使う
  const roomPage = schema.pages.find((p) => p.path === "/en/room");
  // en / faq も技術詳細で使う
  const enPage = schema.pages.find((p) => p.path === "/en");
  const faqPage = schema.pages.find((p) => p.path === "/en/faq");

  // PageSpeed の再検証リンク（metrics.note / 実 URL は techProof.schema.verify に寄せ）
  const pageSpeedUrl =
    "https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fotherspacehotel.com%2Fen";

  // Schema の再検証リンク（1本目）
  const schemaVerifyUrl =
    schema.verify[1]?.href ?? schema.verify[0]?.href ?? "#";

  // ─────────────────────────────────────────────────────────────────────────
  // 上段: 日常語の結論ストリップ（4 items）
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <section id="proof" className="border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        {/* ヘッダー */}
        <FadeIn>
          <Eyebrow>実績</Eyebrow>
        </FadeIn>
        <FadeIn delay={0.08}>
          <h2 className="font-mincho text-3xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-4xl">
            言葉ではなく、画面で見せます。
          </h2>
        </FadeIn>
        <FadeIn delay={0.14}>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--muted)] sm:text-base">
            浅草のホテル「OTHER SPACE Asakusa」のサイトを手がけた際の、実際の結果です。
            下に書いた数字はすべて、誰でも無料で使えるGoogleのツールで確かめられます。
          </p>
        </FadeIn>

        {/* ── 上段: 結論ストリップ ── */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

          {/* 1. 5言語 */}
          <FadeIn delay={0.0}>
            <div className="flex flex-col gap-3">
              <div
                className="font-mincho tabular-nums text-[color:var(--accent)]"
                style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", lineHeight: "1" }}
                aria-label="5言語"
              >
                5<span className="text-2xl ml-1">言語</span>
              </div>
              <p className="text-sm font-medium text-[color:var(--foreground)]">
                同じ宿が、5つの言語で表示されます。
              </p>
              <p className="text-xs leading-6 text-[color:var(--muted)]">
                英語・日本語・韓国語・中国語（2種）で、どの国のお客様も自分の言葉で読めます。
              </p>
              <a
                href="https://otherspacehotel.com/en"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-[color:var(--accent)] underline underline-offset-2 hover:text-[color:var(--accent-hover)] transition-colors"
              >
                サイトを見る <span aria-hidden>↗</span>
              </a>
            </div>
          </FadeIn>

          {/* 2. SEO 100点 ← ScoreDonut（SVG描画・"スクショ"と書かない） */}
          <FadeIn delay={0.08}>
            <div className="flex flex-col gap-3">
              {/* SEO スコアのドーナツ（SVG描画） */}
              {metrics.items
                .filter((m) => m.label === "SEO")
                .map((m) => (
                  <ScoreDonut key={m.label} label={m.label} value={m.value} />
                ))}
              <p className="text-sm font-medium text-[color:var(--foreground)]">
                検索評価が満点（Googleの公式ツールで実測）。
              </p>
              <p className="text-xs leading-6 text-[color:var(--muted)]">
                Googleが公開している「PageSpeed Insights」というツールで測った、検索向けの整い具合のスコアです。
              </p>
              <a
                href={pageSpeedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-[color:var(--accent)] underline underline-offset-2 hover:text-[color:var(--accent-hover)] transition-colors"
              >
                PageSpeed で測り直す <span aria-hidden>↗</span>
              </a>
            </div>
          </FadeIn>

          {/* 3. 0エラー ← schema-room.png を大きく表示 */}
          <FadeIn delay={0.16}>
            <div className="flex flex-col gap-3">
              <div
                className="font-mincho tabular-nums text-[color:var(--accent)]"
                style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", lineHeight: "1" }}
                aria-label="0エラー"
              >
                0<span className="text-2xl ml-1">エラー</span>
              </div>
              <p className="text-sm font-medium text-[color:var(--foreground)]">
                ページの構造に誤りゼロ（検証ツールで確認）。
              </p>
              {/* 実スクショ: 読めるサイズで（real-or-omit 準拠） */}
              {roomPage && (
                <figure className="overflow-hidden rounded-lg border border-[color:var(--line)] bg-[color:var(--surface)]">
                  <ShotImage
                    src={roomPage.img}
                    alt="validator.schema.org の検証結果画面：/en/room ページのエラー0・警告0"
                  />
                  <figcaption className="px-3 py-2 text-[11px] text-[color:var(--muted)]">
                    ▲ 実際の検証ツール画面。エラー・警告ともゼロ。
                  </figcaption>
                </figure>
              )}
              <a
                href={schemaVerifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-[color:var(--accent)] underline underline-offset-2 hover:text-[color:var(--accent-hover)] transition-colors"
              >
                検証ツールで確かめる <span aria-hidden>↗</span>
              </a>
            </div>
          </FadeIn>

          {/* 4. 多言語MEO ← GBP画像なし・文言のみ（real-or-omit） */}
          <FadeIn delay={0.24}>
            <div className="flex flex-col gap-3">
              <div
                className="font-mincho tabular-nums text-[color:var(--accent)]"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", lineHeight: "1.1" }}
                aria-label="多言語MEO"
              >
                多言語
                <br />
                <span className="text-xl">地図対応</span>
              </div>
              <p className="text-sm font-medium text-[color:var(--foreground)]">
                地図にも多言語で正しく出ます。
              </p>
              <p className="text-xs leading-6 text-[color:var(--muted)]">
                Googleマップに表示されるお店の情報を、海外の方が読める言葉に整えました。
                地図から来るお客様も、自分の言葉で情報を確認できます。
              </p>
              {/* GBP実画面は未取得のためリンクのみ（real-or-omit） */}
              <a
                href="https://www.google.com/maps/search/OTHER+SPACE+Asakusa"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-[color:var(--accent)] underline underline-offset-2 hover:text-[color:var(--accent-hover)] transition-colors"
              >
                Google マップで確認する <span aria-hidden>↗</span>
              </a>
            </div>
          </FadeIn>
        </div>

        {/* ── 下段: 技術詳細（折りたたみ） ── */}
        <FadeIn delay={0.1} className="mt-16">
          <details className="group rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4 text-sm font-medium text-[color:var(--foreground)] hover:text-[color:var(--accent)] transition-colors select-none">
              <span>技術的な詳細を見る</span>
              {/* 開閉インジケーター */}
              <span
                aria-hidden
                className="ml-2 inline-block text-[color:var(--muted)] transition-transform duration-200 group-open:rotate-180"
              >
                ↓
              </span>
            </summary>

            <div className="border-t border-[color:var(--line)] px-6 py-8 space-y-10">

              {/* hreflang 図解 + コード */}
              <div>
                <h3 className="font-mincho text-lg font-bold text-[color:var(--foreground)] mb-2">
                  hreflang — 5言語 + x-default を全ページ相互リンク
                </h3>
                <p className="text-sm leading-7 text-[color:var(--muted)] mb-6">
                  ロケール接頭辞ルーティング（/en /ja /ko /zh-CN /zh-TW）。各ページが x-default を含む全ロケールを相互参照し、検索エンジンに言語シグナルを明示します。
                </p>
                <HreflangDiagram locales={hreflang.locales} />
                <pre className="mt-5 overflow-x-auto rounded-lg border border-[color:var(--line)] bg-[color:var(--background)] p-4 text-[12.5px] leading-6 text-[color:var(--foreground)]">
                  <code className="font-mono">{hreflang.code}</code>
                </pre>
              </div>

              {/* Schema 型カウント */}
              <div>
                <h3 className="font-mincho text-lg font-bold text-[color:var(--foreground)] mb-2">
                  Schema.org — 全ページ エラー0・警告0
                </h3>
                <p className="text-sm leading-7 text-[color:var(--muted)] mb-4">
                  JSON-LD で7型を宣言し、全ページを validator.schema.org で検証。3ページとも エラー0・警告0で通過しています。
                </p>
                {/* 型カウント表 */}
                <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[color:var(--line)] bg-[color:var(--line)] sm:grid-cols-3 mb-6">
                  {schema.pages.map((p) => (
                    <div
                      key={p.path}
                      className="bg-[color:var(--background)] p-5 text-center"
                    >
                      <div className="font-mono text-xs text-[color:var(--muted)]">
                        {p.path}
                      </div>
                      <div className="font-mincho mt-2 text-3xl font-bold text-[color:var(--accent)] tabular-nums">
                        {p.count}
                      </div>
                      <div className="mt-1 text-[11px] leading-4 text-[color:var(--muted)]">
                        {p.highlight}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs leading-6 text-[color:var(--muted)] mb-6">
                  {schema.caption}
                </p>

                {/* validator スクショ 3枚 */}
                <div className="space-y-4">
                  {roomPage && (
                    <figure className="overflow-hidden rounded-lg border border-[color:var(--line)]">
                      <div className="flex items-center gap-2 border-b border-[color:var(--line)] bg-[color:var(--background)] px-4 py-2.5">
                        <span className="rounded-full bg-[color:var(--accent)] px-2 py-0.5 text-[11px] font-semibold text-paper-raised">
                          主役
                        </span>
                        <span className="font-mono text-sm font-semibold text-[color:var(--foreground)]">
                          {roomPage.path}
                        </span>
                        <span className="text-xs text-[color:var(--muted)]">
                          {roomPage.count} 件検出 · {roomPage.highlight}
                        </span>
                      </div>
                      <ShotImage
                        src={roomPage.img}
                        alt={`validator.schema.org ${roomPage.path} の検出結果`}
                      />
                    </figure>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[enPage, faqPage].filter(Boolean).map((p) =>
                      p ? (
                        <figure
                          key={p.path}
                          className="overflow-hidden rounded-lg border border-[color:var(--line)]"
                        >
                          <div className="flex items-center gap-2 border-b border-[color:var(--line)] px-4 py-2.5">
                            <span className="font-mono text-sm font-semibold text-[color:var(--foreground)]">
                              {p.path}
                            </span>
                            <span className="text-xs text-[color:var(--muted)]">
                              {p.count} 件 · {p.highlight}
                            </span>
                          </div>
                          <ShotImage
                            src={p.img}
                            alt={`validator.schema.org ${p.path} の検出結果`}
                          />
                        </figure>
                      ) : null
                    )}
                  </div>
                </div>

                {/* 再検証リンク */}
                <div className="mt-6 flex flex-wrap gap-3">
                  {schema.verify.map((v) => (
                    <a
                      key={v.href}
                      href={v.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[color:var(--background)] px-4 py-2 text-sm font-medium text-[color:var(--foreground)] transition-[color,border-color] duration-200 hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
                    >
                      {v.label}
                      <span aria-hidden>↗</span>
                    </a>
                  ))}
                </div>
                <p className="mt-3 text-xs text-[color:var(--muted)]">{schema.self}</p>
              </div>

              {/* Lighthouse スコア（詳細） */}
              <div>
                <h3 className="font-mincho text-lg font-bold text-[color:var(--foreground)] mb-2">
                  {metrics.title}
                </h3>
                <p className="text-xs text-[color:var(--muted)] mb-6">{metrics.target}</p>
                <div className="flex flex-wrap items-start justify-center gap-10">
                  {metrics.items.map((m) => (
                    <ScoreDonut key={m.label} label={m.label} value={m.value} />
                  ))}
                </div>
                <p className="mt-6 text-xs leading-6 text-[color:var(--muted)]">
                  {metrics.note}
                </p>
                <a
                  href={pageSpeedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[color:var(--background)] px-4 py-2 text-sm font-medium text-[color:var(--foreground)] transition-[color,border-color] duration-200 hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
                >
                  PageSpeed Insights で再計測する <span aria-hidden>↗</span>
                </a>
              </div>

            </div>
          </details>
        </FadeIn>
      </div>
    </section>
  );
}
