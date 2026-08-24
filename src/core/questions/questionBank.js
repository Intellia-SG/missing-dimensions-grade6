// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Missing Dimensions — Area, Perimeter & Volume (Grade 6)
import { BADGES } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Per-world flavour: every world's practice questions are dressed in
// that world's own rectangular/box-shaped objects, so Candy Land is always
// about candy boxes, Dragon Cave is always about treasure chests, and so
// on. ──────────────────────────────────────────────────────────────────
const WORLD_CONTEXTS = [
  { noun: 'candy box',      plural: 'candy boxes',      emoji: '🍬' }, // 0 Candy Land
  { noun: 'jungle crate',   plural: 'jungle crates',    emoji: '📦' }, // 1 Jungle Trek
  { noun: 'aquarium tank',  plural: 'aquarium tanks',   emoji: '🐠' }, // 2 Ocean Deep
  { noun: 'sky garden bed', plural: 'sky garden beds',  emoji: '🌱' }, // 3 Sky Islands
  { noun: 'safety pen',     plural: 'safety pens',      emoji: '🚧' }, // 4 Volcano Peak
  { noun: 'cargo module',   plural: 'cargo modules',    emoji: '🛰️' }, // 5 Space Station
  { noun: 'treasure chest', plural: 'treasure chests',  emoji: '💰' }, // 6 Dragon Cave
  { noun: 'display case',   plural: 'display cases',    emoji: '🔷' }, // 7 Crystal Tower
  { noun: 'flower bed',     plural: 'flower beds',      emoji: '🌷' }, // 8 Rainbow Bridge
  { noun: 'floor tile',     plural: 'floor tiles',      emoji: '🔲' }, // 9 Number Palace
];

const names = ['Zara', 'Milo', 'Priya', 'Dev', 'Aisha', 'Sam', 'Ivy', 'Omar', 'Nora', 'Kai'];

function rangeForDiff(diff) {
  // [min, max] side-length ranges by difficulty
  return diff === 1 ? [3, 12] : diff === 2 ? [5, 20] : [8, 35];
}

// ═══════════════════════════════════════════════════════════════════
// Numeric option helpers
// ═══════════════════════════════════════════════════════════════════
function generateNumericOptions(correct, diff, spread) {
  const step = spread ?? (diff === 1 ? 1 : diff === 2 ? 2 : 3);
  const opts = new Set([correct]);
  const offsets = shuffleArray([step, -step, 2 * step, -2 * step, 3 * step, -3 * step]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0) opts.add(c);
  }
  let guard = 0;
  while (opts.size < 4 && guard < 30) {
    const c = correct + randInt(1, 4) * step * (Math.random() < 0.5 ? 1 : -1);
    if (c > 0) opts.add(c);
    guard++;
  }
  return shuffleArray([...opts]).slice(0, 4);
}

