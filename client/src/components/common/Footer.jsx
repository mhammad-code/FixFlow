// Show FixFlow branding and footer links suited to the current account role.
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import modernHomePhoto from '../../assets/images/modern-home-29120629.jpg'

const quickLinks = [
  ['Home', '/'],
  ['Services', '/services'],
  ['How It Works', '/#how-it-works'],
  ['Become a Professional', '/#become-a-professional'],
]

const serviceLinks = [
  ['Electrician', 'electrical'],
  ['Plumber', 'plumbing'],
  ['AC Repair', 'ac-repair'],
  ['Carpenter', 'carpentry'],
  ['Painter', 'painting'],
  ['Cleaning', 'cleaning'],
]

// Show plain contact placeholders only during local preview/development.
const showPlaceholders = import.meta.env.DEV

export default function Footer() {
  const { user } = useAuth()
  const currentYear = new Date().getFullYear()
  const isStaff = user?.role === 'admin' || user?.role === 'worker'
  const isCustomer = user?.role === 'customer'
  const visibleQuickLinks = isCustomer
    ? quickLinks.filter(([, to]) => to !== '/#become-a-professional')
    : quickLinks

  if (isStaff) {
    const isAdmin = user.role === 'admin'
    const workspace = isAdmin ? 'Admin workspace' : 'Professional workspace'

    return (
      <footer className="site-footer site-footer-compact" aria-label={workspace}>
        <div className="footer-workspace">
          <div>
            <h2>{workspace}</h2>
            <p>{isAdmin ? 'Manage worker applications, bookings, and users.' : 'Manage visit requests, availability, and your service profile.'}</p>
          </div>
          <nav aria-label="Workspace footer links">
            <Link to={`/${user.role}`}>{isAdmin ? 'Admin Dashboard' : 'Worker Dashboard'}</Link>
            <Link to="/profile">Account Profile</Link>
          </nav>
          <div className="footer-bottom">
            <p>&copy; {currentYear} FixFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="footer-inner">
        <div className={showPlaceholders ? 'footer-grid has-contact' : 'footer-grid'}>
          <div className="footer-brand">
            <Link className="footer-logo-link" to="/" aria-label="FixFlow home">
              <Logo />
            </Link>
            <p className="footer-tagline">Expert help, right at home.</p>
          </div>

          <nav className="footer-group" aria-label="Quick links">
            <h2>Quick Links</h2>
            <ul>
              {visibleQuickLinks.map(([label, to]) => (
                <li key={to}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-group" aria-label="Services">
            <h2>Services</h2>
            <ul>
              {serviceLinks.map(([label, slug]) => (
                <li key={slug}>
                  <Link to={`/services?category=${encodeURIComponent(slug)}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {showPlaceholders && (
            <div className="footer-group">
              <h2>Contact</h2>
              <ul className="footer-placeholders">
                <li>[contact email]</li>
                <li>[phone number]</li>
                <li>[social links]</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="footer-photo-band">
        <img src={modernHomePhoto} alt="" width="2400" height="1601" loading="lazy" />
        <div className="footer-photo-scrim" aria-hidden="true" />
        <p className="footer-photo-name" aria-hidden="true">
          <span>FIX</span><span className="footer-photo-flow">FLOW</span>
        </p>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} FixFlow. All rights reserved.</p>
        <p>Expert help, right at home.</p>
      </div>
    </footer>
  )
}
