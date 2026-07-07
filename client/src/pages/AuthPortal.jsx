/**
 * pages/AuthPortal.jsx
 * Login / Register portal with toggle between modes.
 */
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Shield, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const BENEFITS = [
  'Instant fraud detection for messages & links',
  'Voice-based call protection',
  'Family alert system',
  'Learn safety in your language',
]

export default function AuthPortal() {
  const navigate                  = useNavigate()
  const [searchParams]            = useSearchParams()
  const { login, register, isLoggedIn } = useAuth()

  const [mode, setMode]           = useState(searchParams.get('mode') === 'register' ? 'register' : 'login')
  const [name, setName]           = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [showPwd, setShowPwd]     = useState(false)
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn) navigate('/', { replace: true })
  }, [isLoggedIn])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        if (!name.trim()) { setError('Please enter your name.'); setLoading(false); return }
        await register(name, email, password)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 80px)', alignItems: 'stretch' }}>

      {/* ── Left Brand Panel ───────────────────────────────────────────────── */}
      <div style={{
        display: 'none',       // hidden on mobile; shown via media query simulation below
        flex: 1,
        background: 'var(--primary)',
        borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
        padding: '48px 36px',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
        color: 'white',
      }}
        className="auth-left-panel"
      >
        <div>
          <Shield size={48} color="rgba(255,255,255,0.9)" />
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 16 }}>Sahara</h1>
          <p style={{ opacity: 0.8, marginTop: 8, lineHeight: 1.6 }}>
            Together, every click is safer.
          </p>
        </div>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {BENEFITS.map((b, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <CheckCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: '0.93rem', opacity: 0.9, lineHeight: 1.5 }}>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Right Form Panel ───────────────────────────────────────────────── */}
      <div className="page-content fade-in" style={{ flex: 1, justifyContent: 'center' }}>

        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
          <div style={{
            width: 48, height: 48,
            background: 'var(--primary)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={26} color="white" strokeWidth={1.8} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>Sahara</span>
        </div>

        {/* Mode toggle pills */}
        <div style={{
          display: 'flex', background: '#F3F4F6', borderRadius: 40,
          padding: 4, gap: 4,
        }}>
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError('') }}
              style={{
                flex: 1, padding: '10px 0', border: 'none', borderRadius: 40,
                fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem',
                cursor: 'pointer',
                background: mode === m ? 'var(--primary)' : 'transparent',
                color: mode === m ? 'white' : 'var(--muted)',
                transition: 'all 0.2s',
              }}
            >
              {m === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Form card */}
        <div className="card">
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text)' }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginTop: 4 }}>
              {mode === 'login'
                ? 'Log in to access your Sahara shield.'
                : 'Join Sahara and stay protected online.'}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="warning-red" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Name (register only) */}
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  className="form-control"
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>
                Email Address
              </label>
              <input
                className="form-control"
                type="email"
                placeholder="yourname@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-control"
                  type={showPwd ? 'text' : 'password'}
                  placeholder={mode === 'register' ? 'Min. 8 characters' : 'Your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)',
                    display: 'flex', alignItems: 'center',
                  }}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              className="btn-primary"
              type="submit"
              disabled={loading}
              style={{ marginTop: 4, opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                    {mode === 'login' ? 'Logging in…' : 'Creating account…'}
                  </span>
                : (mode === 'login' ? 'Log In' : 'Create Account')
              }
            </button>
          </form>

          {/* Switch mode */}
          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--muted)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '0.88rem' }}
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>

        {/* Benefits shown on mobile */}
        <div className="grey-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>Why Sahara?</p>
          {BENEFITS.map((b, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <CheckCircle size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5 }}>{b}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
