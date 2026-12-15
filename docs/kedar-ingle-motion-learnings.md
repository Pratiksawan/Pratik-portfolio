# Motion Design Study — Kedar Ingle (`wallofportfolios.in/portfolios/kedar-ingle/` → `kdaringle.vercel.app`)

Inspected live via browser session on **December 12, 2026** (`https://www.wallofportfolios.in/portfolios/kedar-ingle/` and live portfolio `https://kdaringle.vercel.app/`).

---

## 1. Core Aesthetic & Motion Grammar
Kedar Ingle's portfolio treats the entire webpage like an interactive **motion-design artboard** rather than passive blocks of text:
- **Dual Easing Identity:**
  - **Snappy Elastic/Neo-Brutalist Curves:** `cubic-bezier(0.2, 0.8, 0.2, 1)` for sticker un-tilting, button lifts, and crisp offset shadows; `cubic-bezier(0.65, 0, 0.35, 1)` for sliding active pills; `cubic-bezier(0.7, 0, 0.2, 1)` for continuous SVG stroke-dasharray logo tracing.
  - **Intentional Discrete / Frame-by-Frame Stepped Motion:** `steps(4, end)` (90deg 4-frame nav icon rotations), `steps(1, end)` (blinking telemetry status squares), and `steps(1..8, end)` for glitch wipes and character scrambles.
- **Tool-Native Visual Anchors:** Corner vector crop marks (`┌ ┐ └ ┘`), Bezier vertex square nodes, SMPTE/step counters (`01/04`), horizontal `scaleX` dividing rules, and rotating SVG apertures.

---

## 2. Section-by-Section Motion Breakdown Observed

| Area | Technique Observed | Feel & Purpose |
| :--- | :--- | :--- |
| **Header & Kinetic Monogram** | Continuous `7s` `cubic-bezier(0.7, 0, 0.2, 1)` `stroke-dasharray` draw/undraw loop on the pill-framed SVG monogram; sliding outline highlight (`transform + width` over `0.5s`); 4-step pixel-icon hover rotation (`steps(4, end)`). | Keeps the brand mark unmistakably alive without distracting from navigation. |
| **Hero Artboard Framing** | Full-bleed crimson canvas framed by fine corner crop marks (`┌ ┐ └ ┘`), hairline grid axes with square anchor vertices, stepped status indicator dot, and gentle looping scroll cue. | Gives the opening screen intentional poster/artboard geometry. |
| **Project Showcase & Hover Preview** | Tilted/skewed thumbnail cards paired with a rotating dashed orbital ring behind them; hovering straightens tilt (`0deg`) and accelerates ring alignment; circular CTAs tilt (`-8deg`) and scale (`1.1x`). | Creates tactile physical feedback when scanning work items. |
| **Brand & Banner Stickers** | Slightly angled cards (`±2deg`) with crisp corner tags that straighten smoothly (`cubic-bezier(0.2, 0.8, 0.2, 1)`) on hover, popping an offset solid shadow and sliding open a metadata strip. | Turns static grid tiles into interactive deliverables. |
| **Experience Timeline** | Count-up stat numbers, horizontal `scaleX` divider line draw, vertically staggered role entries, left metadata pill badges, and row hover shift (`+6px`–`+8px`) while rotating the leading square anchor icon `45deg` and filling it. | Makes dense career rows feel scannable and tactile. |
| **Closing Footer & Aperture Dial** | Corner crop marks, dual-layer rotating SVG aperture (`24s` outer dashed track + `4.8s` breathing inner core), `translate(-4px, -4px)` offset-shadow email button lift, fill-sweep secondary buttons, and smooth "Back to top" action. | Ends the page with a memorable mechanical/studio signature. |

---

## 3. Adaptation Plan for Pratik Sawant's Portfolio

Rather than replacing Pratik's editorial dark/warm-cream design and crimson-gold poster hero, we translate Kedar Ingle's highest-craft patterns directly into Pratik's engineering aesthetic:

1. **Kinetic Vector Monogram + Stepped Nav Glyphs ([Header.tsx](../components/Header.tsx)):**
   - Pair a compact pill-framed **`P` geometric vector stroke** next to `dev pratik.` running a continuous **7s `cubic-bezier(0.7, 0, 0.2, 1)` `stroke-dasharray` trim loop** (matching Kedar's `.logo` draw/undraw rhythm), synced with the signature terminal dot.
   - Add **4-step micro pixel/grid indicators** beside desktop links that snap-rotate in `steps(4, end)` on hover alongside the smooth `0.5s` `layoutId` sliding active pill.
2. **Hero Artboard Framing ([HeroAmajaying.tsx](../components/HeroAmajaying.tsx)):**
   - Frame the Crimson-Oxblood poster stage with crisp translucent `#f5dbb6` corner artboard crop marks (`┌ ┐ └ ┘`), square anchor dots, a subtle stepped live dot on the availability pill, and a smooth animated `"Scroll ↓"` bobbing hint to `#work`.
3. **Rotating Orbital Preview + Draw Lines ([WorkShowcase.tsx](../components/WorkShowcase.tsx)):**
   - Add a rotating dashed **orbital ring** inside/around the cursor-following `size-[216px]` preview popup + crisp `cubic-bezier(0.2, 0.8, 0.2, 1)` tilt straightening on hover.
   - Draw in the section divider via animated `scaleX: 0 → 1` on scroll.
   - Upgrade `"Engineered for"` **Brand Logo Tiles** with Kedar-inspired **subtle offset shadow pop (`(-2px, -2px)` + solid accent shadow)**, crisp micro-tag reveal on hover (`Live SaaS`, `Android + Web`, `Enterprise`), and bespoke SVG micro-motion per brand logo.
4. **Experience Kinetic Timeline ([AboutCareerSection.tsx](../components/AboutCareerSection.tsx)):**
   - Add `scaleX` horizontal line draw animations, a subtle count-up metric (`4+ yrs`), staggered role entrances, and hover mechanics where the leading square anchor icon rotates `45deg` (`rotate-45`) and fills `--live` while the row nudges softly right.
5. **Footer Artboard, Aperture Dial & Offset-Shadow CTA ([Footer.tsx](../components/Footer.tsx)):**
   - Add artboard crop brackets (`┌ ┐ └ ┘`) and a dual-track rotating SVG **Arc/Aperture Dial** (`24s` outer dashed track + `4.8s` breathing iris) in the top corner of the `"Thank you. Any questions?"` card.
   - Apply the `translate(-3px, -3px)` offset-outline shadow hover on the primary email pill + a sleek **Back to top ↑** pill in the footer strip.
6. **Reduced Motion Guarantee:** All continuous CSS keyframe loops and transforms cleanly respect `@media (prefers-reduced-motion: reduce)` and `<MotionConfig reducedMotion="user">`.
