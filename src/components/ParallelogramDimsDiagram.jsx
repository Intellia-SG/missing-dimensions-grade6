// src/components/ParallelogramDimsDiagram.jsx
export default function ParallelogramDimsDiagram({ base, height, missing = 'none', previewValue = null }) {
  const baseLabel = missing === 'base' ? (previewValue ?? '?') : base;
  const heightLabel = missing === 'height' ? (previewValue ?? '?') : height;

  return (
    <svg
      viewBox="0 0 280 236"
      className="shape-dims-diagram"
      role="img"
      aria-label={`Parallelogram with base ${baseLabel} centimeters and height ${heightLabel} centimeters`}
    >
      {/* Parallelogram outline */}
      <polygon points="84,34 244,34 204,174 44,174" fill="rgba(124,92,191,0.22)" stroke="#9C7FD8" strokeWidth="3.5" />

      {/* Dashed height guide */}
      <line x1="84" y1="34" x2="84" y2="174" stroke="#38BDF8" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="84" y="158" width="14" height="16" fill="none" stroke="#38BDF8" strokeWidth="2" />

      {/* Base label chip */}
      <g>
        <rect
          x="84" y="182" width="84" height="26" rx="13"
          fill={missing === 'base' ? '#FFF9C4' : '#FF8A50'}
          stroke={missing === 'base' ? '#FFB300' : '#E65C00'}
          strokeWidth="2.5" strokeDasharray={missing === 'base' ? '5 4' : 'none'}
        />
        <text x="126" y="200" textAnchor="middle" className="diagram-num-sm">{baseLabel} cm</text>
      </g>
      <text x="126" y="226" textAnchor="middle" className="diagram-label">Base</text>

      {/* Height label chip */}
      <g>
        <text x="42" y="84" textAnchor="middle" className="diagram-label">Height</text>
        <rect
          x="4" y="92" width="76" height="26" rx="13"
          fill={missing === 'height' ? '#FFF9C4' : '#4A90D9'}
          stroke={missing === 'height' ? '#FFB300' : '#2E5C8A'}
          strokeWidth="2.5" strokeDasharray={missing === 'height' ? '5 4' : 'none'}
        />
        <text x="42" y="110" textAnchor="middle" className="diagram-num-sm">{heightLabel} cm</text>
      </g>
    </svg>
  );
}
