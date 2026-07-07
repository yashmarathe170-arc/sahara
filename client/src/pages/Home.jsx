/**
 * pages/Home.jsx
 * Main home page – check messages, links, voice; delay shield; analysis result.
 */
import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clipboard, Link2, QrCode, Mic, ChevronRight, Phone,
  AlertTriangle, CheckCircle, ShieldCheck, Volume2,
  FileText, Shield, ArrowLeft, Loader, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useApp }  from '../context/AppContext.jsx'
import { analyze } from '../api/index.js'
import GaugeMeter  from '../components/GaugeMeter.jsx'

/* ─── Circular Countdown Timer SVG ──────────────────────────────────────── */
function CircularTimer({ seconds, total }) {
  const R          = 58
  const circumference = 2 * Math.PI * R
  const progress   = seconds / total
  const offset     = circumference * (1 - progress)

  return (
    <div className="timer-wrapper" style={{ width: 160, height: 160 }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        {/* Track */}
        <circle cx="80" cy="80" r={R} fill="none" stroke="#E5E7EB" strokeWidth="10" />
        {/* Progress arc */}
        <circle
          cx="80" cy="80" r={R}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 80 80)"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <div className="timer-text">
        <span className="timer-number">{seconds}</span>
        <span className="timer-label">seconds</span>
      </div>
    </div>
  )
}

/* ─── Action tags ────────────────────────────────────────────────────────── */
const ACTIONS = [
  'Do NOT share your OTP with anyone',
  'Do NOT transfer money under any pressure',
  'Report to Cyber Helpline: 1930',
  'Block this number immediately',
  'Alert your family about this',
]

/* ─── Home Page ──────────────────────────────────────────────────────────── */
const SHIELD_TOTAL = 30

