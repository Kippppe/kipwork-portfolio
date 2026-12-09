/**
 * ブランド・ワードマーク（kipwork）。
 *
 * 実体は public/brand/kipwork-wordmark.svg を CSS mask で抜いた面で、色は
 * currentColor が効く（＝text-ink / text-paper-raised などでそのまま塗り分けられる）。
 * inline SVG にすると 20KB のパスが HTML に2回乗るため、mask 方式で1リクエスト＋キャッシュに寄せている。
 *
 * mask が効かない環境では面が消えるだけなので、読み上げ・フォールバック用に
 * 視覚的に隠したテキストを必ず同梱する。
 */
export default function Wordmark({
  className = "",
  width,
}: {
  className?: string;
  /** CSS 幅（例 "clamp(220px, 34vw, 520px)"）。高さはアスペクト比から自動。 */
  width?: string;
}) {
  return (
    <span
      className={`wordmark ${className}`}
      style={width ? { width } : undefined}
      role="img"
      aria-label="kipwork"
    >
      <span className="wordmark-fallback">kipwork</span>
    </span>
  );
}
