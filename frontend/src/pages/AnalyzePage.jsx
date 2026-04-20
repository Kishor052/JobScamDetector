import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Briefcase, Mail, Building2, ChevronRight, Loader2, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import FileUpload from '../components/FileUpload'
import { analyzeJob } from '../api/client'

// ─── Sample test data ─────────────────────────────────────────────
const SCAM_EXAMPLE = {
  job_description:
    'URGENT HIRING!!! Work from home and earn $5000 per week!! No experience needed.' +
    ' Registration fee of $50 required to activate your account. WhatsApp only: +1234567890.' +
    ' Send your bank details for direct deposit. Hurry — only 3 positions left!!!',
  company_name: 'GlobalHire Solutions 2024',
  email: 'hr@globalhiresolutions2024.com',
}

const LEGIT_EXAMPLE = {
  job_description:
    'We are hiring a Software Engineer to join our product team. Responsibilities include ' +
    'designing scalable backend services, writing clean code, and collaborating with design ' +
    'and product teams. Requirements: 3+ years of experience with Python or Node.js, ' +
    'familiarity with cloud infrastructure (AWS/GCP). Salary: ₹15–22 LPA. Apply at careers.company.com.',
  company_name: 'Infosys',
  email: 'careers@infosys.com',
}

export default function AnalyzePage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    job_description: '',
    company_name:    '',
    email:           '',
  })
  const [pdfFile,  setPdfFile]  = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [errors,   setErrors]   = useState({})

  // ── Validation ────────────────────────────────────────────────
  const validate = () => {
    const errs = {}
    if (!form.job_description.trim() || form.job_description.trim().length < 20)
      errs.job_description = 'Job description must be at least 20 characters.'
    if (!form.company_name.trim() || form.company_name.trim().length < 2)
      errs.company_name = 'Please enter the company name.'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = 'Please enter a valid email address.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix the form errors before submitting.')
      return
    }

    const formData = new FormData()
    formData.append('job_description', form.job_description.trim())
    formData.append('company_name',    form.company_name.trim())
    formData.append('email',           form.email.trim())
    if (pdfFile) formData.append('offer_letter', pdfFile)

    setLoading(true)
    const toastId = toast.loading('Analyzing job posting… (may take ~10s for domain checks)')

    try {
      const result = await analyzeJob(formData)
      toast.dismiss(toastId)
      toast.success('Analysis complete!')
      // Pass result via navigation state
      navigate('/result', { state: { result, input: form } })
    } catch (err) {
      toast.dismiss(toastId)
      toast.error(`Analysis failed: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  // ── Field change ──────────────────────────────────────────────
  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }))
  }

  // ── Load example ─────────────────────────────────────────────
  const loadExample = (data) => {
    setForm(data)
    setErrors({})
    setPdfFile(null)
    toast.success('Example data loaded!')
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="w-14 h-14 rounded-2xl bg-brand-600/20 flex items-center justify-center
                          mx-auto mb-4 animate-glow">
            <Shield className="w-7 h-7 text-brand-400" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Analyze a Job Posting</h1>
          <p className="text-slate-400">
            Fill in the details below and our AI will detect fraud signals in seconds.
          </p>
        </motion.div>

        {/* Example buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-2 mb-6"
        >
          <button
            id="load-scam-example"
            type="button"
            onClick={() => loadExample(SCAM_EXAMPLE)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl
                       text-sm font-medium border border-danger-500/30 text-danger-400
                       hover:bg-danger-500/10 transition-colors"
          >
            <Info className="w-4 h-4" /> Load Scam Example
          </button>
          <button
            id="load-legit-example"
            type="button"
            onClick={() => loadExample(LEGIT_EXAMPLE)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl
                       text-sm font-medium border border-safe-500/30 text-safe-400
                       hover:bg-safe-500/10 transition-colors"
          >
            <Info className="w-4 h-4" /> Load Legit Example
          </button>
        </motion.div>

        {/* Form */}
        <motion.form
          id="analyze-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-strong rounded-3xl p-6 sm:p-8 space-y-6"
        >
          {/* Job Description */}
          <div>
            <label htmlFor="job-desc" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
              <Briefcase className="w-4 h-4 text-brand-400" />
              Job Description <span className="text-danger-400">*</span>
            </label>
            <textarea
              id="job-desc"
              rows={6}
              value={form.job_description}
              onChange={set('job_description')}
              placeholder="Paste the full job description here…"
              className={`form-input resize-none ${errors.job_description ? 'border-danger-500/50' : ''}`}
            />
            {errors.job_description && (
              <p className="mt-1.5 text-xs text-danger-400">{errors.job_description}</p>
            )}
            <p className="mt-1 text-xs text-slate-600">
              {form.job_description.length} chars · Min 20 required
            </p>
          </div>

          {/* Company Name + Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="company-name" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Building2 className="w-4 h-4 text-brand-400" />
                Company Name <span className="text-danger-400">*</span>
              </label>
              <input
                id="company-name"
                type="text"
                value={form.company_name}
                onChange={set('company_name')}
                placeholder="e.g. GlobalHire Solutions"
                className={`form-input ${errors.company_name ? 'border-danger-500/50' : ''}`}
              />
              {errors.company_name && (
                <p className="mt-1.5 text-xs text-danger-400">{errors.company_name}</p>
              )}
            </div>
            <div>
              <label htmlFor="contact-email" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Mail className="w-4 h-4 text-brand-400" />
                Contact Email <span className="text-danger-400">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="e.g. hr@company.com"
                className={`form-input ${errors.email ? 'border-danger-500/50' : ''}`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-danger-400">{errors.email}</p>
              )}
            </div>
          </div>

          {/* PDF Upload */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
              Offer Letter PDF
              <span className="text-xs font-normal text-slate-600 ml-1">(optional)</span>
            </label>
            <FileUpload file={pdfFile} onChange={setPdfFile} />
          </div>

          {/* Submit */}
          <button
            id="analyze-submit-btn"
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-4 text-base
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Run Scam Detection
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-600">
            🔒 Analysis runs server-side. No data is stored without your permission.
          </p>
        </motion.form>
      </div>
    </div>
  )
}
