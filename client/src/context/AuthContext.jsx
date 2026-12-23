// Restore the account on refresh and update it after server-confirmed actions.
import { createContext, useContext, useEffect, useState } from 'react'
import { authMessage, getSession, loginAccount, logoutAccount, registerAccount } from '../api/authApi.js'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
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

  async function register(fields) {
    setUser(await registerAccount(fields))
  }

  async function login(credentials) {
    setUser(await loginAccount(credentials))
  }

  async function logout() {
    await logoutAccount()
    setUser(null)
  }

  if (loading) return <main className="p-8" role="status">Checking your session...</main>
  if (error) return (
    <main className="p-8">
      <p role="alert">{error}</p>
      <button className="mt-4 underline" onClick={restoreSession}>Retry</button>
    </main>
  )
  return (
    <AuthContext.Provider value={{ user, register, login, logout, restoreSession }}>
      {children}
    </AuthContext.Provider>
  )
}
