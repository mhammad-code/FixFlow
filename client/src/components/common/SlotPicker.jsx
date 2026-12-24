// Show the worker's saved weekdays and load open hourly slots in Pakistan time.
import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import { getWorkerSlots } from '../../api/workerApi.js'

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000
const DAY_FORMAT = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

function buildWorkingDates(availableWeekdays) {
  const todayStr = new Date(Date.now() + PKT_OFFSET_MS).toISOString().slice(0, 10)
  const todayUtc = Date.parse(`${todayStr}T00:00:00.000Z`)
  return Array.from({ length: 14 }, (_, index) => {
    const dayDate = new Date(todayUtc + index * 24 * 60 * 60 * 1000)
    const value = dayDate.toISOString().slice(0, 10)
    return {
      weekday: dayDate.getUTCDay(),
      value,
      label: index === 0 ? `Today · ${DAY_FORMAT.format(dayDate)}` : DAY_FORMAT.format(dayDate),
    }
  }).filter(day => availableWeekdays.includes(day.weekday))
}

export default function SlotPicker({ workerId, availableWeekdays, selectedSlot, onSelect, refreshKey = 0 }) {
  const days = useMemo(() => buildWorkingDates(availableWeekdays), [availableWeekdays])
  const [chosenDate, setChosenDate] = useState('')
  const selectedDate = days.find(day => day.value === chosenDate)?.value ?? days[0]?.value ?? ''
  const [slots, setSlots] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    onSelect('')
    if (!selectedDate) return
    const controller = new AbortController()
    setStatus('loading')
    setSlots([])

    getWorkerSlots(workerId, selectedDate, controller.signal)
      .then(data => {
        setSlots(data.slots)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [workerId, selectedDate, refreshKey, onSelect])

  if (days.length === 0) {
    return <p className="theme-muted" role="status">This professional has no working days available to book.</p>
  }

  return (
    <div className="slot-picker">
      <div className="slot-field">
        <label htmlFor="booking-date">
          <CalendarDays size={16} aria-hidden="true" /> Select date (Pakistan time)
        </label>
        <select
          id="booking-date"
          value={selectedDate}
          onChange={event => setChosenDate(event.target.value)}
        >
          {days.map(day => (
            <option key={day.value} value={day.value}>{day.label}</option>
          ))}
        </select>
      </div>

      <fieldset className="slot-group">
        <legend>
          <Clock size={16} aria-hidden="true" /> Available 1-hour slots
        </legend>

        {status === 'loading' && <p className="theme-muted" role="status">Loading available slots...</p>}
        {status === 'error' && (
          <p className="theme-alert" role="alert">Could not load slots. Please try another date or refresh.</p>
        )}
        {status === 'ready' && slots.length === 0 && (
          <p className="theme-muted" role="status">No open slots on this date. Please choose another day.</p>
        )}
        {status === 'ready' && slots.length > 0 && (
          <div className="slot-grid">
            {slots.map(slot => {
              const isSelected = selectedSlot === slot.scheduledAt
              return (
                <button
                  key={slot.scheduledAt}
                  type="button"
                  className={isSelected ? 'slot-button is-selected' : 'slot-button'}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(slot.scheduledAt)}
                >
                  {slot.label}
                </button>
              )
            })}
          </div>
        )}
      </fieldset>
    </div>
  )
}
