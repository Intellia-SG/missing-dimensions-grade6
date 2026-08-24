// src/features/simulate/simulations/BoothBuilderMission.jsx
// 🏗️ Booth Builder Mission — build Zara & Milo's Fun Fair game booth by
// snapping the correct missing side into place. Tapping a length chip
// previews it live in the bond diagram before you lock it in, and a
// correct build "raises" the booth with a little pop-up animation.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import DimensionBondDiagram from '../../../components/DimensionBondDiagram.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound() {
  const length = randInt(4, 14);
  const width = randInt(4, 14);
  const area = length * width;
  const missing = Math.random() < 0.5 ? 'width' : 'length';
  const vals = { length, width };
  return { length, width, area, missing, correct: vals[missing] };
}

function genOptions(correct) {
  const opts = new Set([correct]);
  const offsets = [1, -1, 2, -2, 3, -3].sort(() => Math.random() - 0.5);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(1, correct + randInt(1, 4)));
  return [...opts].sort(() => Math.random() - 0.5);
}

export default function BoothBuilderMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [built, setBuilt] = useState(false);

  const newRound = () => {
    const s = genRound();
    setSetup(s);
    setOptions(genOptions(s.correct));
    setSelected(null);
    setConfirmed(false);
    setBuilt(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = selected === setup.correct;

  const tapChip = (opt) => {
    if (confirmed) return;
    sounds.click();
    setSelected(opt);
  };

  const handleConfirm = () => {
    if (selected == null || confirmed) return;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      setScore((s) => s + 1);
      setTimeout(() => setBuilt(true), 300);
    } else {
      sounds.wrong();
    }
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next);
    newRound();
  };

  const legs = [
    { slot: 'length', label: 'Length', value: setup.length, unit: 'cm' },
    { slot: 'width', label: 'Width', value: setup.width, unit: 'cm' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.95rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Build {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        {confirmed
          ? (isCorrect ? 'The booth floor is exactly the right size!' : 'That side doesn\u2019t quite fit — here\u2019s the correct one.')
          : 'Tap the length piece that completes the booth — remember, Area = Length × Width!'}
      </p>

      <div style={{ position: 'relative' }}>
        <AnimatePresence>
          {built && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.7 }}
              animate={{ opacity: [1, 1, 0], y: -60, scale: 1.2 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ position: 'absolute', top: 10, left: '40%', fontSize: '2.2rem', zIndex: 5 }}
            >
              🎪
            </motion.div>
          )}
        </AnimatePresence>
        <DimensionBondDiagram
          topLabel="Area"
          topValue={setup.area}
          topUnit=" cm²"
          legs={legs}
          missing={confirmed ? 'none' : setup.missing}
          previewValue={!confirmed ? selected : null}
          animated
        />
      </div>

      <div className="options-grid">
        {options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === setup.correct) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) cls += ' selected';
          return (
            <button key={opt} className={cls} onClick={() => tapChip(opt)} disabled={confirmed}>
              {opt} cm
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={selected == null} style={{ width: '100%' }}>
            Snap It In ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', textAlign: 'center',
            }}>
              {isCorrect
                ? `🎪 Booth floor ready! ${setup.length} cm × ${setup.width} cm = ${setup.area} cm².`
                : `❌ The missing side was ${setup.correct} cm.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Booth →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
