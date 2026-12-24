// Cover the viewport until the orange ribbon transition finishes.
import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

// Original sweeping diagonal ribbon curve spanning the viewport.
const RIBBON_PATH =
  'M-80 860 C160 660 220 260 520 180 C820 100 940 520 690 720 C440 920 210 660 360 440 C510 220 820 240 1090 120'
const AUTH_ROUTE = /^\/(?:login|register)\/?$/i

export default function PageTransition() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const overlayRef = useRef(null)
  const fillRef = useRef(null)
  const pathRef = useRef(null)

  useLayoutEffect(() => {
    const overlay = overlayRef.current
    // The shared desktop auth frame animates these route changes itself.
    const authSlide = previousPath.current !== pathname && AUTH_ROUTE.test(previousPath.current) &&
      AUTH_ROUTE.test(pathname) && window.matchMedia('(min-width: 62rem)').matches
    previousPath.current = pathname
    if (authSlide || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(overlay, { autoAlpha: 0 })
      return
    }

    const fill = fillRef.current
    const path = pathRef.current
    const totalLength = path.getTotalLength()
    // React may already have mounted the next route. Cover it before the browser paints.
    gsap.set(overlay, { autoAlpha: 1 })
    gsap.set(fill, { scaleY: 0 })
    gsap.set(path, {
      strokeDasharray: totalLength,
      strokeDashoffset: totalLength,
      strokeWidth: 180,
    })

    let revealFrame
    const timeline = gsap.timeline()
      .to(path, { strokeDashoffset: 0, strokeWidth: 320, duration: 0.27, ease: 'power2.inOut' })
      .to(fill, { scaleY: 1, duration: 0.31, ease: 'sine.inOut' }, 0.09)
      // Let the full orange cover paint even when two timeline steps share a frame.
      .call(() => {
        revealFrame = requestAnimationFrame(() => {
          revealFrame = requestAnimationFrame(() => gsap.set(overlay, { autoAlpha: 0 }))
        })
      })

    return () => {
      timeline.kill()
      if (revealFrame !== undefined) cancelAnimationFrame(revealFrame)
    }
  }, [pathname])

  return (
    <div ref={overlayRef} className="page-wipe" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path
          ref={pathRef}
          className="page-wipe-path"
          d={RIBBON_PATH}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div ref={fillRef} className="page-wipe-fill" />
    </div>
  )
}
