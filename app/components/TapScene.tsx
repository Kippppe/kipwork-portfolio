"use client";

import { useState } from "react";

const TEXT = { fontFamily: "var(--font-gothic)", fontWeight: 700 } as const;

/** 中が空の星。どの評価も促さないため、動きの中でも塗らない。 */
const star = (cx: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 4.3 : 9.5;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(140 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/**
 * 営業用チラシの絵を動かしたもの。スマホが近づく → 波が出る → クチコミ画面が開く、を繰り返す。
 * 動かさないときの姿（＝チラシと同じ絵）を基本にし、動きは globals.css の .tap-scene で足す。
 */
export default function TapScene() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="tap-scene" data-paused={paused || undefined}>
      <svg
        viewBox="0 0 416 396"
        role="img"
        aria-label="レジ横のスタンドにスマホをかざすと、クチコミ投稿画面が開くようす"
        className="block h-auto w-full overflow-visible"
      >
        {/* 台とスタンド */}
        <g fill="var(--ink)">
          <path d="M12 384 C60 376 150 381 236 378 C310 375 366 380 480 376 V394 C340 391 270 396 190 392 C120 389 60 395 14 392 C8 391 7 386 12 384 Z" />
          <path d="M52 160 C96 152 186 152 232 159 C243 161 247 168 246 179 C242 232 243 292 247 340 C248 354 262 360 268 368 C273 376 268 383 256 383 C190 379 92 379 30 384 C17 385 13 377 19 369 C26 360 37 354 38 340 C42 290 42 232 38 181 C37 169 41 162 52 160 Z" />
        </g>
        <circle cx="130" cy="266" r="50" fill="none" stroke="var(--paper)" strokeWidth="6" />
        <g style={TEXT} textAnchor="middle" fill="var(--paper-raised)">
          <text x="130" y="196" fontSize="16">クチコミはこちら</text>
          <text x="130" y="262" fontSize="16">スマホを</text>
          <text x="130" y="284" fontSize="16">かざす</text>
          <text x="130" y="344" fontSize="10.5">Googleのクチコミ画面が開きます</text>
        </g>

        {/* かざした瞬間の光。スタンドに近いほうから順に出る */}
        <g fill="none" stroke="var(--tap-spark)" strokeWidth="8" strokeLinecap="round">
          <path className="tap-wave" d="M205 130 C192 130 181 133 171 139" />
          <path className="tap-wave" d="M206 102 C185 102 166 107 150 118" />
          <path className="tap-wave" d="M208 74 C179 74 152 82 129 97" />
        </g>

        {/* スマホ */}
        <g className="tap-phone">
          <g transform="rotate(11 306 170)">
            <path fill="var(--ink)" d="M250 26 C286 20 332 20 366 26 C381 29 388 37 389 52 C393 130 393 214 388 290 C387 305 380 312 366 314 C330 319 286 319 250 314 C236 312 229 304 228 290 C223 214 223 130 227 52 C228 37 235 28 250 26 Z" />
            <path fill="var(--paper-raised)" d="M254 38 C288 33 330 33 362 38 C371 40 376 45 377 55 C380 132 380 212 376 286 C375 296 370 301 361 302 C328 306 288 306 255 302 C246 301 241 296 240 286 C236 212 236 132 239 55 C240 45 245 40 254 38 Z" />
            <g className="tap-review">
              <circle cx="262" cy="69" r="11" fill="var(--line-strong)" />
              <path d="M284 64 H350 M284 77 H326" stroke="var(--line-strong)" strokeWidth="7" strokeLinecap="round" />
              <text x="308" y="114" style={TEXT} fontSize="14" textAnchor="middle" fill="var(--ink)">クチコミを書く</text>
              <g fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round">
                {[262, 285, 308, 331, 354].map((x) => (
                  <polygon key={x} points={star(x)} />
                ))}
              </g>
              <rect x="254" y="166" width="108" height="78" rx="9" fill="none" stroke="var(--line-strong)" strokeWidth="2.5" />
              <path className="tap-caret" d="M265 179 V194" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="288" y="257" width="74" height="30" rx="15" fill="var(--accent)" />
              <text x="325" y="277" style={TEXT} fontSize="13" textAnchor="middle" fill="var(--paper-raised)">投稿</text>
            </g>
            {/* かざす前の、ふだんの画面 */}
            <g className="tap-home" fill="var(--line)">
              {[58, 100, 142].flatMap((y) =>
                [256, 295, 334].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="26" height="26" rx="7" />),
              )}
              <rect x="256" y="256" width="104" height="30" rx="12" />
            </g>
          </g>
        </g>
      </svg>
      <p className="tap-control mt-3 pr-5 text-right">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="cursor-pointer py-2 text-[12px] text-muted underline underline-offset-4 transition-colors hover:text-foreground"
        >
          {paused ? "動かす" : "動きを止める"}
        </button>
      </p>
    </div>
  );
}
