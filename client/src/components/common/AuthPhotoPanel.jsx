// Pair the desktop auth form with FixFlow's home-repair photograph.
import homeRepairPhoto from '../../assets/images/hero-home-repair-15406536-mobile.webp'

export default function AuthPhotoPanel() {
  return (
    <figure className="auth-photo-panel">
      <div className="auth-photo-art">
        <img src={homeRepairPhoto} alt="A tradesperson drilling an interior wall" width="660" height="1065" loading="lazy" />
      </div>
      <figcaption>EXPERT HELP,<br />RIGHT AT <em>HOME.</em></figcaption>
    </figure>
  )
}
