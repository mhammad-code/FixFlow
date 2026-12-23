// Offer registration or dashboard access without changing the signed-in role.
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function BecomeProfessional() {
  const { user } = useAuth()
  const isWorker = user?.role === 'worker'

  return (
    <section id="become-a-professional" className="professional-banner"
      tabIndex={-1} aria-labelledby="professional-title">
      <div>
        <h2 id="professional-title">Turn your skills into <em>earnings.</em></h2>
        <p>Join FixFlow as a professional, manage your availability and connect with customers in your area.</p>
      </div>
      {user && !isWorker ? (
        <p className="professional-note">
          To work as a professional, sign out and register a separate worker account with a different email.
        </p>
      ) : (
        <Link to={isWorker ? '/worker' : '/register?role=worker'}>
          {isWorker ? 'Go to Dashboard' : 'Join as a Professional'}
          <ArrowRight size={19} aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}
