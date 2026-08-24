# Story Slide Images — `src/assets/story/`

These 4 images are the banner artwork shown at the top of each Story-phase
slide card ("Zara & Milo's Fun Fair Booth"). They are placeholders —
replace them with real artwork any time; the app hot-reloads automatically.

## Exact spec (matches the reference module 1:1)

| Property | Value |
|---|---|
| Dimensions | **1600 × 420 px** (landscape banner, ~3.8 : 1) |
| Format | PNG (JPG also works) |
| File names | `1.png`, `2.png`, `3.png`, `4.png` |
| Displayed size | Full card width × ~210px tall (desktop), scales down responsively on mobile — `object-fit: cover`, so keep the important subject matter vertically centered |
| Rounded corners | Top corners only (handled automatically by CSS — don't bake rounding into the image) |

If a file is missing or fails to load, the app automatically shows a
graceful "🖼️ Image coming soon" placeholder instead of breaking — see
`SlideImage` in `StoryPhase.jsx`.

## Suggested AI-image prompts

Use these with your preferred image generator (Midjourney, DALL·E,
Stable Diffusion, etc.), or hand off to a designer:

**1.png — Zara & Milo measuring the booth fence**
> A bright, friendly cartoon illustration for a Grade 6 math app: two kids
> (a girl and a boy, ages ~11) measuring a half-built wooden game booth
> frame with a tape measure at a school fun fair, colourful fair banners
> and string lights in the background, warm afternoon light, flat vector
> illustration style, vibrant purple-blue palette, wide landscape
> composition, no visible text.

**2.png — Ollie the owl reveals the work-backwards secret**
> A friendly cartoon owl wearing round glasses, pointing at a floating
> chalkboard-style diagram showing "Area = Length × Width" with a curved
> arrow looping back to show "÷" (division), magical sparkle effects,
> flat vector illustration style, blue palette, wide landscape
> composition, no readable text needed beyond simple symbols.

**3.png — Three shapes side-by-side (area / perimeter / volume)**
> A clean flat-vector infographic-style illustration showing three
> friendly shapes side by side: a flat rectangle floor tile (area), a
   rectangular fence outline (perimeter), and a 3D box/crate (volume),
> each glowing softly in a different accent colour, playful and
> educational, warm brown-orange palette, wide landscape composition.

**4.png — Finished Fun Fair booth celebration**
> A joyful cartoon illustration of two kids celebrating in front of a
> finished, colourful game booth at a school fun fair, string lights,
> confetti in the air, sunset colours, flat vector illustration style,
> green palette, wide landscape composition, no visible text.

## Replacing an image

Just overwrite `1.png` / `2.png` / `3.png` / `4.png` in this folder with
your new artwork at the same 1600×420px size — `StoryPhase.jsx` imports
them directly, so no other code changes are needed.
