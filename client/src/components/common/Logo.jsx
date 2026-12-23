// Pair the FixFlow roofline monogram with the two-tone wordmark.

export default function Logo() {
  return (
    <span className="fixflow-logo">
      <svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">
        <path d="M7 20L34 3L32 15L16 26L15 34H28L26 43H13L10 58H0Z" />
        <path className="logo-flow" d="M38 3L63 20L61 30L46 20L43 34H59L57 43H41L38 58H27Z" fill="currentColor" />
      </svg>
      <span>Fix<span className="logo-flow">Flow</span></span>
    </span>
  )
}
