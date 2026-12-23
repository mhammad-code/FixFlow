// Show shared FixFlow branding, navigation links, services and copyright below every page.
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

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
  const currentYear = new Date().getFullYear()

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
              {quickLinks.map(([label, to]) => (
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

        <div className="footer-bottom">
          <p>&copy; {currentYear} FixFlow. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
