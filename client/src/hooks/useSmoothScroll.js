// Enable Lenis smooth scrolling on desktop viewports while respecting reduced motion.
import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isDesktop = window.matchMedia('(min-width: 64rem)').matches
    if (prefersReduced || !isDesktop) return

    const lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.1 })
    lenis.on('scroll', ScrollTrigger.update)

    function onTick(time) {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(onTick)
      lenis.destroy()
    }
  }, [])
}
