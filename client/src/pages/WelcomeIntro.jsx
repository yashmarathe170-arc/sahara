/**
 * pages/WelcomeIntro.jsx
 * Landing page for non-authenticated visitors.
 */
import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield, CheckCircle, Phone, Users, BookOpen, ChevronRight
} from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const FEATURES = [
  { icon: CheckCircle, text: 'Check messages & links for fraud instantly' },
  { icon: Phone,       text: 'Call protection against impersonators'      },
  { icon: Users,       text: 'Family alerts if something looks suspicious' },
  { icon: BookOpen,    text: 'Learn safety through simple stories & quizzes' },
]

export default function WelcomeIntro() {
  const navigate = useNavigate()
  const { t }    = useApp()

  return (
    <div className="page-content fade-in" style={{ alignItems: 'center', textAlign: 'center', paddingTop: 16 }}>

      {/* ── Shield icon ── */}
      <div style={{
        width: 90, height: 90,
        background: 'var(--primary)',
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto',
        boxShadow: '0 8px 28px rgba(0,94,78,0.25)',
      }}>
        <Shield size={46} color="white" strokeWidth={1.8} />
      </div>

      {/* ── Headline ── */}
      <div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1, marginBottom: 10 }}>
          Sahara
        </h1>
        <p style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
          {t('together')}
        </p>
        <p style={{ fontSize: '0.95rem', color: 'var(--muted)', maxWidth: 320, margin: '0 auto', lineHeight: 1.6 }}>
          AI-powered protection against cyber fraud, designed especially for seniors and their families.
        </p>
      </div>

      {/* ── CTA Buttons ── */}
      <div style={{ width: '100%', maxWidth: 340, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button className="btn-primary" onClick={() => navigate('/auth?mode=register')}>
          {t('getStarted')} &nbsp; →
        </button>
        <button className="btn-secondary" onClick={() => navigate('/auth?mode=login')}>
          {t('login')}
        </button>
      </div>

      {/* ── Feature list ── */}
      <div className="card" style={{ width: '100%', maxWidth: 420, gap: 14 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', textAlign: 'left' }}>
          What Sahara protects you from
        </h3>
        {FEATURES.map(({ icon: Icon, text }, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, textAlign: 'left' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--primary-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Icon size={18} color="var(--primary)" strokeWidth={2.2} />
            </div>
            <p style={{ fontSize: '0.93rem', color: 'var(--text)', fontWeight: 500, lineHeight: 1.5, paddingTop: 6 }}>
              {text}
            </p>
          </div>
        ))}
      </div>

      {/* ── Bottom banner ── */}
      <div style={{
        width: '100%', maxWidth: 420,
        background: 'var(--primary)',
        borderRadius: 'var(--radius-lg)',
        padding: '28px 24px',
        color: 'white',
        textAlign: 'center',
      }}>
        <Shield size={38} color="rgba(255,255,255,0.7)" style={{ marginBottom: 12 }} />
        <p style={{ fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.5 }}>
          Protecting elders across India, one click at a time.
        </p>
        <p style={{ fontSize: '0.85rem', opacity: 0.8, marginTop: 6 }}>
          Trusted by families in 12+ states
        </p>
        <button
          className="voice-btn"
          style={{ marginTop: 20 }}
          onClick={() => navigate('/auth?mode=register')}
        >
          Join Sahara Today <ChevronRight size={18} />
        </button>
      </div>

    </div>
  )
}
