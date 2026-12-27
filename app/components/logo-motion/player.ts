import fields from "./fields.webp";
import { FRAGMENT, VERTEX } from "./shader";
import { FIELDS, T, frameAt, placeLogo, type Frame } from "./timeline";

export const FIELDS_URL = fields.src;

type Options = {
  /** 静止時のロゴ。キャンバスのロゴはこの要素の位置と幅に重ねる */
  mark: HTMLElement;
  /** false なら最後のコマだけを描く */
  play: boolean;
  /** 最初のコマを描いた */
  onDrawn: () => void;
  /** 灯りがともった（または、アニメーションせずに最後のコマになった） */
  onLit: () => void;
  /** 描けない、または描けなくなった。呼び出し側が静止ロゴに戻す */
  onUnavailable: () => void;
};

const NOISE = 256;
const CALM = T.set + 0.4; // ここから先は、刷りの粒が 0.1 秒ごとに入れ替わるだけ
const MOVING_PIXELS = 2e6; // 動いている間に描く画素数の上限
const STILL_PIXELS = 9e6; // CALM より後の上限

/** 刷りの粒：r = 粒、g/b = 輪郭の揺れ、a = 墨の抜け。継ぎ目なく並ぶ */
function noiseTile() {
  let seed = 0x6b6970;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  const n = NOISE;
  /** ぼかした乱数を、平均 0・標準偏差 1 にそろえる */
  const layer = (sigma: number) => {
    let a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++) a[i] = random() + random() + random() - 1.5;
    const reach = Math.ceil(sigma * 2.5);
    const kernel = Float32Array.from({ length: 2 * reach + 1 }, (_, i) => Math.exp(-((i - reach) ** 2) / (2 * sigma ** 2)));
    // 横にぼかしながら縦横を入れ替える。2回で両方向をぼかして元の向きに戻る
    for (let pass = 0; pass < 2; pass++) {
      const b = new Float32Array(n * n);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let sum = 0;
          for (let i = -reach; i <= reach; i++) sum += kernel[i + reach] * a[y * n + ((x + i) & (n - 1))];
          b[x * n + y] = sum;
        }
      a = b;
    }
    const deviation = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0) / a.length);
    return a.map((v) => v / deviation);
  };
  const [grain, wobble, holes] = [layer(0.95), layer(3), layer(0.8)];
  const byte = (v: number) => Math.min(255, Math.max(0, v * 255));
  const out = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    out[4 * i] = byte(grain[i] / 6 + 0.5);
    out[4 * i + 1] = byte(wobble[i] / 6 + 0.5);
    out[4 * i + 2] = byte(wobble[(i + (n * n + n) / 2) % (n * n)] / 6 + 0.5); // 縦の揺れは、横の揺れを半周ずらして使う
    out[4 * i + 3] = byte((holes[i] - 2.29) * 1.2);
  }
  return out;
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) console.error("logo-motion:", gl.getProgramInfoLog(program));
  return null;
}

function bindTexture(gl: WebGL2RenderingContext, unit: number, source: HTMLImageElement | Uint8Array) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const wrap = source instanceof Uint8Array ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // 画素値は色ではなく距離なので、色の変換をさせない
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  if (source instanceof Uint8Array)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, source);
}

