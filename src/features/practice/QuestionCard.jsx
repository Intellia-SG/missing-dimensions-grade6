// src/features/practice/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import DimensionBondDiagram from '../../components/DimensionBondDiagram.jsx';
import TriangleDimsDiagram from '../../components/TriangleDimsDiagram.jsx';
import ParallelogramDimsDiagram from '../../components/ParallelogramDimsDiagram.jsx';
import BoxDiagram from '../../components/BoxDiagram.jsx';

// Builds the props DimensionBondDiagram needs from a raw question object,
// covering every "rect_bond" question type (rectangle area/perimeter,
// square area/perimeter).
function bondPropsFor(question) {
  const { diagramMode, length, width, side, area, perimeter, missingSlot } = question;

  if (diagramMode === 'perimeter') {
    return {
      topLabel: 'Perimeter', topValue: perimeter, topUnit: ' cm',
      legs: [
        { slot: 'length', label: 'Length', value: length, unit: 'cm' },
        { slot: 'width', label: 'Width', value: width, unit: 'cm' },
      ],
      missing: missingSlot,
    };
  }
  if (diagramMode === 'square_area') {
    return {
      topLabel: 'Area', topValue: area, topUnit: ' cm²',
      legs: [{ slot: 'side', label: 'Side', value: side, unit: 'cm' }],
      missing: 'side',
    };
  }
  if (diagramMode === 'square_perimeter') {
    return {
      topLabel: 'Perimeter', topValue: perimeter, topUnit: ' cm',
      legs: [{ slot: 'side', label: 'Side', value: side, unit: 'cm' }],
      missing: 'side',
    };
  }
  // default: area
  return {
    topLabel: 'Area', topValue: area, topUnit: ' cm²',
    legs: [
      { slot: 'length', label: 'Length', value: length, unit: 'cm' },
      { slot: 'width', label: 'Width', value: width, unit: 'cm' },
    ],
    missing: missingSlot,
  };
}

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, diagramMode, options, correctAnswer, explanation,
    length, width, height, base, missingSlot } = question;

  const topicLabel = type.replace(/_/g, ' ');

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid */}
      {visual === 'rect_bond' && (
        <div className="question-visual">
          <DimensionBondDiagram {...bondPropsFor(question)} animated />
        </div>
      )}
      {visual === 'triangle_dims' && (
        <div className="question-visual">
          <TriangleDimsDiagram base={base} height={height} missing={missingSlot || 'none'} />
        </div>
      )}
      {visual === 'parallelogram_dims' && (
        <div className="question-visual">
          <ParallelogramDimsDiagram base={base} height={height} missing={missingSlot || 'none'} />
        </div>
      )}
      {visual === 'box_dims' && diagramMode === 'cube' && (
        <div className="question-visual">
          <BoxDiagram length={question.side} width={question.side} height={question.side} missing="side" cube />
        </div>
      )}
      {visual === 'box_dims' && diagramMode !== 'cube' && (
        <div className="question-visual">
          <BoxDiagram length={length} width={width} height={height} missing={missingSlot || 'none'} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      <div className="options-grid">
        {options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === correctAnswer) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) {
            cls += ' selected';
          }
          const unit = typeof opt === 'number' ? ' cm' : '';
          return (
            <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
              {opt}{unit}
            </button>
          );
        })}
      </div>

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '1rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦉</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You got it! 🎉"
              : "Keep trying! You'll get it! 💪"
            : "Work backwards using the formula…"}
        </div>
      </div>
    </div>
  );
}
