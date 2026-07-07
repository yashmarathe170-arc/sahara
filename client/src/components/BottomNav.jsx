/**
 * components/BottomNav.jsx
 * Floating bottom navigation bar – only visible when user is logged in.
 */
import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, LayoutDashboard, GraduationCap, Settings } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useApp }  from '../context/AppContext.jsx'

const NAV_ITEMS = [
  { to: '/',          icon: Home,             labelKey: 'home' },
  { to: '/dashboard', icon: LayoutDashboard,  labelKey: 'dashboard' },
  { to: '/learn',     icon: GraduationCap,    labelKey: 'learn' },
  { to: '/settings',  icon: Settings,         labelKey: 'settings' },
]

export default function BottomNav() {
  const { isLoggedIn } = useAuth()
  const { t }          = useApp()

  // Only render when the user is authenticated
  if (!isLoggedIn) return null

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ to, icon: Icon, labelKey }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}          /* exact match for home only */
          className={({ isActive }) =>
            `nav-link${isActive ? ' active' : ''}`
          }
        >
          <Icon size={20} strokeWidth={2.2} />
          <span>{t(labelKey)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
