import { ImageResponse } from "next/og";
import { SITE_URL } from "./lib/content";

export const alt =
  "kipwork — その困りごと、一緒に片づけましょう！話した人が、そのままつくる。安くて、早い、なんでも屋。";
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
            kipwork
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
            ホームページ制作 · 業務の自動化
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 70,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: -1,
              color: INK,
            }}
          >
            <div style={{ display: "flex" }}>その困りごと、</div>
            <div style={{ display: "flex", color: WALNUT }}>一緒に片づけましょう！</div>
          </div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 24, color: INK }}>
            話した人が、そのままつくる。安くて、早い、なんでも屋。
          </div>
        </div>

        {/* ── フッター: タグ + URL ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["ホームページ制作", "かざしてクチコミ", "帳簿の自動化"].map((t) => (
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
