// src/components/TriangleDimsDiagram.jsx
export default function TriangleDimsDiagram({ base, height, missing = 'none', previewValue = null }) {
  const baseLabel = missing === 'base' ? (previewValue ?? '?') : base;
  const heightLabel = missing === 'height' ? (previewValue ?? '?') : height;

  return (
    <svg
      viewBox="0 0 280 236"
      className="shape-dims-diagram"
      role="img"
      aria-label={`Triangle with base ${baseLabel} centimeters and height ${heightLabel} centimeters`}
    >
      {/* Triangle outline */}
      <polygon points="40,174 240,174 130,34" fill="rgba(250,204,21,0.18)" stroke="#FACC15" strokeWidth="3.5" />

      {/* Dashed perpendicular height guide */}
      <line x1="130" y1="34" x2="130" y2="174" stroke="#38BDF8" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="130" y="158" width="14" height="16" fill="none" stroke="#38BDF8" strokeWidth="2" />

      {/* Base label chip */}
      <g>
        <rect
          x="100" y="182" width="80" height="26" rx="13"
          fill={missing === 'base' ? '#FFF9C4' : '#FF8A50'}
          stroke={missing === 'base' ? '#FFB300' : '#E65C00'}
          strokeWidth="2.5" strokeDasharray={missing === 'base' ? '5 4' : 'none'}
        />
        <text x="140" y="200" textAnchor="middle" className="diagram-num-sm">{baseLabel} cm</text>
      </g>
      <text x="140" y="226" textAnchor="middle" className="diagram-label">Base</text>

      {/* Height label chip */}
      <g>
        <text x="192" y="84" textAnchor="middle" className="diagram-label">Height</text>
        <rect
          x="152" y="92" width="80" height="26" rx="13"
          fill={missing === 'height' ? '#FFF9C4' : '#4A90D9'}
          stroke={missing === 'height' ? '#FFB300' : '#2E5C8A'}
          strokeWidth="2.5" strokeDasharray={missing === 'height' ? '5 4' : 'none'}
        />
        <text x="192" y="110" textAnchor="middle" className="diagram-num-sm">{heightLabel} cm</text>
      </g>
    </svg>
  );
}
