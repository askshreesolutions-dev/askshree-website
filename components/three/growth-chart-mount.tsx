"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { cn } from "@/lib/utils"

/**
 * Keeps three.js out of the initial bundle and off the server. Until the
 * scene arrives, and on any device without WebGL, the flat blueprint
 * elevation below stands in, so the hero is never an empty box.
 */
const GrowthChart = dynamic(() => import("./growth-chart"), {
  ssr: false,
  loading: () => <ChartFallback />,
})

/** Probed once per session, creating a context is not free. */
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

export function GrowthChartMount({ className }: { className?: string }) {
  // A client-only reading, taken without an effect: the server snapshot is
  // null so the markup matches, and the client resolves it on first render.
  const supported = React.useSyncExternalStore<boolean | null>(
    noopSubscribe,
    detectWebGL,
    () => null
  )

  if (supported === false) {
    return <ChartFallback className={className} />
  }

  return (
    <div className={cn("relative", className)}>
      {supported === null ? (
        <ChartFallback />
      ) : (
        <GrowthChart className="size-full" />
      )}
    </div>
  )
}

/** A flat elevation of the same figure: the bars, the curve and the head. */
function ChartFallback({ className }: { className?: string }) {
  return (
    <div className={cn("grid size-full place-items-center", className)}>
      <svg
        viewBox="0 0 420 340"
        className="h-full max-h-[380px] w-full max-w-[520px]"
        role="img"
        aria-label="A rising bar chart with a growth arrow sweeping upward across it"
      >
        <defs>
          <linearGradient id="gc-bar" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#233a4e" />
            <stop offset="100%" stopColor="#5980a6" />
          </linearGradient>
        </defs>
        <g stroke="#b5d9fd" strokeWidth="0.75" opacity="0.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1="20" y1={40 + i * 48} x2="400" y2={40 + i * 48} />
          ))}
        </g>
        {[
          [70, 232, 46],
          [128, 200, 78],
          [186, 158, 120],
          [244, 112, 166],
          [302, 62, 216],
        ].map(([x, y, h], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="38"
            height={h}
            fill="url(#gc-bar)"
            stroke="#b5d9fd"
            strokeWidth="0.75"
          />
        ))}
        <path
          d="M30 290 C 110 276, 170 214, 226 160 S 320 66, 384 34"
          fill="none"
          stroke="#6f97bd"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M370 26 L394 28 L380 48 Z" fill="#6f97bd" />
      </svg>
    </div>
  )
}
