// Explain the three booking steps using a refined open timeline and scroll reveal.
import { useEffect, useRef } from 'react'
import { Search, UserRoundCheck, CalendarCheck } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const steps = [
  {
    title: 'Choose a Service',
    description: 'Browse our services and select the help you need.',
    Icon: Search,
    tone: 'orange',
  },
  {
    title: 'Select a Professional',
    description: 'Compare worker profiles, experience and visit fees.',
    Icon: UserRoundCheck,
    tone: 'sky',
  },
  {
    title: 'Book an Appointment',
    description: 'Choose a convenient date and time and send your booking request.',
    Icon: CalendarCheck,
    tone: 'butter',
  },
]

export default function HowItWorks() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const scroller = root.closest('.app-shell')
    const useCustomScroller = window.matchMedia('(max-width: 63.99rem)').matches && scroller

    const ctx = gsap.context(() => {
      gsap.from('.how-head > *', {
        y: 20,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })

      gsap.from('.how-timeline > li', {
        y: 24,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.how-timeline',
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-title"
    >
      <div className="how-head">
        <p className="how-eyebrow">Three quick steps from browse to doorstep.</p>
        <h2 id="how-it-works-title">
          HOW IT <em>WORKS</em>
        </h2>
      </div>

      <ol className="how-timeline">
        {steps.map(({ title, description, Icon, tone }, index) => (
          <li key={title} className={`how-step how-tone-${tone}`}>
            <div className="how-step-marker" aria-hidden="true">
              <span className="how-step-ring">
                <Icon size={22} strokeWidth={2} />
              </span>
              <span className="how-step-num">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div className="how-step-body">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
