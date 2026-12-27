# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Kipwork
**Generated:** 2026-05-27 01:18:54
**Category:** Portfolio/Personal

---

## Global Rules

### Color Palette

> **出自：ロゴ（kipwork ワードマーク／2026-12 決定版）。**
> ロゴは「クリーム紙 × 焦茶の墨」のデュオトーンで、第3の色を持たない。
> サイトの配色もこの2色から導く。実装の正本は `app/globals.css` の `:root`。

| Role | Hex | CSS Variable | 役割 |
|------|-----|--------------|------|
| Paper（ロゴ地色） | `#EDDEC5` | `--paper` / `--background` | ページ基調 |
| Paper Raised | `#F6EFE1` | `--paper-raised` / `--surface` | カード・面・反転文字 |
| Paper Sunk | `#E2D2B4` | `--paper-sunk` | 帯・インセット |
| Ink（ロゴ墨色） | `#2E2219` | `--ink` / `--foreground` | 本文・見出し |
| Muted | `#6E5D48` | `--muted` | 補助文（紙上 4.77:1 / AA） |
| Accent | `#6B4A2A` | `--accent` | CTA・リンク・強調（紙上 6.01:1 / AA） |
| Accent Hover | `#4F3620` | `--accent-hover` | CTA ホバー |
| Line | `#DCCBAE` | `--line` | ヘアライン |
| Line Strong | `#C8B392` | `--line-strong` | 強いヘアライン・写真上キャプション |
| Ink Band | `#241B13` | `--ink-band` | 写真オーバーレイ帯 |
| Ember | `#EF9F27` | `--ember` | 唯一の装飾色：ヒーローの灯り＝i の点のみ（仮決め） |
| Ember Glow | `#FFE3B3` | `--ember-glow` | 灯りが紙を照らす色。ヒーローのみ |

### Wordmark

ワードマークはフォントで組まず、ロゴ原画をトレースした SVG
（`public/brand/kipwork-wordmark.svg`）を `Wordmark` コンポーネント経由で使う。
再生成・パラメータ・使用箇所は `docs/brand-wordmark.md` を参照。

**Color Notes:** デュオトーン（紙 × 墨）＋ ヒーローの灯り1色（ember とその照り返し）。文字・ボタン・アイコンには使わない。
**禁止：** 純白 `#FFFFFF` / 純黒 `#000000` / 寒色（青・灰青）。紙地に浮いてブランドが割れる。
面の明暗は「白を足す」のではなく **紙の明度段階（paper-sunk → paper → paper-raised）** で作る。

### Typography

- **Heading Font:** Archivo
- **Body Font:** Space Grotesk
- **Mood:** minimal, portfolio, designer, creative, clean, artistic
- **Google Fonts:** [Archivo + Space Grotesk](https://fonts.google.com/share?selection.family=Archivo:wght@300;400;500;600;700|Space+Grotesk:wght@300;400;500;600;700)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
```

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: var(--accent); /* #6B4A2A */
  color: var(--paper-raised); /* #F6EFE1 — 純白は使わない */
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: var(--foreground); /* #2E2219 */
  border: 1px solid var(--line-strong); /* #C8B392 */
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: var(--surface); /* #F6EFE1 */
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid var(--line); /* #DCCBAE */
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: var(--accent); /* #6B4A2A */
  outline: none;
  box-shadow: 0 0 0 3px rgba(107, 74, 42, 0.22);
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Motion-Driven

**Keywords:** Animation-heavy, microinteractions, smooth transitions, scroll effects, parallax, entrance anim, page transitions

**Best For:** Portfolio sites, storytelling platforms, interactive experiences, entertainment apps, creative, SaaS

**Key Effects:** Scroll anim (Intersection Observer), hover (300-400ms), entrance, parallax (3-5 layers), page transitions

### Page Pattern

**Pattern Name:** Portfolio Grid

- **Conversion Strategy:** Visuals first. Filter by category. Fast loading essential.
- **CTA Placement:** Project Card Hover + Footer Contact
- **Section Order:** 1. Hero (Name/Role), 2. Project Grid (Masonry), 3. About/Philosophy, 4. Contact

---

## Anti-Patterns (Do NOT Use)

- ❌ Corporate templates
- ❌ Generic layouts

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
