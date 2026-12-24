// Preview and export a worker's chosen square photo crop before upload.
import { useEffect, useRef, useState } from 'react'

const PHOTO_SIZE = 512
const CENTERED_CROP = { zoom: 1, horizontal: 50, vertical: 50 }

function drawPhotoCrop(canvas, image, { zoom, horizontal, vertical }) {
  const side = Math.min(image.naturalWidth, image.naturalHeight) / zoom
  const left = (image.naturalWidth - side) * horizontal / 100
  const top = (image.naturalHeight - side) * vertical / 100
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE)
  context.drawImage(image, left, top, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
}

const adjustmentControls = [
  { name: 'zoom', label: 'Zoom', min: 1, max: 3, step: 0.05 },
  { name: 'horizontal', label: 'Horizontal position', min: 0, max: 100, step: 1 },
  { name: 'vertical', label: 'Vertical position', min: 0, max: 100, step: 1 },
]

export default function WorkerPhotoCrop({ file, busy, disabled, onSave, onCancel }) {
  const canvas = useRef(null)
  const [image, setImage] = useState(null)
  const [crop, setCrop] = useState(CENTERED_CROP)
  const [error, setError] = useState('')

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const selectedImage = new Image()
    selectedImage.onload = () => {
      if (selectedImage.naturalWidth * selectedImage.naturalHeight > 25_000_000) {
        setError('Choose a photo under 25 megapixels.')
      } else {
        setImage(selectedImage)
      }
    }
    selectedImage.onerror = () => setError('This photo could not be opened. Choose another file.')
    selectedImage.src = url
    return () => {
      selectedImage.onload = null
      selectedImage.onerror = null
      URL.revokeObjectURL(url)
    }
  }, [file])

  useEffect(() => {
    if (image) drawPhotoCrop(canvas.current, image, crop)
  }, [image, crop])

  function saveCrop() {
    if (!image || disabled || busy) return
    drawPhotoCrop(canvas.current, image, crop)
    onSave(new Promise(resolve => canvas.current.toBlob(resolve, 'image/jpeg', 0.92)))
  }

  return (
    <fieldset className="worker-photo-crop" disabled={disabled || busy}>
      <legend>Crop your photo</legend>
      {!image && !error && <p className="theme-muted" role="status">Preparing photo preview…</p>}
      {image && (
        <div className="worker-photo-crop-grid">
          <canvas ref={canvas} width={PHOTO_SIZE} height={PHOTO_SIZE} role="img" aria-label="Cropped profile photo preview" />
          <div className="worker-photo-crop-adjustments">
            <p className="theme-muted text-sm">Adjust the photo so your face fits inside the circle.</p>
            {adjustmentControls.map(({ name, label, min, max, step }) => (
              <label key={name}>
                {label}
                <input type="range" min={min} max={max} step={step} value={crop[name]}
                  onChange={event => setCrop({ ...crop, [name]: Number(event.target.value) })} />
              </label>
            ))}
          </div>
        </div>
      )}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <div className="worker-photo-crop-actions">
        {image && <button className="auth-action booking-submit" type="button" onClick={saveCrop}>
          {busy ? 'Uploading…' : 'Save cropped photo'}
        </button>}
        <button className="profile-secondary-link" type="button" onClick={onCancel}>Cancel crop</button>
      </div>
    </fieldset>
  )
}
