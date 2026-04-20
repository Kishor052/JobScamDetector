/**
 * api/client.js — Axios API wrapper.
 * All API calls go through this module.
 */

import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({
  baseURL: API_BASE,
  timeout: 60000, // 60s — WHOIS can be slow
})

// ─── Request interceptor ────────────────────────────────────────
client.interceptors.request.use((config) => {
  return config
})

// ─── Response interceptor ───────────────────────────────────────
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const msg =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unknown error occurred'
    return Promise.reject(new Error(msg))
  }
)

// ─── API calls ──────────────────────────────────────────────────

/**
 * Analyze a job posting.
 * @param {FormData} formData — includes job_description, company_name, email, offer_letter?
 */
export const analyzeJob = (formData) =>
  client.post('/analyze-job', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

/**
 * Check a standalone email domain.
 * @param {string} email
 */
export const checkDomain = (email) =>
  client.post('/check-domain', { email })

/**
 * Verify a company by name.
 * @param {string} company_name
 * @param {string} [email]
 */
export const verifyCompany = (company_name, email = '') =>
  client.post('/verify-company', { company_name, email })

/**
 * Submit a crowd-sourced scam report.
 */
export const reportScam = (data) =>
  client.post('/report-scam', data)

/**
 * Fetch analysis history (requires MongoDB).
 */
export const getHistory = (limit = 20) =>
  client.get(`/history?limit=${limit}`)

export default client
