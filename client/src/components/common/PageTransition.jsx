// Play a brief orange ribbon wipe on initial load and when switching routes.
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

// Original sweeping diagonal ribbon curve spanning the viewport.
const RIBBON_PATH =
  'M-80 860 C160 660 220 260 520 180 C820 100 940 520 690 720 C440 920 210 660 360 440 C510 220 820 240 1090 120'

export default function PageTransition() {
  const { pathname } = useLocation()
  const overlayRef = useRef(null)
  const pathRef = useRef(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const overlay = overlayRef.current
    const path = pathRef.current
    if (!overlay || !path) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      gsap.set(overlay, { autoAlpha: 0 })
      return
    }

    const totalLength = path.getTotalLength()
    gsap.killTweensOf([overlay, path])

    const timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { autoAlpha: 0 })
        gsap.set(path, { strokeWidth: 0, strokeDashoffset: totalLength })
      },
    })

    if (isFirstRender.current) {
      // On initial load, sweep the orange ribbon away to reveal the page immediately.
      isFirstRender.current = false
      timeline
        .set(overlay, { autoAlpha: 1 })
        .set(path, {
          strokeDasharray: totalLength,
          strokeDashoffset: 0,
          strokeWidth: 420,
        })
        .to(path, {
          strokeDashoffset: -totalLength,
          strokeWidth: 0,
          duration: 0.72,
          ease: 'power3.inOut',
        })
    } else {
      // On route change, draw a fast ribbon pass across the new view.
      timeline
        .set(overlay, { autoAlpha: 1 })
        .set(path, {
          strokeDasharray: totalLength,
          strokeDashoffset: totalLength,
          strokeWidth: 0,
        })
        .to(path, {
          strokeDashoffset: 0,
          strokeWidth: 320,
          duration: 0.24,
          ease: 'power2.out',
        })
        .to(path, {
          strokeDashoffset: -totalLength,
          strokeWidth: 0,
          duration: 0.34,
          ease: 'power3.in',
        })
    }

    return () => {
      timeline.kill()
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
    </div>
  )
}
