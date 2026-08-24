// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.
//
// Units are always spelled out in full in narrated text — "centimeters",
// "square centimeters", "cubic centimeters", never "cm", "cm²", or "cm³"
// — so text-to-speech reads them naturally instead of stumbling over
// symbols/abbreviations. This also applies to any other unit shorthand
// that might appear on screen (e.g. "g" is always narrated as "grams",
// never read as the letter G).

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's go on a mission to find every missing dimension!")];
}

// wonder.constants.js and other on-screen text keep compact, standard
// math notation ("40 cm²", "5 cm") since it reads naturally on screen.
// This helper spells every unit out in full — "40 square centimeters",
// "5 centimeters" — right before the text reaches text-to-speech. Order
// matters: longer/compound units (cm³, cm², kg) must be replaced before
// their shorter substrings (cm, g) or the replacement would double up.
function spellUnits(text) {
  return text
    .replace(/(\d+)\s*cm³/g, '$1 cubic centimeters')
    .replace(/(\d+)\s*cm²/g, '$1 square centimeters')
    .replace(/(\d+)\s*m³/g, '$1 cubic meters')
    .replace(/(\d+)\s*m²/g, '$1 square meters')
    .replace(/(\d+)\s*cm\b/g, '$1 centimeters')
    .replace(/(\d+)\s*mm\b/g, '$1 millimeters')
    .replace(/(\d+)\s*km\b/g, '$1 kilometers')
    .replace(/(\d+)\s*kg\b/g, '$1 kilograms')
    .replace(/(\d+)\s*ml\b/g, '$1 milliliters')
    .replace(/(\d+)\s*g\b/g, '$1 grams')
    .replace(/(\d+)\s*m\b/g, '$1 meters')
    .replace(/(\d+)\s*l\b/g, '$1 liters');
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY — "Zara & Milo's Fun Fair Booth" ───────────────────────────────
export const storyNarrations = {
  dimensions: [
    say("Zara and Milo are building a game booth for the school Fun Fair. They know exactly how much fencing they have for the perimeter, and they know one side of the booth — but the other side is a mystery. Before they cut any more wood, they wonder... what is the missing side?"),
    say("Ollie the owl swooped in with a secret every rectangle keeps. If you know the area or the perimeter, and all but one dimension, you can always work backwards to find what's missing! Area equals length times width, so a missing side equals area divided by the side you already know. Perimeter works the same way, just with a different formula."),
    say("Dimensions can go missing in more than one way, said Ollie. A flat shape like this booth floor uses area — length times width. A fence around the edge uses perimeter. And a box, like a prize crate, uses volume — length times width times height. Whichever shape you're working with, the trick is always the same: work backwards!"),
    celebrate("With the missing side found, Zara and Milo finished the booth just in time, and it was the most popular game at the whole Fun Fair! Missing Dimensions — here we come! Your turn now!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Booth Builder! Help Zara and Milo snap in the missing side so their game booth has exactly the right area. Let's go!")],
  [say("Mission two — Fence Builder! Choose two fence panel lengths that give the exact perimeter the booth needs, then check what kind of rectangle you've built.")],
  [say("Final mission — Prize Box Packer! Work out the missing height so every prize box holds exactly the right volume. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PRACTICE ───────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember, work backwards using the formula."),
  think("Almost! Double-check your multiplication or division and try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Dimension Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Dimension Trophy is yours!")];
}
