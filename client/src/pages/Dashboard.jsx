/**
 * pages/Dashboard.jsx
 * User dashboard: services grid, progress, recent checks, family contacts.
 */
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck, FileWarning, Users, GraduationCap,
  ChevronRight, Phone, MessageSquare, CheckCircle, AlertTriangle,
  Link2, Clipboard,
} from 'lucide-react'
import { useAuth }     from '../context/AuthContext.jsx'
import { dashboard, contacts } from '../api/index.js'

/* ─── Mock Data (fallback if API not yet running) ───────────────────────── */
const MOCK_INCIDENTS = [
  { id: 1, type: 'text',  title: 'KYC Fraud Message',          time: '2 hours ago',  risk: 'danger' },
  { id: 2, type: 'url',   title: 'Phishing Link Detected',     time: 'Yesterday',    risk: 'danger' },
  { id: 3, type: 'text',  title: 'Legitimate Bank SMS',        time: '2 days ago',   risk: 'safe'   },
  { id: 4, type: 'call',  title: 'Call verification passed',   time: '3 days ago',   risk: 'safe'   },
]

const MOCK_CONTACTS = [
  { _id: '1', name: 'Priya',  relationship: 'Daughter', phone: '+91 98765 43210' },
  { _id: '2', name: 'Arjun',  relationship: 'Son',      phone: '+91 87654 32109' },
]

/* ─── Risk badge helper ─────────────────────────────────────────────────── */
function RiskBadge({ risk }) {
  if (risk === 'safe')   return <span className="badge badge-safe">SAFE</span>
  if (risk === 'warning') return <span className="badge badge-warning">WARNING</span>
  return <span className="badge badge-danger">DANGER</span>
}

/* ─── Incident icon helper ──────────────────────────────────────────────── */
function IncidentIcon({ type, risk }) {
  const bg    = risk === 'safe' ? '#DCFCE7' : '#FEE2E2'
  const color = risk === 'safe' ? '#166534' : '#B91C1C'
  const Icon  = type === 'url' ? Link2 : type === 'call' ? Phone : Clipboard
  return (
    <div className="check-icon" style={{ background: bg }}>
      <Icon size={18} color={color} strokeWidth={2.2} />
    </div>
  )
}

