// src/features/simulate/simulations/FencePerimeterLab.jsx
// Station B: Perimeter Fence & Fairy-Light Architect (Perimeter = 2 × (L + W) & Square = 4 × s)
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, narrate } from '../../../utils/audio.js';
import { simStepFeedbackNarration, simStationDoneNarration } from '../../../utils/narration.js';

const FENCE_JOBS = [
  {
    id: 0,
    tag: 'Fence #1 · Rectangle Booth',
    title: 'Cotton Candy Booth Border',
    isSquare: false,
    targetPerimeter: 28,
    knownSideName: 'Front & Back',
    knownVal: 8,
    missingSideName: 'Left & Right Panels',
    correct: 6,
    options: [4, 6, 8, 10],
    hint: 'Half of 28 m is 14 m. Subtract the known 8 m side: 14 − 8 = 6 m!',
  },
  {
    id: 1,
    tag: 'Fence #2 · Square Pen',
    title: 'Duck-Pond Game Square Pen',
    isSquare: true,
    targetPerimeter: 24,
    knownSideName: 'All 4 Equal Sides',
    knownVal: null,
    missingSideName: 'Side Panel Length',
    correct: 6,
    options: [4, 6, 8, 12],
    hint: 'A square has 4 equal fence sides: 24 m ÷ 4 = 6 m per side!',
  },
  {
    id: 2,
    tag: 'Fence #3 · Kiosk Border',
    title: 'Popcorn Kiosk Fairy-Light Fence',
    isSquare: false,
    targetPerimeter: 34,
    knownSideName: 'Left & Right Sides',
    knownVal: 5,
    missingSideName: 'Front & Back Panels',
    correct: 12,
    options: [9, 12, 14, 17],
    hint: 'Half of 34 m is 17 m. Subtract the 5 m side: 17 − 5 = 12 m!',
  },
];

