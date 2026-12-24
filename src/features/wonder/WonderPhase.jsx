// src/features/wonder/WonderPhase.jsx
import React, { useState, useEffect } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import BoxDiagram from '../../components/BoxDiagram.jsx';
import DimensionBondDiagram from '../../components/DimensionBondDiagram.jsx';
import { WONDER_QUESTIONS, WONDER_REACTIONS } from './wonder.constants.js';
import { wonderHookNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';

export default function WonderPhase({ muted = false, onNext }) {
  const [idx, setIdx] = useState(0);
  const [reaction, setReaction] = useState(null);
  const wonder = WONDER_QUESTIONS[idx];

  // Fire Alice narration cleanly on mount and whenever mystery index or mute changes.
  // No ref guard here so React 18 StrictMode simulated unmount/remount replays cleanly.
  useEffect(() => {
    if (!muted) {
      const segments = wonderHookNarration(wonder);
      if (segments.length > 0) narrate(segments, true);
    }
    return () => stopNarration();
  }, [idx, muted, wonder]);

  const handleCycleWonder = () => {
    playClickSound();
    setReaction(null);
    setIdx((prev) => (prev + 1) % WONDER_QUESTIONS.length);
  };

  const handleReplay = () => {
    playClickSound();
    const segments = wonderHookNarration(wonder);
    if (segments.length > 0) narrate(segments, true);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-12px)] overflow-y-auto overflow-x-hidden">
        <div className="phase-band phase-band--wonder w-24 h-1.5 bg-purple-400 rounded-full mb-1 shadow-[0_0_16px_rgba(192,132,252,0.8)] shrink-0" />

        <div className="flex items-center justify-between w-full mb-1 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🔍</span>
            <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
              Phase 1: Wonder &amp; Curiosity
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleReplay}
              className="text-xs font-bold text-amber-300 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full border border-white/15 cursor-pointer transition"
              title="Hear Alice read this mystery"
            >
              🎙️ Hear Alice
            </button>
            <button
              onClick={handleCycleWonder}
              className="text-xs font-bold text-purple-200 bg-purple-500/20 hover:bg-purple-500/35 px-2.5 py-1 rounded-full border border-purple-400/40 cursor-pointer transition"
            >
              🔄 Next Mystery ({idx + 1}/{WONDER_QUESTIONS.length})
            </button>
          </div>
        </div>

        <h2 className="font-display font-black text-lg sm:text-2xl text-purple-100 mb-2 max-w-2xl shrink-0 leading-snug">
          {wonder.emoji} {wonder.question}
        </h2>

        {/* Feature Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 mb-2 flex flex-col sm:flex-row items-center justify-center gap-3 shadow-xl shrink-0">
          <div className="w-44 sm:w-48 shrink-0 flex items-center justify-center bg-[#12082a] rounded-xl p-2 border border-white/10">
            {idx === 0 && <BoxDiagram length={4} width={2} height={3} missing="height" />}
            {idx === 1 && (
              <DimensionBondDiagram
                topLabel="Area"
                topValue={36}
                topUnit=" cm²"
                legs={[{ slot: 'side', label: 'Side', value: 6, unit: 'cm' }]}
                missing="side"
              />
            )}
            {idx === 4 && (
              <DimensionBondDiagram
                topLabel="Perimeter"
                topValue={30}
                topUnit=" cm"
                legs={[
                  { slot: 'length', label: 'Length', value: 9, unit: 'cm' },
                  { slot: 'width', label: 'Width', value: 6, unit: 'cm' },
                ]}
                missing="width"
              />
            )}
            {(idx === 2 || idx === 3) && (
              <DimensionBondDiagram
                topLabel="Total"
                topValue={48}
                topUnit=" cm²"
                legs={[
                  { slot: 'length', label: 'Length', value: 8, unit: 'cm' },
                  { slot: 'width', label: 'Width', value: 6, unit: 'cm' },
                ]}
                missing="width"
              />
            )}
          </div>

          <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed font-semibold">
              {wonder.subtext}
            </p>

            <div className="flex flex-wrap gap-2 justify-center sm:justify-start" role="group" aria-label="How are you feeling about this?">
              {WONDER_REACTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setReaction(r.id);
                  }}
                  aria-pressed={reaction === r.id}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer transition ${
                    reaction === r.id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-md scale-105'
                      : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                  }`}
                >
                  <span>{r.icon}</span>
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-1.5 mb-2.5 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🦉
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            &ldquo;No ruler needed! Multiply forwards to get the total, and divide backwards to uncover the missing side.&rdquo;
          </p>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onNext?.();
          }}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Discover the 3-Part Story</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
