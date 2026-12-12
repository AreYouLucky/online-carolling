import { useId } from "react";

const CX = 120;
const CY = 125;

/** 10 alternating outer/inner points of a 5-point star, starting at the top. */
function starPoints(outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    const radius = i % 2 === 0 ? outer : inner;
    return [
      Math.round((CX + radius * Math.cos(angle)) * 100) / 100,
      Math.round((CY + radius * Math.sin(angle)) * 100) / 100,
    ] as const;
  });
}

const OUTER = starPoints(100, 44);
const INNER = starPoints(46, 20);
const toPath = (pts: readonly (readonly [number, number])[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") + "Z";

/**
 * A Filipino parol (star lantern): capiz-style panels, a hoop and two tassel tails.
 * Colours follow the active theme through CSS variables.
 */
export function Parol({ className = "" }: { className?: string }) {
  const id = useId();
  const fill = `${id}-fill`;
  const shine = `${id}-shine`;

  return (
    <svg
      viewBox="0 -70 240 400"
      className={`parol ${className}`}
      role="img"
      aria-label="A glowing parol, the Filipino Christmas star lantern"
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--primary), white 38%)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--primary)" }} />
          <stop offset="1" style={{ stopColor: "var(--primary-deep)" }} />
        </linearGradient>
        <radialGradient id={shine} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "#fff", stopOpacity: 0.95 }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--bulb), white 30%)" }} />
        </radialGradient>
      </defs>

      {/* cord */}
      <line x1={CX} y1={-70} x2={CX} y2={17} stroke="var(--wire)" strokeWidth="3" />

      {/* tails, behind the star */}
      <g className="parol-tails" fill="none" strokeLinecap="round">
        <path
          d="M104 170 C 92 215, 116 245, 98 285 S 104 315, 96 322"
          stroke="color-mix(in oklab, var(--primary), white 25%)"
          strokeWidth="7"
        />
        <path
          d="M136 170 C 148 215, 124 245, 142 285 S 136 315, 144 322"
          stroke="var(--accent)"
          strokeWidth="7"
        />
        <path d="M90 318 l-4 12 M96 322 l0 12 M102 318 l4 12" stroke="var(--primary-deep)" strokeWidth="3" />
        <path d="M138 318 l-4 12 M144 322 l0 12 M150 318 l4 12" stroke="var(--primary-deep)" strokeWidth="3" />
      </g>

      {/* hoop */}
      <circle cx={CX} cy={CY} r="108" fill="none" stroke="var(--accent)" strokeWidth="5" />
      <circle cx={CX} cy={CY} r="108" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 9" />

      {/* star body */}
      <path d={toPath(OUTER)} fill={`url(#${fill})`} stroke="var(--primary-deep)" strokeWidth="3" strokeLinejoin="round" />

      {/* capiz panel seams */}
      <g stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5">
        {OUTER.map(([x, y], i) => (
          <line key={i} x1={CX} y1={CY} x2={x} y2={y} strokeOpacity={i % 2 ? 0.25 : 0.55} />
        ))}
      </g>

      {/* glowing core */}
      <path d={toPath(INNER)} fill={`url(#${shine})`} />
      <circle cx={CX} cy={CY} r="7" fill="var(--accent)" />
    </svg>
  );
}
