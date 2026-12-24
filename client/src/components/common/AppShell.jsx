// Provide the shared layout and a focused layout for booking.
import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useMatch, useNavigationType } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function AppShell() {
  const shellRef = useRef(null)
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const isBooking = Boolean(useMatch('/book/:workerId'))
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    const changedPage = previousPath.current !== pathname
    previousPath.current = pathname
    if (!changedPage || hash || navigationType === 'POP') return

    // Desktop scrolls the window; on smaller screens the shell itself scrolls.
    shellRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, navigationType])

  return (
    <div className={isBooking ? 'app-shell app-shell-booking' : 'app-shell'} ref={shellRef}>
      {!isBooking && <Navbar />}
      <Outlet />
      {!isBooking && <Footer />}
    </div>
  )
}
