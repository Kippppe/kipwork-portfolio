import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../app/lib/content.ts", import.meta.url), "utf8");
const layoutSrc = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");

// 効果保証・誇張・本番プレースホルダ・専門用語CTA は ファイル全体で禁止
const ALWAYS_BANNED = [
  "実装の相談", "予約が増え", "応募が必ず", "売上が上がる", "集客できる",
  "回収", "費用対効果", "実績豊富", "実績ある業者", "準備中", "撮影予定",
];

// 活動エリアを限定しない方針（2026-12-28）。地名を拠点として出さない。
const AREA_BANNED = ["浅草", "Asakusa", "ASAKUSA"];
ALWAYS_BANNED.push(...AREA_BANNED);

// 屋号の表記は「kipwork」に統一（2026-12-28）
ALWAYS_BANNED.push("Kip Work");

// 技術用語は「ユーザー向けコピー」では禁止だが、techProof（折りたたみの技術詳細）では許可。
const USER_FACING_BANNED = ["hreflang", "Schema", "スキーマ", "MEO", "構造化", "JSON-LD"];

// 技術データ・ブロック（techProof / work）は折りたたみ/事例の技術詳細で許可 → 除外。
function stripBlock(text, name) {
  const start = text.indexOf(`export const ${name}`);
  if (start === -1) return text;
  const after = text.indexOf("\nexport const ", start + 1);
  const end = after === -1 ? text.length : after;
  return text.slice(0, start) + text.slice(end);
}
function stripTechBlocks(text) {
  return ["techProof", "work"].reduce((acc, n) => stripBlock(acc, n), text);
}

const errors = [];

// ── content.ts チェック ──
for (const w of ALWAYS_BANNED) if (src.includes(w)) errors.push(`[content.ts 全体禁止] ${w}`);
const userFacing = stripTechBlocks(src);
for (const w of USER_FACING_BANNED) if (userFacing.includes(w)) errors.push(`[content.ts ユーザー向け禁止] ${w}`);

// ── layout.tsx チェック（メタデータはユーザー向けコピー扱い・techProof 免除なし）──
for (const w of ALWAYS_BANNED) if (layoutSrc.includes(w)) errors.push(`[layout.tsx 全体禁止] ${w}`);
for (const w of USER_FACING_BANNED) if (layoutSrc.includes(w)) errors.push(`[layout.tsx ユーザー向け禁止] ${w}`);

if (errors.length) {
  console.error("コピー・ガード違反:", errors.join(", "));
  process.exit(1);
}
console.log("copy guard OK");
