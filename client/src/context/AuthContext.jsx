/**
 * context/AuthContext.jsx
 * Authentication context: login, register, logout, token management.
 */
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { auth as authApi } from '../api/index.js'

const AuthContext = createContext(null)

const BACKEND_URL   = import.meta.env.VITE_API_URL || 'http://localhost:5002'
const TOKEN_KEY     = 'sahara_token'

// ─── Provider ───────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // ── Verify stored token on mount ─────────────────────────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (!storedToken) {
      setLoading(false)
      return
    }
    authApi
      .getMe()
      .then((res) => {
        setUser(res.data.user ?? res.data)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  // ── Login ────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res  = await authApi.login(email, password)
    const { token, user: userData } = res.data
    localStorage.setItem(TOKEN_KEY, token)
    setUser(userData)
    return userData
  }, [])

  // ── Register ─────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password) => {
    const res  = await authApi.register(name, email, password)
    const { token, user: userData } = res.data
    localStorage.setItem(TOKEN_KEY, token)
    setUser(userData)
    return userData
  }, [])

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  /**
   * Authenticated fetch wrapper.
   * Useful for imperative fetch calls outside of axios (e.g. FormData uploads).
   * @param {string} url    – Path relative to BACKEND_URL
   * @param {object} options – Standard fetch options
   */
  const authFetch = useCallback(
    (url, options = {}) => {
      const token = localStorage.getItem(TOKEN_KEY)
      return fetch(`${BACKEND_URL}${url}`, {
        ...options,
        headers: {
          ...(options.headers || {}),
          Authorization: token ? `Bearer ${token}` : '',
        },
      })
    },
    []
  )

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    authFetch,
    BACKEND_URL,
    isLoggedIn: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export default AuthContext
