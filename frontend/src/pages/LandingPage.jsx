import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Zap, Globe, FileText, TrendingUp, Users,
  ArrowRight, CheckCircle, AlertTriangle, XCircle
} from 'lucide-react'

// ─── Data ─────────────────────────────────────────────────────────

const features = [
  {
    icon: <Zap className="w-5 h-5" />,
    title: 'NLP Text Analysis',
    desc: 'Detects scam keywords, unrealistic salaries, and grammar anomalies in job descriptions.',
    color: '#818cf8',
  },
  {
    icon: <Globe className="w-5 h-5" />,
    title: 'Domain & Email Check',
    desc: 'Verifies email domain age, flags free providers, and detects company-domain mismatches.',
    color: '#34d399',
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: 'Company Verification',
    desc: 'Checks if the company has a real online presence and flags suspicious name patterns.',
    color: '#fbbf24',
  },
  {
    icon: <FileText className="w-5 h-5" />,
    title: 'Document Analysis',
    desc: 'Parses uploaded PDF offer letters for missing official info and payment demands.',
    color: '#f87171',
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    title: 'AI Scoring Engine',
    desc: 'Combines all signals with weighted logic into a final 0–100 scam probability score.',
    color: '#a78bfa',
  },
  {
    icon: <Users className="w-5 h-5" />,
    title: 'Crowd Reporting',
    desc: 'Report scams to protect the community and check if a company was reported before.',
    color: '#60a5fa',
  },
]

const examples = [
  {
    label: 'Scam',
    icon: <XCircle className="w-4 h-4" />,
    color: '#f87171',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(248,113,113,0.2)',
    score: 87,
    text: '"Urgent! Earn $5000/week. Pay $50 registration fee to start immediately!"',
    reasons: ['Registration fee demand', 'Unrealistic salary', 'Urgency tactic'],
  },
  {
    label: 'Suspicious',
    icon: <AlertTriangle className="w-4 h-4" />,
    color: '#fbbf24',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(251,191,36,0.2)',
    score: 52,
    text: '"Work from home. No experience needed. Flexible hours. Contact us on WhatsApp."',
    reasons: ['Free email domain', 'Vague role description', 'Informal contact method'],
  },
  {
    label: 'Legit',
    icon: <CheckCircle className="w-4 h-4" />,
    color: '#34d399',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(52,211,153,0.2)',
    score: 12,
    text: '"Software Engineer at Infosys. 3+ years React experience. Salary: ₹12–18 LPA."',
    reasons: ['Established company domain', 'Realistic salary', 'Clear role requirements'],
  },
]

const stats = [
  { value: '10M+', label: 'Jobs Analyzed' },
  { value: '94%',  label: 'Detection Accuracy' },
  { value: '250K+', label: 'Scams Prevented' },
  { value: '<3s',  label: 'Analysis Time' },
]

// ─── Component ────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="relative">
      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center
                           px-4 pt-28 pb-20 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full
                        bg-brand-600/10 blur-3xl pointer-events-none animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full
                        bg-purple-600/10 blur-3xl pointer-events-none animate-pulse-slow"
             style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                       glass border border-brand-500/30 text-xs font-semibold
                       text-brand-300 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            AI-Powered Job Fraud Detection
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight
                       tracking-tight mb-6"
          >
            Never Fall for a{' '}
            <span className="gradient-text-danger">Fake Job</span>{' '}
            <br className="hidden sm:block" />
            <span className="gradient-text">Again</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Instantly detect fraudulent job postings, fake companies, and scam emails
            using AI-powered NLP analysis, domain verification, and explainable scoring.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Link to="/analyze" id="hero-cta-btn" className="btn-primary text-base px-8 py-4 animate-glow">
              <Shield className="w-5 h-5" />
              Analyze a Job Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold
                         text-slate-400 hover:text-white glass border border-white/10
                         hover:border-white/20 transition-all duration-200 text-base"
            >
              How It Works
            </a>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-6 mt-12"
          >
            {stats.map((s, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-2xl font-black gradient-text">{s.value}</span>
                <span className="text-xs text-slate-500">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Example Cards ───────────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">See It In Action</h2>
            <p className="text-slate-400">Real-world examples of scam detection in action</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {examples.map((ex, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-5 card-hover"
                style={{ borderColor: ex.border }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2" style={{ color: ex.color }}>
                    {ex.icon}
                    <span className="text-sm font-bold">{ex.label}</span>
                  </div>
                  <span className="text-2xl font-black" style={{ color: ex.color }}>
                    {ex.score}%
                  </span>
                </div>

                {/* Bar */}
                <div className="progress-bar mb-4">
                  <div
                    className="progress-fill"
                    style={{ width: `${ex.score}%`, backgroundColor: ex.color }}
                  />
                </div>

                {/* Quote */}
                <p className="text-xs text-slate-400 italic mb-3 leading-relaxed">
                  {ex.text}
                </p>

                {/* Reasons */}
                <ul className="space-y-1.5">
                  {ex.reasons.map((r, j) => (
                    <li key={j} className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: ex.color }} />
                      {r}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">How JobGuard Works</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Six layers of AI analysis combine to give you a definitive answer in seconds.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass rounded-2xl p-6 card-hover"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}15`, color: f.color }}
                >
                  {f.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-strong rounded-3xl p-10 border border-brand-500/20"
          >
            <div className="w-16 h-16 rounded-2xl bg-brand-600/20 flex items-center justify-center
                            mx-auto mb-6 animate-glow">
              <Shield className="w-8 h-8 text-brand-400" />
            </div>
            <h2 className="text-3xl font-black text-white mb-4">
              Protect Yourself Today
            </h2>
            <p className="text-slate-400 mb-8 max-w-lg mx-auto">
              Paste any job offer and get a complete fraud analysis in under 3 seconds.
              Free, instant, and privacy-safe — no signup required.
            </p>
            <Link to="/analyze" id="bottom-cta-btn" className="btn-primary inline-flex text-base px-10 py-4">
              <Shield className="w-5 h-5" />
              Start Analyzing Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center">
        <p className="text-sm text-slate-600">
          © 2024 JobGuard · Built with AI to protect job seekers worldwide
        </p>
      </footer>
    </div>
  )
}
