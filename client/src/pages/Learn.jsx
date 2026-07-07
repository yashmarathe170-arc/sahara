/**
 * pages/Learn.jsx
 * Safety learning hub: today's story, quiz, local alerts, all-is-well banner.
 */
import React, { useState, useEffect } from 'react'
import {
  Volume2, Play, ChevronRight, CheckCircle, X,
  MapPin, AlertTriangle, BookOpen
} from 'lucide-react'
import { useApp }  from '../context/AppContext.jsx'
import { learn as learnApi } from '../api/index.js'

/* ─── Mock quiz data ─────────────────────────────────────────────────────── */
const MOCK_QUIZ = [
  {
    id: 'q1',
    question: 'You receive a call from someone claiming to be your bank, asking for your OTP to "update your KYC". What should you do?',
    options: [
      'Share the OTP quickly so the account is not blocked',
      'Hang up and call your bank on the official number',
      'Ask them to call back after 10 minutes',
    ],
    correct: 1,
    explanation: 'Banks never ask for your OTP. Always call back on the official helpline number printed on your card.',
  },
  {
    id: 'q2',
    question: 'You receive a WhatsApp message: "You have won ₹50,000! Click the link and enter your details to claim." What should you do?',
    options: [
      'Click the link immediately to claim the prize',
      'Forward to family to check first',
      'Delete the message – this is a lottery scam',
    ],
    correct: 2,
    explanation: 'Unsolicited prize messages are almost always scams designed to steal your information.',
  },
]

/* ─── Mock story ─────────────────────────────────────────────────────────── */
const MOCK_STORY = {
  title: 'How Mohan Ji Saved ₹2 Lakhs from Scammers',
  text:  'Mohan Ji, 68, received a call claiming to be from the "Income Tax Department." They said he owed ₹2 lakh in penalties and must pay immediately or face arrest. Instead of panicking, he called Sahara, verified the number, and reported it. The caller was a scammer.',
  badge: 'Awareness & Learning',
}

