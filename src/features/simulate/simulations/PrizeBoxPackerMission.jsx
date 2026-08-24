// src/features/simulate/simulations/PrizeBoxPackerMission.jsx
// 📦 Prize Box Packer Mission — work out the missing height needed to
// pack each prize box to its exact target volume
// (Volume = Length × Width × Height). A correct answer "fills" the box
// with a little pop-in animation.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import NumberPad from '../../../components/NumberPad.jsx';
import BoxDiagram from '../../../components/BoxDiagram.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound() {
  const length = randInt(3, 10);
  const width = randInt(3, 10);
  const height = randInt(3, 10);
  return { length, width, height, volume: length * width * height };
}

export default function PrizeBoxPackerMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [filled, setFilled] = useState(false);

  const newRound = () => {
    setSetup(genRound());
    setValue('');
    setConfirmed(false);
    setFilled(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = Number(value) === setup.height;

  const handleSubmit = () => {
    if (!value || confirmed) return;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      setScore((s) => s + 1);
      setTimeout(() => setFilled(true), 200);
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.95rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Box {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        This prize box needs a volume of {setup.volume} cm³. What height packs it exactly right?
      </p>

      <div style={{ position: 'relative' }}>
        <AnimatePresence>
          {filled && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [1, 1, 0], scale: 1.3, y: -30 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ position: 'absolute', top: 10, left: '42%', fontSize: '2rem', zIndex: 5 }}
            >
              🎁
            </motion.div>
          )}
        </AnimatePresence>
        <BoxDiagram
          length={setup.length}
          width={setup.width}
          height={setup.height}
          missing={confirmed ? 'none' : 'height'}
          previewValue={!confirmed ? (value || null) : null}
        />
      </div>

      <div className="number-sentence" style={{ marginTop: 4 }}>
        <span className="ns-num">{setup.length}</span>
        <span className="ns-op">×</span>
        <span className="ns-num">{setup.width}</span>
        <span className="ns-op">×</span>
        <span className="ns-blank">{value || '?'}</span>
        <span className="ns-op">=</span>
        <span className="ns-num">{setup.volume}</span>
      </div>

      {!confirmed && <NumberPad value={value} onChange={setValue} onSubmit={handleSubmit} />}

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!value} style={{ width: '100%' }}>
            Pack the Box ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', textAlign: 'center',
            }}>
              {isCorrect ? '🎉 Perfect! The prize box is packed just right!' : `❌ The missing height was ${setup.height} cm.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Box →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
