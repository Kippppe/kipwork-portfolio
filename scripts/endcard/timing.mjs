// エンドカードの時間。絵も音も、ヒーローの時間設計（timeline.ts の T）から計算する。
import { T } from "../../app/components/logo-motion/timeline.ts";

export const LEAD = 0.2; // 手が入ってくる前の、紙だけの時間
export const DURATION = 5.7; // カード全体の長さ。最後の2秒あまりは、ロゴと URL を読ませる時間
/** ヒーローの秒 → カードの頭からの秒 */
export const at = (t) => t - T.start + LEAD;
export { T };
