"use client"

import * as React from "react"
import dynamic from "next/dynamic"

/**
 * Keeps three.js out of the initial bundle and off the server, the same way
 * the hero's chart does.
 *
 * Unlike the hero there is no fallback figure: the field is pure atmosphere,
 * and the scene it sits behind, rail, squares and cards, is complete without
 * it. On a machine with no WebGL the section simply reads as a flat drawing,
 * which is on-brand anyway.
 */
const SpiralField = dynamic(() => import("./spiral-field"), { ssr: false })

/** Probed once per session; creating a context is not free. */
let webglSupport: boolean | null = null

function detectWebGL(): boolean {
  if (webglSupport !== null) return webglSupport
  try {
    const canvas = document.createElement("canvas")
    webglSupport = !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    )
  } catch {
    webglSupport = false
  }
  return webglSupport
}

const noopSubscribe = () => () => {}

export function SpiralFieldMount({
  unit,
  color,
  opacity = 0.75,
  progress,
  active,
}: {
  /** Projected distance from the eye at the reading beat, in px. */
  unit: number
  color: string
  opacity?: number
  progress: React.RefObject<number>
  /** False once the section is off screen, so the loop can idle. */
  active: boolean
}) {
  const supported = React.useSyncExternalStore<boolean | null>(
    noopSubscribe,
    detectWebGL,
    () => null
  )

  if (!supported || unit <= 0) return null

  return (
    <SpiralField
      unit={unit}
      color={color}
      opacity={opacity}
      progress={progress}
      active={active}
    />
  )
}
