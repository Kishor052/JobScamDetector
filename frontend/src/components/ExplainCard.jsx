import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react'

/**
 * ExplainCard — Renders a single explainable AI reason with an icon.
 *
 * @param {string} reason     — Full reason string (may be prefixed with [Source])
 * @param {number} index      — For staggered animation
 */
export default function ExplainCard({ reason, index = 0 }) {
  // Detect severity from keywords
  const isPositive = reason.includes('✅') || reason.toLowerCase().includes('legitimate') || reason.toLowerCase().includes('appears')
  const isDanger   = reason.includes('🚨') || reason.toLowerCase().includes('scam') || reason.toLowerCase().includes('high')
  const isWarning  = reason.includes('⚠️') || reason.toLowerCase().includes('caution') || reason.toLowerCase().includes('suspicious')

  const Icon  = isDanger ? XCircle : isWarning ? AlertTriangle : isPositive ? CheckCircle : Info
  const color = isDanger ? '#f87171' : isWarning ? '#fbbf24' : isPositive ? '#34d399' : '#818cf8'
  const bg    = isDanger ? 'rgba(248,113,113,0.08)' : isWarning ? 'rgba(251,191,36,0.08)' : isPositive ? 'rgba(52,211,153,0.08)' : 'rgba(129,140,248,0.08)'

  // Extract [Source] tag if present
  const sourceMatch = reason.match(/^\[([^\]]+)\]\s*(.+)/)
  const source = sourceMatch ? sourceMatch[1] : null
  const text   = sourceMatch ? sourceMatch[2] : reason

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="flex items-start gap-3 p-3 rounded-xl"
      style={{ background: bg, border: `1px solid ${color}20` }}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color }} />
      <div className="min-w-0">
        {source && (
          <span
            className="text-xs font-semibold uppercase tracking-wide mr-2 px-1.5 py-0.5 rounded"
            style={{ color, background: `${color}20` }}
          >
            {source}
          </span>
        )}
        <span className="text-sm text-slate-300">{text}</span>
      </div>
    </motion.div>
  )
}
