/**
 * 見出しの明朝（Noto Serif JP）から、サイトで使う文字だけを抜き出した書体を作る。
 *
 *   npm run build && npm run font:subset && npm run build
 *
 * 見出しの文を変えたときに実行する。忘れても、足りない文字は layout.tsx の
 * 分割版の Noto Serif JP が補うので表示は崩れない（読み込みが少し増えるだけ）。
 * 閲覧者のブラウザは Google と通信しない。通信するのはこのスクリプトだけ。
 */
import { readFile, writeFile } from "node:fs/promises";

const PAGES = ["index", "work", "privacy"];
const OUT = new URL("../app/fonts/noto-serif-jp-subset.woff2", import.meta.url);
const VOID = new Set(["br", "img", "hr", "input", "link", "meta", "source", "wbr"]);

/** class に font-mincho を持つ要素の中の文字を集める */
function minchoChars(html) {
  const chars = new Set();
  const stack = []; // 各要素が明朝の内側にあるか
  const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  for (const [, close, tag, attrs, text] of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>|([^<]+)/g)) {
    if (text !== undefined) {
      if (stack.at(-1)) for (const c of decode(text)) chars.add(c);
    } else if (close) {
      stack.pop();
    } else if (!VOID.has(tag) && !attrs.endsWith("/")) {
      stack.push(Boolean(stack.at(-1)) || /class="[^"]*\bfont-mincho\b/.test(attrs));
    }
  }
  return chars;
}

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const chars = new Set();
for (const page of PAGES) {
  const html = await readFile(new URL(`../.next/server/app/${page}.html`, import.meta.url), "utf8");
  for (const c of minchoChars(html)) if (c.trim()) chars.add(c);
}
if (chars.size < 50) throw new Error(`文字が ${chars.size} 種しか見つからない。先に npm run build を実行する`);

const text = [...chars].sort().join("");
const css = await fetchOk(
  `https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400..700&text=${encodeURIComponent(text)}`,
  // 新しいブラウザとして頼まないと、woff2 の可変書体が返らない
  { headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" } },
).then((r) => r.text());
const urls = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
if (urls.length !== 1) throw new Error(`書体ファイルが1つのはずが ${urls.length} 個返った`);
const font = Buffer.from(await fetchOk(urls[0]).then((r) => r.arrayBuffer()));
if (font.toString("latin1", 0, 4) !== "wOF2") throw new Error("woff2 ではないファイルが返った");
await writeFile(OUT, font);
console.log(`${chars.size} 文字、${Math.round(font.length / 1024)} KB`);

async function fetchOk(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${new URL(url).host}`);
  return res;
}
