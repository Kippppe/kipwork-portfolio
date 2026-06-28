import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../app/lib/content.ts", import.meta.url), "utf8");

// 効果保証・誇張・本番プレースホルダ・専門用語CTA は ファイル全体で禁止
const ALWAYS_BANNED = [
  "実装の相談", "予約が増え", "応募が必ず", "売上が上がる", "集客できる",
  "回収", "費用対効果", "実績豊富", "実績ある業者", "準備中", "撮影予定",
];

// 技術用語は「ユーザー向けコピー」では禁止だが、techProof（折りたたみの技術詳細）では許可。
const USER_FACING_BANNED = ["hreflang", "Schema", "スキーマ", "MEO", "構造化", "JSON-LD"];

// techProof export ブロックを除外（次の export const まで、または末尾まで）
function stripTechProof(text) {
  const start = text.indexOf("export const techProof");
  if (start === -1) return text;
  const after = text.indexOf("\nexport const ", start + 1);
  const end = after === -1 ? text.length : after;
  return text.slice(0, start) + text.slice(end);
}

const errors = [];
for (const w of ALWAYS_BANNED) if (src.includes(w)) errors.push(`[全体禁止] ${w}`);
const userFacing = stripTechProof(src);
for (const w of USER_FACING_BANNED) if (userFacing.includes(w)) errors.push(`[ユーザー向け禁止] ${w}`);

if (errors.length) {
  console.error("コピー・ガード違反:", errors.join(", "));
  process.exit(1);
}
console.log("copy guard OK");
