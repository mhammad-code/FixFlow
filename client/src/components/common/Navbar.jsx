// Show public navigation and session-aware account actions on every screen size.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import Logo from './Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

const publicLinks = [
  ['Home', '/', 'M2 7 Q43 -1 98 5'],
  ['Services', '/services', 'M2 6 Q30 1 50 5 T98 4'],
  ['How It Works', '/#how-it-works', 'M2 7 C36 -1 77 1 68 6 S46 5 98 4'],
  ['Become a Professional', '/#become-a-professional', 'M2 6 Q25 2 51 4 T98 3'],
]

const customerLinks = publicLinks.slice(0, 3)

export default function Navbar() {
  const { user, logout } = useAuth()
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toggle = useRef(null)
  const isStaff = user?.role === 'admin' || user?.role === 'worker'
  const isCustomer = user?.role === 'customer'
  const dashboard = user && '/' + user.role
  const homeTarget = isStaff ? dashboard : '/'
  // Match navigation links to the signed-in role so each account stays focused.
  const centerLinks = isStaff
    ? [
        ['Dashboard', dashboard, 'M2 7 Q43 -1 98 5'],
        ['Profile', '/profile', 'M2 6 Q30 1 50 5 T98 4'],
      ]
    : isCustomer
      ? customerLinks
      : publicLinks
  const shortcuts = isStaff
    ? []
    : user
      ? [['Dashboard', dashboard], ['Profile', '/profile']]
      : [['Login', '/login'], ['Sign Up', '/register']]
  const dockLinks = isStaff
    ? [['Dashboard', dashboard], ['Profile', '/profile']]
    : [...publicLinks.slice(0, 2), ...shortcuts]

  useEffect(() => {
    setOpen(false)
    setError('')
  }, [pathname, hash])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    desktop.addEventListener('change', closeMenu)
    return () => desktop.removeEventListener('change', closeMenu)
  }, [])

  function closeMenu() {
    setOpen(false)
  }

  function handleNavigation(event) {
    closeMenu()
    // Home handles section anchors. Other navigation starts at the top on both layouts.
    if (event.currentTarget.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.currentTarget.closest('.app-shell').scrollTop = 0
    window.scrollTo(0, 0)
  }

  function handleEscape(event) {
    if (open && event.key === 'Escape') {
      closeMenu()
      toggle.current.focus()
    }
  }

  async function handleLogout() {
    setBusy(true)
    setError('')
    try {
      await logout()
      closeMenu()
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="site-header">
        <nav className="navbar" aria-label="Main" onKeyDown={handleEscape}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeMenu()
          }}>
          <Link className="navbar-brand" to={homeTarget} onClick={handleNavigation}><Logo /></Link>
          <div className="navbar-tools">
            <ThemeToggle />
            <button className="navbar-toggle" type="button" ref={toggle}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-controls="navbar-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span aria-hidden="true" />
            </button>
          </div>
          <div id="navbar-menu" className={open ? 'navbar-menu is-open' : 'navbar-menu'}>
            <div className="navbar-links">
              {centerLinks.map(([label, to, stroke]) => (
                <Link key={to} to={to} onClick={handleNavigation}
                  aria-current={pathname + hash === to ? 'page' : undefined}>
                  <span>{label}
                    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                      <path d={stroke} pathLength="1" />
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
            <div className="navbar-actions">
              <ThemeToggle />
              {shortcuts.map(([label, to]) => (
                <Link key={to} to={to} onClick={handleNavigation}
                  className={to === '/register' ? 'navbar-signup' : undefined}
                  aria-current={pathname === to ? 'page' : undefined}>
                  {label}
                </Link>
              ))}
              {user && (
                <button className="navbar-logout" type="button" disabled={busy} onClick={handleLogout}>
                  {busy ? 'Logging out...' : 'Logout'}
                </button>
              )}
            </div>
          </div>
        </nav>
        {error && <p className="py-3 text-center theme-alert" role="alert">{error}</p>}
      </header>
      <nav className="mobile-dock" aria-label="Quick links">
        {dockLinks.map(([label, to]) => (
          <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}
            onClick={handleNavigation}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}
