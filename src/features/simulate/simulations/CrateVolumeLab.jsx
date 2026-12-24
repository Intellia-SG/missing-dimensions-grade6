// src/features/simulate/simulations/CrateVolumeLab.jsx
// Station C: 3D Prize Crate Packer (Volume = Length × Width × Height & Cube = s³)
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, narrate } from '../../../utils/audio.js';
import { simStepFeedbackNarration, simStationDoneNarration } from '../../../utils/narration.js';

const CRATE_ORDERS = [
  {
    id: 0,
    tag: 'Crate #1 · Missing Height',
    title: 'Plushie Toy Prize Crate',
    mode: 'height',
    targetVolume: 60,
    length: 5,
    width: 3,
    height: 4,
    missing: 'height',
    correct: 4,
    choices: [2, 3, 4, 5, 6, 8],
    hint: 'One base layer holds 5 × 3 = 15 unit cubes. How many layers make 60? 60 ÷ 15 = 4 cm!',
    prizeIcon: '🧸',
  },
  {
    id: 1,
    tag: 'Crate #2 · Cube Tin',
    title: 'Puzzle Cube Prize Tin',
    mode: 'cube',
    targetVolume: 64,
    length: 4,
    width: 4,
    height: 4,
    missing: 'side',
    correct: 4,
    choices: [2, 3, 4, 5, 6, 8],
    hint: 'A cube has 3 equal sides: find the number where s × s × s = 64 (try 4 × 4 × 4)!',
    prizeIcon: '🧩',
  },
  {
    id: 2,
    tag: 'Crate #3 · Missing Length',
    title: 'Board-Game Shipping Crate',
    mode: 'length',
    targetVolume: 120,
    length: 6,
    width: 4,
    height: 5,
    missing: 'length',
    correct: 6,
    choices: [3, 4, 5, 6, 8, 10],
    hint: 'Multiply the two known sides: 4 × 5 = 20. Then Length = 120 ÷ 20 = 6 cm!',
    prizeIcon: '🎲',
  },
];

