// src/features/reflect/ReflectPhase.jsx
import React, { useState, useEffect } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { WORLDS } from '../../config/worlds.config.js';
import { narrate, stopNarration, playClickSound, playCorrectChime } from '../../utils/audio.js';
import { reflectPhaseNarration, celebrationNarration } from '../../utils/narration.js';
import { launchConfetti } from '../../utils/confetti.js';

const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'A Fun Fair stage floor has an area of 54 m² and a length of 9 m. How do you find its missing width without measuring?',
    options: [
      { text: 'Divide the area by the known length: 54 ÷ 9 = 6 m.', correct: true },
      { text: 'Subtract the length from the area: 54 − 9 = 45 m.', correct: false },
      { text: 'Multiply the area by the length: 54 × 9 = 486 m.', correct: false },
      { text: 'Halve the area and add 9 m.', correct: false },
    ],
    explanation: 'Area = Length × Width, so working backwards uses division: Width = Area ÷ Length = 54 ÷ 9 = 6 m.',
  },
  {
    id: 'recap-2',
    prompt: 'Zara has 30 m of rope for a rectangular booth that is 9 m long. Why do we halve 30 m before subtracting 9 m?',
    options: [
      { text: 'Perimeter = 2 × (Length + Width), so half the perimeter equals Length + Width (15 m).', correct: true },
      { text: 'Because ropes always shrink by half outdoors.', correct: false },
      { text: 'Because a rectangle only has 2 sides in total.', correct: false },
      { text: 'Halving turns perimeter into volume.', correct: false },
    ],
    explanation: 'Since Perimeter covers two Lengths and two Widths, half the perimeter (30 ÷ 2 = 15 m) equals one Length plus one Width. Then 15 − 9 = 6 m!',
  },
  {
    id: 'recap-3',
    prompt: 'A prize crate has a volume of 120 cm³, a length of 5 cm, and a width of 4 cm. What is its missing height?',
    options: [
      { text: '6 cm, because 5 × 4 = 20 cm² per layer and 120 ÷ 20 = 6 layers.', correct: true },
      { text: '111 cm, because 120 − 5 − 4 = 111 cm.', correct: false },
      { text: '24 cm, because 120 ÷ 5 = 24 cm.', correct: false },
      { text: '10 cm, because 5 + 4 + 1 = 10 cm.', correct: false },
    ],
    explanation: 'Volume = Length × Width × Height. First multiply the two known sides (5 × 4 = 20), then divide backwards: 120 ÷ 20 = 6 cm.',
  },
];

