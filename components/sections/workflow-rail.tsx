"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

const EASE = [0.2, 0.7, 0.2, 1] as const

/**
 * A numbered process rail. The connecting line draws through the steps as the
 * section arrives, and each node lands as the line reaches it, so the sequence
 * reads as a flow rather than as a row of boxes.
 */
export function WorkflowRail({
  steps,
}: {
  steps: { n: string; name: string; note: string }[]
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" })
  const total = 0.32 + steps.length * 0.1

  return (
    <div ref={ref} className="relative">
      {/* The rail itself, behind the nodes, drawn once. */}
      <div className="absolute top-[22px] right-0 left-0 hidden h-px bg-line lg:block">
        <motion.div
          className="h-full origin-left bg-steel-400"
          initial={reduce ? false : { scaleX: 0 }}
          animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: total, ease: "linear" }}
        />
      </div>

      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-7 lg:gap-4">
        {steps.map((step, i) => (
          <motion.li
            key={step.n}
            className="group/step relative"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={inView || reduce ? { opacity: 1, y: 0 } : {}}
            transition={{
              duration: 0.5,
              delay: 0.25 + i * 0.1,
              ease: EASE,
            }}
          >
            <span className="relative z-10 grid size-11 place-items-center border border-line bg-paper font-heading text-[13px] tracking-[0.12em] text-steel-700 transition-colors duration-300 group-hover/step:border-steel group-hover/step:bg-steel group-hover/step:text-paper">
              {step.n}
            </span>
            <h3 className="mt-4 font-heading text-[17px] leading-snug font-semibold text-steel-900">
              {step.name}
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-700">
              {step.note}
            </p>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
