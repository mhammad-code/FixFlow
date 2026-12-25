// Restore the account on refresh and update it after server-confirmed actions.
import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authMessage, getSession, loginAccount, logoutAccount } from '../api/authApi.js'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [user, setUser] = useState(null)
  const [justLoggedOut, setJustLoggedOut] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function restoreSession() {
    setLoading(true)
    setError('')
    try {
      setUser(await getSession())
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { restoreSession() }, [])

  // Reset the logout redirect flag once the visitor lands on the homepage.
  useEffect(() => {
    if (justLoggedOut && pathname === '/') {
      setJustLoggedOut(false)
    }
  }, [justLoggedOut, pathname])

  async function login(credentials) {
    setJustLoggedOut(false)
    setUser(await loginAccount(credentials))
  }

  async function logout() {
    await logoutAccount()
    setJustLoggedOut(true)
    setUser(null)
    navigate('/', { replace: true })
  }

  return (
    <AuthContext.Provider value={{ user, justLoggedOut, login, logout, restoreSession, loading, sessionError: error }}>
      {children}
    </AuthContext.Provider>
  )
}
