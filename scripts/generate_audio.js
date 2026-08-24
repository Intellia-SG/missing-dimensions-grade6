// scripts/generate_audio.js
//
// Pre-generates all known narration phrases as .mp3 files into
// public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

// ── Phrases to pre-generate ────────────────────────────────────────────────
// Every string here must exactly match the text passed to playNarration()
// in src/utils/narration.js, so audioMap.js lookups succeed at runtime.
// Generated from the segments actually fired by the app — keep this in
// sync whenever narration.js changes. Units are always spelled out in full
// ("centimeters", "square centimeters", "cubic centimeters") — never "cm",
// "cm²", "cm³", or "g" — so narration reads naturally instead of stumbling
// over symbols or abbreviations.
const phrases = [
  // WONDER — narrated text is built from each WONDER_QUESTIONS entry
  // (question + subtext), with units spelled out in full for speech.
  { text: "Hmm, I wonder! A box has a volume of 24 cubic centimeters. Its length is 4 centimeters and its width is 2 centimeters. What is its height?", style: 'encouragement' },
  { text: "If you know the volume and two sides, you can always work backwards to find the missing one!", style: 'thinking' },
  { text: "Hmm, I wonder! A square has an area of 36 square centimeters. How long is each side, without measuring?", style: 'encouragement' },
  { text: "Think about which number multiplied by itself gives 36!", style: 'thinking' },
  { text: "Hmm, I wonder! What makes finding a missing dimension so special?", style: 'encouragement' },
  { text: "You can always work backwards using division — even without a ruler!", style: 'thinking' },
  { text: "Hmm, I wonder! Why do builders calculate missing dimensions instead of just guessing?", style: 'encouragement' },
  { text: "One wrong guess could mean a door that doesn't fit or a fence that's too short!", style: 'thinking' },
  { text: "Hmm, I wonder! A rectangle has a perimeter of 30 centimeters and a length of 9 centimeters. What is its width?", style: 'encouragement' },
  { text: "Try halving the perimeter first!", style: 'thinking' },
  // STORY — Zara & Milo's Fun Fair Booth
  { text: "Zara and Milo are building a game booth for the school Fun Fair. They know exactly how much fencing they have for the perimeter, and they know one side of the booth — but the other side is a mystery. Before they cut any more wood, they wonder... what is the missing side?", style: 'statement' },
  { text: "Ollie the owl swooped in with a secret every rectangle keeps. If you know the area or the perimeter, and all but one dimension, you can always work backwards to find what's missing! Area equals length times width, so a missing side equals area divided by the side you already know. Perimeter works the same way, just with a different formula.", style: 'statement' },
  { text: "Dimensions can go missing in more than one way, said Ollie. A flat shape like this booth floor uses area — length times width. A fence around the edge uses perimeter. And a box, like a prize crate, uses volume — length times width times height. Whichever shape you're working with, the trick is always the same: work backwards!", style: 'statement' },
  { text: "With the missing side found, Zara and Milo finished the booth just in time, and it was the most popular game at the whole Fun Fair! Missing Dimensions — here we come! Your turn now!", style: 'celebration' },
  // SIMULATE
  { text: "Mission one — Booth Builder! Help Zara and Milo snap in the missing side so their game booth has exactly the right area. Let's go!", style: 'statement' },
  { text: "Mission two — Fence Builder! Choose two fence panel lengths that give the exact perimeter the booth needs, then check what kind of rectangle you've built.", style: 'statement' },
  { text: "Final mission — Prize Box Packer! Work out the missing height so every prize box holds exactly the right volume. You've got this!", style: 'statement' },
  // PRACTICE — correct / wrong feedback
  { text: "Excellent! You've got it!", style: 'encouragement' },
  { text: "Brilliant! Keep going!", style: 'encouragement' },
  { text: "That's exactly right! Well done!", style: 'encouragement' },
  { text: "Not quite, but good try! Remember, work backwards using the formula.", style: 'thinking' },
  { text: "Almost! Double-check your multiplication or division and try again.", style: 'thinking' },
  // PRACTICE — Boss Battle
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Dimension Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Dimension Trophy is yours!", style: 'celebration' },
  // INTRO / reserved — not currently narrated on-screen, but pre-generated
  // for future use (e.g. if IntroScreen narration is wired in later).
  { text: "Let's go on a mission to find every missing dimension!", style: 'encouragement' },
];


// ── Helpers ───────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

// ── CLI args ──────────────────────────────────────────────────────────────
// node scripts/generate_audio.js --index 4
// node scripts/generate_audio.js --text "Hello there!" --style celebration
// node scripts/generate_audio.js --list                (show all phrases + indices)
function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--index') out.index = parseInt(args[++i], 10);
    if (args[i] === '--text') out.text = args[++i];
    if (args[i] === '--style') out.style = args[++i];
    if (args[i] === '--list') out.list = true;
  }
  return out;
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const { index, text: cliText, style: cliStyle, list } = parseArgs();

  if (list) {
    phrases.forEach((p, i) => console.log(`[${i}] (${p.style}) ${p.text.slice(0, 70)}…`));
    return;
  }

  if (cliText) {
    const style = cliStyle || 'statement';
    const filename = `audio_${slugify(cliText)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating single statement (${style}): "${cliText.slice(0, 60)}…"`);
    const buf = await generateAudio(cliText, style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    return;
  }

  if (Number.isInteger(index)) {
    const phrase = phrases[index];
    if (!phrase) {
      console.error(`❌  No phrase at index ${index}. Run with --list to see valid indices.`);
      return;
    }
    const filename = `audio_${slugify(phrase.text)}_${index}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating [${index}] ${phrase.style}: "${phrase.text.slice(0, 60)}…"`);
    const buf = await generateAudio(phrase.text, phrase.style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    console.log(`ℹ️   This single run does NOT rewrite audioMap.js — run without flags to regenerate the full map.`);
    return;
  }

  // No flags: full batch generation
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.
// Run \`npm run generate-audio\` to regenerate.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✅  Done. Generated ${generated} new files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
