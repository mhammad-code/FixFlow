// Share the Home link and card header across both auth pages.
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export function AuthBackLink() {
  return (
    <Link className="auth-back-link" to="/">
      <ArrowLeft size={16} aria-hidden="true" />
      Back to home
    </Link>
  )
}

export default function AuthPageHeader() {
  return (
    <header className="auth-page-header">
      <Link className="auth-brand-link" to="/" aria-label="FixFlow home">
        <Logo />
      </Link>
      <ThemeToggle />
    </header>
  )
}
