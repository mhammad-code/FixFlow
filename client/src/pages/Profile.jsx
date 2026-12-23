// Let signed-in users edit personal details, and let workers manage their profile and schedule.
import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { getMyProfile, updateMyProfile } from '../api/userApi.js'
import { getCategories } from '../api/categoryApi.js'
import { getOwnWorkerProfile, updateWorkerProfile } from '../api/workerApi.js'

const WEEKDAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

export default function Profile() {
  const { user, restoreSession } = useAuth()
  const isWorker = user?.role === 'worker'

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [accountMsg, setAccountMsg] = useState('')
  const [accountError, setAccountError] = useState('')
  const [accountBusy, setAccountBusy] = useState(false)

  const [categories, setCategories] = useState([])
  const [workerProfile, setWorkerProfile] = useState(null)
  const [workerLoading, setWorkerLoading] = useState(isWorker)
  const [workerMsg, setWorkerMsg] = useState('')
  const [workerError, setWorkerError] = useState('')
  const [workerBusy, setWorkerBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getMyProfile(controller.signal)
      .then(data => {
        setName(data.name || '')
        setPhone(data.phone || '')
      })
      .catch(() => {
        // Fallback to session user if profile fetch fails briefly.
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!isWorker) return
    const controller = new AbortController()
    setWorkerLoading(true)

    Promise.all([
      getCategories(controller.signal),
      getOwnWorkerProfile(controller.signal),
    ])
      .then(([cats, profile]) => {
        setCategories(cats)
        setWorkerProfile(profile)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setWorkerError('Could not load your worker profile. Please refresh.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setWorkerLoading(false)
      })

    return () => controller.abort()
  }, [isWorker])

  async function handleAccountSave(event) {
    event.preventDefault()
    setAccountBusy(true)
    setAccountMsg('')
    setAccountError('')
    try {
      await updateMyProfile({ name, phone })
      await restoreSession()
      setAccountMsg('Personal details updated.')
    } catch (err) {
      setAccountError(err.response?.data?.error?.message || 'Could not update personal details.')
    } finally {
      setAccountBusy(false)
    }
  }

  function updateField(field, value) {
    setWorkerProfile(prev => ({ ...prev, [field]: value }))
    setWorkerMsg('')
    setWorkerError('')
  }

  function toggleWeekday(dayValue) {
    setWorkerProfile(prev => {
      const hasDay = prev.availableWeekdays.includes(dayValue)
      const nextDays = hasDay
        ? prev.availableWeekdays.filter(d => d !== dayValue)
        : [...prev.availableWeekdays, dayValue].sort((a, b) => a - b)
      return { ...prev, availableWeekdays: nextDays }
    })
    setWorkerMsg('')
    setWorkerError('')
  }

  async function handleWorkerSave(event, resubmit = false) {
    if (event) event.preventDefault()
    setWorkerBusy(true)
    setWorkerMsg('')
    setWorkerError('')
    try {
      const payload = {
        categorySlug: workerProfile.categorySlug || undefined,
        city: workerProfile.city,
        area: workerProfile.area,
        bio: workerProfile.bio,
        experienceYears: Number(workerProfile.experienceYears),
        visitFeePKR: Number(workerProfile.visitFeePKR),
        availableWeekdays: workerProfile.availableWeekdays,
        available: workerProfile.available,
        ...(resubmit ? { resubmit: true } : {}),
      }
      const updated = await updateWorkerProfile(payload)
      setWorkerProfile(updated)
      setWorkerMsg(resubmit ? 'Profile resubmitted for approval.' : 'Worker profile and schedule saved.')
    } catch (err) {
      setWorkerError(err.response?.data?.error?.message || 'Could not save worker profile.')
    } finally {
      setWorkerBusy(false)
    }
  }

  return (
    <main className="detail-page">
      <header className="services-header">
        <h1>Account Profile</h1>
        <p className="theme-muted">Manage your personal details{isWorker ? ', service fee and weekly schedule.' : '.'}</p>
      </header>

      <section className="detail-card profile-form-card">
        <h2>Personal details</h2>
        <form className="booking-form" onSubmit={handleAccountSave}>
          <div className="booking-field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              type="text"
              minLength={2}
              maxLength={80}
              value={name}
              onChange={event => setName(event.target.value)}
              required
            />
          </div>

          <div className="booking-field">
            <label htmlFor="profile-email">Email address</label>
            <input id="profile-email" type="email" value={user?.email || ''} disabled />
          </div>

          <div className="booking-field">
            <label htmlFor="profile-phone">Phone number</label>
            <input
              id="profile-phone"
              type="tel"
              maxLength={24}
              placeholder="e.g. 0300-1234567"
              value={phone}
              onChange={event => setPhone(event.target.value)}
            />
          </div>

          {accountError && <p className="theme-alert text-sm" role="alert">{accountError}</p>}
          {accountMsg && <p className="profile-success text-sm" role="status"><Check size={15} aria-hidden="true" /> {accountMsg}</p>}

          <button className="auth-action booking-submit" type="submit" disabled={accountBusy}>
            <Save size={17} aria-hidden="true" /> {accountBusy ? 'Saving...' : 'Save details'}
          </button>
        </form>
      </section>

      {isWorker && (
        <section className="detail-card profile-form-card">
          <div className="booking-header">
            <h2>Worker profile &amp; schedule</h2>
            {workerProfile && (
              <span className="booking-status">{workerProfile.approval}</span>
            )}
          </div>

          {workerLoading && <p className="theme-muted mt-4" role="status">Loading worker profile...</p>}

          {!workerLoading && workerProfile && (
            <form className="booking-form" onSubmit={handleWorkerSave}>
              {workerProfile.approval === 'rejected' && workerProfile.rejectionReason && (
                <p className="theme-alert text-sm" role="alert">
                  Rejection reason: {workerProfile.rejectionReason}
                </p>
              )}

              <label className="availability-toggle">
                <input
                  type="checkbox"
                  checked={workerProfile.available}
                  onChange={event => updateField('available', event.target.checked)}
                />
                <span>Available for new bookings</span>
              </label>

              <p className="theme-muted text-sm">
                Turning off availability stops new requests without deleting existing bookings.
              </p>

              <div className="profile-two-col">
                <div className="booking-field">
                  <label htmlFor="worker-category">Service category</label>
                  <select
                    id="worker-category"
                    value={workerProfile.categorySlug}
                    onChange={event => updateField('categorySlug', event.target.value)}
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="booking-field">
                  <label htmlFor="worker-fee">Fixed visit fee (PKR)</label>
                  <input
                    id="worker-fee"
                    type="number"
                    min="0"
                    max="100000"
                    value={workerProfile.visitFeePKR}
                    onChange={event => updateField('visitFeePKR', event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="profile-two-col">
                <div className="booking-field">
                  <label htmlFor="worker-city">City</label>
                  <input
                    id="worker-city"
                    type="text"
                    maxLength={60}
                    placeholder="e.g. Lahore"
                    value={workerProfile.city}
                    onChange={event => updateField('city', event.target.value)}
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="worker-area">Area</label>
                  <input
                    id="worker-area"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. Gulberg"
                    value={workerProfile.area}
                    onChange={event => updateField('area', event.target.value)}
                  />
                </div>
              </div>

              <div className="booking-field">
                <label htmlFor="worker-experience">Years of experience</label>
                <input
                  id="worker-experience"
                  type="number"
                  min="0"
                  max="60"
                  value={workerProfile.experienceYears}
                  onChange={event => updateField('experienceYears', event.target.value)}
                />
              </div>

              <div className="booking-field">
                <label htmlFor="worker-bio">Short bio</label>
                <textarea
                  id="worker-bio"
                  rows={3}
                  maxLength={600}
                  placeholder="Describe your experience and the type of jobs you handle."
                  value={workerProfile.bio}
                  onChange={event => updateField('bio', event.target.value)}
                />
              </div>

              <fieldset className="slot-group">
                <legend>Working days</legend>
                <div className="weekday-grid">
                  {WEEKDAYS.map(day => {
                    const active = workerProfile.availableWeekdays.includes(day.value)
                    return (
                      <button
                        key={day.value}
                        type="button"
                        className={active ? 'slot-button is-selected' : 'slot-button'}
                        aria-pressed={active}
                        onClick={() => toggleWeekday(day.value)}
                      >
                        {day.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {workerError && <p className="theme-alert text-sm" role="alert">{workerError}</p>}
              {workerMsg && <p className="profile-success text-sm" role="status"><Check size={15} aria-hidden="true" /> {workerMsg}</p>}

              <div className="profile-button-row">
                <button className="auth-action booking-submit" type="submit" disabled={workerBusy}>
                  <Save size={17} aria-hidden="true" /> {workerBusy ? 'Saving...' : 'Save profile & schedule'}
                </button>
                {workerProfile.approval === 'rejected' && (
                  <button
                    className="filter-reset"
                    type="button"
                    disabled={workerBusy}
                    onClick={() => handleWorkerSave(null, true)}
                  >
                    Resubmit for approval
                  </button>
                )}
              </div>
            </form>
          )}
        </section>
      )}
    </main>
  )
}