function FencePlotSVG({ job, pickedVal, locked }) {
  const hasPick = pickedVal != null;
  const sideA = job.isSquare ? (hasPick ? pickedVal : 0) : job.knownVal;
  const sideB = job.isSquare ? (hasPick ? pickedVal : 0) : (hasPick ? pickedVal : 0);
  const totalUsed = job.isSquare ? (hasPick ? 4 * pickedVal : 0) : 2 * job.knownVal + (hasPick ? 2 * pickedVal : 0);

  const isExact = hasPick && totalUsed === job.targetPerimeter;
  const isShort = hasPick && totalUsed < job.targetPerimeter;
  const isOver = hasPick && totalUsed > job.targetPerimeter;

  const sideColor = isExact ? '#4ade80' : isOver ? '#f43f5e' : '#facc15';
  const bulbGlow = isExact ? '#fde047' : 'rgba(255,255,255,0.22)';

  return (
    <svg viewBox="0 0 320 168" className="w-full h-full max-h-[168px]" role="img" aria-label="Booth perimeter fence diagram">
      <rect x="34" y="20" width="252" height="124" rx="14" fill="rgba(22,101,52,0.38)" stroke="rgba(74,222,128,0.28)" strokeWidth="2" />

      <text x="160" y="75" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="900">
        {job.title}
      </text>
      <text x="160" y="95" textAnchor="middle" fill={isExact ? '#4ade80' : isOver ? '#fda4af' : '#fde047'} fontSize="11.5" fontWeight="900">
        {!hasPick
          ? `Target Perimeter: ${job.targetPerimeter} m`
          : isExact
          ? `✓ Closed! ${totalUsed} m / ${job.targetPerimeter} m (Lights ON!)`
          : isShort
          ? `⚠️ Gap! ${totalUsed} m used (${job.targetPerimeter - totalUsed} m short)`
          : `⚠️ Over! ${totalUsed} m (${totalUsed - job.targetPerimeter} m too long)`}
      </text>

      <line
        x1="56" y1="30" x2="264" y2="30"
        stroke={job.id === 0 ? '#38bdf8' : hasPick ? sideColor : 'rgba(255,255,255,0.22)'}
        strokeWidth="6" strokeLinecap="round"
        strokeDasharray={!job.isSquare && job.id === 0 ? 'none' : hasPick ? (isShort ? '16 14' : 'none') : '6 6'}
      />
      <line
        x1="56" y1="134" x2="264" y2="134"
        stroke={job.id === 0 ? '#38bdf8' : hasPick ? sideColor : 'rgba(255,255,255,0.22)'}
        strokeWidth="6" strokeLinecap="round"
        strokeDasharray={!job.isSquare && job.id === 0 ? 'none' : hasPick ? (isShort ? '16 14' : 'none') : '6 6'}
      />

      <line
        x1="56" y1="30" x2="56" y2="134"
        stroke={job.id === 2 ? '#38bdf8' : hasPick ? sideColor : 'rgba(255,255,255,0.22)'}
        strokeWidth="6" strokeLinecap="round"
        strokeDasharray={job.id === 2 ? 'none' : hasPick ? (isShort ? '14 12' : 'none') : '6 6'}
      />
      <line
        x1="264" y1="30" x2="264" y2="134"
        stroke={job.id === 2 ? '#38bdf8' : hasPick ? sideColor : 'rgba(255,255,255,0.22)'}
        strokeWidth="6" strokeLinecap="round"
        strokeDasharray={job.id === 2 ? 'none' : hasPick ? (isShort ? '14 12' : 'none') : '6 6'}
      />

      {[
        [56, 30], [264, 30], [56, 134], [264, 134],
        [125, 30], [195, 30], [125, 134], [195, 134],
        [56, 82], [264, 82],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx < 4 ? 6 : 4}
          fill={idx < 4 ? '#d97706' : bulbGlow}
          stroke="#fef08a"
          strokeWidth={idx < 4 ? 2 : isExact ? 1.5 : 0.5}
        />
      ))}

      <rect x="118" y="4" width="84" height="22" rx="11" fill={job.id === 0 ? '#38bdf8' : isExact ? '#4ade80' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
      <text x="160" y="19" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {job.id === 0 ? `${job.knownVal} m` : hasPick ? `${pickedVal} m` : '? m'}
      </text>

      <rect x="118" y="138" width="84" height="22" rx="11" fill={job.id === 0 ? '#38bdf8' : isExact ? '#4ade80' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
      <text x="160" y="153" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {job.id === 0 ? `${job.knownVal} m` : hasPick ? `${pickedVal} m` : '? m'}
      </text>

      <rect x="2" y="71" width="50" height="24" rx="12" fill={job.id === 2 ? '#38bdf8' : isExact ? '#4ade80' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
      <text x="27" y="87" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {job.id === 2 ? `${job.knownVal} m` : hasPick ? `${pickedVal} m` : '? m'}
      </text>

      <rect x="268" y="71" width="50" height="24" rx="12" fill={job.id === 2 ? '#38bdf8' : isExact ? '#4ade80' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
      <text x="293" y="87" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {job.id === 2 ? `${job.knownVal} m` : hasPick ? `${pickedVal} m` : '? m'}
      </text>

      {locked && isExact && (
        <text x="160" y="114" textAnchor="middle" fill="#bbf7d0" fontSize="11.5" fontWeight="900">
          ✨ {sideA} m × {sideB} m Booth Secured!
        </text>
      )}
    </svg>
  );
}

export default function FencePerimeterLab({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedRounds, setSolvedRounds] = useState([false, false, false]);

  const job = FENCE_JOBS[round];
  const allSolved = solvedRounds.every(Boolean);

  const previewPerimeter =
    selected == null
      ? null
      : job.isSquare
      ? 4 * selected
      : 2 * (job.knownVal + selected);

  const handlePickPanel = (val) => {
    if (locked) return;
    playClickSound();
    setSelected(val);
    setFeedback(null);
  };

  const handleLockFence = () => {
    if (selected == null) return;
    playClickSound();

    if (selected === job.correct) {
      playCorrectChime();
      setLocked(true);
      const nextSolved = [...solvedRounds];
      nextSolved[round] = true;
      setSolvedRounds(nextSolved);
      setFeedback({
        ok: true,
        msg: `Lights on! ${job.missingSideName} = ${job.correct} m closes the ${job.targetPerimeter} m perimeter.`,
      });
      if (audioEnabled) {
        const doneAll = nextSolved.every(Boolean);
        narrate(doneAll ? simStationDoneNarration('B') : simStepFeedbackNarration(true), true);
      }
    } else {
      setFeedback({
        ok: false,
        msg: `That gives a perimeter of ${previewPerimeter} m instead of ${job.targetPerimeter} m. Use the half-perimeter trick!`,
      });
      if (audioEnabled) {
        narrate(simStepFeedbackNarration(false), true);
      }
    }
  };

  const handleNextRound = () => {
    playClickSound();
    if (round < FENCE_JOBS.length - 1) {
      setRound((r) => r + 1);
      setSelected(null);
      setLocked(false);
      setFeedback(null);
      setShowHint(false);
    } else if (allSolved) {
      onComplete?.();
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2.5 text-white select-none">
      {/* 1. Order Banner */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 shadow-md shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-black px-2.5 py-0.5 rounded-full">
              {job.tag} ({round + 1}/3)
            </span>
            <span className="font-display font-black text-sm sm:text-base md:text-lg text-white">{job.title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {FENCE_JOBS.map((j, i) => (
              <button
                key={j.id}
                onClick={() => {
                  playClickSound();
                  setRound(i);
                  setSelected(null);
                  setLocked(solvedRounds[i]);
                  setFeedback(null);
                  setShowHint(false);
                }}
                className={`w-7 h-7 rounded-full text-xs font-black border cursor-pointer transition ${
                  i === round
                    ? 'bg-cyan-400 text-slate-950 border-white'
                    : solvedRounds[i]
                    ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400'
                    : 'bg-white/10 text-slate-300 border-white/20'
                }`}
              >
                {solvedRounds[i] ? '✓' : i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Real-World Spec Strip */}
        <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm bg-black/30 rounded-xl p-2">
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Total Fencing</span>
            <span className="font-mono font-black text-sm sm:text-base text-amber-300">{job.targetPerimeter} m</span>
          </div>
          <div className="text-center border-x border-white/10">
            <span className="text-slate-300 block font-bold">{job.knownSideName}</span>
            <span className="font-mono font-black text-sm sm:text-base text-cyan-300">
              {job.knownVal != null ? `${job.knownVal} m each` : '4 Equal Sides'}
            </span>
          </div>
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Half Perimeter</span>
            <span className="font-mono font-black text-sm sm:text-base text-purple-200">
              {job.isSquare ? `${job.targetPerimeter} ÷ 4` : `${job.targetPerimeter / 2} m`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Plot Diagram & Selectable Wooden Fence Panels */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        <div className="md:col-span-7 bg-[#0d0522] border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between text-xs sm:text-sm px-1 gap-2">
            <span className="font-display font-bold text-cyan-300">🎡 Fairground Perimeter Plot (4 Posts)</span>
            <button
              onClick={() => {
                playClickSound();
                setShowHint((h) => !h);
              }}
              className="text-amber-300 hover:text-amber-200 underline font-bold cursor-pointer shrink-0"
            >
              {showHint ? 'Hide Clue' : '💡 Need a Clue?'}
            </button>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center">
            <FencePlotSVG job={job} pickedVal={locked ? job.correct : selected} locked={locked} />
          </div>

          {showHint ? (
            <div className="bg-amber-950/70 border border-amber-400/50 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-amber-200 font-bold text-center">
              🦉 {job.hint}
            </div>
          ) : (
            <div className="bg-white/5 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-slate-200 font-mono font-bold text-center">
              {job.isSquare
                ? `4 × ${selected ?? '?'} m = ${previewPerimeter ?? '?'} m (Target: ${job.targetPerimeter} m)`
                : `2 × (${job.knownVal} m + ${selected ?? '?'} m) = ${previewPerimeter ?? '?'} m (Target: ${job.targetPerimeter} m)`}
            </div>
          )}
        </div>

        <div className="md:col-span-5 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between min-h-0">
          <div>
            <span className="font-display font-black text-sm sm:text-base text-amber-300 uppercase tracking-wide block mb-2">
              Pick {job.missingSideName}:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {job.options.map((opt) => {
                const isSelected = selected === opt;
                const isCorrectLocked = locked && opt === job.correct;
                return (
                  <button
                    key={opt}
                    disabled={locked}
                    onClick={() => handlePickPanel(opt)}
                    className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      isCorrectLocked
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow-md'
                        : isSelected
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-md scale-[1.02]'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <span className="text-2xl">🚧</span>
                    <span className="font-display font-black text-base sm:text-lg">{opt} m</span>
                    <span className="text-xs text-slate-300 font-semibold">Picket Panel</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex flex-col gap-2">
            {feedback && (
              <div
                className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold leading-snug border ${
                  feedback.ok
                    ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                    : 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                }`}
              >
                {feedback.ok ? '✓ ' : '⚠️ '}
                {feedback.msg}
              </div>
            )}

            {!locked ? (
              <button
                onClick={handleLockFence}
                disabled={selected == null}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Bolt Fence &amp; Light Bulbs ✓
              </button>
            ) : round < FENCE_JOBS.length - 1 ? (
              <button onClick={handleNextRound} className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full">
                Next Fence Job →
              </button>
            ) : (
              <button
                onClick={() => onComplete?.()}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full shadow-[0_0_16px_rgba(250,204,21,0.6)]"
              >
                Complete Station B ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
