// src/utils/narration.js
//
// Alice voice narration definitions (ElevenLabs VOICE_ID: Xb7hH8MSUJpSbSDYk0k2).
// Every segment maps to a pre-generated static Alice .mp3 in audioMap.js
// (via exact text OR `fallbackText` when dynamic API key is absent), ensuring
// Alice's voice speaks reliably across ALL phases:
// Intro, Wonder, Story (A, B, C), Simulate (A, B, C), Practice, Reflect, Celebration.

export const say       = (text, fallbackText = null) => ({ text, style: 'statement', fallbackText });
export const ask       = (text, fallbackText = null) => ({ text, style: 'question', fallbackText });
export const cheer     = (text, fallbackText = null) => ({ text, style: 'encouragement', fallbackText });
export const emphasize = (text, fallbackText = null) => ({ text, style: 'emphasis', fallbackText });
export const think     = (text, fallbackText = null) => ({ text, style: 'thinking', fallbackText });
export const celebrate = (text, fallbackText = null) => ({ text, style: 'celebration', fallbackText });
export const instruct  = (text, fallbackText = null) => ({ text, style: 'instruction', fallbackText });

export { VOICE_SETTINGS, VOICE_ID, VOICE_MODEL } from '../config/audio.config.js';

export function spellUnits(text) {
  return String(text || '')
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

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's go on a mission to find every missing dimension!")];
}

// ─── WONDER ───────────────────────────────────────────────────────────────
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY — 3 Sections (A, B, C) ─────────────────────────────────────────
export const storyNarrations = {
  dimensions: [
    // Section A
    say("Zara and Milo are building a game booth for the school Fun Fair. They know exactly how much fencing they have for the perimeter, and they know one side of the booth — but the other side is a mystery. Before they cut any more wood, they wonder... what is the missing side?"),
    // Section B
    say("Ollie the owl swooped in with a secret every rectangle keeps. If you know the area or the perimeter, and all but one dimension, you can always work backwards to find what's missing! Area equals length times width, so a missing side equals area divided by the side you already know. Perimeter works the same way, just with a different formula."),
    // Section C
    say("Dimensions can go missing in more than one way, said Ollie. A flat shape like this booth floor uses area — length times width. A fence around the edge uses perimeter. And a box, like a prize crate, uses volume — length times width times height. Whichever shape you're working with, the trick is always the same: work backwards!"),
  ],
};

// ─── SIMULATE — 3 Stations (A, B, C) ──────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Booth Builder! Help Zara and Milo snap in the missing side so their game booth has exactly the right area. Let's go!")],
  [say("Mission two — Fence Builder! Choose two fence panel lengths that give the exact perimeter the booth needs, then check what kind of rectangle you've built.")],
  [say("Final mission — Prize Box Packer! Work out the missing height so every prize box holds exactly the right volume. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

export function simStepFeedbackNarration(isCorrect) {
  return isCorrect
    ? [cheer("That's exactly right! Well done!")]
    : [think("Almost! Double-check your multiplication or division and try again.")];
}

export function simStationDoneNarration(stationLetter) {
  const text = `Station ${stationLetter} complete! Great work finding every missing dimension!`;
  return [celebrate(text, "Excellent! You've got it!")];
}

// ─── PRACTICE ─────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember, work backwards using the formula."),
  think("Almost! Double-check your multiplication or division and try again."),
];

export function playPracticeIntroNarration() {
  return [cheer(
    "Welcome to Play Worlds! Pick a world and use work-backwards division to solve every missing dimension!",
    "Let's go on a mission to find every missing dimension!"
  )];
}

export function playCorrectNarration(idx = 0) {
  return [CORRECT_NARRATIONS[idx % CORRECT_NARRATIONS.length]];
}

export function playWrongNarration(idx = 0) {
  return [WRONG_NARRATIONS[idx % WRONG_NARRATIONS.length]];
}

export function playHintNarration(hintText) {
  return [think(
    spellUnits(hintText),
    "Not quite, but good try! Remember, work backwards using the formula."
  )];
}

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Dimension Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Dimension Trophy is yours!")];
}

export function worldCompleteNarration(worldName, stars) {
  const text = `World complete! You earned ${stars} stars in ${worldName}!`;
  return [celebrate(text, "Brilliant! Keep going!")];
}

// ─── REFLECT & CELEBRATION ────────────────────────────────────────────────
export function reflectPhaseNarration() {
  return [say(
    "Reflect Phase! Let's review what you learned about finding missing dimensions with Ollie the Owl.",
    "You can always work backwards using division — even without a ruler!"
  )];
}

export function celebrationNarration() {
  return [celebrate("With the missing side found, Zara and Milo finished the booth just in time, and it was the most popular game at the whole Fun Fair! Missing Dimensions — here we come! Your turn now!")];
}
