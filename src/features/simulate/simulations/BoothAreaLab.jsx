// src/features/simulate/simulations/BoothAreaLab.jsx
// Station A: Booth Floor & Banner Workshop (Area = L × W, Square = s × s, Triangle = ½ × b × h)
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, narrate } from '../../../utils/audio.js';
import { simStepFeedbackNarration, simStationDoneNarration } from '../../../utils/narration.js';

const ORDERS = [
  {
    id: 0,
    tag: 'Order #1 · Rectangle Mat',
    title: 'Ring-Toss Booth Floor Mat',
    shape: 'rectangle',
    targetArea: 24,
    knownLabel: 'Booth Width',
    knownVal: 4,
    missingLabel: 'Mat Roll Length',
    correct: 6,
    options: [4, 6, 8, 9],
    hint: 'Work backwards: Missing Length = Area ÷ Width = 24 ÷ 4.',
    unitNote: '1 m × 1 m foam tiles',
    itemIcon: '🟫',
  },
  {
    id: 1,
    tag: 'Order #2 · Square Pad',
    title: 'Lucky Wheel Square Floor Pad',
    shape: 'square',
    targetArea: 36,
    knownLabel: 'All 4 sides equal',
    knownVal: null,
    missingLabel: 'Square Side Length',
    correct: 6,
    options: [4, 5, 6, 9],
    hint: 'A square has equal sides: which number × itself = 36?',
    unitNote: 'Equal-sided square mat',
    itemIcon: '🟨',
  },
  {
    id: 2,
    tag: 'Order #3 · Triangle Pennant',
    title: 'Entrance Carnival Pennant Banner',
    shape: 'triangle',
    targetArea: 18,
    knownLabel: 'Banner Base',
    knownVal: 6,
    missingLabel: 'Banner Height Pole',
    correct: 6,
    options: [3, 4, 6, 9],
    hint: 'Area = ½ × Base × Height, so Height = (2 × Area) ÷ Base = 36 ÷ 6.',
    unitNote: 'Waterproof canvas triangle',
    itemIcon: '🚩',
  },
];

