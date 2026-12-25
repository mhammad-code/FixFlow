// Refresh the visible booking dashboard and cancel a superseded request.
import { useCallback, useEffect, useRef } from 'react'

export default function useBookingRefresh(loadBookings) {
  const pending = useRef(null)
  const refresh = useCallback(() => {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    return loadBookings(controller.signal)
  }, [loadBookings])

  useEffect(() => {
    function refreshVisible() {
      if (!document.hidden) refresh()
    }
    refresh()
    const interval = window.setInterval(refreshVisible, 20_000)
    window.addEventListener('focus', refreshVisible)
    document.addEventListener('visibilitychange', refreshVisible)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refreshVisible)
      document.removeEventListener('visibilitychange', refreshVisible)
      pending.current?.abort()
    }
  }, [refresh])

  return refresh
}
