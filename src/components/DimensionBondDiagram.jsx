// src/components/DimensionBondDiagram.jsx
// "Fact-family" bond diagram — a fixed top result (Area / Perimeter /
// Volume) branches down to 1-3 dimension legs (Side, or Length + Width,
// or Length + Width + Height). Same visual language as the reference
// module's angle-sum bond (top total node + branch lines to leg nodes),
// generalised from "always sums to 180°" to "always multiplies/divides
// to this result" — the core Missing Dimensions idea: work backwards.

const LEG_COLOURS = [
  { fill: '#4A90D9', stroke: '#2E5C8A' },
  { fill: '#9C7FD8', stroke: '#6A4C93' },
  { fill: '#FF8A50', stroke: '#E65C00' },
];

export default function DimensionBondDiagram({
  topLabel = 'Area',
  topValue,
  topUnit = 'cm²',
  legs = [],            // [{ slot, label, value, unit }]
  missing = 'none',
  previewValue = null,
  animated = false,
}) {
  const n = legs.length || 1;
  const spacing = n === 1 ? 0 : n === 2 ? 90 : 80;
  const startX = 140 - ((n - 1) * spacing) / 2;

  const isMissing = (slot) => missing === slot;
  const display = (leg) => {
    if (!isMissing(leg.slot)) return `${leg.value}${leg.unit ? ' ' + leg.unit : ''}`;
    return previewValue != null ? `${previewValue}${leg.unit ? ' ' + leg.unit : ''}` : '?';
  };

  const fillFor = (slot) => (isMissing(slot) ? '#FFF9C4' : undefined);
  const strokeFor = (slot) => (isMissing(slot) ? '#FFB300' : undefined);
  const dashFor = (slot) => (isMissing(slot) ? '6 4' : 'none');

  // Long numbers (e.g. "117 cm²", "1024 cm³") don't fit the default font
  // size inside a fixed-radius circle — shrink proportionally so the text
  // always stays inside its node instead of overflowing the ring.
  const fontSizeFor = (text) => {
    const len = String(text).length;
    if (len <= 5) return undefined; // default CSS size
    if (len <= 7) return '0.86em';
    return '0.72em';
  };
  const topText = `${topValue}${topUnit}`;

  return (
    <svg
      viewBox="0 0 280 260"
      className={`dimension-bond-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`${topLabel} bond diagram: ${topValue}${topUnit} splits into ${legs.map((l) => l.label).join(', ')}`}
    >
      {/* Branch lines, top node to each leg */}
      {legs.map((leg, i) => (
        <line
          key={`line-${leg.slot}`}
          x1="140" y1="90"
          x2={startX + i * spacing} y2="163"
          stroke="#9B8AC4" strokeWidth="3"
        />
      ))}

      {/* Fixed top result — never the missing slot */}
      <circle cx="140" cy="50" r="42" fill="#FFD54F" stroke="#FF8F00" strokeWidth="3" />
      <text x="140" y="57" textAnchor="middle" className="diagram-num" style={{ fontSize: fontSizeFor(topText) }}>{topText}</text>
      <text x="140" y="16" textAnchor="middle" className="diagram-label">{topLabel}</text>

      {/* Dimension legs */}
      {legs.map((leg, i) => {
        const colour = LEG_COLOURS[i % LEG_COLOURS.length];
        const cx = startX + i * spacing;
        const legText = display(leg);
        return (
          <g key={leg.slot}>
            <circle
              cx={cx} cy="197" r="34"
              fill={fillFor(leg.slot) || colour.fill}
              stroke={strokeFor(leg.slot) || colour.stroke}
              strokeWidth="3" strokeDasharray={dashFor(leg.slot)}
            />
            <text x={cx} y="204" textAnchor="middle" className="diagram-num" style={{ fontSize: fontSizeFor(legText) }}>
              {legText}
            </text>
            <text x={cx} y="248" textAnchor="middle" className="diagram-label">
              {leg.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
