"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { Frame } from "@/components/ds/frame"
import { Counter } from "@/components/ds/motion"
import type { DashboardStat } from "@/lib/content-types"
import { cn } from "@/lib/utils"

const EASE = [0.2, 0.7, 0.2, 1] as const

interface Trend {
  label: string
  series: number[]
}

interface Bars {
  label: string
  items: { name: string; value: number }[]
}

/**
 * The product hero figure, a stylised console rendered in the blueprint
 * language rather than a screenshot, so it can animate and never goes stale
 * against the real product.
 *
 * Everything animates once, on first sight: the counters run up, the trend
 * line draws itself, and the bars grow from their baseline.
 */
export function DashboardPanel({
  title,
  badge,
  footnote,
  disclaimer,
  stats,
  trend,
  bars,
  className,
}: {
  title: string
  badge: string
  footnote: string
  disclaimer: string
  stats: DashboardStat[]
  trend: Trend
  bars: Bars
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" })

  return (
    <div ref={ref} className={className}>
      <Frame className="flex flex-col bg-raised shadow-sheet">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <span className="font-heading text-[12px] tracking-[0.16em] text-steel-800 uppercase">
            {title}
          </span>
          <span className="flex items-center gap-2 font-heading text-[10.5px] tracking-[0.2em] text-steel-700 uppercase">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-steel" />
            {badge}
          </span>
        </header>

        <div className="grid grid-cols-2 border-b border-line sm:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={cn(
                "px-5 py-4",
                i < stats.length - 1 && "sm:border-r sm:border-line",
                i < 2 && "border-b border-line sm:border-b-0",
                i % 2 === 0 && "border-r border-line sm:border-r"
              )}
            >
              <div className="font-heading text-[10.5px] tracking-[0.16em] text-ink-600 uppercase">
                {stat.label}
              </div>
              <div className="mt-1.5 font-heading text-[26px] leading-none font-semibold text-steel-900">
                <Counter
                  value={stat.value}
                  decimals={stat.format === "percent" ? 1 : 0}
                  suffix={stat.format === "percent" ? "%" : ""}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-px bg-line sm:grid-cols-2">
          <div className="bg-raised px-5 py-4">
            <div className="mb-3 font-heading text-[10.5px] tracking-[0.16em] text-ink-600 uppercase">
              {trend.label}
            </div>
            <TrendChart series={trend.series} active={inView} />
          </div>

          <div className="bg-raised px-5 py-4">
            <div className="mb-3 font-heading text-[10.5px] tracking-[0.16em] text-ink-600 uppercase">
              {bars.label}
            </div>
            <StageBars items={bars.items} active={inView} />
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
          <span className="text-[12px] text-ink-700">{footnote}</span>
          <span className="font-heading text-[10px] tracking-[0.18em] text-ink-500 uppercase">
            {disclaimer}
          </span>
        </footer>
      </Frame>
    </div>
  )
}

/** A sparkline that draws left to right, with its area filling in behind. */
function TrendChart({ series, active }: { series: number[]; active: boolean }) {
  const reduce = useReducedMotion()
  const W = 260
  const H = 92
  const PAD = 6

  const { line, area } = React.useMemo(() => {
    const max = Math.max(...series)
    const min = Math.min(...series)
    const span = max - min || 1
    const step = (W - PAD * 2) / (series.length - 1)

    const points = series.map((v, i) => {
      const x = PAD + i * step
      const y = PAD + (1 - (v - min) / span) * (H - PAD * 2)
      return [x, y] as const
    })

    // A light Catmull-style smoothing keeps the line from reading as a zigzag.
    let d = `M ${points[0][0]} ${points[0][1]}`
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i]
      const [x1, y1] = points[i + 1]
      const cx = (x0 + x1) / 2
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
    }

    return {
      line: d,
      area: `${d} L ${points[points.length - 1][0]} ${H} L ${points[0][0]} ${H} Z`,
    }
  }, [series])

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-[92px] w-full"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94bce3" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#94bce3" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1="0"
          x2={W}
          y1={H * f}
          y2={H * f}
          stroke="#e6e3dd"
          strokeWidth="1"
        />
      ))}

      <motion.path
        d={area}
        fill="url(#trend-fill)"
        initial={reduce ? false : { opacity: 0 }}
        animate={active || reduce ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.9, ease: EASE }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="#597ea3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={active || reduce ? { pathLength: 1 } : {}}
        transition={{ duration: 1.4, ease: EASE }}
      />
    </svg>
  )
}

/** Horizontal stage bars that grow from zero in sequence. */
function StageBars({
  items,
  active,
}: {
  items: { name: string; value: number }[]
  active: boolean
}) {
  const reduce = useReducedMotion()
  const max = Math.max(...items.map((i) => i.value)) || 1

  return (
    <div className="flex flex-col gap-2.5 py-1">
      {items.map((item, i) => (
        <div key={item.name} className="flex items-center gap-3">
          <span className="w-[86px] flex-none truncate text-[12px] text-ink-700">
            {item.name}
          </span>
          <span className="h-3.5 flex-1 bg-steel-100">
            <motion.span
              className="block h-full bg-steel-500"
              style={{ transformOrigin: "left" }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={
                active || reduce ? { scaleX: item.value / max } : { scaleX: 0 }
              }
              transition={{
                duration: 0.85,
                delay: 0.25 + i * 0.11,
                ease: EASE,
              }}
            />
          </span>
          <span className="w-8 flex-none text-right font-heading text-[12px] text-steel-800 tabular-nums">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}
