// src/components/BoxDiagram.jsx
// Pseudo-3D rectangular prism drawn with two offset rectangles (front face
// + top/side skew) connected by edges — the classic flat-illustration trick
// for showing a 3D box in 2D. Labels length, width, and height; the missing
// dimension is highlighted the same way as every other diagram in the
// module (dashed gold outline + "?" placeholder).

export default function BoxDiagram({ length, width, height, missing = 'none', previewValue = null, cube = false }) {
  const val = (slot, real) => (missing === slot ? (previewValue ?? '?') : real);
  const lengthLabel = val('length', length);
  const widthLabel = val('width', width);
  const heightLabel = val('height', height);
  const sideLabel = val('side', length); // used when cube=true (all 3 slots share "side")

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
      viewBox="0 0 280 240"
      className="shape-dims-diagram"
      role="img"
      aria-label={cube
        ? `Cube with side ${sideLabel} centimeters`
        : `Box with length ${lengthLabel}, width ${widthLabel}, and height ${heightLabel} centimeters`}
    >
      {/* Back-top skewed face */}
      <polygon points="70,60 190,60 220,30 100,30" fill="rgba(156,127,216,0.25)" stroke="#7C5CBF" strokeWidth="3" />
      {/* Right skewed face */}
      <polygon points="190,60 220,30 220,150 190,180" fill="rgba(124,92,191,0.35)" stroke="#7C5CBF" strokeWidth="3" />
      {/* Front face */}
      <rect x="70" y="60" width="120" height="120" fill="rgba(255,193,7,0.15)" stroke="#FFC107" strokeWidth="4" />

      {/* Width label (front bottom edge) */}
      <g>
        <rect x={cube ? 90 : 88} y="192" width={cube ? 80 : 84} height="26" rx="13"
          fill={W.fill || '#4A90D9'} stroke={W.stroke || '#2E5C8A'} strokeWidth="3" strokeDasharray={W.dash} />
        <text x="130" y="210" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : widthLabel} cm</text>
      </g>
      {!cube && <text x="130" y="14" textAnchor="middle" className="diagram-label">Width</text>}

      {/* Height label (front left edge) */}
      <g>
        <rect x="6" y="107" width="66" height="26" rx="13"
          fill={H.fill || '#FF8A50'} stroke={H.stroke || '#E65C00'} strokeWidth="3" strokeDasharray={H.dash} />
        <text x="39" y="125" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : heightLabel} cm</text>
      </g>
      {!cube && <text x="39" y="90" textAnchor="middle" className="diagram-label">Height</text>}

      {/* Length label (top skew edge) */}
      <g>
        <rect x="195" y="88" width="72" height="26" rx="13"
          fill={L.fill || '#4caf50'} stroke={L.stroke || '#2e7d32'} strokeWidth="3" strokeDasharray={L.dash} />
        <text x="231" y="106" textAnchor="middle" className="diagram-num-sm">{cube ? sideLabel : lengthLabel} cm</text>
      </g>
      {!cube && <text x="231" y="200" textAnchor="middle" className="diagram-label">Length</text>}

      {cube && <text x="140" y="230" textAnchor="middle" className="diagram-label">All sides equal</text>}
    </svg>
  );
}
