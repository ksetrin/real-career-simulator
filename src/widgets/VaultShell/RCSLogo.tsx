const PITCH = 3;
const DOT   = 2;
const GAP   = 5;
const COLS  = 5;
const ROWS  = 7;
const LW    = COLS * PITCH; // 15
const LH    = ROWS * PITCH; // 21
const W     = 3 * LW + 2 * GAP; // 55
const H     = LH; // 21

const R = [
  [1,1,1,1,0],
  [1,0,0,0,1],
  [1,0,0,0,1],
  [1,1,1,1,0],
  [1,0,1,0,0],
  [1,0,0,1,0],
  [1,0,0,0,1],
];
const C = [
  [0,1,1,1,0],
  [1,0,0,0,1],
  [1,0,0,0,0],
  [1,0,0,0,0],
  [1,0,0,0,0],
  [1,0,0,0,1],
  [0,1,1,1,0],
];
const S = [
  [0,1,1,1,0],
  [1,0,0,0,1],
  [1,0,0,0,0],
  [0,1,1,1,0],
  [0,0,0,0,1],
  [1,0,0,0,1],
  [0,1,1,1,0],
];

function dots(pattern: number[][], ox: number) {
  return pattern.flatMap((row, r) =>
    row.map((on, c) =>
      on ? <rect key={`${r}-${c}`} x={ox + c * PITCH} y={r * PITCH} width={DOT} height={DOT} rx={0.4} /> : null
    )
  );
}

export const RCSLogo = () => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    style={{ height: 15, width: 'auto', display: 'block', flexShrink: 0 }}
    aria-label="RCS"
  >
    <defs>
      <filter id="rcs-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="1.8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g fill="var(--amber)" filter="url(#rcs-glow)">
      {dots(R, 0)}
      {dots(C, LW + GAP)}
      {dots(S, 2 * (LW + GAP))}
    </g>
  </svg>
);
