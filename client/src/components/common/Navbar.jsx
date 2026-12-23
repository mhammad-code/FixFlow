// Show public navigation and session-aware account actions on every screen size.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'
import Logo from './Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

const links = [
  ['Home', '/'],
  ['Services', '/services'],
  ['How It Works', '/#how-it-works'],
  ['Become a Professional', '/#become-a-professional'],
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toggle = useRef(null)

  useEffect(() => {
    setOpen(false)
    setError('')
  }, [pathname, hash])

  function closeMenu() {
    setOpen(false)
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
    <header className="site-header">
      <nav className="navbar" aria-label="Main" onKeyDown={handleEscape}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) closeMenu()
        }}>
        <Link className="navbar-brand" to="/" onClick={closeMenu}><Logo /></Link>
        <ThemeToggle />
        <button className="navbar-toggle" type="button" ref={toggle}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="navbar-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="navbar-menu" className={open ? 'navbar-menu is-open' : 'navbar-menu'}>
          <div className="navbar-links">
            {links.map(([label, to]) => (
              <Link key={to} to={to} onClick={closeMenu}
                aria-current={pathname + hash === to ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </div>
          <div className="navbar-actions">
            <ThemeToggle />
            {user ? (
              <>
                <Link to={'/' + user.role} onClick={closeMenu}>Dashboard</Link>
                <Link to="/profile" onClick={closeMenu}>Profile</Link>
                <button type="button" disabled={busy} onClick={handleLogout}>
                  {busy ? 'Logging out...' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>Login</Link>
                <Link className="navbar-signup" to="/register" onClick={closeMenu}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      {error && <p className="py-3 text-center theme-alert" role="alert">{error}</p>}
    </header>
  )
}
