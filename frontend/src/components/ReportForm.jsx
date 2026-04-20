import { useState } from 'react'
import { motion } from 'framer-motion'
import { Flag, Send, CheckCircle } from 'lucide-react'
import { reportScam } from '../api/client'
import toast from 'react-hot-toast'

/**
 * ReportForm — Crowd-sourced scam reporting widget.
 * Pre-fills company/email from last analysis if available.
 *
 * @param {string} [defaultCompany]
 * @param {string} [defaultEmail]
 */
export default function ReportForm({ defaultCompany = '', defaultEmail = '' }) {
  const [company, setCompany] = useState(defaultCompany)
  const [email,   setEmail]   = useState(defaultEmail)
  const [note,    setNote]    = useState('')
  const [loading, setLoading] = useState(false)
  const [done,    setDone]    = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!company && !email) {
      toast.error('Please provide at least a company name or email.')
      return
    }
    setLoading(true)
    try {
      await reportScam({ company_name: company, email, note })
      setDone(true)
      toast.success('Scam report submitted! Thank you for helping the community.')
    } catch (err) {
      toast.error(`Report failed: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-3 py-8"
      >
        <div className="w-14 h-14 rounded-full bg-safe-500/15 flex items-center justify-center">
          <CheckCircle className="w-7 h-7 text-safe-400" />
        </div>
        <p className="text-slate-300 font-medium">Report submitted!</p>
        <p className="text-sm text-slate-500 text-center">
          Your report helps protect other job seekers. Thank you.
        </p>
      </motion.div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" id="scam-report-form">
      <div className="flex items-center gap-2 mb-2">
        <Flag className="w-4 h-4 text-danger-400" />
        <h3 className="text-sm font-semibold text-slate-300">Report a Scam</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1.5" htmlFor="report-company">
            Company Name
          </label>
          <input
            id="report-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. GlobalHire Solutions"
            className="form-input"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1.5" htmlFor="report-email">
            Email Address
          </label>
          <input
            id="report-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. hr@fakeco.com"
            className="form-input"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-500 mb-1.5" htmlFor="report-note">
          Additional Notes (optional)
        </label>
        <textarea
          id="report-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Describe what happened..."
          className="form-input resize-none"
        />
      </div>

      <button
        id="report-submit-btn"
        type="submit"
        disabled={loading}
        className="btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        {loading ? 'Submitting...' : 'Submit Report'}
      </button>
    </form>
  )
}
