# Missing Dimensions — Area, Perimeter & Volume

Interactive Grade 6 Math module teaching students to **find a missing
side, base, height, or dimension by working backwards** — using the
**area** (Length × Width), **perimeter** (2 × (Length + Width)), and
**volume** (Length × Width × Height) formulas in reverse.

Built with the same architecture, styling, and 5-phase learning flow as
the reference "Triangle Properties" module: **Wonder → Story → Simulate →
Practice → Reflect**.

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
```

## What's inside

- **Wonder** — 5 curiosity-hook questions about missing dimensions, plus
  an "I Wonder! / I Think I Know! / Wow!" reaction row before revealing
  the CTA.
- **Story** — "Zara & Milo's Fun Fair Booth", a 4-slide story introducing
  the *work-backwards* idea: if you know the total (area, perimeter, or
  volume) and all-but-one dimension, you can always divide your way back
  to the missing one. Narrated by Ollie the owl.
- **Simulate** — 3 hands-on, story-connected **quest missions** (real
  build/select/pack gameplay, not plain multiple choice), all tied
  directly to the Fun Fair Booth story:
  1. **🏗️ Booth Builder Mission** — tap a length chip to snap the missing
     side into the booth floor; a fact-family "bond" diagram previews your
     pick live before you lock it in, and a correct build pops up a little
     🎪 celebration animation.
  2. **🎡 Fence Builder Mission** — pick exactly 2 of 4 fence panels that
     match the target perimeter; a mismatched pair leaves a visible gap in
     the fence, then classify the finished shape (square vs. rectangle)
     for a fence-strength-meter payoff.
  3. **📦 Prize Box Packer Mission** — type in the missing height on a
     number pad so the prize box hits its exact target volume; a correct
     pack pops a little 🎁 fill animation.
- **Practice** — 100 procedurally-generated questions (10 types × 10 themed
  worlds) across 4 modes (Guided, Independent, Timed, Boss Battle). Every
  world's questions are dressed in that world's own objects — Candy Land
  is always about candy boxes, Dragon Cave is always about treasure
  chests, and so on — so the theme actually matches the world title
  throughout.
- **Reflect** — recap quiz, key takeaways, and a confidence check-in.

## The 10 practice question types

1. Rectangle area — find the missing length or width
2. Rectangle perimeter — find the missing length or width
3. Square — find the missing side, from either area or perimeter
4. Triangle area — find the missing base or height
5. Parallelogram area — find the missing base or height
6. Rectangular prism volume — find the missing dimension
7. True / False — missing-dimension concept statements (numeric and
   conceptual)
8. Word problem — missing dimension in a real-world context
9. Identify the formula — does this scenario need Area, Perimeter, or
   Volume?
10. Cube — find the missing side from a perfect-cube volume

## Story artwork

Slide images live in `src/assets/story/1.png` … `4.png` and are currently
**placeholders** — replace them with your own generated artwork at the
same file names.

**Recommended size: 1600 × 420 px, landscape** (this is the exact spec the
reference module itself documents in the same folder — the image frame,
rounded top corners, and `object-fit: cover` treatment are all unchanged
from the reference). Anything close to this ~3.8:1 landscape ratio will
crop cleanly; keep the main subject centered.

Suggested scenes (see `src/assets/story/README.md` for full prompts):
1. Zara & Milo measuring the half-built Fun Fair booth fence
2. Ollie the owl revealing the work-backwards secret (Area = L × W, ÷ to reverse)
3. Three shapes side by side — flat floor (area), fence outline (perimeter), 3D box (volume)
4. Zara & Milo's finished booth, packed with happy fair visitors

If an image file is missing, the app gracefully shows an "Image coming
soon" placeholder instead of crashing.

## Narration & units

`src/utils/narration.js` holds every spoken (text-to-speech) string. Units
are always **spelled out in full words** there — "centimeters", "square
centimeters", "cubic centimeters", "grams", never "cm", "cm²", "cm³", or
"g" — so narration reads naturally instead of stumbling over symbols or
abbreviations. On-screen-only text that is never spoken (story
highlights, mascot speech bubbles, question option labels) can still use
compact symbols like "cm²" for visual punch, since it's read, not heard.

No pre-generated audio is bundled with this module (`src/utils/audioMap.js`
is empty). Narration calls simply no-op silently until you generate audio.

To generate narration audio:
1. Add `VITE_ELEVENLABS_API_KEY=...` to a `.env.local` file.
2. Run `npm run generate-audio`.
3. Run `npm run clean-audio` any time to remove orphaned audio files.

## Large-text / accessibility notes

Font sizes and tap targets are enlarged throughout the module for
readability — base sizes (question text, option buttons, story text,
wonder-phase text, buttons, badges) were all increased beyond the
reference module's defaults, and the **Simulate** and **Practice** (games)
phases go further still via a `.game-scale` marker class (see the
"LARGE-FONT / EASY-NAVIGATION OVERRIDES" section at the bottom of
`src/styles/globals.css`) — adjust the sizes there if you want to tune it
further. All new diagram and mission components are wired into this same
system.

The **Home** and **Audio** controls are combined with the phase-navigation
pill into one continuous header cluster (`AppHeader.jsx` composing
`TopBar.jsx` + `PhaseNav.jsx`), fixed to the top-center of the screen —
circular gold-ring buttons flank the pill on either side, rather than
sitting in separate screen corners.

The whole layout is responsive (see the `@media` blocks throughout
`globals.css`), matching the reference module's tablet/mobile breakpoints.

## Architecture

Same structure as the reference module:

```
src/
  config/          — characters, worlds/badges/modes, audio settings
  core/
    questions/      — procedural question bank + session/scoring helpers
    audio/          — narration hook
    hooks/          — keyboard & viewport helpers
  components/       — shared UI (buttons, diagrams, HUD, number pad, ...)
  features/
    wonder/  story/  simulate/  practice/  reflect/
  styles/          — design tokens + global CSS (theme-able)
```

Key differences vs. the reference module:
- `TopBar.jsx` + `PhaseNav.jsx` are now composed by a new `AppHeader.jsx`
  into one fixed, centered cluster (see "Large-text / accessibility notes"
  above) instead of three separately-positioned screen-corner elements.
- `TriangleDiagram.jsx` / `AngleSumDiagram.jsx` → `DimensionBondDiagram.jsx`
  (fact-family bond: Area/Perimeter/Volume at top, 1-3 dimension legs below),
  plus new `TriangleDimsDiagram.jsx`, `ParallelogramDimsDiagram.jsx`, and
  `BoxDiagram.jsx` for shape-specific visuals.
- `features/simulate/simulations/*` → `BoothBuilderMission.jsx`,
  `FenceBuilderMission.jsx`, `PrizeBoxPackerMission.jsx`.
- `WonderPhase.jsx` adds an "I Wonder! / I Think I Know! / Wow!" reaction
  row inside the question card.