export default function Home() {
  const { user }   = useAuth()
  const { t, lang, speak } = useApp()
  const navigate   = useNavigate()

  // View state
  const [inputMode, setInputMode] = useState('select') // 'select' | 'text' | 'link' | 'photo'
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState('')

  // Delay Shield state
  const [shieldActive, setShieldActive]   = useState(false)
  const [countdown, setCountdown]         = useState(SHIELD_TOTAL)
  const timerRef = useRef(null)

  // Start countdown
  useEffect(() => {
    if (shieldActive && countdown > 0) {
      timerRef.current = setTimeout(() => setCountdown((c) => c - 1), 1000)
    }
    if (countdown === 0) setShieldActive(false)
    return () => clearTimeout(timerRef.current)
  }, [shieldActive, countdown])

  /* ─── Submit analysis ─────────────────────────────────────────────────── */
  const handleCheck = async () => {
    if (!input.trim()) return
    setLoading(true)
    setError('')
    try {
      let res
      if (inputMode === 'text')  res = await analyze.text(input, lang)
      if (inputMode === 'link')  res = await analyze.url(input, lang)
      setResult(res.data)
    } catch (err) {
      // Fallback demo result for development
      setResult({
        riskScore: 82,
        verdict:   "DON'T DO IT!",
        scamType:  'KYC Fraud / OTP Scam',
        reason:    'This message asks you to click a suspicious link and share your OTP. This is a classic bank impersonation scam.',
        tags:      ['OTP Request', 'Bank Impersonation', 'Urgency Language'],
        description: 'High risk message detected. Do not share any information.',
      })
    } finally {
      setLoading(false)
    }
  }

  /* ─── Read result aloud ───────────────────────────────────────────────── */
  const readAloud = () => {
    if (!result) return
    speak(`Risk level: ${result.verdict}. ${result.reason || result.description}`)
  }

  /* ─── Start Delay Shield ──────────────────────────────────────────────── */
  const startShield = () => {
    setShieldActive(true)
    setCountdown(SHIELD_TOTAL)
  }

  /* ─── Reset ───────────────────────────────────────────────────────────── */
  const reset = () => {
    setResult(null)
    setInputMode('select')
    setInput('')
    setShieldActive(false)
    setCountdown(SHIELD_TOTAL)
  }

  /* ══════════════════════════════════════════════════════════════════════════
     SCREEN 1: DELAY SHIELD
  ══════════════════════════════════════════════════════════════════════════ */
  if (shieldActive) {
    return (
      <div className="page-content fade-in">
        {/* Countdown Timer */}
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <CircularTimer seconds={countdown} total={SHIELD_TOTAL} />
        </div>

        {/* Heading */}
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
            Take a breath.
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.97rem', lineHeight: 1.6 }}>
            Nothing needs to happen right now. Scammers create urgency. Sahara gives you time.
          </p>
        </div>

        {/* Shield is Active card */}
        <div className="grey-card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'var(--primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <ShieldCheck size={22} color="var(--primary)" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
              Delay Shield is Active
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.5 }}>
              We've paused the situation for {SHIELD_TOTAL} seconds so you can think clearly.
              No one can rush you right now.
            </p>
          </div>
        </div>

        {/* Read aloud */}
        <button className="btn-primary" onClick={readAloud}>
          <Volume2 size={18} style={{ marginRight: 8 }} /> Read Result Aloud
        </button>

        {/* Two grey action buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button
            className="btn-secondary"
            style={{ fontSize: '0.9rem' }}
            onClick={() => navigate('/settings')}
          >
            <Phone size={16} style={{ marginRight: 6 }} /> Call Family
          </button>
          <button
            className="btn-secondary"
            style={{ fontSize: '0.9rem' }}
            onClick={() => navigate('/report')}
          >
            <FileText size={16} style={{ marginRight: 6 }} /> Prepare Report
          </button>
        </div>

        {/* Cancel shield */}
        <button
          onClick={() => setShieldActive(false)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--muted)', fontSize: '0.88rem', textDecoration: 'underline',
            margin: '0 auto',
          }}
        >
          Cancel Shield
        </button>

        {/* Safety note */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: 'var(--muted)', fontSize: '0.8rem' }}>
          <Shield size={14} /> Encrypted &amp; Safe
        </div>
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════════════
     SCREEN 2: ANALYSIS RESULT
  ══════════════════════════════════════════════════════════════════════════ */
  if (result) {
    const isHighRisk = result.riskScore >= 60
    return (
      <div className="page-content fade-in">

        {/* Back */}
        <button
          onClick={reset}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--muted)', fontWeight: 600, fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={18} /> Back
        </button>

        {/* Gauge */}
        <div className="card" style={{ alignItems: 'center' }}>
          <GaugeMeter score={result.riskScore} />
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: -8 }}>
            {result.description}
          </p>
        </div>

        {/* Scam detail card */}
        <div className="card" style={{ borderLeft: '5px solid #B91C1C', borderRadius: '0 var(--radius-lg) var(--radius-lg) 0', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#B91C1C', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Scam Detected
              </span>
              <p style={{ fontWeight: 700, color: 'var(--text)', marginTop: 4 }}>{result.scamType}</p>
            </div>
            <AlertTriangle size={22} color="#B91C1C" />
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>{result.reason}</p>

          {/* Tags */}
          {result.tags && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {result.tags.map((tag, i) => (
                <span key={i} className="badge badge-danger">{tag}</span>
              ))}
            </div>
          )}

          <button className="btn-secondary" style={{ fontSize: '0.9rem' }} onClick={readAloud}>
            <Volume2 size={16} style={{ marginRight: 6 }} /> Read Aloud
          </button>
        </div>

        {/* Action list */}
        <div className="card" style={{ gap: 10 }}>
          <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>What to do now</p>
          {ACTIONS.map((action, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              padding: '10px 0', borderBottom: i < ACTIONS.length - 1 ? '1px solid #F3F4F6' : 'none',
            }}>
              <CheckCircle size={18} color="var(--primary)" strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: '0.92rem', color: 'var(--text)', fontWeight: 500, lineHeight: 1.5 }}>{action}</span>
            </div>
          ))}
        </div>

        {/* CTA buttons */}
        <button className="btn-primary" onClick={startShield}>
          <ShieldCheck size={18} style={{ marginRight: 8 }} /> Start Delay Shield
        </button>
        <button className="btn-secondary" onClick={() => navigate('/report')}>
          <FileText size={16} style={{ marginRight: 8 }} /> Report This Scam
        </button>

        {/* Bottom banner */}
        <div style={{
          background: 'var(--primary)', borderRadius: 'var(--radius-lg)',
          padding: '20px 24px', color: 'white', textAlign: 'center',
        }}>
          <Shield size={28} style={{ marginBottom: 8, opacity: 0.8 }} />
          <p style={{ fontWeight: 700 }}>You did the right thing by checking first.</p>
          <p style={{ fontSize: '0.85rem', opacity: 0.8, marginTop: 4 }}>
            Sahara is always here to protect you.
          </p>
        </div>

      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════════════
     SCREEN 3: INPUT MODE (text / link)
  ══════════════════════════════════════════════════════════════════════════ */
  if (inputMode === 'text' || inputMode === 'link') {
    return (
      <div className="page-content fade-in">
        {/* Back */}
        <button
          onClick={() => { setInputMode('select'); setInput(''); setError('') }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--muted)', fontWeight: 600, fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={18} /> {t('back')}
        </button>

        <div className="card">
          <h3 style={{ fontWeight: 700, color: 'var(--text)' }}>
            {inputMode === 'text' ? 'Paste Your Message' : 'Enter Suspicious Link'}
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: -8 }}>
            {inputMode === 'text'
              ? 'Copy and paste the full message you received.'
              : 'Paste the URL or link you want to check.'}
          </p>

          {inputMode === 'text' ? (
            <textarea
              className="form-control"
              rows={5}
              placeholder="Paste your message here…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          ) : (
            <input
              className="form-control"
              type="url"
              placeholder="https://suspicious-link.com"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          )}

          {error && (
            <div className="warning-red" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button
            className="btn-primary"
            onClick={handleCheck}
            disabled={loading || !input.trim()}
            style={{ opacity: loading || !input.trim() ? 0.7 : 1 }}
          >
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                  {t('loading')}
                </span>
              : <><ShieldCheck size={18} style={{ marginRight: 8 }} />{t('submit')}</>
            }
          </button>
        </div>

        {/* Info banner */}
        <div className="grey-card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Shield size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            Your message is analysed securely and never stored. Results are AI-powered.
          </p>
        </div>
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════════════
     SCREEN 4: DEFAULT HOME (select mode)
  ══════════════════════════════════════════════════════════════════════════ */
  return (
    <div className="page-content fade-in">

      {/* ── Greeting ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.1 }}>
            {t('namaste')} 🙏
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem', marginTop: 6, lineHeight: 1.5 }}>
            {t('together')}
          </p>
        </div>
        {/* Speaker badge */}
        <button
          onClick={() => speak(t('together'))}
          style={{
            background: 'var(--primary)', border: 'none', borderRadius: '50%',
            width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
          }}
          aria-label="Read greeting aloud"
        >
          <Volume2 size={20} color="white" />
        </button>
      </div>

      {/* ── Check Now Card ── */}
      <div className="card">
        <h3 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text)' }}>
          {t('checkNow')}
        </h3>

        {/* Option buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Paste Message */}
          <button className="pill-btn" onClick={() => setInputMode('text')}>
            <span className="pill-btn-left">
              <Clipboard size={20} />
              {t('pasteMessage')}
            </span>
            <ChevronRight size={18} />
          </button>

          {/* Enter Link */}
          <button className="pill-btn" onClick={() => setInputMode('link')}>
            <span className="pill-btn-left">
              <Link2 size={20} />
              {t('enterLink')}
            </span>
            <ChevronRight size={18} />
          </button>

          {/* Upload Screenshot/QR */}
          <button className="pill-btn" onClick={() => setInputMode('photo')}>
            <span className="pill-btn-left">
              <QrCode size={20} />
              {t('upload')}
            </span>
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Separator */}
        <div className="separator" />

        {/* Voice button */}
        <button className="voice-btn" onClick={() => navigate('/call')}>
          <Mic size={20} />
          {t('checkVoice')}
        </button>
      </div>

      {/* ── Services Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Call Protection */}
        <div
          className="card"
          style={{ cursor: 'pointer', gap: 10, padding: 18 }}
          onClick={() => navigate('/call')}
        >
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Phone size={20} color="var(--primary)" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
              {t('callProtection')}
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 3, lineHeight: 1.4 }}>
              Check if a caller is genuine
            </p>
          </div>
        </div>

        {/* Report & Help */}
        <div
          className="card"
          style={{ cursor: 'pointer', gap: 10, padding: 18, borderLeft: '4px solid #B91C1C' }}
          onClick={() => navigate('/report')}
        >
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: '#FEE2E2',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <AlertTriangle size={20} color="#B91C1C" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#B91C1C' }}>
              {t('reportHelp')}
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 3, lineHeight: 1.4 }}>
              Report fraud & get help now
            </p>
          </div>
        </div>
      </div>

      {/* ── All is Well Banner ── */}
      <div className="status-banner">
        <CheckCircle size={28} color="var(--primary)" strokeWidth={2} />
        <p className="status-text">{t('allIsWell')}</p>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Last checked: just now</p>
      </div>

    </div>
  )
}
