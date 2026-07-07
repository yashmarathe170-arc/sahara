/**
 * App.jsx
 * Root component – routing, layout, header, and context providers.
 */
import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { Globe, Type, Shield } from 'lucide-react'

import { AppProvider, useApp }   from './context/AppContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import BottomNav from './components/BottomNav.jsx'

import './styles/global.css'

// ─── Lazy page imports (code-split for performance) ──────────────────────────
import WelcomeIntro    from './pages/WelcomeIntro.jsx'
import AuthPortal      from './pages/AuthPortal.jsx'
import Home            from './pages/Home.jsx'
import Dashboard       from './pages/Dashboard.jsx'
import Learn           from './pages/Learn.jsx'
import Settings        from './pages/Settings.jsx'
import CallProtection  from './pages/CallProtection.jsx'
import ReportHelp      from './pages/ReportHelp.jsx'

/* ─── Protected Route Wrapper ────────────────────────────────────────────── */
function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth()
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" /></div>
  if (!isLoggedIn) return <Navigate to="/auth" replace />
  return children
}

/* ─── App Header ─────────────────────────────────────────────────────────── */
function AppHeader() {
  const { lang, setLang, fontSize, setFontSize } = useApp()

  // Cycle through font sizes
  const cycleFontSize = () => {
    const sizes = ['small', 'medium', 'large', 'xl']
    const idx   = sizes.indexOf(fontSize)
    setFontSize(sizes[(idx + 1) % sizes.length])
  }

  const fontSizeLabel = { small: 'A', medium: 'A', large: 'A', xl: 'A' }[fontSize]
  const fontSizePx    = { small: 13, medium: 15, large: 18, xl: 22 }[fontSize]

  return (
    <header className="app-header">
      {/* Logo */}
      <Link to="/" className="logo">
        <Shield size={22} strokeWidth={2.5} />
        Sahara
      </Link>

      {/* Right-side icon controls */}
      <div className="header-icons">
        {/* Language toggle */}
        <button
          className="icon-btn"
          onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
          title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          aria-label="Toggle language"
        >
          <Globe size={20} strokeWidth={2} />
        </button>

        {/* Font size cycle */}
        <button
          className="icon-btn"
          onClick={cycleFontSize}
          title="Change text size"
          aria-label="Change text size"
          style={{ fontSize: fontSizePx, fontWeight: 800, lineHeight: 1 }}
        >
          <Type size={20} strokeWidth={2} />
        </button>
      </div>
    </header>
  )
}

/* ─── FontSize applier (syncs CSS class to body) ─────────────────────────── */
function FontSizeApplier() {
  const { fontSize } = useApp()
  useEffect(() => {
    const classes = ['font-small', 'font-medium', 'font-large', 'font-xl']
    document.body.classList.remove(...classes)
    document.body.classList.add(`font-${fontSize}`)
  }, [fontSize])
  return null
}

/* ─── Inner App (has access to Auth context) ─────────────────────────────── */
function InnerApp() {
  const { isLoggedIn } = useAuth()

  return (
    <div className="app-container">
      <FontSizeApplier />
      <AppHeader />

      <main>
        <Routes>
          {/* Root: show Home if logged in, else WelcomeIntro */}
          <Route
            path="/"
            element={isLoggedIn ? <Home /> : <WelcomeIntro />}
          />

          {/* Auth */}
          <Route path="/auth" element={<AuthPortal />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/learn"     element={<ProtectedRoute><Learn /></ProtectedRoute>} />
          <Route path="/settings"  element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/call"      element={<ProtectedRoute><CallProtection /></ProtectedRoute>} />
          <Route path="/report"    element={<ProtectedRoute><ReportHelp /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Floating bottom navigation – shown only when logged in */}
      <BottomNav />
    </div>
  )
}

/* ─── Root App ───────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AuthProvider>
          <InnerApp />
        </AuthProvider>
      </AppProvider>
    </BrowserRouter>
  )
}
