// Render a concise text label for each booking or approval status.
export default function StatusBadge({ status, overdue = false }) {
  const labels = { accepted: 'Confirmed', awaiting_confirmation: 'Awaiting customer confirmation' }
  const label = overdue
    ? status === 'awaiting_confirmation' ? 'Confirmation expired' : 'Overdue (pending)'
    : (labels[status] ?? String(status || '').replaceAll('_', ' '))
  const tone = overdue || status === 'awaiting_confirmation'
    ? 'status-badge is-warning'
    : status === 'completed' || status === 'approved'
      ? 'status-badge is-success'
      : ['rejected', 'declined', 'cancelled'].includes(status)
        ? 'status-badge is-muted'
        : 'status-badge'

  return <span className={tone}>{label}</span>
}
