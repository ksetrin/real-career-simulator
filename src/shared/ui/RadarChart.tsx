interface RadarDataPoint {
  label: string;
  value: number; // 0–1
}

interface Props {
  points: RadarDataPoint[];
  size?: number;
}

export const RadarChart = ({ points, size = 280 }: Props) => {
  if (points.length < 3) return null;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.33;
  const labelR = r * 1.32;
  const n = points.length;

  const getXY = (i: number, scale: number) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + r * scale * Math.cos(angle), y: cy + r * scale * Math.sin(angle) };
  };

  const toPolyStr = (scale: number) =>
    points.map((_, i) => { const p = getXY(i, scale); return `${p.x},${p.y}`; }).join(' ');

  const dataPolyStr = points.map((pt, i) => {
    const p = getXY(i, Math.max(0.02, pt.value));
    return `${p.x},${p.y}`;
  }).join(' ');

  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      {/* Background rings */}
      {rings.map(scale => (
        <polygon
          key={scale}
          points={toPolyStr(scale)}
          fill={scale === 1 ? 'none' : 'rgba(241,245,249,0.5)'}
          stroke="#e2e8f0"
          strokeWidth={scale === 1 ? 1.5 : 1}
        />
      ))}
      {/* Ring % labels */}
      {[0.25, 0.5, 0.75].map(scale => {
        const p = getXY(0, scale);
        return (
          <text key={scale} x={p.x + 3} y={p.y - 3} fill="#94a3b8" fontSize="6" textAnchor="start">
            {scale * 100}%
          </text>
        );
      })}
      {/* Axes */}
      {points.map((_, i) => {
        const outer = getXY(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#e2e8f0" strokeWidth="1" />;
      })}
      {/* Data fill */}
      <polygon points={dataPolyStr} fill="rgba(99,102,241,0.15)" stroke="#6366f1" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Data dots */}
      {points.map((pt, i) => {
        const p = getXY(i, Math.max(0.02, pt.value));
        return <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#6366f1" />;
      })}
      {/* Labels */}
      {points.map((pt, i) => {
        const lp = { x: cx + labelR * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2), y: cy + labelR * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2) };
        return (
          <text
            key={i}
            x={lp.x}
            y={lp.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#475569"
            fontSize="7"
            fontWeight="600"
            fontFamily="ui-monospace, monospace"
          >
            {pt.label}
          </text>
        );
      })}
    </svg>
  );
};
