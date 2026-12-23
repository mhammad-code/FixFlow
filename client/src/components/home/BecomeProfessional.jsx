// Offer registration or dashboard access without changing the signed-in role.
import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAuth } from '../../context/AuthContext.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function BecomeProfessional() {
  const sectionRef = useRef(null)
  const { user } = useAuth()
  const isWorker = user?.role === 'worker'

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const scroller = root.closest('.app-shell')
    const useCustomScroller = window.matchMedia('(max-width: 63.99rem)').matches && scroller

    const ctx = gsap.context(() => {
      gsap.from(root, {
        y: 28,
        autoAlpha: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 88%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="become-a-professional"
      className="professional-banner"
      tabIndex={-1}
      aria-labelledby="professional-title"
    >
      <div className="professional-copy">
        <span className="professional-badge">For Professionals</span>
        <h2 id="professional-title">
          TURN YOUR SKILLS<br />INTO <em>EARNINGS.</em>
        </h2>
        <p>Join FixFlow as a professional, manage your availability and connect with customers in your area.</p>
      </div>

      {user && !isWorker ? (
        <p className="professional-note">
          To work as a professional, sign out and register a separate worker account with a different email.
        </p>
      ) : (
        <Link className="professional-cta" to={isWorker ? '/worker' : '/register?role=worker'}>
          <span>{isWorker ? 'Go to Dashboard' : 'Join as a Professional'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}
