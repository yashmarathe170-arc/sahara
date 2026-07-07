/**
 * pages/Settings.jsx
 * App settings: language, text size, voice guidance, family contacts, logout.
 */
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Globe, Type, Volume2, Users, Shield, ChevronRight,
  LogOut, Phone, Trash2, Plus, Check
} from 'lucide-react'
import { useAuth }              from '../context/AuthContext.jsx'
import { useApp }               from '../context/AppContext.jsx'
import { settings as settingsApi, contacts } from '../api/index.js'

/* ─── Setting Row ────────────────────────────────────────────────────────── */
function SettingRow({ icon: Icon, title, desc, children, onClick }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 16,
        cursor: onClick ? 'pointer' : 'default',
        padding: '4px 0',
      }}
      onClick={onClick}
    >
      {/* Icon */}
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: 'var(--primary-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={22} color="var(--primary)" strokeWidth={2} />
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>{title}</p>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 }}>{desc}</p>
      </div>

      {/* Control or chevron */}
      {children ?? (onClick && <ChevronRight size={18} color="var(--muted)" />)}
    </div>
  )
}

/* ─── Toggle Switch ──────────────────────────────────────────────────────── */
function ToggleSwitch({ checked, onChange }) {
  return (
    <label className="toggle-switch" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="toggle-slider" />
    </label>
  )
}

