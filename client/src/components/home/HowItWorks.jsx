// Explain the three steps from choosing a service to requesting a visit.
import { Search, UserRoundCheck, CalendarCheck } from 'lucide-react'

const steps = [
  {
    title: 'Choose a Service',
    description: 'Browse our services and select the help you need.',
    Icon: Search,
  },
  {
    title: 'Select a Professional',
    description: 'Compare worker profiles, experience and visit fees.',
    Icon: UserRoundCheck,
  },
  {
    title: 'Book an Appointment',
    description: 'Choose a convenient date and time and send your booking request.',
    Icon: CalendarCheck,
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-it-works"
      tabIndex={-1} aria-labelledby="how-it-works-title">
      <h2 id="how-it-works-title">How It Works</h2>
      <ol>
        {steps.map(({ title, description, Icon }, index) => (
          <li key={title}>
            <div className="how-step-marker" aria-hidden="true">
              <Icon size={26} strokeWidth={1.7} />
              <span>{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
