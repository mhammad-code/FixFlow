// Render a subtle moving FixFlow wordmark backdrop behind the Login and Register cards.
const ROWS = Array.from({ length: 10 }, (_, index) => index)
const WORDS = Array.from({ length: 6 }, (_, index) => index)

export default function AuthBackdrop() {
  return (
    <div className="auth-backdrop" aria-hidden="true">
      <div className="auth-backdrop-track">
        {[0, 1].map((block) => (
          <div key={block} className="auth-backdrop-block">
            {ROWS.map((row) => (
              <div key={`${block}-${row}`} className="auth-backdrop-row">
                {WORDS.map((word) => (
                  <span key={`${block}-${row}-${word}`}>FIXFLOW</span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