/* ─── Learn Page ─────────────────────────────────────────────────────────── */
export default function Learn() {
  const { t, speak, lang } = useApp()

  const [story,     setStory]     = useState(MOCK_STORY)
  const [quiz,      setQuiz]      = useState(MOCK_QUIZ)
  const [qIndex,    setQIndex]    = useState(0)
  const [answered,  setAnswered]  = useState(null)  // null | 'correct' | 'wrong'
  const [selected,  setSelected]  = useState(null)  // index of selected option

  // Fetch real data from API
  useEffect(() => {
    learnApi.getStories().then((res) => {
      if (res.data?.stories?.[0]) setStory(res.data.stories[0])
    }).catch(() => {})

    learnApi.getQuiz().then((res) => {
      if (res.data?.questions?.length) setQuiz(res.data.questions)
    }).catch(() => {})
  }, [])

  const currentQ = quiz[qIndex]

  const handleAnswer = async (optionIndex) => {
    if (answered) return
    setSelected(optionIndex)
    const isCorrect = optionIndex === currentQ.correct
    setAnswered(isCorrect ? 'correct' : 'wrong')
    try {
      await learnApi.submitAnswer(currentQ.id, currentQ.options[optionIndex])
    } catch (_) {}
  }

  const nextQuestion = () => {
    setAnswered(null)
    setSelected(null)
    setQIndex((i) => (i + 1) % quiz.length)
  }

  return (
    <div className="page-content fade-in">

      {/* ── Greeting ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.1 }}>
            Namaste, Dadaji 🙏
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 6 }}>
            Today's safety lessons are ready for you.
          </p>
        </div>
        <button
          onClick={() => speak('Welcome to your daily safety learning. Stay alert and stay safe.')}
          style={{
            background: 'var(--primary)', border: 'none', borderRadius: '50%',
            width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
          }}
          aria-label="Read aloud"
        >
          <Volume2 size={20} color="white" />
        </button>
      </div>

      {/* ── Today's Safety Story ── */}
      <div className="card" style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        {/* Image placeholder */}
        <div style={{
          width: '100%', height: 160,
          background: 'linear-gradient(135deg, var(--primary) 0%, #008C6D 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
        }}>
          <BookOpen size={60} color="rgba(255,255,255,0.4)" />
          {/* Badge overlay */}
          <div style={{
            position: 'absolute', bottom: 12, left: 16,
            background: 'rgba(0,0,0,0.5)', borderRadius: 20,
            padding: '4px 12px',
          }}>
            <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 700 }}>
              {story.badge}
            </span>
          </div>
        </div>

        {/* Story body */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', lineHeight: 1.4 }}>
            {story.title}
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.7 }}>
            {story.text}
          </p>
          <button
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            onClick={() => speak(story.title + '. ' + story.text)}
          >
            <Play size={16} fill="white" /> Watch Story
          </button>
        </div>
      </div>

      {/* ── Quiz Section ── */}
      <div className="quiz-card">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Scenario:
            </p>
          </div>
          <span style={{
            background: 'var(--yellow)', borderRadius: 20,
            padding: '3px 10px', fontSize: '0.78rem', fontWeight: 700, color: '#1a1a1a',
          }}>
            {qIndex + 1} / {quiz.length}
          </span>
        </div>

        <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', lineHeight: 1.6, marginBottom: 18 }}>
          {currentQ?.question}
        </p>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {currentQ?.options.map((opt, i) => {
            let extraClass = ''
            if (answered) {
              if (i === currentQ.correct) extraClass = ' correct'
              else if (i === selected && answered === 'wrong') extraClass = ' incorrect'
            }
            return (
              <button
                key={i}
                className={`quiz-option${extraClass}`}
                onClick={() => handleAnswer(i)}
                disabled={!!answered}
              >
                <span>{opt}</span>
                <ChevronRight size={16} style={{ flexShrink: 0 }} />
              </button>
            )
          })}
        </div>

        {/* Feedback after answer */}
        {answered && (
          <div
            className="fade-in"
            style={{
              marginTop: 16,
              background: answered === 'correct' ? '#DCFCE7' : '#FEE2E2',
              borderRadius: 'var(--radius-sm)',
              padding: 14,
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              {answered === 'correct'
                ? <CheckCircle size={18} color="#166534" style={{ flexShrink: 0, marginTop: 2 }} />
                : <X size={18} color="#991B1B" style={{ flexShrink: 0, marginTop: 2 }} />
              }
              <div>
                <p style={{
                  fontWeight: 700,
                  color: answered === 'correct' ? '#166534' : '#991B1B',
                  marginBottom: 4,
                }}>
                  {answered === 'correct' ? '✓ Correct!' : '✗ Not quite…'}
                </p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.5 }}>
                  {currentQ.explanation}
                </p>
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ marginTop: 12 }}
              onClick={nextQuestion}
            >
              Next Question <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* ── Near You Section ── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Near You</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: '0.82rem', fontWeight: 600 }}>
            <MapPin size={14} /> Mumbai, MH
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Alert 1: Electricity Bill Scam */}
          <div className="card warning-red" style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <AlertTriangle size={18} color="#B91C1C" strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#B91C1C', marginBottom: 4 }}>
                  Fake Electricity Bill Scam
                </p>
                <p style={{ fontSize: '0.83rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                  Residents in Mumbai are receiving fake calls threatening to cut power unless they pay via UPI immediately. Do not pay — call MSEB helpline 19122.
                </p>
                <span style={{ display: 'inline-block', marginTop: 8, fontSize: '0.75rem', fontWeight: 700, color: '#B91C1C' }}>
                  ⚠ 47 reports in your area
                </span>
              </div>
            </div>
          </div>

          {/* Alert 2: OTP Request */}
          <div className="card warning-yellow" style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <AlertTriangle size={18} color="#D97706" strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#92400E', marginBottom: 4 }}>
                  OTP Request Warning
                </p>
                <p style={{ fontSize: '0.83rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                  Multiple users report receiving OTP requests over WhatsApp from unknown numbers claiming to be IRCTC. Never share your OTP with anyone.
                </p>
                <span style={{ display: 'inline-block', marginTop: 8, fontSize: '0.75rem', fontWeight: 700, color: '#D97706' }}>
                  ⚠ 23 reports this week
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── All is Well Banner ── */}
      <div className="status-banner">
        <CheckCircle size={28} color="var(--primary)" strokeWidth={2} />
        <p className="status-text">All is well, Dadaji. Keep learning!</p>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
          You've completed {qIndex} quiz{qIndex !== 1 ? 'zes' : ''} today 🎉
        </p>
      </div>

    </div>
  )
}
