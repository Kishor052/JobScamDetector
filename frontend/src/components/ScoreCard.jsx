import { motion } from 'framer-motion'

/**
 * ScoreCard — displays a sub-score with a progress bar and reasons.
 *
 * @param {string}   title
 * @param {number}   score      — 0–100 (higher = riskier)
 * @param {string[]} reasons
 * @param {ReactNode} icon
 * @param {number}   delay      — animation delay
 */
export default function ScoreCard({ title, score, reasons = [], icon, delay = 0 }) {
  // Colour thresholds
  const color =
    score < 30 ? '#10b981' :
    score < 60 ? '#f59e0b' :
                 '#ef4444'

  const bgColor =
    score < 30 ? 'rgba(16, 185, 129, 0.08)' :
    score < 60 ? 'rgba(245, 158, 11, 0.08)' :
                 'rgba(239, 68, 68, 0.08)'

  const label =
    score < 30 ? 'Low Risk' :
    score < 60 ? 'Medium Risk' :
                 'High Risk'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass rounded-2xl p-5 card-hover"
      style={{ borderColor: `${color}20` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{ background: bgColor }}
          >
            {icon}
          </div>
          <span className="text-sm font-semibold text-slate-300">{title}</span>
        </div>
        <div className="text-right">
          <span className="text-xl font-bold" style={{ color }}>
            {Math.round(score)}
          </span>
          <span className="text-slate-600 text-xs">/100</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar mb-3">
        <motion.div
          className="progress-fill"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: delay + 0.2 }}
        />
      </div>

      {/* Risk label */}
      <div
        className="text-xs font-medium mb-3 px-2 py-0.5 rounded-full inline-block"
        style={{ color, background: bgColor }}
      >
        {label}
      </div>

      {/* Reasons */}
      {reasons.length > 0 && (
        <ul className="space-y-1.5 mt-3">
          {reasons.slice(0, 3).map((reason, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <span className="mt-0.5 shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: color }} />
              {reason}
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  )
}