// ═══════════════════════════════════════════════════════════════════
// Q1: Rectangle area — find the missing side (Area = Length × Width)
// ═══════════════════════════════════════════════════════════════════
function genQ1(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [lo, hi] = rangeForDiff(diff);
  const length = randInt(lo, hi);
  const width = randInt(lo, hi);
  const area = length * width;
  const findWidth = Math.random() < 0.5;
  const known = findWidth ? length : width;
  const correct = findWidth ? width : length;
  const knownLabel = findWidth ? 'length' : 'width';
  const missingLabel = findWidth ? 'width' : 'length';

  return {
    id, type: 'rectangle_area_missing_side', world: worldId, difficulty: diff,
    length, width, area, missingSlot: missingLabel,
    questionText: `This ${ctx.noun} ${ctx.emoji} has an area of ${area} cm². Its ${knownLabel} is ${known} cm. What is its ${missingLabel}?`,
    visual: 'rect_bond',
    diagramMode: 'area',
    hint1: `Area = Length × Width, so work backwards: ${missingLabel} = Area ÷ ${knownLabel}.`,
    hint2: `${area} ÷ ${known} = ?`,
    explanation: `Area = Length × Width, so ${missingLabel} = ${area} ÷ ${known} = ${correct} cm.`,
    options: generateNumericOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q2: Rectangle perimeter — find the missing side (P = 2 × (L + W))
// ═══════════════════════════════════════════════════════════════════
function genQ2(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [lo, hi] = rangeForDiff(diff);
  const length = randInt(lo, hi);
  const width = randInt(lo, hi);
  const perimeter = 2 * (length + width);
  const findWidth = Math.random() < 0.5;
  const known = findWidth ? length : width;
  const correct = findWidth ? width : length;
  const knownLabel = findWidth ? 'length' : 'width';
  const missingLabel = findWidth ? 'width' : 'length';

  return {
    id, type: 'rectangle_perimeter_missing_side', world: worldId, difficulty: diff,
    length, width, perimeter, missingSlot: missingLabel,
    questionText: `The fence around this ${ctx.noun} ${ctx.emoji} has a perimeter of ${perimeter} cm. Its ${knownLabel} is ${known} cm. What is its ${missingLabel}?`,
    visual: 'rect_bond',
    diagramMode: 'perimeter',
    hint1: `Perimeter = 2 × (Length + Width). First find half the perimeter: ${perimeter} ÷ 2 = ${perimeter / 2}.`,
    hint2: `${perimeter / 2} − ${known} = ?`,
    explanation: `Half the perimeter is ${perimeter} ÷ 2 = ${perimeter / 2} cm. Then ${missingLabel} = ${perimeter / 2} − ${known} = ${correct} cm.`,
    options: generateNumericOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q3: Square — find the missing side, from area or perimeter
// ═══════════════════════════════════════════════════════════════════
const PERFECT_SQUARES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

function genQ3(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const useArea = Math.random() < 0.5;
  const pool = diff === 1 ? PERFECT_SQUARES.slice(0, 6) : diff === 2 ? PERFECT_SQUARES.slice(2, 9) : PERFECT_SQUARES.slice(6);
  const side = pick(pool);

  if (useArea) {
    const area = side * side;
    return {
      id, type: 'square_missing_side', world: worldId, difficulty: diff,
      side, area, missingSlot: 'side',
      questionText: `This square ${ctx.noun} ${ctx.emoji} has an area of ${area} cm². What is the length of each side?`,
      visual: 'rect_bond',
      diagramMode: 'square_area',
      hint1: `A square's area = side × side. Which number multiplied by itself gives ${area}?`,
      hint2: `Try a few numbers: does ${side - 1} × ${side - 1} work? What about ${side} × ${side}?`,
      explanation: `${side} × ${side} = ${area}, so each side is ${side} cm.`,
      options: generateNumericOptions(side, diff, 1),
      correctAnswer: side,
    };
  }

  const perimeter = side * 4;
  return {
    id, type: 'square_missing_side', world: worldId, difficulty: diff,
    side, perimeter, missingSlot: 'side',
    questionText: `This square ${ctx.noun} ${ctx.emoji} has a perimeter of ${perimeter} cm. What is the length of each side?`,
    visual: 'rect_bond',
    diagramMode: 'square_perimeter',
    hint1: `A square's perimeter = 4 × side, so side = perimeter ÷ 4.`,
    hint2: `${perimeter} ÷ 4 = ?`,
    explanation: `${perimeter} ÷ 4 = ${side}, so each side is ${side} cm.`,
    options: generateNumericOptions(side, diff, 1),
    correctAnswer: side,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q4: Triangle area — find the missing base or height (Area = ½ × b × h)
// ═══════════════════════════════════════════════════════════════════
function genQ4(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [lo, hi] = rangeForDiff(diff);
  // Ensure base × height is even so area is a whole number
  let base = randInt(lo, hi);
  let height = randInt(lo, hi);
  if ((base * height) % 2 !== 0) height += 1;
  const area = (base * height) / 2;
  const findHeight = Math.random() < 0.5;
  const known = findHeight ? base : height;
  const correct = findHeight ? height : base;
  const knownLabel = findHeight ? 'base' : 'height';
  const missingLabel = findHeight ? 'height' : 'base';

  return {
    id, type: 'triangle_area_missing_dimension', world: worldId, difficulty: diff,
    base, height, area, missingSlot: missingLabel,
    questionText: `A triangular sign for this ${ctx.noun} ${ctx.emoji} has an area of ${area} cm². Its ${knownLabel} is ${known} cm. What is its ${missingLabel}?`,
    visual: 'triangle_dims',
    diagramMode: 'triangle_area',
    hint1: `Area = ½ × base × height, so base × height = ${area * 2}.`,
    hint2: `${area * 2} ÷ ${known} = ?`,
    explanation: `Area × 2 = ${area} × 2 = ${area * 2}. Then ${missingLabel} = ${area * 2} ÷ ${known} = ${correct} cm.`,
    options: generateNumericOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q5: Parallelogram area — find the missing base or height (Area = b × h)
// ═══════════════════════════════════════════════════════════════════
function genQ5(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [lo, hi] = rangeForDiff(diff);
  const base = randInt(lo, hi);
  const height = randInt(lo, hi);
  const area = base * height;
  const findHeight = Math.random() < 0.5;
  const known = findHeight ? base : height;
  const correct = findHeight ? height : base;
  const knownLabel = findHeight ? 'base' : 'height';
  const missingLabel = findHeight ? 'height' : 'base';

  return {
    id, type: 'parallelogram_area_missing_dimension', world: worldId, difficulty: diff,
    base, height, area, missingSlot: missingLabel,
    questionText: `A slanted parallelogram banner at this ${ctx.noun} ${ctx.emoji} has an area of ${area} cm². Its ${knownLabel} is ${known} cm. What is its ${missingLabel}?`,
    visual: 'parallelogram_dims',
    diagramMode: 'area',
    hint1: `A parallelogram's area = base × height, so work backwards: ${missingLabel} = area ÷ ${knownLabel}.`,
    hint2: `${area} ÷ ${known} = ?`,
    explanation: `Area = base × height, so ${missingLabel} = ${area} ÷ ${known} = ${correct} cm.`,
    options: generateNumericOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q6: Rectangular prism volume — find the missing dimension (V = l × w × h)
// ═══════════════════════════════════════════════════════════════════
function genQ6(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [loRaw, hiRaw] = rangeForDiff(diff);
  const lo = Math.max(2, Math.min(loRaw, 8));
  const hi = Math.max(lo + 2, Math.min(hiRaw, 12));
  const length = randInt(lo, hi);
  const width = randInt(lo, hi);
  const height = randInt(lo, hi);
  const volume = length * width * height;
  const slotNames = ['length', 'width', 'height'];
  const missingLabel = pick(slotNames);
  const vals = { length, width, height };
  const correct = vals[missingLabel];
  const known = slotNames.filter((s) => s !== missingLabel).map((s) => vals[s]);

  return {
    id, type: 'volume_missing_dimension', world: worldId, difficulty: diff,
    length, width, height, volume, missingSlot: missingLabel,
    questionText: `This box-shaped ${ctx.noun} ${ctx.emoji} has a volume of ${volume} cm³. Two of its sides are ${known[0]} cm and ${known[1]} cm. What is its ${missingLabel}?`,
    visual: 'box_dims',
    diagramMode: 'volume',
    hint1: `Volume = Length × Width × Height. First multiply the two known sides: ${known[0]} × ${known[1]} = ${known[0] * known[1]}.`,
    hint2: `${volume} ÷ ${known[0] * known[1]} = ?`,
    explanation: `${known[0]} × ${known[1]} = ${known[0] * known[1]}. Then ${volume} ÷ ${known[0] * known[1]} = ${correct} cm.`,
    options: generateNumericOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q7: True / False — missing-dimension concept statements
// ═══════════════════════════════════════════════════════════════════
const CONCEPT_STATEMENTS = [
  { text: 'To find a missing side when you know the area of a rectangle, you divide the area by the known side.', answer: 'True',
    explanation: 'Area = Length × Width, so dividing the area by one known side always gives the other side.' },
  { text: 'The volume of a box is length plus width plus height.', answer: 'False',
    explanation: 'Volume is found by multiplying — length × width × height — not adding them together.' },
  { text: 'If two rectangles have the same area, they must have the same perimeter.', answer: 'False',
    explanation: 'A 2×8 rectangle and a 4×4 rectangle both have area 16, but their perimeters are 20 and 16 — different shapes can share an area.' },
  { text: 'The perimeter of a square is always 4 times the length of one side.', answer: 'True',
    explanation: 'A square has 4 equal sides, so adding all four (or multiplying one side by 4) gives the perimeter.' },
  { text: 'To find a missing height in a triangle when you know its area and base, you can use height = (2 × area) ÷ base.', answer: 'True',
    explanation: 'Since area = ½ × base × height, multiplying the area by 2 and dividing by the base isolates the height.' },
  { text: 'A rectangular prism with a bigger volume must always have a bigger surface area than one with a smaller volume.', answer: 'False',
    explanation: 'A tall thin box can have a large volume but a small footprint — volume and surface area don\u2019t always increase together.' },
  { text: 'When you know the volume and two dimensions of a box, you find the third by dividing the volume by the product of the two known dimensions.', answer: 'True',
    explanation: 'Volume = length × width × height, so the missing dimension = volume ÷ (product of the two known sides).' },
];

function genQ7(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const useNumeric = diff >= 2 && Math.random() < 0.5;

  if (useNumeric) {
    const [lo, hi] = rangeForDiff(diff);
    const length = randInt(lo, hi);
    const width = randInt(lo, hi);
    const area = length * width;
    const isTrue = Math.random() < 0.5;
    const shownWidth = isTrue ? width : width + pick([1, -1, 2, -2]);
    return {
      id, type: 'true_false_dimension', world: worldId, difficulty: diff,
      length, width, area, missingSlot: 'none',
      questionText: `This ${ctx.noun} ${ctx.emoji} has an area of ${area} cm² and a length of ${length} cm. Someone says its width must be ${shownWidth} cm. True or False?`,
      visual: 'sentence',
      hint1: `Divide the area by the length to find the true width.`,
      hint2: `${area} ÷ ${length} = ?`,
      explanation: `${area} ÷ ${length} = ${width} cm is the real width, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
      options: ['True', 'False'],
      correctAnswer: isTrue ? 'True' : 'False',
    };
  }

  const s = pick(CONCEPT_STATEMENTS);
  return {
    id, type: 'true_false_dimension', world: worldId, difficulty: diff,
    missingSlot: 'none',
    questionText: `In ${ctx.noun.charAt(0).toUpperCase() + ctx.noun.slice(1)} world ${ctx.emoji}, Ollie the owl says: "${s.text}" True or False?`,
    visual: 'sentence',
    hint1: `Think about how area, perimeter, and volume formulas actually work.`,
    hint2: `Try picturing or sketching a quick example to test the statement.`,
    explanation: s.explanation,
    options: ['True', 'False'],
    correctAnswer: s.answer,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q8: Word problem — missing dimension in context
// ═══════════════════════════════════════════════════════════════════
function genQ8(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const name = pick(names);
  const useArea = Math.random() < 0.5;
  const [lo, hi] = rangeForDiff(diff);

  if (useArea) {
    const length = randInt(lo, hi);
    const width = randInt(lo, hi);
    const area = length * width;
    return {
      id, type: 'word_problem_missing_dimension', world: worldId, difficulty: diff,
      length, width, area, missingSlot: 'width',
      questionText: `${name} is covering a rectangular ${ctx.noun} ${ctx.emoji} with ${area} cm² of material. The ${ctx.noun} is ${length} cm long. How wide is it?`,
      visual: 'sentence',
      hint1: `Area = Length × Width, so Width = Area ÷ Length.`,
      hint2: `${area} ÷ ${length} = ?`,
      explanation: `${area} ÷ ${length} = ${width} cm.`,
      options: generateNumericOptions(width, diff),
      correctAnswer: width,
    };
  }

  const length = randInt(lo, hi);
  const width = randInt(lo, hi);
  const perimeter = 2 * (length + width);
  return {
    id, type: 'word_problem_missing_dimension', world: worldId, difficulty: diff,
    length, width, perimeter, missingSlot: 'width',
    questionText: `${name} is placing ${perimeter} cm of border trim around a rectangular ${ctx.noun} ${ctx.emoji} that is ${length} cm long. How wide is it?`,
    visual: 'sentence',
    hint1: `Perimeter = 2 × (Length + Width). First find half the perimeter.`,
    hint2: `${perimeter} ÷ 2 = ${perimeter / 2}, then ${perimeter / 2} − ${length} = ?`,
    explanation: `Half the perimeter is ${perimeter / 2} cm. Width = ${perimeter / 2} − ${length} = ${width} cm.`,
    options: generateNumericOptions(width, diff),
    correctAnswer: width,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q9: Which measurement do you need? — Area / Perimeter / Volume
// ═══════════════════════════════════════════════════════════════════
const SCENARIO_BANK = [
  { text: 'the amount of ribbon needed to go all the way around the edge', answer: 'Perimeter' },
  { text: 'how much paint is needed to cover the flat top', answer: 'Area' },
  { text: 'how much water is needed to completely fill it', answer: 'Volume' },
  { text: 'the length of fencing needed to go around the outside', answer: 'Perimeter' },
  { text: 'how many square tiles are needed to cover the floor', answer: 'Area' },
  { text: 'how many small cubes are needed to completely pack it full', answer: 'Volume' },
  { text: 'how much wrapping paper is needed to cover one flat face', answer: 'Area' },
  { text: 'the total distance walked while tracing all the way around the border', answer: 'Perimeter' },
];

function genQ9(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const s = pick(SCENARIO_BANK);
  const options = shuffleArray(['Area', 'Perimeter', 'Volume']);

  return {
    id, type: 'identify_formula_type', world: worldId, difficulty: diff,
    missingSlot: 'none',
    questionText: `You're working on this ${ctx.noun} ${ctx.emoji} and need to know ${s.text}. Which measurement do you need: Area, Perimeter, or Volume?`,
    visual: 'sentence',
    hint1: `Area covers a flat surface, Perimeter measures the outside edge, and Volume fills a 3D space.`,
    hint2: `Is this about a flat surface, an outside edge, or filling up space inside?`,
    explanation: `This describes ${s.answer.toLowerCase()} — ${s.answer === 'Area' ? 'covering a flat surface' : s.answer === 'Perimeter' ? 'measuring around the outside edge' : 'filling up the space inside a 3D shape'}.`,
    options,
    correctAnswer: s.answer,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q10: Cube — find the missing side from volume (V = side³)
// ═══════════════════════════════════════════════════════════════════
const CUBE_SIDES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

function genQ10(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const pool = diff === 1 ? CUBE_SIDES.slice(0, 4) : diff === 2 ? CUBE_SIDES.slice(2, 7) : CUBE_SIDES.slice(5);
  const side = pick(pool);
  const volume = side * side * side;

  return {
    id, type: 'cube_missing_side', world: worldId, difficulty: diff,
    side, volume, missingSlot: 'side',
    questionText: `This cube-shaped ${ctx.noun} ${ctx.emoji} has a volume of ${volume} cm³, and all its sides are equal. What is the length of one side?`,
    visual: 'box_dims',
    diagramMode: 'cube',
    hint1: `A cube's volume = side × side × side. Which number multiplied by itself three times gives ${volume}?`,
    hint2: `Try ${side - 1} × ${side - 1} × ${side - 1}, then ${side} × ${side} × ${side}.`,
    explanation: `${side} × ${side} × ${side} = ${volume}, so each side is ${side} cm.`,
    options: generateNumericOptions(side, diff, 1),
    correctAnswer: side,
  };
}

const TYPES = [
  ['rectangle_area_missing_side',      genQ1],
  ['rectangle_perimeter_missing_side', genQ2],
  ['square_missing_side',              genQ3],
  ['triangle_area_missing_dimension',  genQ4],
  ['parallelogram_area_missing_dimension', genQ5],
  ['volume_missing_dimension',         genQ6],
  ['true_false_dimension',             genQ7],
  ['word_problem_missing_dimension',   genQ8],
  ['identify_formula_type',            genQ9],
  ['cube_missing_side',                genQ10],
];

// Every world gets exactly one of each of the 10 question types, so a
// world's practice pool is always fully themed to that world's title
// (Candy Land → candy boxes, Dragon Cave → treasure chests, etc.) — 10
// worlds × 10 types = 100 questions total.
export function generateSessionQuestions() {
  const all = [];
  let counter = 1;
  for (let w = 0; w < 10; w++) {
    for (let t = 0; t < TYPES.length; t++) {
      const [, genFn] = TYPES[t];
      const diff = ((w + t) % 3) + 1;
      const type = TYPES[t][0];
      all.push(genFn(`${type}_${counter++}`, w, diff));
    }
  }
  return shuffleArray(all);
}

export const BADGE_TESTS = {
  first_dimension:  (s) => s.totalScore > 0,
  hot_streak:       (s) => s.maxStreak >= 5,
  mission_star:     (s) => s.simulateDone,
  dimension_master: (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_measure:  (s) => s.worldResults.some((w) => w && w.correct === w.total),
  boss_slayer:      (s) => s.bossWon,
  full_journey:     (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter((b) => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}
