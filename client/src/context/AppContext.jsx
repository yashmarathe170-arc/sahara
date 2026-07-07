/**
 * context/AppContext.jsx
 * Global app context: language, font size, voice guidance, translations.
 */
import React, { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

// ─── Translation Dictionary ─────────────────────────────────────────────────
const translations = {
  en: {
    home:         'Home',
    dashboard:    'Dashboard',
    learn:        'Learn',
    settings:     'Settings',
    namaste:      'Namaste',
    checkNow:     'Check Now',
    pasteMessage: 'Paste Message',
    enterLink:    'Enter Link',
    upload:       'Upload Screenshot/QR',
    checkVoice:   'Check Voice',
    callProtection:'Call Protection',
    reportHelp:   'Report & Help',
    allIsWell:    'All is well, Dad. Your accounts are safe.',
    safe:         'SAFE',
    warning:      'WARNING',
    danger:       'DANGER',
    submit:       'Check Now',
    back:         'Back',
    loading:      'Analysing...',
    logout:       'Log Out',
    language:     'App Language',
    textSize:     'Text Size',
    voiceGuide:   'Voice Guidance',
    familyContacts:'Family Contacts',
    privacy:      'Privacy & Security',
    together:     'Together, every click is safer.',
    getStarted:   'Get Started',
    login:        'Log In',
  },
  hi: {
    home:          'होम',
    dashboard:     'डैशबोर्ड',
    learn:         'सीखें',
    settings:      'सेटिंग्स',
    namaste:       'नमस्ते',
    checkNow:      'जाँचें',
    pasteMessage:  'संदेश चिपकाएँ',
    enterLink:     'लिंक दर्ज करें',
    upload:        'स्क्रीनशॉट / QR अपलोड करें',
    checkVoice:    'आवाज़ जाँचें',
    callProtection:'कॉल सुरक्षा',
    reportHelp:    'रिपोर्ट & मदद',
    allIsWell:     'सब ठीक है, पिताजी। आपके खाते सुरक्षित हैं।',
    safe:          'सुरक्षित',
    warning:       'चेतावनी',
    danger:        'खतरा',
    submit:        'जाँचें',
    back:          'वापस',
    loading:       'विश्लेषण हो रहा है...',
    logout:        'लॉग आउट',
    language:      'भाषा',
    textSize:      'अक्षर आकार',
    voiceGuide:    'वॉयस गाइडेंस',
    familyContacts:'परिवार सम्पर्क',
    privacy:       'गोपनीयता और सुरक्षा',
    together:      'मिलकर, हर क्लिक सुरक्षित है।',
    getStarted:    'शुरू करें',
    login:         'लॉग इन',
  },
}

// ─── Provider ───────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [lang, setLang]               = useState('en')
  const [fontSize, setFontSize]       = useState('medium')
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  /**
   * Speak text aloud using the Web Speech API.
   * Respects the voiceEnabled setting and current language.
   */
  const speak = useCallback(
    (text) => {
      if (!voiceEnabled) return
      if (!('speechSynthesis' in window)) return
      window.speechSynthesis.cancel()
      const utt = new SpeechSynthesisUtterance(text)
      utt.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
      utt.rate = 0.9
      window.speechSynthesis.speak(utt)
    },
    [voiceEnabled, lang]
  )

  /**
   * Translate a key into the current language.
   * Falls back to English if the key is not found.
   */
  const t = useCallback(
    (key) => translations[lang]?.[key] ?? translations['en'][key] ?? key,
    [lang]
  )

  const value = {
    lang, setLang,
    fontSize, setFontSize,
    voiceEnabled, setVoiceEnabled,
    speak,
    t,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export default AppContext