/** ロゴアニメーションを canvas で再生する。戻り値の finish で最後のコマへ飛ばせる。 */
export function playLogoMotion(canvas: HTMLCanvasElement, { mark, play, onDrawn, onLit, onUnavailable }: Options) {
  let gl: WebGL2RenderingContext | null = null;
  let uniform: (name: string, ...values: number[]) => void = () => {};
  let time: number = play ? T.start : T.still;
  let previous = 0;
  let raf = 0;
  let quality = 1;
  let intervals: number[] = [];
  let drawnGrain = -1;
  let lit = false;
  let stopped = false;
  const listening = new AbortController();

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(raf);
    resize.disconnect();
    onScreen.disconnect();
    listening.abort();
  };
  const fail = (reason?: unknown) => {
    if (stopped) return;
    if (reason instanceof Error) console.error("logo-motion:", reason);
    stop();
    onUnavailable();
  };

  const draw = () => {
    if (!gl) return;
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const sharp = time >= T.still || (time > CALM && quality === 1);
    const pixels = sharp ? STILL_PIXELS : MOVING_PIXELS * quality;
    const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(pixels / (box.width * box.height)));
    const width = Math.round(box.width * ratio);
    const height = Math.round(box.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const logo = mark.getBoundingClientRect();
    const place = placeLogo(
      { width: box.width, height: Math.min(box.height, window.innerHeight) },
      { x: logo.left + logo.width / 2 - box.left, y: logo.top + logo.height / 2 - box.top, width: logo.width },
    );
    const frame = frameAt(time, place.view);
    setFrame(uniform, frame);
    uniform("uHeight", height);
    uniform("uCentre", place.x * ratio, place.y * ratio);
    uniform("uScale", place.scale * ratio);
    uniform("uEdge", place.view.edge);
    uniform("uGrain", Math.max(1, place.scale * ratio), frame.grain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawnGrain = frame.grain;
  };

  const tick = (now: number) => {
    // 隠れたタブでは rAF が止まる。戻ったときに飛ばず、続きから動かす
    const step = previous ? Math.min(now - previous, 100) : 0;
    previous = now;
    time = Math.min(time + step / 1000, T.still);

    // 毎秒25コマに届かない端末では、動いている間だけ解像度を下げる。
    // 省電力モードの毎秒30コマは描画の重さとは関係がないので、下げる条件に入れない
    if (time < T.set && step) {
      intervals.push(step);
      if (intervals.length === 12) {
        if (intervals.reduce((a, b) => a + b) / 12 > 40 && quality > 0.3) quality *= 0.5;
        intervals = [];
      }
    }
    if (time <= CALM || time >= T.still || Math.floor((time - T.start) * 10) !== drawnGrain) draw();
    if (time >= T.land && !lit) {
      lit = true;
      onLit();
    }
    if (time < T.still) raf = requestAnimationFrame(tick);
  };

  const finish = () => {
    if (stopped || time >= T.still) return;
    cancelAnimationFrame(raf);
    time = T.still;
    draw();
    if (!lit) {
      lit = true;
      onLit();
    }
  };

  // 止まったあとも、画面の大きさが変わる・書体が読み込まれて組みが変わる・別のアプリから戻る、のときは描き直す
  const redraw = () => {
    if (time >= T.still) draw();
  };
  const resize = new ResizeObserver(redraw);
  const onScreen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) finish();
  });

  const start = async () => {
    const image = new Image();
    image.src = FIELDS_URL;
    await image.decode();
    if (stopped) return;
    gl = canvas.getContext("webgl2", { antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
    const program = gl && createProgram(gl);
    if (!gl || !program) return fail();
    const { signal } = listening;
    canvas.addEventListener("webglcontextlost", fail, { signal });
    document.fonts.addEventListener("loadingdone", redraw, { signal });
    document.addEventListener("visibilitychange", redraw, { signal });
    gl.useProgram(program);
    bindTexture(gl, 0, image);
    bindTexture(gl, 1, noiseTile());
    uniform = uniformSetter(gl, program);
    uniform("uNoise", 1);
    const style = getComputedStyle(canvas);
    for (const [name, token] of [["uInk", "--ink"], ["uAccent", "--accent"], ["uEmber", "--ember"], ["uGlow", "--ember-glow"]])
      uniform(name, ...rgb(style.getPropertyValue(token)));
    uniform("uPivotFront", ...FIELDS.pivot.front);
    uniform("uPivotBack", ...FIELDS.pivot.back);
    draw();
    onDrawn();
    resize.observe(canvas);
    onScreen.observe(canvas);
    if (play) raf = requestAnimationFrame(tick);
    else onLit();
  };
  start().catch(fail);

  return { finish, destroy: stop };
}

/** #rrggbb → 0..1 */
function rgb(hex: string) {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function uniformSetter(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const locations = new Map<string, WebGLUniformLocation | null>();
  return (name: string, ...v: number[]) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    const at = locations.get(name) ?? null;
    if (name === "uFields" || name === "uNoise") gl.uniform1i(at, v[0]);
    else if (v.length === 1) gl.uniform1f(at, v[0]);
    else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(at, v[0], v[1], v[2]);
    else gl.uniform4f(at, v[0], v[1], v[2], v[3]);
  };
}

function setFrame(uniform: (name: string, ...values: number[]) => void, { hands, melt, word, ember, seam }: Frame) {
  const [c, s] = [Math.cos(hands.angle), Math.sin(hands.angle)];
  const { gap, pivot } = FIELDS;
  const y = (p: readonly [number, number]) => gap[1] - p[1] - hands.y;
  uniform("uFront", c, -s, gap[0] - pivot.front[0] - hands.reach, y(pivot.front));
  uniform("uBack", c, s, gap[0] - pivot.back[0] + hands.reach, y(pivot.back));
  uniform("uHands", hands.k, hands.line);
  uniform("uMelt", melt.amount, melt.blur);
  uniform("uWord", word.amount, word.front, word.goo);
  uniform("uDot", ember.x, ember.y, ember.r, ember.squash);
  uniform("uLamp", ember.strength, ember.reach, ember.margin, ember.behind ? 1 : 0);
  uniform("uSeam", seam.x, seam.y, seam.width, seam.height);
  uniform("uSeamAlpha", seam.alpha);
}
