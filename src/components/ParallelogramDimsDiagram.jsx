// src/components/ParallelogramDimsDiagram.jsx
export default function ParallelogramDimsDiagram({ base, height, missing = 'none', previewValue = null }) {
  const baseLabel = missing === 'base' ? (previewValue ?? '?') : base;
  const heightLabel = missing === 'height' ? (previewValue ?? '?') : height;

  return (
    <svg
      viewBox="0 0 280 220"
      className="shape-dims-diagram"
      role="img"
      aria-label={`Parallelogram with base ${baseLabel} centimeters and height ${heightLabel} centimeters`}
    >
      {/* Parallelogram outline */}
      <polygon points="80,40 240,40 200,180 40,180" fill="rgba(124,92,191,0.18)" stroke="#7C5CBF" strokeWidth="4" />

      {/* Dashed height guide */}
      <line x1="80" y1="40" x2="80" y2="180" stroke="#4A90D9" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="72" y="172" width="16" height="16" fill="none" stroke="#4A90D9" strokeWidth="2" />

      {/* Base label chip */}
      <g>
        <rect
          x="80" y="188" width="80" height="28" rx="14"
          fill={missing === 'base' ? '#FFF9C4' : '#FF8A50'}
          stroke={missing === 'base' ? '#FFB300' : '#E65C00'}
          strokeWidth="3" strokeDasharray={missing === 'base' ? '5 4' : 'none'}
        />
        <text x="120" y="207" textAnchor="middle" className="diagram-num-sm">{baseLabel} cm</text>
      </g>
      <text x="140" y="16" textAnchor="middle" className="diagram-label">Base</text>

      {/* Height label chip */}
      <g>
        <rect
          x="0" y="96" width="80" height="28" rx="14"
          fill={missing === 'height' ? '#FFF9C4' : '#4A90D9'}
          stroke={missing === 'height' ? '#FFB300' : '#2E5C8A'}
          strokeWidth="3" strokeDasharray={missing === 'height' ? '5 4' : 'none'}
        />
        <text x="40" y="115" textAnchor="middle" className="diagram-num-sm">{heightLabel} cm</text>
      </g>
    </svg>
  );
}
