/**
 * api/index.js
 * Axios instance + all API helper functions for Sahara client.
 */
import axios from 'axios'

// ─── Axios Instance ─────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5002',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sahara_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Auth ────────────────────────────────────────────────────────────────────
export const auth = {
  /**
   * Register a new user.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   */
  register: (name, email, password) =>
    api.post('/api/auth/register', { name, email, password }),

  /**
   * Log in with email + password.
   * @param {string} email
   * @param {string} password
   */
  login: (email, password) =>
    api.post('/api/auth/login', { email, password }),

  /**
   * Fetch the currently authenticated user.
   */
  getMe: () => api.get('/api/auth/me'),
}

// ─── Analyze ─────────────────────────────────────────────────────────────────
export const analyze = {
  /**
   * Analyse a text message for fraud.
   * @param {string} text  – The message content
   * @param {string} lang  – 'en' | 'hi'
   */
  text: (text, lang = 'en') =>
    api.post('/api/analyze/text', { text, lang }),

  /**
   * Analyse a URL for fraud / phishing.
   * @param {string} url
   * @param {string} lang
   */
  url: (url, lang = 'en') =>
    api.post('/api/analyze/url', { url, lang }),

  /**
   * Analyse call flags for fraud.
   * @param {string[]} flags  – Checked flags from the checklist
   * @param {string}   lang
   */
  call: (flags, lang = 'en') =>
    api.post('/api/analyze/call', { flags, lang }),
}

// ─── Contacts ────────────────────────────────────────────────────────────────
export const contacts = {
  /** Get all family contacts for the current user. */
  getAll: () => api.get('/api/contacts'),

  /**
   * Add a new family contact.
   * @param {{ name: string, relationship: string, phone: string }} data
   */
  add: (data) => api.post('/api/contacts', data),

  /**
   * Remove a family contact by ID.
   * @param {string} id
   */
  remove: (id) => api.delete(`/api/contacts/${id}`),
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboard = {
  /** Get summary stats for the dashboard. */
  getSummary: () => api.get('/api/dashboard/summary'),

  /** Get recent incident history. */
  getIncidents: () => api.get('/api/dashboard/incidents'),
}

// ─── Learn ───────────────────────────────────────────────────────────────────
export const learn = {
  /** Get today's safety stories. */
  getStories: () => api.get('/api/learn/stories'),

  /** Get current quiz questions. */
  getQuiz: () => api.get('/api/learn/quiz'),

  /**
   * Submit an answer for a quiz question.
   * @param {string} questionId
   * @param {string} option  – The selected option text
   */
  submitAnswer: (questionId, option) =>
    api.post('/api/learn/quiz/submit', { questionId, option }),
}

// ─── Report ──────────────────────────────────────────────────────────────────
export const report = {
  /**
   * Generate a formal complaint report for an incident.
   * @param {string} incidentId
   */
  generate: (incidentId) =>
    api.post('/api/report/generate', { incidentId }),
}

// ─── Bank ────────────────────────────────────────────────────────────────────
export const bank = {
  /**
   * Look up the verified helpline number for a bank.
   * @param {string} bankName
   */
  lookup: (bankName) => api.get(`/api/bank/lookup?bank_name=${encodeURIComponent(bankName)}`),
}

// ─── Settings ────────────────────────────────────────────────────────────────
export const settings = {
  /** Fetch the user's app settings. */
  get: () => api.get('/api/settings'),

  /**
   * Save the user's app settings.
   * @param {{ lang: string, fontSize: string, voiceEnabled: boolean }} data
   */
  save: (data) => api.post('/api/settings', data),
}

export default api
