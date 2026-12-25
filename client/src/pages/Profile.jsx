// Let signed-in users edit personal details, and let workers manage their profile and schedule.
import { useEffect, useState } from 'react'
import { Building2, Check, MapPin, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { getMyProfile, updateMyProfile } from '../api/userApi.js'
import { getCategories } from '../api/categoryApi.js'
import { getOwnWorkerProfile, updateWorkerProfile, uploadWorkerPhoto } from '../api/workerApi.js'
import StatusBadge from '../components/common/StatusBadge.jsx'
import { WorkerAvatar } from '../components/common/WorkerCard.jsx'
import WorkerPhotoCrop from '../components/common/WorkerPhotoCrop.jsx'

const WEEKDAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

function getMissingWorkerFields(profile) {
  const fields = [
    ['worker-photo', 'profile photo', profile.photoUrl],
    ['worker-category', 'service category', profile.categorySlug],
    ['worker-city', 'city', profile.city.trim()],
    ['worker-area', 'area', profile.area.trim()],
    ['worker-fee', 'visit fee', profile.visitFeePKR != null && profile.visitFeePKR !== ''],
    ['worker-day-0', 'at least one working day', profile.availableWeekdays.length],
  ]
  return fields.filter(([, , filled]) => !filled)
}

export default function Profile() {
  const { user, restoreSession } = useAuth()
  const isWorker = user?.role === 'worker'

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [accountMsg, setAccountMsg] = useState('')
  const [accountError, setAccountError] = useState('')
  const [accountBusy, setAccountBusy] = useState(false)
  const [accountLoadState, setAccountLoadState] = useState('loading')

  const [categories, setCategories] = useState([])
  const [workerProfile, setWorkerProfile] = useState(null)
  const [workerLoading, setWorkerLoading] = useState(isWorker)
  const [workerMsg, setWorkerMsg] = useState('')
  const [workerError, setWorkerError] = useState('')
  const [workerBusy, setWorkerBusy] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [photoSelection, setPhotoSelection] = useState(0)
  const [photoError, setPhotoError] = useState('')
  const [photoMessage, setPhotoMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getMyProfile(controller.signal)
      .then(data => {
        setName(data.name || '')
        setPhone(data.phone || '')
        setAccountLoadState('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setAccountLoadState('error')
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
    if (accountLoadState !== 'ready' || accountBusy) return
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

  function handlePhotoSelection(event) {
    if (photoBusy || workerBusy) return
    const file = event.currentTarget.files[0]
    event.currentTarget.value = ''
    if (!file) return
    setPhotoError('')
    setPhotoMessage('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setPhotoError('Choose a JPG, PNG, or WebP photo up to 5 MB.')
      return
    }
    setSelectedPhoto(file)
    setPhotoSelection(previous => previous + 1)
  }

  async function handlePhotoUpload(preparedPhoto) {
    if (photoBusy || workerBusy) return
    setPhotoError('')
    setPhotoBusy(true)
    try {
      const photo = await preparedPhoto
      if (!photo) {
        setPhotoError('Could not prepare the cropped photo. Please try again.')
        return
      }
      const { photoUrl } = await uploadWorkerPhoto(photo)
      setWorkerProfile(previous => ({ ...previous, photoUrl }))
      setWorkerError('')
      setPhotoMessage('Profile photo saved.')
      setSelectedPhoto(null)
    } catch (error) {
      setPhotoError(error.response?.data?.error?.message || 'Could not upload your photo. Please try again.')
    } finally {
      setPhotoBusy(false)
    }
  }

  async function handleWorkerSave(event) {
    event.preventDefault()
    if (workerBusy || photoBusy) return
    const missing = getMissingWorkerFields(workerProfile)
    if (missing.length) {
      setWorkerMsg('')
      setWorkerError(`Complete the required fields before saving: ${missing.map(([, label]) => label).join(', ')}.`)
      document.getElementById(missing[0][0])?.focus()
      return
    }
    if (!event.currentTarget.reportValidity()) return
    const resubmit = event.nativeEvent.submitter?.value === 'resubmit'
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
    <main className="detail-page account-profile-page">
      <header className="services-header">
        <h1 className="services-title">
          Account <em>Profile.</em>
        </h1>
        <p className="theme-muted">Manage your personal details{isWorker ? ', service fee and weekly schedule.' : '.'}</p>
      </header>

      <section className="detail-card profile-form-card">
        <h2 id="personal-details-heading">Personal details</h2>
        <form className="booking-form personal-details-form" aria-labelledby="personal-details-heading" onSubmit={handleAccountSave}>
          <div className="personal-details-fields">
            <div className="booking-field">
              <label htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                type="text"
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={event => setName(event.target.value)}
                disabled={accountLoadState !== 'ready'}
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
                autoComplete="tel"
                placeholder="e.g. 0300-1234567"
                value={phone}
                onChange={event => setPhone(event.target.value)}
                disabled={accountLoadState !== 'ready'}
              />
            </div>
          </div>

          {accountLoadState === 'loading' && <p className="theme-muted" role="status">Loading personal details…</p>}
          {accountLoadState === 'error' && (
            <p className="auth-error" role="alert">Could not load your personal details. Refresh to try again.</p>
          )}
          {accountError && <p className="auth-error" role="alert">{accountError}</p>}
          {accountMsg && <p className="profile-success text-sm" role="status"><Check size={15} aria-hidden="true" /> {accountMsg}</p>}

          <button className="auth-action booking-submit" type="submit" disabled={accountBusy || accountLoadState !== 'ready'}>
            <Save size={17} aria-hidden="true" /> {accountBusy ? 'Saving...' : 'Save details'}
          </button>
        </form>
      </section>

      {isWorker && (
        <section className="detail-card profile-form-card">
          <div className="booking-header">
            <h2>Worker profile &amp; schedule</h2>
            {workerProfile && <StatusBadge status={workerProfile.approval} />}
          </div>

          {workerLoading && <p className="theme-muted mt-4" role="status">Loading worker profile...</p>}
          {!workerLoading && !workerProfile && workerError && <p className="auth-error" role="alert">{workerError}</p>}

          {workerProfile && (
            <p className="theme-muted text-sm mt-3">
              Before saving or getting approved, upload a profile photo, choose your service category,
              enter your city, area and visit fee, and select at least one working day.
            </p>
          )}

          {workerProfile && (
            <div className="booking-form worker-photo-form">
              <WorkerAvatar name={name} photoUrl={workerProfile.photoUrl} />
              <div className="booking-field">
                <label htmlFor="worker-photo">Profile photo (required)</label>
                <p className="theme-muted text-sm" id="worker-photo-help">
                  Choose a clear photo of yourself, then crop it before saving. JPG, PNG, or WebP up to 5 MB.
                  Your photo appears on your public listing when it is visible.
                </p>
                <input id="worker-photo" type="file" onChange={handlePhotoSelection}
                  accept="image/jpeg,image/png,image/webp" aria-describedby="worker-photo-help"
                  disabled={photoBusy || workerBusy} />
              </div>
              {selectedPhoto && <WorkerPhotoCrop key={photoSelection} file={selectedPhoto}
                busy={photoBusy} disabled={workerBusy} onSave={handlePhotoUpload}
                onCancel={() => { setSelectedPhoto(null); setPhotoError('') }} />}
              {photoError && <p className="auth-error" role="alert">{photoError}</p>}
              {photoMessage && <p className="profile-success text-sm" role="status">{photoMessage}</p>}
            </div>
          )}

          {!workerLoading && workerProfile && (
            <form className="booking-form" onSubmit={handleWorkerSave} noValidate>
              {workerProfile.approval === 'rejected' && workerProfile.rejectionReason && (
                <p className="auth-error" role="alert">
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
                  <label htmlFor="worker-category">Service category (required)</label>
                  <select
                    id="worker-category"
                    value={workerProfile.categorySlug}
                    onChange={event => updateField('categorySlug', event.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="booking-field">
                  <label htmlFor="worker-fee">Visit fee in PKR (required)</label>
                  <input
                    id="worker-fee"
                    type="number"
                    min="0"
                    max="100000"
                    value={workerProfile.visitFeePKR ?? ''}
                    onChange={event => updateField('visitFeePKR', event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="profile-two-col profile-location-fields">
                <div className="booking-field">
                  <label htmlFor="worker-city">City (required)</label>
                  <div className="field-with-icon">
                    <Building2 size={16} aria-hidden="true" />
                    <input
                      id="worker-city"
                      type="text"
                      maxLength={60}
                      placeholder="e.g. Lahore"
                      value={workerProfile.city}
                      onChange={event => updateField('city', event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="booking-field">
                  <label htmlFor="worker-area">Area or neighbourhood (required)</label>
                  <div className="field-with-icon">
                    <MapPin size={16} aria-hidden="true" />
                    <input
                      id="worker-area"
                      type="text"
                      maxLength={80}
                      placeholder="e.g. Gulberg"
                      value={workerProfile.area}
                      onChange={event => updateField('area', event.target.value)}
                      required
                    />
                  </div>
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
                <legend>Working days (select at least one)</legend>
                <div className="weekday-grid">
                  {WEEKDAYS.map(day => {
                    const active = workerProfile.availableWeekdays.includes(day.value)
                    return (
                      <button
                        key={day.value}
                        id={`worker-day-${day.value}`}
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

              {workerError && <p className="auth-error" role="alert">{workerError}</p>}
              {workerMsg && <p className="profile-success text-sm" role="status"><Check size={15} aria-hidden="true" /> {workerMsg}</p>}

              <div className="profile-button-row">
                <button className="auth-action booking-submit" type="submit" disabled={workerBusy || photoBusy}>
                  <Save size={17} aria-hidden="true" /> {workerBusy ? 'Saving...' : 'Save profile & schedule'}
                </button>
                {workerProfile.approval === 'rejected' && (
                  <button
                    className="filter-reset"
                    type="submit"
                    value="resubmit"
                    disabled={workerBusy || photoBusy}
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
