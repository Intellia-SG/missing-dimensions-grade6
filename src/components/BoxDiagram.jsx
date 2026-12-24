// src/components/BoxDiagram.jsx
export default function BoxDiagram({ length, width, height, missing = 'none', previewValue = null, cube = false }) {
  const val = (slot, real) => (missing === slot ? (previewValue ?? '?') : real);
  const lengthLabel = val('length', length);
  const widthLabel = val('width', width);
  const heightLabel = val('height', height);
  const sideLabel = val('side', length);

  const chip = (slot) => ({
    fill: missing === slot ? '#FFF9C4' : undefined,
    stroke: missing === slot ? '#FFB300' : undefined,
    dash: missing === slot ? '5 4' : 'none',
  });

  const L = cube ? chip('side') : chip('length');
  const W = cube ? chip('side') : chip('width');
  const H = cube ? chip('side') : chip('height');

  return (
    <svg
      viewBox="0 0 296 244"
      className="shape-dims-diagram"
      role="img"
      aria-label={cube
        ? `Cube with side ${sideLabel} centimeters`
        : `Box with length ${lengthLabel}, width ${widthLabel}, and height ${heightLabel} centimeters`}
    >
      {/* Back-top skewed face */}
      <polygon points="78,56 198,56 228,26 108,26" fill="rgba(156,127,216,0.25)" stroke="#9C7FD8" strokeWidth="3" />
      {/* Right skewed face */}
      <polygon points="198,56 228,26 228,146 198,176" fill="rgba(124,92,191,0.35)" stroke="#9C7FD8" strokeWidth="3" />
      {/* Front face */}
      <rect x="78" y="56" width="120" height="120" fill="rgba(255,193,7,0.16)" stroke="#FACC15" strokeWidth="3.5" />

      {/* Width label (front bottom edge) */}
      <g>
        <rect x={cube ? 98 : 96} y="186" width={cube ? 80 : 84} height="26" rx="13"
          fill={W.fill || '#4A90D9'} stroke={W.stroke || '#2E5C8A'} strokeWidth="2.5" strokeDasharray={W.dash} />
        <text x="138" y="204" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : widthLabel} cm</text>
      </g>
      {!cube && <text x="138" y="229" textAnchor="middle" className="diagram-label">Width</text>}

      {/* Height label (front left edge) */}
      <g>
        <text x="38" y="92" textAnchor="middle" className="diagram-label">{cube ? 'Side' : 'Height'}</text>
        <rect x="4" y="100" width="68" height="26" rx="13"
          fill={H.fill || '#FF8A50'} stroke={H.stroke || '#E65C00'} strokeWidth="2.5" strokeDasharray={H.dash} />
        <text x="38" y="118" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : heightLabel} cm</text>
      </g>

      {/* Length label (right depth edge) */}
      <g>
        <text x="248" y="80" textAnchor="middle" className="diagram-label">{cube ? 'Side' : 'Length'}</text>
        <rect x="210" y="88" width="76" height="26" rx="13"
          fill={L.fill || '#4ade80'} stroke={L.stroke || '#15803d'} strokeWidth="2.5" strokeDasharray={L.dash} />
        <text x="248" y="106" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : lengthLabel} cm</text>
      </g>

      {cube && <text x="138" y="229" textAnchor="middle" className="diagram-label">All sides equal</text>}
    </svg>
  );
}
