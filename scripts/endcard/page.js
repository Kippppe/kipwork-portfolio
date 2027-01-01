// エンドカードを1コマずつ描いて、render.mjs に送る（ヘッドレスの Chrome の中で動く）。
// 手・灯り・ロゴは、サイトのヒーローと同じシェーダと時間設計で描く。ここで足すのは紙の地色と URL だけ。
import { bindTexture, createProgram, noiseTile, setFrame, uniformSetter } from "/logo-motion/player";
import { FIELDS, T, frameAt, placeLogo } from "/logo-motion/timeline";

const { width, height, fps, lead, duration, colours, url } = await (await fetch("/job")).json();
const px = Math.min(width, height) / 1080; // 短い辺を 1080 とした単位で組む
const stage = { width: width / px, height: height / px };

const logoWidth = Math.min(stage.width * 0.78, stage.height * 0.75);
const logo = { x: stage.width / 2, y: stage.height / 2 - logoWidth * 0.05, width: logoWidth };
const place = placeLogo(stage, logo);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const glCanvas = new OffscreenCanvas(width, height);
const gl = glCanvas.getContext("webgl2", { antialias: false, depth: false, alpha: false, preserveDrawingBuffer: true });
const program = createProgram(gl);
const image = new Image();
image.src = "/fields.webp";
await image.decode();
gl.useProgram(program);
gl.viewport(0, 0, width, height);
bindTexture(gl, 0, image);
bindTexture(gl, 1, noiseTile());
const uniform = uniformSetter(gl, program);
uniform("uNoise", 1);
for (const [name, key] of [["uInk", "ink"], ["uAccent", "accent"], ["uEmber", "ember"], ["uGlow", "ember-glow"]])
  uniform(name, ...rgb(colours[key]));
uniform("uPivotFront", ...FIELDS.pivot.front);
uniform("uPivotBack", ...FIELDS.pivot.back);
// シェーダは紙を塗らないので、サイトの背景にあたる地色を先に敷く
gl.clearColor(...rgb(colours.paper), 1);
gl.enable(gl.BLEND);
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

const font = new FontFace("mincho", "url(/mincho.woff2)", { weight: "400 700" });
document.fonts.add(await font.load());

const out = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
const size = 46 * px;

function drawUrl(t) {
  const u = Math.min(1, Math.max(0, (t - T.set + 0.16) / 0.6)); // ロゴが固まったら、サイトの文と同じ 0.6 秒で上がってくる
  if (!u) return;
  const e = 1 - (1 - u) ** 4;
  out.globalAlpha = e;
  out.fillStyle = colours.accent;
  out.font = `500 ${size}px mincho, "Hiragino Mincho ProN"`;
  out.letterSpacing = `${0.08 * size}px`;
  out.textAlign = "center";
  // 字間は最後の字の右にも付くので、その半分だけ右へ戻して中央に見せる
  const y = (logo.y + logoWidth * 0.129 + 92) * px + 10 * px * (1 - e);
  out.fillText(url, width / 2 + 0.04 * size, y);
  out.globalAlpha = 1;
}

const frames = Math.round(duration * fps);
for (let i = 0; i < frames; i++) {
  const t = Math.max(i / fps - lead + T.start, T.start);
  const frame = frameAt(t, place.view);
  setFrame(uniform, frame);
  uniform("uHeight", height);
  uniform("uCentre", place.x * px, place.y * px);
  uniform("uScale", place.scale * px);
  uniform("uEdge", place.view.edge);
  uniform("uGrain", Math.max(1, place.scale * px), frame.grain);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  out.drawImage(glCanvas, 0, 0);
  drawUrl(t);
  const reply = await fetch("/frame", { method: "POST", body: out.getImageData(0, 0, width, height).data });
  if (!reply.ok) throw new Error("コマを受け取ってもらえなかった");
}
await fetch("/done", { method: "POST" });
