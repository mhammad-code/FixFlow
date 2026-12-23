// Offer a keyboard-accessible switch to the other color theme.
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  const label = theme === 'dark' ? 'Switch to warm cream mode' : 'Switch to dark mode'

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
    </button>
  )
}