function Crate3DSVG({ order, pickedVal, locked }) {
  const val = pickedVal ?? 0;
  const hasPick = pickedVal != null;
  const l = order.mode === 'cube' ? (hasPick ? val : order.length) : order.missing === 'length' ? (hasPick ? val : 0) : order.length;
  const w = order.mode === 'cube' ? (hasPick ? val : order.width) : order.width;
  const h = order.mode === 'cube' ? (hasPick ? val : order.height) : order.missing === 'height' ? (hasPick ? val : 0) : order.height;

  const currentVol =
    !hasPick
      ? 0
      : order.mode === 'cube'
      ? val * val * val
      : order.missing === 'height'
      ? order.length * order.width * val
      : val * order.width * order.height;

  const isExact = hasPick && currentVol === order.targetVolume;
  const isOver = hasPick && currentVol > order.targetVolume;

  const fillRatio = hasPick ? Math.min(1.15, currentVol / order.targetVolume) : 0;
  const boxH = 88;
  const fillH = Math.min(boxH, Math.round(boxH * Math.min(1, fillRatio)));
  const fillTopY = 128 - fillH;

  const strokeCol = !hasPick ? '#38bdf8' : isExact ? '#4ade80' : isOver ? '#f43f5e' : '#facc15';
  const fillCol = !hasPick ? 'rgba(56,189,248,0.1)' : isExact ? 'rgba(74,222,128,0.42)' : isOver ? 'rgba(244,63,94,0.38)' : 'rgba(250,204,21,0.32)';

  const layerLines = hasPick ? Math.min(8, order.missing === 'height' || order.mode === 'cube' ? val : h) : 0;

  return (
    <svg viewBox="0 0 320 168" className="w-full h-full max-h-[168px]" role="img" aria-label="3D prize crate volume diagram">
      <polygon points="88,40 202,40 232,16 118,16" fill="rgba(139,92,246,0.22)" stroke="#9c7fd8" strokeWidth="2" />
      <polygon points="202,40 232,16 232,104 202,128" fill="rgba(109,40,217,0.28)" stroke="#9c7fd8" strokeWidth="2" />

      {hasPick && fillH > 0 && (
        <>
          <rect x="88" y={fillTopY} width="114" height={fillH} fill={fillCol} />
          <polygon
            points={`88,${fillTopY} 202,${fillTopY} 232,${fillTopY - 24} 118,${fillTopY - 24}`}
            fill={isExact ? 'rgba(134,239,172,0.5)' : isOver ? 'rgba(253,164,175,0.45)' : 'rgba(253,224,71,0.4)'}
          />
          <polygon
            points={`202,${fillTopY} 232,${fillTopY - 24} 232,104 202,128`}
            fill={isExact ? 'rgba(34,197,94,0.4)' : isOver ? 'rgba(225,29,72,0.35)' : 'rgba(234,179,8,0.35)'}
          />
          {Array.from({ length: Math.max(0, layerLines - 1) }).map((_, i) => {
            const y = 128 - ((i + 1) * fillH) / layerLines;
            return <line key={i} x1="88" y1={y} x2="202" y2={y} stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="3 2" />;
          })}
        </>
      )}

      <rect x="88" y="40" width="114" height="88" fill="none" stroke={strokeCol} strokeWidth="3" />

      <text x="145" y="92" textAnchor="middle" fontSize="22">{order.prizeIcon}</text>
      {locked && isExact && (
        <text x="145" y="114" textAnchor="middle" fill="#bbf7d0" fontSize="11.5" fontWeight="900">✓ {order.targetVolume} cm³ Sealed!</text>
      )}

      <text x="42" y="62" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="900">
        {order.mode === 'cube' ? 'SIDE' : 'HEIGHT'}
      </text>
      <rect
        x="6" y="68" width="72" height="24" rx="12"
        fill={order.missing === 'height' || order.mode === 'cube' ? (isExact ? '#4ade80' : '#fde047') : '#fb923c'}
        stroke="#0f172a" strokeWidth="1.5"
      />
      <text x="42" y="84" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {order.missing === 'height' || order.mode === 'cube' ? (hasPick ? `${val} cm` : '? cm') : `${h} cm`}
      </text>

      <rect
        x="97" y="135" width="96" height="24" rx="12"
        fill={order.mode === 'cube' ? (isExact ? '#4ade80' : '#fde047') : '#38bdf8'}
        stroke="#0f172a" strokeWidth="1.5"
      />
      <text x="145" y="151" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {order.mode === 'cube' ? `Side: ${hasPick ? val : '?'} cm` : `Width: ${w} cm`}
      </text>

      <text x="274" y="52" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="900">
        {order.mode === 'cube' ? 'SIDE' : 'LENGTH'}
      </text>
      <rect
        x="234" y="58" width="80" height="24" rx="12"
        fill={order.missing === 'length' || order.mode === 'cube' ? (isExact ? '#4ade80' : '#fde047') : '#4ade80'}
        stroke="#0f172a" strokeWidth="1.5"
      />
      <text x="274" y="74" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="900">
        {order.missing === 'length' || order.mode === 'cube' ? (hasPick ? `${val} cm` : '? cm') : `${l} cm`}
      </text>
    </svg>
  );
}

