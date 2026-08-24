// src/features/simulate/simulations/FenceBuilderMission.jsx
// 🎡 Fence Builder Mission — pick exactly 2 of 4 fence panels that give
// the exact target perimeter for Zara & Milo's booth fence. Picking a
// pair that doesn't add up leaves a gap in the fence (a hands-on taste
// of perimeter = 2 × (length + width)); a valid pick then asks you to
// classify the fence shape before it locks in with a strength-meter payoff.
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function genRound() {
  const isSquare = Math.random() < 0.35;
  const length = randInt(4, 14);
  const width = isSquare ? length : randInt(4, 14);
  const perimeter = 2 * (length + width);
  // Two distractor panels that don't form the target perimeter
  const distractors = shuffle([
    length + randInt(2, 5),
    width + randInt(2, 5) * (Math.random() < 0.5 ? 1 : -1),
  ]).map((n) => Math.max(2, n));
  const panels = shuffle([length, width, ...distractors]).map((len, i) => ({ id: i, len }));
  return { panels, validPair: [length, width], perimeter, isSquare };
}

const CLASSIFY_OPTIONS = ['Square', 'Rectangle (not square)'];

export default function FenceBuilderMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [chosenIds, setChosenIds] = useState([]);
  const [stage, setStage] = useState('selecting'); // selecting | gap | classifying | done
  const [classifyPick, setClassifyPick] = useState(null);
  const [classifyConfirmed, setClassifyConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const newRound = () => {
    setSetup(genRound());
    setChosenIds([]);
    setStage('selecting');
    setClassifyPick(null);
    setClassifyConfirmed(false);
    setShake(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const correctType = setup.isSquare ? 'Square' : 'Rectangle (not square)';
  const isClassifyCorrect = classifyPick === correctType;

  const togglePanel = (id) => {
    if (stage !== 'selecting') return;
    sounds.click();
    setChosenIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return prev;
      const next = [...prev, id];
      if (next.length === 2) evaluatePair(next);
      return next;
    });
  };

  const evaluatePair = (ids) => {
    const lens = ids.map((id) => setup.panels.find((p) => p.id === id).len);
    const total = 2 * (lens[0] + lens[1]);
    setTimeout(() => {
      if (total === setup.perimeter) {
        sounds.correct();
        setStage('classifying');
      } else {
        sounds.wrong();
        setShake(true);
        setStage('gap');
        setTimeout(() => setShake(false), 500);
      }
    }, 250);
  };

  const retrySelection = () => { setChosenIds([]); setStage('selecting'); };

  const confirmClassify = () => {
    if (!classifyPick || classifyConfirmed) return;
    setClassifyConfirmed(true);
    if (isClassifyCorrect) { sounds.correct(); setScore((s) => s + 1); }
    else sounds.wrong();
    setStage('done');
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next);
    newRound();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.95rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Fence {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        {stage === 'selecting' && `Tap exactly 2 fence panels that give a perimeter of ${setup.perimeter} cm!`}
        {stage === 'gap' && 'Those two panels leave a gap — the perimeter doesn\u2019t match!'}
        {stage === 'classifying' && 'The fence closes up! Now classify the shape.'}
        {stage === 'done' && (isClassifyCorrect ? 'Fence locked in and ready for the crowd!' : 'Fence holds, but double-check that classification.')}
      </p>

      <motion.div
        animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 10 }}
      >
        {setup.panels.map((panel) => {
          const isChosen = chosenIds.includes(panel.id);
          let cls = 'option-btn';
          if (stage === 'gap' && isChosen) cls += ' wrong';
          else if (isChosen) cls += ' selected';
          const disabled = stage !== 'selecting';
          return (
            <button key={panel.id} className={cls} onClick={() => togglePanel(panel.id)} disabled={disabled}>
              🚧 {panel.len} cm
            </button>
          );
        })}
      </motion.div>

      {stage === 'gap' && (
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <Button variant="outline" size="sm" onClick={retrySelection}>🔁 Try Different Panels</Button>
        </div>
      )}

      {(stage === 'classifying' || stage === 'done') && (
        <div className="options-grid">
          {CLASSIFY_OPTIONS.map((opt) => {
            let cls = 'option-btn';
            if (classifyConfirmed) {
              if (opt === correctType) cls += ' correct';
              else if (opt === classifyPick) cls += ' wrong';
              else cls += ' disabled';
            } else if (classifyPick === opt) cls += ' selected';
            return (
              <button key={opt} className={cls} onClick={() => !classifyConfirmed && setClassifyPick(opt)} disabled={classifyConfirmed}>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {stage === 'done' && (
        <div style={{ marginTop: 8 }}>
          <div style={{ height: 10, borderRadius: 6, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: isClassifyCorrect ? '100%' : '55%' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ height: '100%', background: isClassifyCorrect ? 'var(--green, #00e676)' : 'var(--red, #ff5252)' }}
            />
          </div>
          <div style={{ fontSize: '0.85rem', textAlign: 'center', marginTop: 4, color: 'var(--color-text-muted)' }}>
            Fence Strength
          </div>
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {stage === 'classifying' && (
          <Button variant="primary" size="sm" onClick={confirmClassify} disabled={!classifyPick} style={{ width: '100%' }}>
            Lock In Fence ✓
          </Button>
        )}
        {stage === 'done' && (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isClassifyCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isClassifyCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', textAlign: 'center',
            }}>
              {isClassifyCorrect ? '🎡 Fence holds! Perfect classification.' : `❌ This fence shape is actually a ${correctType}.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Fence →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
