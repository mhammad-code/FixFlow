// Share the theme chosen before React starts and remember explicit changes.
import { createContext, useContext, useState } from 'react'

const ThemeContext = createContext(null)

export function useTheme() {
  return useContext(ThemeContext)
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)

  function toggleTheme() {
    const next = theme === 'dark' ? 'cream' : 'dark'
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem('fixflow-theme', next)
    } catch {
      // Browsers that block storage can still switch themes for this visit.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