export default function CrateVolumeLab({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedRounds, setSolvedRounds] = useState([false, false, false]);

  const order = CRATE_ORDERS[round];
  const allSolved = solvedRounds.every(Boolean);

  const knownProduct =
    order.mode === 'cube'
      ? null
      : order.missing === 'height'
      ? order.length * order.width
      : order.width * order.height;

  const previewVolume =
    selected == null
      ? null
      : order.mode === 'cube'
      ? selected * selected * selected
      : knownProduct * selected;

  const handleSelectValue = (val) => {
    if (locked) return;
    playClickSound();
    setSelected(val);
    setFeedback(null);
  };

  const handlePackCrate = () => {
    if (selected == null) return;
    playClickSound();

    if (selected === order.correct) {
      playCorrectChime();
      setLocked(true);
      const nextSolved = [...solvedRounds];
      nextSolved[round] = true;
      setSolvedRounds(nextSolved);
      setFeedback({
        ok: true,
        msg: `Packed perfectly! ${order.targetVolume} cm³ filled with zero wasted space.`,
      });
      if (audioEnabled) {
        const doneAll = nextSolved.every(Boolean);
        narrate(doneAll ? simStationDoneNarration('C') : simStepFeedbackNarration(true), true);
      }
    } else {
      setFeedback({
        ok: false,
        msg: `That gives ${previewVolume} cm³, but the crate needs ${order.targetVolume} cm³. Divide Volume by the known product!`,
      });
      if (audioEnabled) {
        narrate(simStepFeedbackNarration(false), true);
      }
    }
  };

  const handleNextRound = () => {
    playClickSound();
    if (round < CRATE_ORDERS.length - 1) {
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
      {/* 1. Crate Manifest Header */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 shadow-md shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-purple-400/20 border border-purple-400/40 text-purple-200 text-xs sm:text-sm font-black px-2.5 py-0.5 rounded-full">
              {order.tag} ({round + 1}/3)
            </span>
            <span className="font-display font-black text-sm sm:text-base md:text-lg text-white">
              {order.prizeIcon} {order.title}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {CRATE_ORDERS.map((c, i) => (
              <button
                key={c.id}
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

        <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm bg-black/30 rounded-xl p-2">
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Target Volume</span>
            <span className="font-mono font-black text-sm sm:text-base text-amber-300">{order.targetVolume} cm³</span>
          </div>
          <div className="text-center border-x border-white/10">
            <span className="text-slate-300 block font-bold">
              {order.mode === 'cube' ? 'Cube Rule' : 'Known Product'}
            </span>
            <span className="font-mono font-black text-sm sm:text-base text-cyan-300">
              {order.mode === 'cube' ? 's × s × s' : `${knownProduct} cm²`}
            </span>
          </div>
          <div className="text-center">
            <span className="text-slate-300 block font-bold">Packed Volume</span>
            <span className={`font-mono font-black text-sm sm:text-base ${previewVolume === order.targetVolume ? 'text-emerald-300' : 'text-white'}`}>
              {previewVolume != null ? `${previewVolume} cm³` : 'Pick cm'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. 3D Crate Visual & Layer Selector */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        <div className="md:col-span-7 bg-[#0d0522] border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between text-xs sm:text-sm px-1 gap-2">
            <span className="font-display font-bold text-cyan-300">📦 3D Crate Visualizer (1 cm³ Cubes)</span>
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
            <Crate3DSVG order={order} pickedVal={locked ? order.correct : selected} locked={locked} />
          </div>

          {showHint ? (
            <div className="bg-amber-950/70 border border-amber-400/50 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-amber-200 font-bold text-center">
              🦉 {order.hint}
            </div>
          ) : (
            <div className="bg-white/5 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-slate-200 font-mono font-bold text-center">
              {order.mode === 'cube'
                ? `${selected ?? '?'} × ${selected ?? '?'} × ${selected ?? '?'} = ${previewVolume ?? '?'} cm³`
                : order.missing === 'height'
                ? `${order.length} × ${order.width} × ${selected ?? '?'} = ${previewVolume ?? '?'} cm³`
                : `${selected ?? '?'} × ${order.width} × ${order.height} = ${previewVolume ?? '?'} cm³`}
            </div>
          )}
        </div>

        <div className="md:col-span-5 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-3 flex flex-col justify-between min-h-0">
          <div>
            <span className="font-display font-black text-sm sm:text-base text-amber-300 uppercase tracking-wide block mb-2">
              Choose Missing {order.mode === 'cube' ? 'Side' : order.missing === 'height' ? 'Height' : 'Length'}:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {order.choices.map((val) => {
                const isSelected = selected === val;
                const isCorrectLocked = locked && val === order.correct;
                return (
                  <button
                    key={val}
                    disabled={locked}
                    onClick={() => handleSelectValue(val)}
                    className={`py-2.5 px-2 rounded-xl border-2 flex flex-col items-center justify-center transition cursor-pointer ${
                      isCorrectLocked
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow-md'
                        : isSelected
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-md scale-[1.03]'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <span className="font-display font-black text-base sm:text-lg">{val} cm</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 bg-black/30 border border-white/10 rounded-xl p-2.5 text-xs sm:text-sm text-slate-200">
              <div className="font-bold text-cyan-300 mb-0.5">Work-Backwards Step:</div>
              {order.mode === 'cube' ? (
                <div className="font-mono font-bold">s × s × s = {order.targetVolume} cm³</div>
              ) : (
                <div className="font-mono font-bold">
                  {order.targetVolume} ÷ {knownProduct} = <span className="text-amber-300 font-black">{selected ?? '?'} cm</span>
                </div>
              )}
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
                onClick={handlePackCrate}
                disabled={selected == null}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Pack &amp; Seal Crate ✓
              </button>
            ) : round < CRATE_ORDERS.length - 1 ? (
              <button onClick={handleNextRound} className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full">
                Next Crate Order →
              </button>
            ) : (
              <button
                onClick={() => onComplete?.()}
                className="btn-gold font-display font-black text-sm sm:text-base py-2.5 px-4 rounded-full w-full shadow-[0_0_16px_rgba(250,204,21,0.6)]"
              >
                Complete Station C ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
