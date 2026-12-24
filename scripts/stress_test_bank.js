// scripts/stress_test_bank.js
// Verifies 100% of questionBank, audioMap assets, Alice narration coverage across all phases,
// 3-section Story slides, story images, scoring, and badgeEngine.
import fs from 'fs';
import path from 'path';
import { generateSessionQuestions } from '../src/core/questions/questionBank.js';
import { audioMap } from '../src/utils/audioMap.js';
import { calcStarsNormalised, calcXP } from '../src/utils/scoring.js';
import { checkBadges } from '../src/utils/badgeEngine.js';
import { WONDER_QUESTIONS } from '../src/features/wonder/wonder.constants.js';
import {
  introNarration,
  wonderHookNarration,
  storyNarrations,
  simulationStationNarration,
  simStepFeedbackNarration,
  simStationDoneNarration,
  playPracticeIntroNarration,
  playCorrectNarration,
  playWrongNarration,
  playHintNarration,
  bossBattleNarration,
  bossWinNarration,
  worldCompleteNarration,
  reflectPhaseNarration,
  celebrationNarration,
} from '../src/utils/narration.js';

let errors = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    errors++;
  }
}

// 1. Stress test questionBank across 5 full runs (500 questions)
for (let run = 0; run < 5; run++) {
  const qs = generateSessionQuestions();
  assert(qs.length === 100, `Run ${run}: Expected 100 questions, got ${qs.length}`);

  const perWorld = Array(10).fill(0);
  for (const q of qs) {
    perWorld[q.world]++;
    assert(typeof q.questionText === 'string' && q.questionText.length > 10, `Invalid questionText in ${q.id}`);
    assert(Array.isArray(q.options) && q.options.length >= 2, `Invalid options in ${q.id}`);
    assert(new Set(q.options).size === q.options.length, `Duplicate options in ${q.id}: ${JSON.stringify(q.options)}`);
    assert(q.options.includes(q.correctAnswer), `correctAnswer ${q.correctAnswer} missing from options in ${q.id}`);
    if (typeof q.correctAnswer === 'number') {
      assert(Number.isInteger(q.correctAnswer) && q.correctAnswer > 0, `Non-positive/non-int answer in ${q.id}`);
    }
    assert(typeof q.hint1 === 'string' && q.hint1.length > 0, `Missing hint1 in ${q.id}`);
    assert(typeof q.hint2 === 'string' && q.hint2.length > 0, `Missing hint2 in ${q.id}`);
    assert(typeof q.explanation === 'string' && q.explanation.length > 0, `Missing explanation in ${q.id}`);
  }
  for (let w = 0; w < 10; w++) {
    assert(perWorld[w] === 10, `World ${w} expected 10 questions, got ${perWorld[w]}`);
  }
}

// 2. Verify all audioMap entries exist on disk
for (const [phrase, relPath] of Object.entries(audioMap)) {
  const fullPath = path.join(process.cwd(), 'public', relPath.replace(/^\//, ''));
  assert(fs.existsSync(fullPath), `Missing audio file for "${phrase.slice(0, 40)}": ${fullPath}`);
  if (fs.existsSync(fullPath)) {
    const stat = fs.statSync(fullPath);
    assert(stat.size > 1000, `Suspiciously small audio file (${stat.size} bytes): ${relPath}`);
  }
}

// 3. Verify Alice voice narration resolves offline (via audioMap or fallbackText) for EVERY phase
const allPhaseNarrationChecks = [
  ['Intro', introNarration()],
  ...WONDER_QUESTIONS.map((w, i) => [`Wonder #${i + 1}`, wonderHookNarration(w)]),
  ['Story Section A', [storyNarrations.dimensions[0]]],
  ['Story Section B', [storyNarrations.dimensions[1]]],
  ['Story Section C', [storyNarrations.dimensions[2]]],
  ['Simulate Station A', simulationStationNarration(0)],
  ['Simulate Station B', simulationStationNarration(1)],
  ['Simulate Station C', simulationStationNarration(2)],
  ['Sim Step Correct', simStepFeedbackNarration(true)],
  ['Sim Step Wrong', simStepFeedbackNarration(false)],
  ['Sim Done A', simStationDoneNarration('A')],
  ['Practice Intro', playPracticeIntroNarration()],
  ['Practice Correct', playCorrectNarration(0)],
  ['Practice Wrong', playWrongNarration(0)],
  ['Practice Hint', playHintNarration('Divide area by length.')],
  ['Boss Battle Start', bossBattleNarration()],
  ['Boss Battle Win', bossWinNarration()],
  ['World Complete', worldCompleteNarration('Candy Land', 3)],
  ['Reflect Phase', reflectPhaseNarration()],
  ['Celebration', celebrationNarration()],
];

assert(storyNarrations.dimensions.length === 3, `Expected 3 story sections (A, B, C), got ${storyNarrations.dimensions.length}`);

for (const [label, segs] of allPhaseNarrationChecks) {
  assert(Array.isArray(segs) && segs.length > 0, `Empty narration for ${label}`);
  for (const s of segs) {
    const resolved = Boolean(audioMap[s.text] || (s.fallbackText && audioMap[s.fallbackText]));
    assert(resolved, `No offline Alice mp3 mapping for ${label}: "${s.text}"`);
  }
}

// 4. Verify all story images exist on disk
for (const fname of ['story_a.png', 'story_b.png', 'story_c.png', 'story_celebration.png']) {
  const fullPath = path.join(process.cwd(), 'public', 'assets', 'story', fname);
  assert(fs.existsSync(fullPath), `Missing story image: ${fullPath}`);
}

// 5. Verify scoring & badges
assert(calcStarsNormalised(5, 5) === 3, '5/5 should be 3 stars');
assert(calcStarsNormalised(4, 5) === 2, '4/5 should be 2 stars');
assert(calcStarsNormalised(3, 5) === 1, '3/5 should be 1 star');
assert(calcStarsNormalised(2, 5) === 0, '2/5 should be 0 stars');
assert(calcXP({ attempts: 1, hintsUsed: 0, streak: 4 }) === 14, 'Streak 4 XP mismatch');

const earned = checkBadges({
  totalCorrect: 10,
  totalAnswered: 10,
  bestStreak: 5,
  simCompleted: [true, true, true],
  worldResults: [3, null, null, null, null, null, null, null, null, null],
  bossesDefeated: 1,
  journeyComplete: true,
  badges: [],
});
assert(earned.length === 7, `Expected all 7 badges unlocked, got ${earned.length}`);

if (errors === 0) {
  console.log('ALL TESTS PASSED: 500 questions, all phase Alice narrations, audioMap, story images, scoring, and badges verified.');
  process.exit(0);
} else {
  console.error(`FAILED with ${errors} error(s).`);
  process.exit(1);
}
