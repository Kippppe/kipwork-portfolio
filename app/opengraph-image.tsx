import { ImageResponse } from "next/og";
import { SITE_URL } from "./lib/content";

export const alt =
  "Kip Work — 浅草の現場から、海外集客の多言語サイトと求人・採用ページの改善をお手伝いします。";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ロゴ由来のブランド2色＋その明度段階（app/globals.css の :root と同じ値）。
const PAGE_BG = "#EDDEC5"; // 紙
const SURFACE = "#F6EFE1"; // 1段明るい紙
const INK = "#2E2219";     // 墨
const WALNUT = "#6B4A2A";  // ブランドブラウン
const MUTED = "#6E5D48";
const LINE = "#C8B392";

export default function OpengraphImage() {
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: PAGE_BG,
          padding: "76px 84px",
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        {/* ── ヘッダー: ロゴ ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 9999,
              border: `1px solid ${LINE}`,
              backgroundColor: SURFACE,
              fontSize: 32,
              fontWeight: 700,
              color: WALNUT,
            }}
          >
            K
          </div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, letterSpacing: 2 }}>
            Kip Work
          </div>
        </div>

        {/* ── メインコピー ── */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 6,
              color: WALNUT,
              marginBottom: 26,
            }}
          >
            浅草 · 現場を知るWebの相談
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: -1,
              color: INK,
            }}
          >
            <div style={{ display: "flex" }}>海外集客と採用、</div>
            <div style={{ display: "flex", color: WALNUT }}>現場から一緒に。</div>
          </div>
        </div>

        {/* ── フッター: タグ + URL ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["多言語サイト", "海外集客", "求人・採用支援", "浅草"].map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 9999,
                  border: `1px solid ${LINE}`,
                  backgroundColor: SURFACE,
                  fontSize: 22,
                  color: MUTED,
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: MUTED }}>{host}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
