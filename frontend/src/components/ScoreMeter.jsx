import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

/**
 * ScoreMeter — Animated SVG arc gauge.
 * Fills from 0 to `score` on mount.
 *
 * @param {number} score       — 0–100
 * @param {string} label       — Label below score
 * @param {string} classification — "Legit" | "Suspicious" | "Scam"
 * @param {number} size        — SVG width/height in px (default 220)
 */
export default function ScoreMeter({
  score = 0,
  label = 'Scam Probability',
  classification = 'Legit',
  size = 220,
}) {
  const strokeRef = useRef(null)

  // Arc geometry
  const cx       = size / 2
  const cy       = size / 2
  const radius   = (size / 2) - 20
  // We use a 240° arc (from 150° to 390°)
  const arcStart  = 150          // degrees
  const arcAngle  = 240          // total sweep
  const circumference = (arcAngle / 360) * 2 * Math.PI * radius

  // Colour based on classification
  const strokeColor =
    classification === 'Legit'      ? '#10b981' :
    classification === 'Suspicious' ? '#f59e0b' :
                                       '#ef4444'

  const glowColor =
    classification === 'Legit'      ? 'rgba(16, 185, 129, 0.4)' :
    classification === 'Suspicious' ? 'rgba(245, 158, 11, 0.4)' :
                                       'rgba(239, 68, 68, 0.4)'

  // Convert degrees to SVG path coords
  const polar = (deg) => {
    const rad = ((deg - 90) * Math.PI) / 180
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    }
  }

  const describeArc = (startDeg, endDeg) => {
    const s   = polar(startDeg)
    const e   = polar(endDeg)
    const lg  = endDeg - startDeg > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${lg} 1 ${e.x} ${e.y}`
  }

  const bgPath   = describeArc(arcStart, arcStart + arcAngle)
  const fillPath = describeArc(arcStart, arcStart + (score / 100) * arcAngle)

  // Score text colour
  const scoreClass =
    classification === 'Legit'      ? 'score-legit' :
    classification === 'Suspicious' ? 'score-suspicious' :
                                       'score-scam'

  const badgeClass =
    classification === 'Legit'      ? 'badge-legit' :
    classification === 'Suspicious' ? 'badge-suspicious' :
                                       'badge-scam'

  return (
    <div className="flex flex-col items-center gap-4">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <filter id="glow-filter">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <path
            d={bgPath}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={14}
            strokeLinecap="round"
          />

          {/* Animated fill */}
          <motion.path
            d={fillPath}
            fill="none"
            stroke={strokeColor}
            strokeWidth={14}
            strokeLinecap="round"
            filter="url(#glow-filter)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut', delay: 0.3 }}
          />

          {/* Score number */}
          <motion.text
            x={cx}
            y={cy - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={strokeColor}
            fontSize={size * 0.22}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
            filter="url(#glow-filter)"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            {Math.round(score)}
          </motion.text>

          {/* Sub-label */}
          <text
            x={cx}
            y={cy + size * 0.14}
            textAnchor="middle"
            fill="rgba(148,163,184,0.8)"
            fontSize={size * 0.065}
            fontFamily="Inter, sans-serif"
          >
            out of 100
          </text>
        </svg>
      </div>

      {/* Classification badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="flex flex-col items-center gap-2"
      >
        <span className={`text-xs uppercase tracking-widest text-slate-500`}>{label}</span>
        <span className={badgeClass}>{classification}</span>
      </motion.div>
    </div>
  )
}
