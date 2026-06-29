// Lenis インスタンスの共有バス。
// LenisProvider が生成した実体をここに登録し、ヒーローのスクロールロックから stop/start する。
// 生成順（Provider と Hero の useEffect 競合）に依存しないよう、locked フラグを保持し、
// あとから登録された Lenis にもロック状態を反映する。

import type Lenis from "lenis";

let instance: Lenis | null = null;
let locked = false;

export function setLenis(l: Lenis | null): void {
  instance = l;
  if (l && locked) l.stop();
}

export function lockScroll(): void {
  locked = true;
  instance?.stop();
  if (typeof document !== "undefined") {
    document.documentElement.classList.add("scroll-locked");
  }
}

export function unlockScroll(): void {
  locked = false;
  instance?.start();
  if (typeof document !== "undefined") {
    document.documentElement.classList.remove("scroll-locked");
  }
}
