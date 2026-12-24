// Keep booking cards and detail pages aligned on the actions shown to each role.
export function getAllowedBookingActions(booking, role) {
  const startsInFuture = new Date(booking.scheduledAt).getTime() > Date.now()
  if (role === 'customer' && startsInFuture) {
    if (booking.status === 'pending') {
      return [{ action: 'cancel', label: 'Cancel request', style: 'secondary' }]
    }
    if (booking.status === 'awaiting_confirmation') {
      return [
        { action: 'confirm', label: 'Confirm visit', style: 'primary' },
        { action: 'decline', label: 'Decline visit', style: 'secondary' },
      ]
    }
  }
  if (role === 'worker') {
    if (booking.status === 'pending') {
      const actions = []
      if (startsInFuture) actions.push({ action: 'accept', label: 'Accept request', style: 'primary' })
      actions.push({ action: 'reject', label: 'Reject request', style: 'secondary' })
      return actions
    }
    if (booking.status === 'accepted' && !startsInFuture) {
      return [{ action: 'start', label: 'Start job', style: 'primary' }]
    }
    if (booking.status === 'in_progress') {
      return [{ action: 'complete', label: 'Mark completed', style: 'primary' }]
    }
  }
  return []
}