function WorkshopBlueprintSVG({ order, previewVal, locked }) {
  const val = previewVal ?? order.correct;
  const hasPick = previewVal != null;
  const currentArea =
    order.shape === 'rectangle'
      ? order.knownVal * val
      : order.shape === 'square'
      ? val * val
      : 0.5 * order.knownVal * val;

  const isExact = hasPick && currentArea === order.targetArea;
  const isOver = hasPick && currentArea > order.targetArea;

  if (order.shape === 'triangle') {
    const scaleH = hasPick ? Math.min(108, Math.max(36, val * 12)) : 70;
    const baseY = 136;
    const topY = baseY - scaleH;
    return (
      <svg viewBox="0 0 320 166" className="w-full h-full max-h-[168px]" role="img" aria-label="Triangular pennant banner blueprint">
        <rect x="20" y="10" width="280" height="12" rx="4" fill="#78350f" stroke="#d97706" strokeWidth="1.5" />
        <polygon
          points={`60,${baseY} 260,${baseY} 160,${topY}`}
          fill={!hasPick ? 'rgba(56,189,248,0.12)' : isExact ? 'rgba(74,222,128,0.28)' : isOver ? 'rgba(244,63,94,0.25)' : 'rgba(250,204,21,0.22)'}
          stroke={!hasPick ? '#38bdf8' : isExact ? '#4ade80' : isOver ? '#f43f5e' : '#facc15'}
          strokeWidth="3"
          strokeDasharray={hasPick ? 'none' : '6 4'}
        />
        <polygon points="60,136 260,136 160,64" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="160" y1={topY} x2="160" y2={baseY} stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 4" />
        <rect x="160" y={baseY - 12} width="12" height="12" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="116" y="140" width="88" height="22" rx="11" fill="#fb923c" stroke="#9a3412" strokeWidth="1.5" />
        <text x="160" y="155" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">Base: {order.knownVal} m</text>
        <rect x="172" y={(topY + baseY) / 2 - 12} width="90" height="24" rx="12" fill={isExact ? '#4ade80' : '#fde047'} stroke="#1e293b" strokeWidth="1.5" />
        <text x="217" y={(topY + baseY) / 2 + 4} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">
          H: {hasPick ? `${previewVal} m` : '? m'}
        </text>
        {locked && isExact && (
          <text x="160" y="114" textAnchor="middle" fill="#bbf7d0" fontSize="13.5" fontWeight="900">✓ 18 m² Exact!</text>
        )}
      </svg>
    );
  }

  const targetCols = 6;
  const targetRows = order.shape === 'square' ? 6 : 4;
  const pickCols = hasPick ? previewVal : 0;
  const pickRows = order.shape === 'square' ? (hasPick ? previewVal : 0) : targetRows;

  const cellSize = order.shape === 'square' ? 16 : 22;
  const maxDrawCols = Math.max(targetCols, pickCols);
  const gridW = maxDrawCols * cellSize;
  const gridH = Math.max(targetRows, pickRows) * cellSize;
  const startX = Math.max(46, (300 - gridW) / 2);
  const startY = Math.max(20, (140 - gridH) / 2);

  return (
    <svg viewBox="0 0 320 166" className="w-full h-full max-h-[168px]" role="img" aria-label="Booth floor tile grid">
      <rect
        x={startX - 6}
        y={startY - 6}
        width={targetCols * cellSize + 12}
        height={targetRows * cellSize + 12}
        rx="6"
        fill="#451a03"
        stroke="#d97706"
        strokeWidth="2.5"
      />
      {Array.from({ length: targetRows }).map((_, r) =>
        Array.from({ length: targetCols }).map((__, c) => (
          <rect
            key={`t-${r}-${c}`}
            x={startX + c * cellSize}
            y={startY + r * cellSize}
            width={cellSize - 1.5}
            height={cellSize - 1.5}
            rx="2"
            fill="rgba(255,255,255,0.06)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
        ))
      )}

      {hasPick &&
        Array.from({ length: Math.min(pickRows, 9) }).map((_, r) =>
          Array.from({ length: Math.min(pickCols, 10) }).map((__, c) => {
            const insideTarget = r < targetRows && c < targetCols;
            const tileColor = isExact
              ? (r + c) % 2 === 0 ? '#22c55e' : '#4ade80'
              : insideTarget
              ? (r + c) % 2 === 0 ? '#38bdf8' : '#0ea5e9'
              : '#f43f5e';
            return (
              <rect
                key={`p-${r}-${c}`}
                x={startX + c * cellSize}
                y={startY + r * cellSize}
                width={cellSize - 1.5}
                height={cellSize - 1.5}
                rx="2"
                fill={tileColor}
                opacity="0.88"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            );
          })
        )}

      <rect x="4" y={startY + (targetRows * cellSize) / 2 - 12} width="52" height="24" rx="12" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
      <text x="30" y={startY + (targetRows * cellSize) / 2 + 4} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">
        {order.shape === 'square' ? (hasPick ? `${previewVal} m` : '? m') : `${order.knownVal} m`}
      </text>

      <rect
        x={startX + (targetCols * cellSize) / 2 - 48}
        y={startY + Math.max(targetRows, pickRows) * cellSize + 7}
        width="96"
        height="22"
        rx="11"
        fill={isExact ? '#4ade80' : isOver ? '#fda4af' : '#fde047'}
        stroke="#0f172a"
        strokeWidth="1.5"
      />
      <text
        x={startX + (targetCols * cellSize) / 2}
        y={startY + Math.max(targetRows, pickRows) * cellSize + 22}
        textAnchor="middle"
        fill="#0f172a"
        fontSize="12"
        fontWeight="900"
      >
        {hasPick ? `${previewVal} m` : 'Length: ? m'}
      </text>

      {hasPick && (
        <text x="314" y="16" textAnchor="end" fill={isExact ? '#4ade80' : isOver ? '#fda4af' : '#fde047'} fontSize="12" fontWeight="900">
          {isExact ? `✓ ${currentArea} m² Fit` : isOver ? `+${currentArea - order.targetArea} m² Waste` : `${order.targetArea - currentArea} m² Gap`}
        </text>
      )}
    </svg>
  );
}

