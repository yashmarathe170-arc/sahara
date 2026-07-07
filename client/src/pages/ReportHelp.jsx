/**
 * pages/ReportHelp.jsx
 * Report & Help page: emergency call, family alert, auto-draft, evidence collected.
 */
import React, { useState, useEffect } from 'react'
import {
  Shield, Phone, ExternalLink, CheckCircle, Eye,
  Camera, MessageSquare, Copy, Check, AlertTriangle
} from 'lucide-react'
import { useAuth }    from '../context/AuthContext.jsx'
import { useApp }     from '../context/AppContext.jsx'
import { report as reportApi, contacts } from '../api/index.js'

/* ─── Draft template ─────────────────────────────────────────────────────── */
const DRAFT_TEMPLATE = `To,
The Cyber Crime Helpline / Nodal Officer

Subject: Report of Cyber Fraud

Sir/Madam,

I am writing to report a cyber fraud that occurred on [DATE]. I received a suspicious [message/call/link] that attempted to [describe what happened].

Key details:
• Type of fraud: OTP/KYC Scam
• Medium: WhatsApp message / Phone call
• Amount at risk: ₹[AMOUNT] (if any)
• Approximate time: [TIME]

I have NOT shared any OTP or transferred any money. I am reporting this immediately so appropriate action can be taken.

Evidence attached: Screenshot, SMS log

Please take immediate action.

Yours sincerely,
[Your Name]
[Your Phone Number]`

/* ─── Mock evidence ──────────────────────────────────────────────────────── */
const EVIDENCE = [
  { icon: Camera,       name: 'Screenshot_Fraud_Link.png',  type: 'Image' },
  { icon: MessageSquare, name: 'SMS_Log_9872.txt',           type: 'Text'  },
]

/* ─── Mock family alert ──────────────────────────────────────────────────── */
const FAMILY_ALERT = { name: 'Priya', relationship: 'Daughter', status: 'Active Now' }

/* ─── ReportHelp Page ─────────────────────────────────────────────────────── */
export default function ReportHelp() {
  const { user }     = useAuth()
  const { speak }    = useApp()

  const [draft,       setDraft]       = useState(DRAFT_TEMPLATE)
  const [copied,      setCopied]      = useState(false)
  const [familyAlert, setFamilyAlert] = useState(FAMILY_ALERT)
  const [generating,  setGenerating]  = useState(false)

  // Fetch real data
  useEffect(() => {
    // Try to get a real family contact to show as alerted
    contacts.getAll().then((res) => {
      const list = res.data?.contacts || res.data || []
      if (list.length > 0) {
        setFamilyAlert({ ...list[0], status: 'Active Now' })
      }
    }).catch(() => {})

    // Try to get/generate a report draft
    setGenerating(true)
    reportApi.generate('latest').then((res) => {
      if (res.data?.draft) setDraft(res.data.draft)
    }).catch(() => {}).finally(() => setGenerating(false))
  }, [])

  const handleCopy = () => {
    navigator.clipboard.writeText(draft).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="page-content fade-in">

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', paddingTop: 8 }}>
        {/* Shield badge */}
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'var(--primary-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
        }}>
          <Shield size={32} color="var(--primary)" strokeWidth={1.8} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 }}>
          Help is here.<br />You're not alone.
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 10, lineHeight: 1.6, maxWidth: 320, margin: '12px auto 0' }}>
          If you've been targeted by a scam, take action immediately. Sahara will guide you.
        </p>
      </div>

      {/* ── Emergency CTA buttons ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <a
          href="tel:1930"
          className="btn-red-solid"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            textDecoration: 'none', boxShadow: '0 4px 16px rgba(153,27,27,0.25)',
          }}
          onClick={() => speak('Calling 1930, the national cyber crime helpline.')}
        >
          <Phone size={20} fill="white" /> Call 1930 – Cyber Helpline
        </a>

        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            textDecoration: 'none',
          }}
        >
          <ExternalLink size={18} /> Open Cybercrime Portal
        </a>
      </div>

      {/* ── Family Alerted ── */}
      <div className="card" style={{ borderLeft: '4px solid var(--primary)', borderRadius: '0 var(--radius-lg) var(--radius-lg) 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary)' }}>Family Alerted</p>
          <span className="badge badge-safe" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#166534', display: 'inline-block' }} />
            {familyAlert.status}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Avatar */}
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: '1.2rem', flexShrink: 0,
          }}>
            {(familyAlert.name?.[0] || 'F').toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, color: 'var(--text)' }}>{familyAlert.name}</p>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{familyAlert.relationship}</p>
          </div>
          <a
            href={`tel:${familyAlert.phone}`}
            style={{
              background: 'var(--primary)', borderRadius: 24,
              padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
              color: 'white', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none',
            }}
          >
            <Phone size={14} /> Call Now
          </a>
        </div>

        <div className="warning-yellow" style={{ fontSize: '0.85rem', color: '#92400E', fontWeight: 500, lineHeight: 1.5 }}>
          <AlertTriangle size={14} style={{ marginRight: 6, display: 'inline', verticalAlign: 'middle' }} />
          {familyAlert.name} has been notified that you may need help. They are on standby.
        </div>
      </div>

      {/* ── Auto-generated Draft ── */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Auto-generated Draft</p>
          <button
            onClick={handleCopy}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: copied ? '#DCFCE7' : 'var(--grey-card)',
              border: 'none', borderRadius: 24,
              padding: '6px 14px', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif', fontWeight: 700,
              fontSize: '0.82rem',
              color: copied ? '#166534' : 'var(--primary)',
              transition: 'all 0.2s',
            }}
          >
            {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Text</>}
          </button>
        </div>

        {generating ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="spinner" />
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 12 }}>Generating complaint draft…</p>
          </div>
        ) : (
          <div className="grey-card" style={{ padding: 16 }}>
            <textarea
              className="form-control"
              rows={12}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={{ background: 'transparent', border: 'none', resize: 'none', padding: 0, fontSize: '0.82rem', lineHeight: 1.7 }}
            />
          </div>
        )}

        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.5 }}>
          Edit the draft above with your specific details, then copy and submit on the cybercrime portal.
        </p>
      </div>

      {/* ── Evidence Collected ── */}
      <div className="card">
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Evidence Collected</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: -8 }}>
          Files automatically gathered by Sahara for your report:
        </p>

        {EVIDENCE.map((item, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            background: 'var(--grey-card)', borderRadius: 'var(--radius-sm)',
            padding: '12px 16px',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: 'var(--primary-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <item.icon size={20} color="var(--primary)" strokeWidth={2} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.name}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.type} file</p>
            </div>
            <button
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--primary)', display: 'flex', alignItems: 'center',
              }}
              aria-label="View file"
            >
              <Eye size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* ── Bottom Banner ── */}
      <div style={{
        background: 'var(--primary)',
        borderRadius: 'var(--radius-lg)',
        padding: '28px 24px',
        textAlign: 'center',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative shield */}
        <Shield
          size={80}
          style={{ position: 'absolute', right: -16, bottom: -16, opacity: 0.08 }}
          strokeWidth={1}
        />
        <CheckCircle size={36} color="rgba(255,255,255,0.8)" style={{ marginBottom: 12 }} />
        <p style={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.4, marginBottom: 8 }}>
          You've done the right thing.
        </p>
        <p style={{ fontSize: '0.88rem', opacity: 0.85, lineHeight: 1.6 }}>
          Reporting is the first step to recovery. Sahara is with you every step of the way.
        </p>
      </div>

    </div>
  )
}
