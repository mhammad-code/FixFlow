// Keep one shared navigation header and footer around the current page.
import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function AppShell() {
  const shellRef = useRef(null)
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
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
    <div className="app-shell" ref={shellRef}>
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  )
}
