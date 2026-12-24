// Keep the photo and form frame mounted while switching between auth routes.
import { Outlet, useMatch } from 'react-router-dom'
import AuthBackdrop from './AuthBackdrop.jsx'
import { AuthBackLink } from './AuthPageHeader.jsx'
import AuthPhotoPanel from './AuthPhotoPanel.jsx'

export default function AuthLayout() {
  const isRegister = Boolean(useMatch('/register'))

  return (
    <main className={isRegister ? 'auth-shell register-shell' : 'auth-shell login-shell'}>
      <AuthBackdrop />
      <div className="auth-wrap">
        <AuthBackLink />
        <div className="auth-stage">
          <div className="auth-form-side"><Outlet /></div>
          <AuthPhotoPanel />
        </div>
      </div>
    </main>
  )
}
