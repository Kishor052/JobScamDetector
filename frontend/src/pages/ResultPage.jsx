import { useLocation, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  Shield, ArrowLeft, MessageSquareWarning, RotateCcw,
  Brain, Globe, Building2, FileText, Lightbulb
} from 'lucide-react'

import ScoreMeter  from '../components/ScoreMeter'
import ScoreCard   from '../components/ScoreCard'
import ExplainCard from '../components/ExplainCard'
import ReportForm  from '../components/ReportForm'

// ─── Score card config ────────────────────────────────────────────

const CARD_CONFIG = [
  {
    key:   'nlp_score',
    title: 'Text Analysis (NLP)',
    icon:  <Brain className="w-4 h-4" />,
    desc:  'Keyword matching, salary detection, grammar heuristics',
  },
  {
    key:   'domain_score',
    title: 'Email Domain',
    icon:  <Globe className="w-4 h-4" />,
    desc:  'Domain age, free provider detection, company mismatch',
  },
  {
    key:   'company_score',
    title: 'Company Verification',
    icon:  <Building2 className="w-4 h-4" />,
    desc:  'Website reachability, name pattern analysis',
  },
  {
    key:   'document_score',
    title: 'Document Analysis',
    icon:  <FileText className="w-4 h-4" />,
    desc:  'PDF offer letter audit',
  },
]

export default function ResultPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { result, input } = location.state || {}

  const [showReport, setShowReport] = useState(false)

  // Redirect if no result
  useEffect(() => {
    if (!result) navigate('/analyze', { replace: true })
  }, [result, navigate])

  if (!result) return null

  const { final_score, classification, nlp_score, domain_score,
          company_score, document_score, summary_reasons,
          ml_prediction, ml_confidence } = result

  const scoreCards = CARD_CONFIG.map((c) => ({
    ...c,
    data: result[c.key],
  })).filter((c) => c.data != null)

  return (
    <div className="min-h-screen pt-24 pb-24 px-4">
      <div className="max-w-5xl mx-auto">

        {/* ── Back button ──────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Link
            to="/analyze"
            id="back-to-analyze"
            className="inline-flex items-center gap-2 text-sm text-slate-500
                       hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Analysis
          </Link>
        </motion.div>

        {/* ── Page title ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-black text-white mb-1">Analysis Results</h1>
          <p className="text-slate-500 text-sm">
            {input?.company_name && `${input.company_name} · `}
            {input?.email}
          </p>
        </motion.div>

        {/* ── Main grid ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left: Score meter ──────────────────────────────── */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="glass-strong rounded-3xl p-8 flex flex-col items-center gap-4"
            >
              <ScoreMeter
                score={final_score}
                classification={classification}
                label="Scam Probability"
                size={210}
              />

              {/* ML prediction badge */}
              {ml_prediction && ml_prediction !== 'unknown' && (
                <div className="w-full glass rounded-xl p-3 text-center">
                  <p className="text-xs text-slate-500 mb-1">ML Model Prediction</p>
                  <p className="text-sm font-bold" style={{
                    color: ml_prediction === 'scam' ? '#f87171' : '#34d399'
                  }}>
                    {ml_prediction.toUpperCase()}
                    {ml_confidence && (
                      <span className="text-slate-500 font-normal ml-2">
                        ({(ml_confidence * 100).toFixed(0)}% confidence)
                      </span>
                    )}
                  </p>
                </div>
              )}

              {/* Input summary */}
              <div className="w-full space-y-2">
                {[
                  { label: 'Company', value: input?.company_name },
                  { label: 'Email',   value: input?.email },
                ].filter(x => x.value).map((item) => (
                  <div key={item.label} className="flex items-start gap-2 text-xs">
                    <span className="text-slate-600 w-14 shrink-0">{item.label}:</span>
                    <span className="text-slate-400 break-all">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="w-full space-y-2 pt-2">
                <Link
                  to="/analyze"
                  id="analyze-another-btn"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                             border border-white/10 text-sm text-slate-400 hover:text-white
                             hover:border-white/20 transition-all"
                >
                  <RotateCcw className="w-4 h-4" /> Analyze Another
                </Link>
                <button
                  id="report-scam-btn"
                  onClick={() => setShowReport((v) => !v)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                             border border-danger-500/20 text-sm text-danger-400
                             hover:bg-danger-500/10 transition-all"
                >
                  <MessageSquareWarning className="w-4 h-4" />
                  {showReport ? 'Hide Report Form' : 'Report as Scam'}
                </button>
              </div>
            </motion.div>

            {/* Report form */}
            {showReport && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-5 mt-4"
              >
                <ReportForm
                  defaultCompany={input?.company_name || ''}
                  defaultEmail={input?.email || ''}
                />
              </motion.div>
            )}
          </div>

          {/* ── Right: Sub-scores + Explanations ──────────────── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Sub-score cards grid */}
            <div>
              <h2 className="text-base font-semibold text-slate-400 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-400" />
                Score Breakdown
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {scoreCards.map((card, i) => (
                  <ScoreCard
                    key={card.key}
                    title={card.title}
                    score={card.data.score}
                    reasons={card.data.reasons}
                    icon={card.icon}
                    delay={i * 0.1}
                  />
                ))}
              </div>
            </div>

            {/* Explainable AI reasons */}
            <div className="glass rounded-2xl p-5">
              <h2 className="text-base font-semibold text-slate-400 mb-4 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-brand-400" />
                Explainable AI — Why this score?
              </h2>
              <div className="space-y-2.5">
                {summary_reasons?.map((reason, i) => (
                  <ExplainCard key={i} reason={reason} index={i} />
                ))}
              </div>
            </div>

            {/* Weighted formula display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="glass rounded-2xl p-5"
            >
              <h2 className="text-sm font-semibold text-slate-500 mb-3">
                Scoring Formula
              </h2>
              <div className="flex flex-wrap gap-2 items-center text-sm font-mono text-slate-400">
                <span className="text-brand-400">Final</span>
                <span>=</span>
                <span className="glass px-2 py-1 rounded-lg text-xs">
                  0.35 × NLP ({Math.round(nlp_score?.score ?? 0)})
                </span>
                <span>+</span>
                <span className="glass px-2 py-1 rounded-lg text-xs">
                  0.25 × Domain ({Math.round(domain_score?.score ?? 0)})
                </span>
                <span>+</span>
                <span className="glass px-2 py-1 rounded-lg text-xs">
                  0.25 × Company ({Math.round(company_score?.score ?? 0)})
                </span>
                {document_score && (
                  <>
                    <span>+</span>
                    <span className="glass px-2 py-1 rounded-lg text-xs">
                      0.15 × Doc ({Math.round(document_score?.score ?? 0)})
                    </span>
                  </>
                )}
                <span>=</span>
                <span
                  className="text-lg font-black"
                  style={{
                    color: classification === 'Legit' ? '#34d399' :
                           classification === 'Suspicious' ? '#fbbf24' : '#f87171'
                  }}
                >
                  {Math.round(final_score)}
                </span>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  )
}