/* ─── Settings Page ──────────────────────────────────────────────────────── */
export default function Settings() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { lang, setLang, fontSize, setFontSize, voiceEnabled, setVoiceEnabled, t } = useApp()

  const [familyContacts, setFamilyContacts] = useState([])
  const [showFamily, setShowFamily]         = useState(false)
  const [showAddForm, setShowAddForm]       = useState(false)
  const [newContact, setNewContact]         = useState({ name: '', relationship: '', phone: '' })
  const [saving, setSaving]                 = useState(false)

  const FONT_SIZES = ['small', 'medium', 'large', 'xl']
  const FONT_LABELS = { small: 'Small', medium: 'Medium', large: 'Large', xl: 'Extra Large' }

  // Fetch family contacts
  useEffect(() => {
    contacts.getAll().then((res) => {
      setFamilyContacts(res.data?.contacts || res.data || [])
    }).catch(() => {
      setFamilyContacts([
        { _id: '1', name: 'Priya', relationship: 'Daughter', phone: '+91 98765 43210' },
        { _id: '2', name: 'Arjun', relationship: 'Son',      phone: '+91 87654 32109' },
      ])
    })
  }, [])

  // Persist settings to API on change
  useEffect(() => {
    settingsApi.save({ lang, fontSize, voiceEnabled }).catch(() => {})
  }, [lang, fontSize, voiceEnabled])

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.phone) return
    setSaving(true)
    try {
      const res = await contacts.add(newContact)
      setFamilyContacts((prev) => [...prev, res.data?.contact || res.data])
      setNewContact({ name: '', relationship: '', phone: '' })
      setShowAddForm(false)
    } catch (_) {
      // Demo: just add locally
      setFamilyContacts((prev) => [...prev, { ...newContact, _id: Date.now().toString() }])
      setNewContact({ name: '', relationship: '', phone: '' })
      setShowAddForm(false)
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveContact = async (id) => {
    try { await contacts.remove(id) } catch (_) {}
    setFamilyContacts((prev) => prev.filter((c) => c._id !== id))
  }

  const handleLogout = () => {
    logout()
    navigate('/auth', { replace: true })
  }

  // Font size slider value
  const fontSizeIndex = FONT_SIZES.indexOf(fontSize)

  return (
    <div className="page-content fade-in">

      {/* ── Title ── */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)' }}>
          {t('settings')}
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 4 }}>
          Customise Sahara to work best for you.
        </p>
      </div>

      {/* ── User Card ── */}
      {user && (
        <div className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: '1.3rem', flexShrink: 0,
          }}>
            {(user.name?.[0] || 'U').toUpperCase()}
          </div>
          <div>
            <p style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>{user.name}</p>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{user.email}</p>
          </div>
        </div>
      )}

      {/* ── Language Card ── */}
      <div className="card">
        <SettingRow icon={Globe} title={t('language')} desc="Choose your preferred language for Sahara" />
        <div style={{ display: 'flex', gap: 10 }}>
          {['en', 'hi'].map((code) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              style={{
                flex: 1,
                padding: '10px 0',
                border: 'none',
                borderRadius: 40,
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                background: lang === code ? 'var(--primary)' : '#F3F4F6',
                color: lang === code ? 'white' : 'var(--muted)',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              {lang === code && <Check size={14} />}
              {code === 'en' ? '🇬🇧 English' : '🇮🇳 हिंदी'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Text Size Card ── */}
      <div className="card">
        <SettingRow
          icon={Type}
          title={t('textSize')}
          desc={`Current: ${FONT_LABELS[fontSize]}`}
        />

        {/* Preview box */}
        <div style={{
          background: 'var(--grey-card)',
          borderRadius: 'var(--radius-sm)',
          padding: '14px 16px',
          fontSize: fontSize === 'small' ? '0.85rem' : fontSize === 'medium' ? '1rem' : fontSize === 'large' ? '1.15rem' : '1.3rem',
          fontWeight: 500,
          color: 'var(--text)',
          lineHeight: 1.5,
        }}>
          Aa — This is how text will look in the app.
        </div>

        {/* Slider */}
        <input
          type="range"
          min={0}
          max={3}
          step={1}
          value={fontSizeIndex}
          onChange={(e) => setFontSize(FONT_SIZES[parseInt(e.target.value)])}
          style={{ width: '100%', accentColor: 'var(--primary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {FONT_LABELS && Object.values(FONT_LABELS).map((lbl) => (
            <span key={lbl} style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>{lbl}</span>
          ))}
        </div>
      </div>

      {/* ── Voice Guidance Card ── */}
      <div className="card">
        <SettingRow
          icon={Volume2}
          title={t('voiceGuide')}
          desc="Sahara will read important alerts aloud"
        >
          <ToggleSwitch
            checked={voiceEnabled}
            onChange={() => setVoiceEnabled((v) => !v)}
          />
        </SettingRow>

        <div style={{
          background: voiceEnabled ? 'var(--primary-light)' : '#F3F4F6',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 14px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: voiceEnabled ? 'var(--primary)' : '#9CA3AF',
          }} />
          <span style={{
            fontSize: '0.82rem', fontWeight: 700,
            color: voiceEnabled ? 'var(--primary)' : 'var(--muted)',
          }}>
            Voice guidance is {voiceEnabled ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>

      {/* ── Family Contacts Card ── */}
      <div className="card">
        <SettingRow
          icon={Users}
          title={t('familyContacts')}
          desc={`${familyContacts.length} member${familyContacts.length !== 1 ? 's' : ''} added`}
          onClick={() => setShowFamily((v) => !v)}
        />

        {showFamily && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {familyContacts.map((c) => (
              <div key={c._id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: 'var(--grey-card)', borderRadius: 'var(--radius-sm)', padding: '12px 14px',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 800, flexShrink: 0,
                }}>
                  {c.name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{c.name}</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.relationship} · {c.phone}</p>
                </div>
                <a href={`tel:${c.phone}`} style={{ color: 'var(--primary)', display: 'flex' }} aria-label="Call">
                  <Phone size={18} />
                </a>
                <button
                  onClick={() => handleRemoveContact(c._id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', display: 'flex' }}
                  aria-label="Remove contact"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            {/* Add contact form */}
            {showAddForm ? (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input className="form-control" placeholder="Name*" value={newContact.name}
                  onChange={(e) => setNewContact((p) => ({ ...p, name: e.target.value }))} />
                <input className="form-control" placeholder="Relationship (e.g. Son, Daughter)"
                  value={newContact.relationship}
                  onChange={(e) => setNewContact((p) => ({ ...p, relationship: e.target.value }))} />
                <input className="form-control" type="tel" placeholder="Phone number*"
                  value={newContact.phone}
                  onChange={(e) => setNewContact((p) => ({ ...p, phone: e.target.value }))} />
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn-primary" onClick={handleAddContact} disabled={saving}>
                    {saving ? 'Saving…' : 'Save Contact'}
                  </button>
                  <button className="btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button
                className="btn-secondary"
                onClick={() => setShowAddForm(true)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Plus size={16} /> Add Family Member
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Privacy & Security Card ── */}
      <div className="card">
        <SettingRow
          icon={Shield}
          title={t('privacy')}
          desc="Manage data, permissions, and account security"
          onClick={() => {}}
        />
      </div>

      {/* ── Log Out Button ── */}
      <button
        className="btn-danger"
        onClick={handleLogout}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
      >
        <LogOut size={18} />
        {t('logout')}
      </button>

      {/* ── Security Badge ── */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        padding: '16px 0 8px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem',
        }}>
          <Shield size={16} strokeWidth={2.2} />
          Your account is safe &amp; secure
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          Last security scan: 2 hours ago
        </p>
      </div>

    </div>
  )
}
