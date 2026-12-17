"use client"

import * as React from "react"
import Lenis from "lenis"

/**
 * How closely the page tracks the wheel, from 0 to 1.
 *
 * Higher is tighter and more responsive; lower glides for longer. If smooth
 * scrolling still feels disconnected from the input, raise this before
 * reaching for anything else. Setting ENABLED to false turns it off entirely
 * and hands scrolling back to the browser, which is a legitimate choice: the
 * rest of the site does not depend on Lenis.
 */
const LERP = 0.16
const ENABLED = true

/**
 * Lenis smooth scrolling, mounted once for the whole app.
 *
 * Two things it has to get right beyond the basics:
 *  - it must not run under `prefers-reduced-motion` (Lenis hijacks the wheel,
 *    which is exactly what that preference is asking us not to do), and
 *  - in-page anchors have to be handed to Lenis, since native hash jumps fight
 *    its virtual scroll position.
 */
export function SmoothScroll() {
  React.useEffect(() => {
    if (!ENABLED) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return

    // `lerp` rather than `duration`: a duration-based ease restarts a fixed
    // ~1s animation on every wheel tick, so a burst of ticks reads as the page
    // lagging behind the input. A per-frame lerp always chases the live target,
    // which keeps the wheel feeling connected while still smoothing the motion.
    const lenis = new Lenis({
      lerp: LERP,
      wheelMultiplier: 1,
      touchMultiplier: 1.8,
      // Touch devices already smooth-scroll natively, and overriding it there
      // is what makes a page feel heavy on a phone.
      syncTouch: false,
    })

    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const headerOffset = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(
        "--header-h"
      )
      return -(parseInt(raw, 10) || 72) - 16
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.button !== 0) return
      const anchor = (e.target as HTMLElement)?.closest?.("a")
      if (!anchor) return

      const href = anchor.getAttribute("href")
      if (!href?.startsWith("#") || href === "#") return

      const target = document.querySelector(href)
      if (!target) return

      e.preventDefault()
      lenis.scrollTo(target as HTMLElement, { offset: headerOffset() })
      history.pushState(null, "", href)
    }

    document.addEventListener("click", onClick)

    return () => {
      document.removeEventListener("click", onClick)
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  return null
}
