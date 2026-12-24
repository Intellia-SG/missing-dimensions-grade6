// src/features/practice/QuestionRenderer.jsx
import React from 'react';
import DimensionBondDiagram from '../../components/DimensionBondDiagram.jsx';
import TriangleDimsDiagram from '../../components/TriangleDimsDiagram.jsx';
import ParallelogramDimsDiagram from '../../components/ParallelogramDimsDiagram.jsx';
import BoxDiagram from '../../components/BoxDiagram.jsx';
import { playClickSound } from '../../utils/audio.js';

function bondPropsFor(question) {
  const { diagramMode, length, width, side, area, perimeter, missingSlot } = question;

  if (diagramMode === 'perimeter') {
    return {
      topLabel: 'Perimeter',
      topValue: perimeter,
      topUnit: ' cm',
      legs: [
        { slot: 'length', label: 'Length', value: length, unit: 'cm' },
        { slot: 'width', label: 'Width', value: width, unit: 'cm' },
      ],
      missing: missingSlot,
    };
  }
  if (diagramMode === 'square_area') {
    return {
      topLabel: 'Area',
      topValue: area,
      topUnit: ' cm²',
      legs: [{ slot: 'side', label: 'Side', value: side, unit: 'cm' }],
      missing: 'side',
    };
  }
  if (diagramMode === 'square_perimeter') {
    return {
      topLabel: 'Perimeter',
      topValue: perimeter,
      topUnit: ' cm',
      legs: [{ slot: 'side', label: 'Side', value: side, unit: 'cm' }],
      missing: 'side',
    };
  }
  return {
    topLabel: 'Area',
    topValue: area,
    topUnit: ' cm²',
    legs: [
      { slot: 'length', label: 'Length', value: length, unit: 'cm' },
      { slot: 'width', label: 'Width', value: width, unit: 'cm' },
    ],
    missing: missingSlot,
  };
}

export function QuestionRenderer({
  question,
  selectedOption = null,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false,
}) {
  if (!question) return null;

  const { type, questionText, visual, diagramMode, options, length, width, height, base, missingSlot } = question;
  const hasVisual = visual && visual !== 'sentence' && visual !== 'none';

  return (
    <div className="w-full flex flex-col items-center gap-2 sm:gap-2.5 max-w-3xl my-auto">
      {/* Topic Tag */}
      <div className="inline-flex items-center gap-2 bg-[#2a1752] border border-purple-400/40 px-3.5 py-0.5 rounded-full text-purple-200 text-xs font-bold uppercase tracking-wider shrink-0">
        <span>📐</span>
        <span>{type ? type.replace(/_/g, ' ') : 'Missing Dimensions'}</span>
      </div>

      {/* Question Text */}
      <h3 className="font-display font-black text-base sm:text-xl text-white text-center leading-snug max-w-2xl shrink-0 px-2">
        {questionText}
      </h3>

      {/* Visual Diagram */}
      {hasVisual && (
        <div className="w-full max-w-sm bg-[#120726]/90 border-2 border-purple-400/35 rounded-2xl p-2 flex items-center justify-center shadow-xl shrink-0 max-h-[168px]">
          {visual === 'rect_bond' && <DimensionBondDiagram {...bondPropsFor(question)} animated />}
          {visual === 'triangle_dims' && <TriangleDimsDiagram base={base} height={height} missing={missingSlot || 'none'} />}
          {visual === 'parallelogram_dims' && <ParallelogramDimsDiagram base={base} height={height} missing={missingSlot || 'none'} />}
          {visual === 'box_dims' && diagramMode === 'cube' && (
            <BoxDiagram length={question.side} width={question.side} height={question.side} missing="side" cube />
          )}
          {visual === 'box_dims' && diagramMode !== 'cube' && (
            <BoxDiagram length={length} width={width} height={height} missing={missingSlot || 'none'} />
          )}
        </div>
      )}

      {/* Guided Mode Hints */}
      {hintLevel > 0 && (
        <div className="w-full max-w-2xl bg-amber-950/75 border border-amber-400/60 rounded-xl p-2.5 text-left fade-in-up shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase mb-0.5">
            <span>🦉</span>
            <span>Ollie&apos;s Clue #{hintLevel}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 font-extrabold leading-snug">
            {hintLevel === 1 ? question.hint1 : question.hint2}
          </p>
        </div>
      )}

      {/* 4 Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl shrink-0">
        {options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          const unit = typeof opt === 'number' ? ' cm' : '';
          return (
            <button
              key={`${opt}-${idx}`}
              disabled={disabled}
              onClick={() => {
                playClickSound();
                onSelectOption(opt);
              }}
              className={`py-2.5 px-4 rounded-2xl border-2 font-display font-black text-sm sm:text-base flex items-center justify-between text-left transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-[#351b68] text-white shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-[1.02]'
                  : 'border-white/15 bg-[#170b33]/90 text-slate-100 hover:border-amber-400/50 hover:bg-[#201042]'
              } disabled:cursor-not-allowed`}
            >
              <span className="flex-1 font-bold">
                {opt}
                {unit}
              </span>
              <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs text-slate-200 ml-2 shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hint Button */}
      {showHints && hintLevel < 2 && (
        <button
          onClick={onUseHint}
          disabled={disabled}
          className="text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-extrabold flex items-center gap-1.5 underline cursor-pointer mt-0.5 shrink-0 disabled:opacity-40"
        >
          <span>💡 Need a hint from Ollie? ({2 - hintLevel} left)</span>
        </button>
      )}
    </div>
  );
}

export default QuestionRenderer;
