const C = 210;

const round = (n: number) => Math.round(n * 100) / 100;

function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [round(C + r * Math.cos(a)), round(C + r * Math.sin(a))];
}

/** A four-point sparkle with curved sides. */
function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`;
}

const GLYPHS = 24;
const BAND_R = 174;

/** Ten points on a circle joined every third point: a ten-pointed star. */
const STAR_PATH =
  Array.from({ length: 10 }, (_, i) => polar(118, -90 + ((i * 3) % 10) * 36))
    .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
    .join(" ") + "Z";

/** Note heads resting on the staff ring: [angle, staff line radius]. */
const STAFF_NOTES: [number, number][] = [
  [-60, 138],
  [-40, 147],
  [-18, 141],
  [70, 150],
  [92, 135],
  [114, 144],
  [190, 153],
  [212, 141],
  [236, 147],
];

/**
 * The carol circle: a gilded ring of notes, sparkles and snowflakes around a
 * five-line music staff. The outer band and the staff turn slowly in opposite
 * directions (see realm.css).
 */
export function CarolSigil({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 420" className={`sigil ${className}`} aria-hidden="true">
      {/* outer frame and its eight diamonds */}
      <g className="sigil-frame">
        <circle cx={C} cy={C} r="194" fill="none" stroke="var(--gold)" strokeWidth="2" />
        <circle cx={C} cy={C} r="200" fill="none" stroke="var(--gold)" strokeOpacity="0.45" strokeWidth="0.8" />
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = polar(200, i * 45);
          return (
            <rect
              key={i}
              x={x - 5}
              y={y - 5}
              width="10"
              height="10"
              fill="var(--night)"
              stroke="var(--gold)"
              strokeWidth="1.6"
              transform={`rotate(${i * 45 + 45} ${x} ${y})`}
            />
          );
        })}
      </g>

      {/* glyph band */}
      <g className="sigil-band">
        <circle cx={C} cy={C} r="186" fill="none" stroke="var(--gold)" strokeOpacity="0.6" strokeWidth="1" />
        <circle cx={C} cy={C} r="162" fill="none" stroke="var(--gold)" strokeOpacity="0.6" strokeWidth="1" />
        {Array.from({ length: GLYPHS }, (_, i) => {
          const angle = (i * 360) / GLYPHS;
          const [x, y] = polar(BAND_R, angle);
          const kind = i % 3;
          if (kind === 0) return <path key={i} d={sparkle(x, y, 8)} fill="var(--gold-light)" />;
          if (kind === 1)
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${angle + 90})`} fill="var(--gold)">
                <ellipse cx="-2" cy="4" rx="4.2" ry="3" transform="rotate(-20 -2 4)" />
                <path d="M1.8 3.2 V-8 Q6.5 -6 7 -1.5" fill="none" stroke="var(--gold)" strokeWidth="1.6" />
              </g>
            );
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${angle})`}
              stroke="var(--frost)"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" />
            </g>
          );
        })}
      </g>

      {/* five-line staff ring with notes */}
      <g className="sigil-staff">
        {[135, 141, 147, 153, 159].map((r) => (
          <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="var(--gold)" strokeOpacity="0.32" strokeWidth="0.9" />
        ))}
        {STAFF_NOTES.map(([angle, r]) => {
          const [x, y] = polar(r, angle);
          return (
            <ellipse
              key={angle}
              cx={x}
              cy={y}
              rx="4"
              ry="2.8"
              fill="var(--gold-light)"
              transform={`rotate(${angle + 70} ${x} ${y})`}
            />
          );
        })}
      </g>

      {/* inner star */}
      <g className="sigil-core">
        <circle cx={C} cy={C} r="118" fill="none" stroke="var(--gold)" strokeOpacity="0.4" strokeDasharray="2 6" />
        <path d={STAR_PATH} fill="none" stroke="var(--gold)" strokeOpacity="0.38" strokeWidth="1" />
      </g>
    </svg>
  );
}