export default function BoothAreaLab({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedRounds, setSolvedRounds] = useState([false, false, false]);

  const order = ORDERS[round];
  const allSolved = solvedRounds.every(Boolean);

  const previewArea =
    selected == null
      ? null
      : order.shape === 'rectangle'
      ? order.knownVal * selected
      : order.shape === 'square'
      ? selected * selected
      : 0.5 * order.knownVal * selected;

  const handlePickItem = (val) => {
    if (locked) return;
    playClickSound();
    setSelected(val);
    setFeedback(null);
  };

  const handleLockOrder = () => {
    if (selected == null) return;
    playClickSound();

    if (selected === order.correct) {
      playCorrectChime();
      setLocked(true);
      const nextSolved = [...solvedRounds];
      nextSolved[round] = true;
      setSolvedRounds(nextSolved);
      setFeedback({ ok: true, msg: `Exact fit! ${order.missingLabel} = ${order.correct} m gives ${order.targetArea} m².` });

      if (audioEnabled) {
        const doneAll = nextSolved.every(Boolean);
        narrate(doneAll ? simStationDoneNarration('A') : simStepFeedbackNarration(true), true);
      }
    } else {
      setFeedback({
        ok: false,
        msg: `That gives ${previewArea} m², but we need exactly ${order.targetArea} m². Try working backwards!`,
      });
      if (audioEnabled) {
        narrate(simStepFeedbackNarration(false), true);
      }
    }
  };

  const handleNextRound = () => {
    playClickSound();
    if (round < ORDERS.length - 1) {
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
      {/* 1. Workshop Order Ticket Header */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 shadow-md shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 text-xs sm:text-sm font-black px-2.5 py-0.5 rounded-full">
              {order.tag} ({round + 1}/3)
            </span>
            <span className="font-display font-black text-sm sm:text-base md:text-lg text-white">{order.title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {ORDERS.map((o, i) => (
              <button
                key={o.id}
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
                title={`Order ${i + 1}`}
              >
                {solvedRounds[i] ? '✓' : i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Real-world Ticket Specs Strip */}
        <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm bg-black/30 rounded-xl p-2">
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Target Area</span>
            <span className="font-mono font-black text-sm sm:text-base text-amber-300">{order.targetArea} m²</span>
          </div>
          <div className="text-center border-x border-white/10">
            <span className="text-slate-300 block font-bold">{order.knownLabel}</span>
            <span className="font-mono font-black text-sm sm:text-base text-cyan-300">
              {order.knownVal != null ? `${order.knownVal} m` : 'Equal Sides'}
            </span>
          </div>
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Preview Area</span>
            <span className={`font-mono font-black text-sm sm:text-base ${previewArea === order.targetArea ? 'text-emerald-300' : 'text-white'}`}>
              {previewArea != null ? `${previewArea} m²` : 'Pick item'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Interactive Visual Blueprint + Selectable Workshop Items */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        {/* Left: Live Interactive Blueprint Scene */}
        <div className="md:col-span-7 bg-[#0d0522] border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between text-xs sm:text-sm px-1 gap-2">
            <span className="font-display font-bold text-cyan-300">📐 Live Blueprint ({order.unitNote})</span>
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
            <WorkshopBlueprintSVG order={order} previewVal={locked ? order.correct : selected} locked={locked} />
          </div>

          {showHint ? (
            <div className="bg-amber-950/70 border border-amber-400/50 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-amber-200 font-bold text-center">
              🦉 {order.hint}
            </div>
          ) : (
            <div className="bg-white/5 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-slate-200 font-mono font-bold text-center">
              {order.shape === 'rectangle' && `${order.knownVal} m × ${selected ?? '?'} m = ${previewArea ?? '?'} m² (Target: ${order.targetArea} m²)`}
              {order.shape === 'square' && `${selected ?? '?'} m × ${selected ?? '?'} m = ${previewArea ?? '?'} m² (Target: ${order.targetArea} m²)`}
              {order.shape === 'triangle' && `½ × ${order.knownVal} m × ${selected ?? '?'} m = ${previewArea ?? '?'} m² (Target: ${order.targetArea} m²)`}
            </div>
          )}
        </div>

        {/* Right: Selectable Workshop Rack Items */}
        <div className="md:col-span-5 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between min-h-0">
          <div>
            <span className="font-display font-black text-sm sm:text-base text-amber-300 uppercase tracking-wide block mb-2">
              Select {order.missingLabel}:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {order.options.map((opt) => {
                const isSelected = selected === opt;
                const isCorrectLocked = locked && opt === order.correct;
                return (
                  <button
                    key={opt}
                    disabled={locked}
                    onClick={() => handlePickItem(opt)}
                    className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      isCorrectLocked
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow-md'
                        : isSelected
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-md scale-[1.02]'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <span className="text-2xl">{order.itemIcon}</span>
                    <span className="font-display font-black text-base sm:text-lg">{opt} m</span>
                    <span className="text-xs text-slate-300 font-semibold">
                      {order.shape === 'triangle' ? 'Support Pole' : 'Mat Roll'}
                    </span>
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
                onClick={handleLockOrder}
                disabled={selected == null}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {order.shape === 'triangle' ? 'Hang Pennant Banner ✓' : 'Snap Mat Into Booth ✓'}
              </button>
            ) : round < ORDERS.length - 1 ? (
              <button onClick={handleNextRound} className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full">
                Next Workshop Order →
              </button>
            ) : (
              <button
                onClick={() => onComplete?.()}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full shadow-[0_0_16px_rgba(250,204,21,0.6)]"
              >
                Complete Station A ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