export default function ReflectPhase({
  xp = 0,
  stars = 0,
  bestStreak = 0,
  worldResults = Array(10).fill(null),
  muted = false,
  onComplete,
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [recapFeedback, setRecapFeedback] = useState(null);

  const minLength = 10;
  const currentRecapQ = RECAP_QUESTIONS[recapIdx];

  useEffect(() => {
    if (!muted) {
      narrate(reflectPhaseNarration(), true);
    }
    return () => stopNarration();
  }, [muted]);

  const handleRecapSelect = (opt) => {
    playClickSound();
    setRecapAnswers((prev) => ({ ...prev, [currentRecapQ.id]: opt.text }));
    if (opt.correct) {
      playCorrectChime();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
    } else {
      setRecapFeedback({ status: 'wrong', text: `Check the rule: ${currentRecapQ.explanation}` });
    }
  };

  const handleNextRecap = () => {
    playClickSound();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx((i) => i + 1);
    } else {
      setRecapCompleted(true);
    }
  };

  const handleSubmit = () => {
    playClickSound();
    launchConfetti();
    onComplete?.();
  };

  const charCount = reflectionText.trim().length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-18px)] reflect-card bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="w-24 h-1.5 bg-purple-400 rounded-full mb-2.5 shadow-[0_0_18px_rgba(168,85,247,0.85)] shrink-0" />

        <h2 className="font-display font-black text-2xl sm:text-3xl text-white mb-3.5 flex items-center gap-2.5 shrink-0">
          <span className="text-3xl sm:text-4xl">🏆</span>
          <span>Dimension Debrief &amp; Scorecard</span>
        </h2>

        {/* PART 1: 3-QUESTION CONCEPTUAL RECAP */}
        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3.5 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Conceptual Debrief Quiz (Question {recapIdx + 1} of 3)
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-bold">
                Area · Perimeter · Volume
              </span>
            </div>

            <p className="font-display font-black text-base sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const isCorrect = opt.correct;
                const showResult = isSelected && recapFeedback;

                return (
                  <button
                    key={oi}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3 rounded-xl border-2 font-display text-sm sm:text-base text-left transition cursor-pointer flex items-center justify-between ${
                      showResult
                        ? isCorrect
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : 'border-rose-400 bg-rose-950/80 text-white'
                        : isSelected
                        ? 'border-amber-400 bg-[#32175c] text-white'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex flex-col sm:flex-row items-center justify-between mt-1 gap-2">
                <span
                  className={`text-xs sm:text-sm font-extrabold text-left ${
                    recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {recapFeedback.text}
                </span>
                <button
                  onClick={handleNextRecap}
                  className="btn-gold text-xs sm:text-sm font-black py-2 px-6 rounded-full shrink-0 cursor-pointer shadow-lg hover:scale-105 transition"
                >
                  {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* PART 2: SCORECARD & REFLECTION */}
        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up">
            <div className="grid grid-cols-3 gap-3 w-full mb-3.5 shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">✨</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{xp}</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Total XP</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">⭐</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{stars} / 30</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Stars</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl mb-0.5">🔥</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{bestStreak}</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            <div className="w-full flex flex-col items-center mb-3 shrink-0">
              <span className="text-xs font-black text-amber-400 tracking-wider uppercase mb-1.5">
                WORLD RESULTS
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 w-full">
                {WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center min-h-[48px] shadow-sm"
                    >
                      <span className="text-[11px] font-black text-slate-300">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400 mt-0.5">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="w-full flex items-start gap-3.5 mb-4 shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1e0e4a] border-2 border-amber-400 flex items-center justify-center text-2xl sm:text-3xl shadow-lg shrink-0 mt-1">
                🦉
              </div>

              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-sm sm:text-lg text-white mb-1.5 leading-tight">
                  Explain to Ollie: How do you work backwards to find a missing side in Area, Perimeter, and Volume?
                </h3>

                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-3 flex flex-col relative shadow-inner">
                  <textarea
                    rows="2"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Dear Ollie, to find a missing side I work backwards by..."
                    className="w-full bg-transparent text-sm sm:text-base font-bold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-xs font-black text-slate-300 text-right mt-1">
                    {charCount} / {minLength} min characters
                  </div>
                </div>
              </div>
            </div>

            <button
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-sm sm:text-base px-8 py-2.5 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Complete Dimension Mission! 🎖️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CelebrationScreen({ xp, stars, bestStreak, muted, onRestart }) {
  useEffect(() => {
    launchConfetti({ particleCount: 140 });
    if (!muted) {
      narrate(celebrationNarration(), true);
    }
    return () => stopNarration();
  }, [muted]);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <FloatingSymbols />

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 rounded-3xl bg-[#160a36]/95 shadow-2xl">
        <span className="text-5xl sm:text-6xl mb-2 animate-bounce">🏆🦉</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 6 Math: Missing Dimensions Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Dimension Master!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed font-extrabold">
          Zara and Milo&apos;s Fun Fair booth is open! You mastered working backwards across Area, Perimeter, and Volume!
        </p>

        <div className="grid grid-cols-3 gap-2.5 w-full mb-5">
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">XP</span>
            <span className="font-display font-black text-xl text-amber-300">{xp}</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">STARS</span>
            <span className="font-display font-black text-xl text-amber-300">{stars} / 30</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">STREAK</span>
            <span className="font-display font-black text-xl text-amber-300">{bestStreak}</span>
          </div>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onRestart();
          }}
          className="btn-gold font-display font-black text-base py-3 px-8 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
        >
          Play Again 🚀
        </button>
      </div>
    </div>
  );
}
