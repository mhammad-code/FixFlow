// Render a concise text label for each booking or approval status.
export default function StatusBadge({ status, overdue = false }) {
  const label = overdue ? 'Overdue (pending)' : String(status || '').replace('_', ' ')
  const tone = overdue
    ? 'status-badge is-warning'
    : status === 'completed' || status === 'approved'
      ? 'status-badge is-success'
      : status === 'rejected' || status === 'cancelled'
        ? 'status-badge is-muted'
        : 'status-badge'

  return <span className={tone}>{label}</span>
}
