// Show FixFlow branding and footer links suited to the current account role.
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import mediumRepairPhoto from '../../assets/images/home-repair-960.webp'
import homeRepairPhoto from '../../assets/images/hero-home-repair-15406536.webp'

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

function scrollToFooterDestination(event) {
  const link = event.currentTarget
  if (link.hash || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  // Same-page and filter-only links do not trigger AppShell's route scroll reset.
  link.closest('.app-shell')?.scrollTo({ top: 0, behavior: 'instant' })
  window.scrollTo({ top: 0, behavior: 'instant' })
}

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
            <Link to={`/${user.role}`} onClick={scrollToFooterDestination}>{isAdmin ? 'Admin Dashboard' : 'Worker Dashboard'}</Link>
            <Link to="/profile" onClick={scrollToFooterDestination}>Account Profile</Link>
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
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="footer-logo-link" to="/" aria-label="FixFlow home" onClick={scrollToFooterDestination}>
              <Logo />
            </Link>
            <p className="footer-tagline">Expert help, right at home.</p>
            <p className="footer-copyright">&copy; {currentYear} FixFlow</p>
          </div>

          <nav className="footer-group" aria-label="Quick links">
            <h2>Quick Links</h2>
            <ul>
              {visibleQuickLinks.map(([label, to]) => (
                <li key={to}>
                  <Link to={to} onClick={scrollToFooterDestination}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-group" aria-label="Services">
            <h2>Services</h2>
            <ul>
              {serviceLinks.map(([label, slug]) => (
                <li key={slug}>
                  <Link to={`/services?category=${encodeURIComponent(slug)}`} onClick={scrollToFooterDestination}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-group footer-contact">
            <h2>Contact</h2>
            <ul>
              <li>
                <a href="https://wa.me/923241282469" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp with FixFlow at +92 324 1282469">
                  +92 324 1282469
                </a>
              </li>
              <li><a href="mailto:fixflow.support.pk@gmail.com">fixflow.support.pk@gmail.com</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-photo-band">
        <img src={homeRepairPhoto} srcSet={`${mediumRepairPhoto} 960w, ${homeRepairPhoto} 1920w`} sizes="100vw" alt="" width="1920" height="1440" loading="lazy" />
        <div className="footer-photo-scrim" aria-hidden="true" />
        <p className="footer-photo-name" aria-hidden="true">
          {[...'FIXFLOW'].map((letter, index) => (
            <span
              key={index}
              className={index >= 3 ? 'footer-photo-letter footer-photo-flow' : 'footer-photo-letter'}
              style={{ '--letter-delay': `${index * 5}%` }}
            >
              {letter}
            </span>
          ))}
        </p>
      </div>

    </footer>
  )
}
