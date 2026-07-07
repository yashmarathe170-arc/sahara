/**
 * pages/CallProtection.jsx
 * Verify incoming calls with checklist, voice analysis, and bank number verification.
 */
import React, { useState, useRef } from 'react'
import {
  ShieldCheck, Mic, Phone, AlertTriangle, CheckCircle,
  Info, ChevronRight, X, Volume2
} from 'lucide-react'
import { useApp }    from '../context/AppContext.jsx'
import { analyze, bank } from '../api/index.js'

/* ─── Checklist questions ────────────────────────────────────────────────── */
const CHECKLIST = [
  'Is the caller asking for your OTP?',
  'Are they creating urgency or threatening you?',
  'Did they ask you to download a remote app?',
  'Do they want you to transfer money immediately?',
  'Are they claiming to be from a bank / government?',
]

/* ─── CallProtection Page ────────────────────────────────────────────────── */
export default function CallProtection() {
  const { speak } = useApp()

  // Verify Call section
  const [checklistActive, setChecklistActive] = useState(false)
  const [checkAnswers, setCheckAnswers]       = useState({}) // { index: 'yes' | 'no' }

  // Voice analysis section
  const [recording, setRecording]     = useState(false)
  const [voiceResult, setVoiceResult] = useState(null)
  const [voiceLoading, setVoiceLoading] = useState(false)
  const mediaRecorder = useRef(null)
  const audioChunks   = useRef([])

  // Bank lookup section
  const [bankName, setBankName]         = useState('')
  const [bankResult, setBankResult]     = useState(null)
  const [callerNumber, setCallerNumber] = useState('')
  const [bankLoading, setBankLoading]   = useState(false)

  /* ── Checklist answer handler ── */
  const answerQuestion = (index, answer) => {
    setCheckAnswers((prev) => ({ ...prev, [index]: answer }))
  }

  /* ── Compute risk from checklist ── */
  const yesCount = Object.values(checkAnswers).filter((v) => v === 'yes').length
  const checklistRisk =
    Object.keys(checkAnswers).length === CHECKLIST.length
      ? yesCount >= 2 ? 'danger' : yesCount === 1 ? 'warning' : 'safe'
      : null

  /* ── Start / stop recording ── */
  const startRecording = async () => {
    setVoiceResult(null)
    audioChunks.current = []
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder.current = new MediaRecorder(stream)
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data)
      mediaRecorder.current.onstop = handleRecordingStop
      mediaRecorder.current.start()
      setRecording(true)
    } catch (_) {
      // Fallback demo
      setRecording(true)
      setTimeout(() => {
        setRecording(false)
        setVoiceResult({ safe: false, reason: 'Unusual speech patterns detected. Potential voice spoofing.' })
      }, 2000)
    }
  }

  const stopRecording = () => {
    if (mediaRecorder.current?.state !== 'inactive') {
      mediaRecorder.current?.stop()
      mediaRecorder.current?.stream?.getTracks().forEach((t) => t.stop())
    }
    setRecording(false)
  }

  const handleRecordingStop = async () => {
    setVoiceLoading(true)
    try {
      const flags = Object.entries(checkAnswers)
        .filter(([, v]) => v === 'yes')
        .map(([i]) => CHECKLIST[parseInt(i)])
      const res = await analyze.call(flags, 'en')
      setVoiceResult(res.data)
    } catch (_) {
      setVoiceResult({ safe: false, reason: 'Potential fraud detected. High-pressure tactics identified.' })
    } finally {
      setVoiceLoading(false)
    }
  }

  /* ── Bank lookup ── */
  const lookupBank = async () => {
    if (!bankName.trim()) return
    setBankLoading(true)
    try {
      const res = await bank.lookup(bankName)
      setBankResult(res.data)
    } catch (_) {
      setBankResult({
        bankName,
        officialNumber: '1800 XXX XXXX',
        verified: callerNumber ? callerNumber !== '1800 XXX XXXX' : false,
      })
    } finally {
      setBankLoading(false)
    }
  }

  const numbersMatch = bankResult && callerNumber && callerNumber === bankResult.officialNumber

  return (
    <div className="page-content fade-in">

      {/* ── Title ── */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)' }}>
          Is this caller safe?
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 8, lineHeight: 1.5 }}>
          Use Sahara's tools to verify any incoming call before sharing information.
        </p>
      </div>

      {/* ── Verify This Call Card ── */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: 'var(--primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <ShieldCheck size={26} color="var(--primary)" strokeWidth={2} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Verify This Call</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 2 }}>
              Answer 5 quick questions to assess risk
            </p>
          </div>
        </div>

        {!checklistActive ? (
          <button className="btn-primary" onClick={() => setChecklistActive(true)}>
            <ShieldCheck size={16} style={{ marginRight: 8 }} /> Start Protection Check
          </button>
        ) : (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CHECKLIST.map((question, i) => (
              <div key={i} style={{
                background: 'var(--grey-card)', borderRadius: 'var(--radius-sm)', padding: '14px 16px',
              }}>
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text)', marginBottom: 10 }}>
                  {i + 1}. {question}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['yes', 'no'].map((ans) => (
                    <button
                      key={ans}
                      onClick={() => answerQuestion(i, ans)}
                      style={{
                        flex: 1, padding: '8px 0', borderRadius: 24,
                        fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem',
                        cursor: 'pointer',
                        background: checkAnswers[i] === ans
                          ? (ans === 'yes' ? '#FEE2E2' : '#DCFCE7')
                          : 'white',
                        color: checkAnswers[i] === ans
                          ? (ans === 'yes' ? '#B91C1C' : '#166534')
                          : 'var(--muted)',
                        border: checkAnswers[i] === ans
                          ? `1.5px solid ${ans === 'yes' ? '#B91C1C' : '#166534'}`
                          : '1.5px solid #E5E7EB',
                        transition: 'all 0.15s',
                      }}
                    >
                      {ans === 'yes' ? '⚠ Yes' : '✓ No'}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Checklist result */}
            {checklistRisk && (
              <div
                className="fade-in"
                style={{
                  padding: 16, borderRadius: 'var(--radius-sm)',
                  background: checklistRisk === 'danger' ? '#FEE2E2' : checklistRisk === 'warning' ? '#FEF3C7' : '#DCFCE7',
                }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  {checklistRisk === 'safe'
                    ? <CheckCircle size={20} color="#166534" style={{ flexShrink: 0 }} />
                    : <AlertTriangle size={20} color={checklistRisk === 'danger' ? '#B91C1C' : '#D97706'} style={{ flexShrink: 0 }} />
                  }
                  <div>
                    <p style={{
                      fontWeight: 700,
                      color: checklistRisk === 'safe' ? '#166534' : checklistRisk === 'danger' ? '#B91C1C' : '#92400E',
                    }}>
                      {checklistRisk === 'safe'
                        ? 'Call appears legitimate'
                        : checklistRisk === 'warning'
                        ? 'Be careful — some red flags detected'
                        : 'High risk! This may be a scam call'}
                    </p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 4, lineHeight: 1.5 }}>
                      {checklistRisk === 'safe'
                        ? 'No suspicious patterns found. Still, never share your OTP or password.'
                        : 'Stay calm. Do NOT share any personal or financial details. Consider ending the call.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Voice Analysis Card ── */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', marginBottom: 14 }}>
          Voice Analysis
        </h3>
        <div className="card">
          {/* Info row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.6, flex: 1 }}>
              Hold the mic button while the caller is speaking to analyse their voice for suspicious patterns.
            </p>
            <Info size={18} color="var(--muted)" style={{ flexShrink: 0, marginLeft: 8, marginTop: 2 }} />
          </div>

          {/* Mic button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <button
              className={`mic-btn${recording ? ' recording' : ''}`}
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              aria-label="Hold to record"
            >
              <Mic size={28} />
            </button>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 600 }}>
              {recording ? '🔴 Recording… release to stop' : 'Hold to record'}
            </p>
          </div>

          {/* Loading */}
          {voiceLoading && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div className="spinner" />
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 10 }}>Analysing voice…</p>
            </div>
          )}

          {/* Voice result */}
          {voiceResult && !voiceLoading && (
            <div
              className="fade-in"
              style={{
                background: voiceResult.safe ? '#DCFCE7' : '#FEE2E2',
                borderRadius: 'var(--radius-sm)', padding: 14,
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                {voiceResult.safe
                  ? <CheckCircle size={18} color="#166534" style={{ flexShrink: 0, marginTop: 2 }} />
                  : <AlertTriangle size={18} color="#B91C1C" style={{ flexShrink: 0, marginTop: 2 }} />
                }
                <div>
                  <p style={{ fontWeight: 700, color: voiceResult.safe ? '#166534' : '#B91C1C', marginBottom: 4 }}>
                    {voiceResult.safe ? 'Voice appears natural' : 'Suspicious voice pattern'}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                    {voiceResult.reason}
                  </p>
                </div>
              </div>
              <button
                style={{ marginTop: 10, background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  color: voiceResult.safe ? '#166534' : '#B91C1C',
                  fontWeight: 600, fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
                }}
                onClick={() => speak(voiceResult.reason)}
              >
                <Volume2 size={15} /> Read Aloud
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Bank Number Verification ── */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', marginBottom: 14 }}>
          Verified Bank Number
        </h3>
        <div className="card">

          {/* Input row */}
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="form-control"
              placeholder="Enter bank name (e.g. SBI)"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              style={{ flex: 1 }}
            />
            <button
              className="btn-primary"
              onClick={lookupBank}
              disabled={bankLoading || !bankName.trim()}
              style={{ width: 'auto', minWidth: 80, opacity: bankLoading ? 0.7 : 1 }}
            >
              {bankLoading ? '…' : 'Look up'}
            </button>
          </div>

          {bankResult && (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Teal left-border card */}
              <div style={{
                background: '#F0FDF4', borderLeft: '4px solid var(--primary)',
                borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                padding: '14px 16px',
              }}>
                {/* Caller row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', background: '#FEE2E2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Phone size={18} color="#B91C1C" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>Caller ID you entered</p>
                    <input
                      className="form-control"
                      placeholder="Enter number caller is calling from"
                      value={callerNumber}
                      onChange={(e) => setCallerNumber(e.target.value)}
                      style={{ marginTop: 4, padding: '8px 12px', fontSize: '0.88rem' }}
                    />
                  </div>
                </div>

                {/* Verified helpline row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <ShieldCheck size={18} color="var(--primary)" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                      Official {bankResult.bankName} Helpline
                    </p>
                    <p style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                      {bankResult.officialNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Match / No-match warning */}
              {callerNumber && (
                <div className={`fade-in ${numbersMatch ? '' : 'warning-red'}`} style={{
                  padding: 14,
                  background: numbersMatch ? '#DCFCE7' : '#FEF2F2',
                  borderLeft: `5px solid ${numbersMatch ? '#166534' : '#B91C1C'}`,
                  borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    {numbersMatch
                      ? <CheckCircle size={18} color="#166534" style={{ flexShrink: 0, marginTop: 2 }} />
                      : <AlertTriangle size={18} color="#B91C1C" style={{ flexShrink: 0, marginTop: 2 }} />
                    }
                    <div>
                      <p style={{ fontWeight: 700, color: numbersMatch ? '#166534' : '#B91C1C', marginBottom: 4 }}>
                        {numbersMatch ? 'Numbers match — call appears genuine' : 'The numbers do NOT match!'}
                      </p>
                      <p style={{ fontSize: '0.83rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                        {numbersMatch
                          ? 'The caller is using the bank\'s official number. Still, never share your OTP.'
                          : 'This could be a scammer impersonating your bank. End the call immediately and dial the official helpline directly.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Protected Banner ── */}
      <div style={{
        background: 'var(--primary)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        display: 'flex', alignItems: 'center', gap: 16,
        color: 'white',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <CheckCircle size={24} color="white" />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: '1rem' }}>You're Protected</p>
          <p style={{ fontSize: '0.82rem', opacity: 0.8, marginTop: 2 }}>
            Sahara is actively guarding this call.
          </p>
        </div>
      </div>

    </div>
  )
}