/* ─── Dashboard Component ────────────────────────────────────────────────── */
export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [incidents, setIncidents] = useState(MOCK_INCIDENTS)
  const [familyList, setFamilyList] = useState(MOCK_CONTACTS)
  const [progress,  setProgress]  = useState(65)
  const [loading,   setLoading]   = useState(false)

  // Fetch real data from API
  useEffect(() => {
    setLoading(true)
    Promise.all([
      dashboard.getIncidents().catch(() => null),
      contacts.getAll().catch(() => null),
      dashboard.getSummary().catch(() => null),
    ]).then(([incRes, ctRes, sumRes]) => {
      if (incRes?.data?.incidents?.length)   setIncidents(incRes.data.incidents)
      if (ctRes?.data?.contacts?.length)     setFamilyList(ctRes.data.contacts)
      if (sumRes?.data?.progress != null)    setProgress(sumRes.data.progress)
    }).finally(() => setLoading(false))
  }, [])

  const userName   = user?.name?.split(' ')[0] || 'Dad'
  const userInitial = (user?.name?.[0] || 'D').toUpperCase()

  return (
    <div className="page-content fade-in">

      {/* ── Greeting ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', fontWeight: 600 }}>Good morning 🌤</p>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', marginTop: 2 }}>
            Hello, {userName}
          </h2>
        </div>
        {/* Avatar circle */}
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          background: 'var(--primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 800, fontSize: '1.2rem',
          flexShrink: 0,
        }}>
          {userInitial}
        </div>
      </div>

      {/* ── 2×2 Services Grid ── */}
      <div className="services-grid">
        {/* Check Now – teal */}
        <button className="service-tile tile-teal" onClick={() => navigate('/')}>
          <div className="tile-icon"><ShieldCheck size={20} color="white" strokeWidth={2} /></div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Check Now</p>
            <p style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: 2 }}>Scan a message</p>
          </div>
        </button>

        {/* Report Issue – yellow */}
        <button className="service-tile tile-yellow" onClick={() => navigate('/report')}>
          <div className="tile-icon" style={{ background: 'rgba(0,0,0,0.1)' }}>
            <FileWarning size={20} color="#1a1a1a" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Report Issue</p>
            <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: 2 }}>Get help fast</p>
          </div>
        </button>

        {/* Call Family – grey */}
        <button className="service-tile tile-grey" onClick={() => navigate('/settings')}>
          <div className="tile-icon" style={{ background: 'rgba(0,94,78,0.1)' }}>
            <Users size={20} color="var(--primary)" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary)' }}>Call Family</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>Reach loved ones</p>
          </div>
        </button>

        {/* Learn Safety – red */}
        <button className="service-tile tile-red" onClick={() => navigate('/learn')}>
          <div className="tile-icon"><GraduationCap size={20} color="white" strokeWidth={2} /></div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Learn Safety</p>
            <p style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: 2 }}>Stories & quizzes</p>
          </div>
        </button>
      </div>

      {/* ── Progress Card ── */}
      <div style={{
        background: 'linear-gradient(135deg, #E2ECE9 0%, #D0E8E1 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '22px 24px',
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>Your Progress</p>
          <span className="badge badge-info">{progress}% Complete</span>
        </div>

        {/* Progress bar */}
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        {/* Motivational quote */}
        <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontStyle: 'italic', lineHeight: 1.5, opacity: 0.8 }}>
          "Every lesson makes you stronger. Keep going — you're protecting your family too."
        </p>
      </div>

      {/* ── Recent Checks ── */}
      <div className="card" style={{ gap: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Recent Checks</h3>
          <button
            onClick={() => navigate('/')}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}
          >
            + New Check
          </button>
        </div>

        {incidents.map((item) => (
          <div key={item.id || item._id} className="check-item">
            <IncidentIcon type={item.type} risk={item.risk} />
            <div className="check-body">
              <p className="check-title">{item.title}</p>
              <p className="check-time">{item.time}</p>
            </div>
            <RiskBadge risk={item.risk} />
            <ChevronRight size={16} color="var(--muted)" />
          </div>
        ))}
      </div>

      {/* ── Family Section ── */}
      <div className="card" style={{ gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Family</h3>
          <button
            onClick={() => navigate('/settings')}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}
          >
            Edit
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {familyList.map((contact) => (
            <div key={contact._id} style={{
              background: 'var(--grey-card)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              display: 'flex', flexDirection: 'column', gap: 10,
            }}>
              {/* Avatar + name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 800, fontSize: '1rem', flexShrink: 0,
                }}>
                  {contact.name[0]}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{contact.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{contact.relationship}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={`tel:${contact.phone}`}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                    background: 'var(--primary)', color: 'white', borderRadius: 24,
                    padding: '7px 0', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none',
                  }}
                >
                  <Phone size={13} /> Call
                </a>
                <a
                  href={`sms:${contact.phone}`}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                    background: 'white', color: 'var(--primary)', borderRadius: 24,
                    padding: '7px 0', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none',
                    border: '1.5px solid var(--primary)',
                  }}
                >
                  <MessageSquare size={13} /> SMS
                </a>
              </div>
            </div>
          ))}

          {/* Add contact tile */}
          <button
            onClick={() => navigate('/settings')}
            style={{
              background: 'white',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              border: '2px dashed #D1D5DB',
              cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 8, color: 'var(--muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem',
              minHeight: 100,
            }}
          >
            <Users size={22} color="var(--muted)" />
            + Add Member
          </button>
        </div>
      </div>

    </div>
  )
}
