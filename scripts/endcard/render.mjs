// エンドカードの映像（音なし）を、好きな大きさ・コマ数で書き出す。
// サイトのヒーローのコードを、そのままヘッドレスの Chrome で動かす。追加のライブラリは要らない。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DURATION, LEAD } from "./timing.mjs";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const APP = new URL("../../app/", import.meta.url);
const TIMEOUT_MS = 10 * 60 * 1000;

/** サイトの TypeScript を、ブラウザが読める JS にして返す */
async function siteModule(name) {
  const source = await readFile(new URL(`components/logo-motion/${name}.ts`, APP), "utf8");
  const js = stripTypeScriptTypes(source, { mode: "strip" });
  // 描画の部品はサイトでは外に出す必要がないので、ここで読むときだけ出す
  if (name === "player") return `${js}\nexport { bindTexture, createProgram, noiseTile, setFrame, uniformSetter };`;
  return js;
}

/** 色の正本は globals.css */
async function colours() {
  const css = await readFile(new URL("globals.css", APP), "utf8");
  return Object.fromEntries(
    ["paper", "ink", "accent", "ember", "ember-glow"].map((name) => {
      const hex = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
      if (!hex) throw new Error(`globals.css に --${name} が見つからない`);
      return [name, hex];
    }),
  );
}

export async function renderCard({ width, height, fps, out }) {
  // fps は "30000/1001" の形でも受ける
  const [n, d = 1] = String(fps).split("/").map(Number);
  const job = { width, height, fps: n / d, lead: LEAD, duration: DURATION, colours: await colours(), url: "kipwork.jp" };

  const ffmpeg = spawn(
    "ffmpeg",
    ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${width}x${height}`, "-r", String(fps), "-i", "-",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-crf", "12",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  ffmpeg.stdin.on("error", () => {}); // 失敗は終了コードで知らせる
  const encoded = once(ffmpeg, "close");

  let finish, fail;
  const finished = new Promise((resolve, reject) => ([finish, fail] = [resolve, reject]));

  const send = (res, type, body) => res.writeHead(200, { "Content-Type": type }).end(body);
  const routes = {
    "/": (res) => send(res, "text/html; charset=utf-8",
      `<!doctype html><script>for (const e of ["error", "unhandledrejection"]) addEventListener(e, (x) => fetch("/fail", { method: "POST", body: String(x.reason?.stack ?? x.message) }))</script><script type="module" src="/page.js"></script>`),
    "/job": (res) => send(res, "application/json", JSON.stringify(job)),
    "/page.js": async (res) => send(res, "text/javascript", await readFile(new URL("page.js", import.meta.url))),
    "/logo-motion/player": async (res) => send(res, "text/javascript", await siteModule("player")),
    "/logo-motion/shader": async (res) => send(res, "text/javascript", await siteModule("shader")),
    "/logo-motion/timeline": async (res) => send(res, "text/javascript", await siteModule("timeline")),
    "/logo-motion/fields.webp": (res) => send(res, "text/javascript", `export default { src: "/fields.webp" }`),
    "/fields.webp": async (res) => send(res, "image/webp", await readFile(new URL("components/logo-motion/fields.webp", APP))),
    "/mincho.woff2": async (res) => send(res, "font/woff2", await readFile(new URL("fonts/noto-serif-jp-subset.woff2", APP))),
  };
  const server = createServer(async (req, res) => {
    try {
      if (req.method === "GET") return routes[req.url] ? await routes[req.url](res) : res.writeHead(404).end();
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      if (req.url === "/fail") fail(new Error(`描画に失敗した: ${body}`));
      if (req.url === "/done") finish();
      if (req.url === "/frame") {
        if (body.length !== width * height * 4) throw new Error(`コマの大きさが違う: ${body.length}`);
        if (!ffmpeg.stdin.write(body)) await Promise.race([once(ffmpeg.stdin, "drain"), encoded]);
      }
      res.writeHead(204).end();
    } catch (error) {
      res.writeHead(500).end();
      fail(error);
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const profile = await mkdtemp(join(tmpdir(), "kipwork-endcard-"));
  const chrome = spawn(
    CHROME,
    ["--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions",
      "--force-color-profile=srgb", `http://127.0.0.1:${server.address().port}/`],
    { stdio: "ignore" },
  );
  chrome.on("error", () => fail(new Error(`Google Chrome を起動できない: ${CHROME}`)));
  const chromeClosed = once(chrome, "close").catch(() => {});
  chromeClosed.then(() => fail(new Error("Chrome が途中で終了した")));
  encoded.then(([code]) => code && fail(new Error("ffmpeg での書き出しに失敗した")));
  const timer = setTimeout(() => fail(new Error("書き出しが10分たっても終わらない")), TIMEOUT_MS);

  try {
    await finished;
    ffmpeg.stdin.end();
    const [code] = await encoded;
    if (code) throw new Error("ffmpeg での書き出しに失敗した");
  } finally {
    clearTimeout(timer);
    ffmpeg.stdin.destroy();
    chrome.kill();
    await chromeClosed;
    server.closeAllConnections();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
