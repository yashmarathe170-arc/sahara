/**
 * components/GaugeMeter.jsx
 * Semi-circular SVG gauge showing risk score 0-100.
 * Three coloured arc segments: safe (teal), warning (yellow), danger (red).
 * Rotating black needle based on score prop.
 */
import React from 'react'

/* ─── Helper: polar to cartesian ──────────────────────────────────────────── */
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

/* ─── Helper: describe an SVG arc path ────────────────────────────────────── */
function arcPath(cx, cy, r, startAngle, endAngle) {
  const s   = polarToCartesian(cx, cy, r, startAngle)
  const e   = polarToCartesian(cx, cy, r, endAngle)
  const large = endAngle - startAngle > 180 ? 1 : 0
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
}

/* ─── Gauge config ─────────────────────────────────────────────────────────── */
const CX = 100
const CY = 100
const R  = 80
// Arc spans from -180° to 0° (left half-circle → right half-circle)
const START_ANGLE = 180
const END_ANGLE   = 360   // equates to 0° / top, mapped as a half-circle

// Score 0→100 maps to angle 180°→360°
function scoreToAngle(score) {
  return START_ANGLE + (Math.min(100, Math.max(0, score)) / 100) * 180
}

// Needle: a line from center to tip
function needleCoords(angleDeg) {
  const tip = polarToCartesian(CX, CY, R - 8, angleDeg)
  return { x2: tip.x, y2: tip.y }
}

/* ─── Verdict labels ───────────────────────────────────────────────────────── */
function getVerdict(score) {
  if (score <= 30) return { label: 'LOOKS SAFE',    color: '#005E4E' }
  if (score <= 60) return { label: 'BE CAREFUL',    color: '#D97706' }
  return               { label: "DON'T DO IT!",    color: '#B91C1C' }
}

/* ─── Component ────────────────────────────────────────────────────────────── */
export default function GaugeMeter({ score = 0 }) {
  const needleAngle  = scoreToAngle(score)
  const { x2, y2 }  = needleCoords(needleAngle)
  const verdict      = getVerdict(score)

  return (
    <div className="gauge-wrapper" aria-label={`Risk score: ${score}`}>
      <svg
        width="200"
        height="130"
        viewBox="0 0 200 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Track (grey background arc) */}
        <path
          d={arcPath(CX, CY, R, 180, 360)}
          stroke="#E5E7EB"
          strokeWidth="18"
          strokeLinecap="round"
          fill="none"
        />

        {/* Safe segment: 0–33  → 180°–240° */}
        <path
          d={arcPath(CX, CY, R, 180, 240)}
          stroke="#005E4E"
          strokeWidth="18"
          strokeLinecap="butt"
          fill="none"
        />

        {/* Warning segment: 33–66 → 240°–300° */}
        <path
          d={arcPath(CX, CY, R, 240, 300)}
          stroke="#FBBF24"
          strokeWidth="18"
          strokeLinecap="butt"
          fill="none"
        />

        {/* Danger segment: 66–100 → 300°–360° */}
        <path
          d={arcPath(CX, CY, R, 300, 360)}
          stroke="#B91C1C"
          strokeWidth="18"
          strokeLinecap="butt"
          fill="none"
        />

        {/* Score labels */}
        <text x="18"  y="108" fontSize="9" fill="#5F6B73" fontFamily="Outfit, sans-serif">Safe</text>
        <text x="88"  y="20"  fontSize="9" fill="#5F6B73" fontFamily="Outfit, sans-serif" textAnchor="middle">Medium</text>
        <text x="164" y="108" fontSize="9" fill="#5F6B73" fontFamily="Outfit, sans-serif">Risk</text>

        {/* Needle */}
        <line
          x1={CX}
          y1={CY}
          x2={x2}
          y2={y2}
          stroke="#0B3930"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transformOrigin: `${CX}px ${CY}px`, transition: 'all 0.8s ease' }}
        />

        {/* Center pivot dot */}
        <circle cx={CX} cy={CY} r="6" fill="#0B3930" />
        <circle cx={CX} cy={CY} r="3" fill="white" />

        {/* Score text */}
        <text
          x={CX}
          y={CY + 26}
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill={verdict.color}
          fontFamily="Outfit, sans-serif"
        >
          {score}
        </text>
      </svg>

      {/* Verdict text below gauge */}
      <div
        style={{
          textAlign: 'center',
          marginTop: '-8px',
          fontWeight: 800,
          fontSize: '1.15rem',
          color: verdict.color,
          letterSpacing: '0.04em',
        }}
      >
        {verdict.label}
      </div>
    </div>
  )
}
