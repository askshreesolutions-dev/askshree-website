"use client"

import * as React from "react"
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react"

import { cn } from "@/lib/utils"

/** A polymorphic tag that still accepts className and children under TS. */
type Poly = React.ComponentType<{
  className?: string
  children?: React.ReactNode
}>

const EASE = [0.2, 0.7, 0.2, 1] as const

/**
 * Scroll reveal: the site's default entrance. Content rises and fades once,
 * when it comes within a screen of the viewport.
 *
 * Every motion primitive here honours `prefers-reduced-motion` by rendering
 * the resting state immediately rather than by animating faster.
 */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
  once = true,
}: {
  children: React.ReactNode
  delay?: number
  y?: number
  className?: string
  as?: "div" | "span" | "li" | "section" | "article" | "header" | "footer"
  once?: boolean
}) {
  const reduce = useReducedMotion()
  const Cmp = motion[as] as typeof motion.div

  if (reduce) {
    const Static = as as unknown as Poly
    return <Static className={className}>{children}</Static>
  }

  return (
    <Cmp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay: delay / 1000, ease: EASE }}
    >
      {children}
    </Cmp>
  )
}

/**
 * A group whose children enter in sequence. Pair with <StaggerItem>; the
 * delay between children is set once here rather than counted out per item.
 */
export function Stagger({
  children,
  className,
  gap = 0.08,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode
  className?: string
  gap?: number
  delay?: number
  as?: "div" | "ul" | "section"
}) {
  const reduce = useReducedMotion()
  const Cmp = motion[as] as typeof motion.div

  if (reduce) {
    const Static = as as unknown as Poly
    return <Static className={className}>{children}</Static>
  }

  const variants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: gap, delayChildren: delay } },
  }

  return (
    <Cmp
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    >
      {children}
    </Cmp>
  )
}

const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode
  className?: string
  as?: "div" | "li" | "article"
}) {
  const reduce = useReducedMotion()
  const Cmp = motion[as] as typeof motion.div

  if (reduce) {
    const Static = as as unknown as Poly
    return <Static className={className}>{children}</Static>
  }

  return (
    <Cmp className={className} variants={ITEM_VARIANTS}>
      {children}
    </Cmp>
  )
}

/**
 * A headline that assembles word by word. Reserved for the two or three
 * largest headings on the site; anywhere else it is noise.
 */
export function WordReveal({
  text,
  className,
  delay = 0,
  as: Tag = "span",
}: {
  text: string
  className?: string
  delay?: number
  as?: React.ElementType
}) {
  const reduce = useReducedMotion()
  const words = React.useMemo(() => text.split(" "), [text])

  const Static = Tag as unknown as Poly

  if (reduce) return <Static className={className}>{text}</Static>

  return (
    <Static className={className}>
      <motion.span
        className="inline"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: {
            transition: { staggerChildren: 0.045, delayChildren: delay },
          },
        }}
      >
        {words.map((word, i) => (
          // The clipping box has to sit below the baseline or it shears the
          // descenders off letters like y and g. The negative margin gives the
          // overflow room back without changing the line box.
          <span
            key={`${word}-${i}`}
            className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom"
          >
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "108%" },
                show: { y: 0, transition: { duration: 0.8, ease: EASE } },
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Static>
  )
}

/**
 * A number that counts up the first time it is seen. `decimals` keeps the
 * width stable so the surrounding layout doesn't jump as digits land.
 */
export function Counter({
  value,
  decimals = 0,
  suffix = "",
  duration = 1.6,
  className,
}: {
  value: number
  decimals?: number
  suffix?: string
  duration?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const [display, setDisplay] = React.useState(reduce ? value : 0)

  React.useEffect(() => {
    if (!inView || reduce) return
    const controls = animate(0, value, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    })
    return () => controls.stop()
  }, [inView, value, duration, reduce])

  const formatted = display.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formatted}
      {suffix}
    </span>
  )
}

/**
 * A magnetic pull toward the cursor. Used sparingly, on the primary action of
 * a hero, where a little pull rewards the reach.
 */
export function Magnetic({
  children,
  strength = 0.28,
  className,
}: {
  children: React.ReactNode
  strength?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 })

  if (reduce) return <div className={className}>{children}</div>

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        // Coarse pointers have no hover to reward, and the transform fights
        // the tap target on touch.
        if (e.pointerType !== "mouse") return
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Depth on scroll: shifts a decorative layer against the page as it passes.
 * Purely ornamental, never wraps content that has to be readable in place.
 */
export function Parallax({
  children,
  distance = 60,
  className,
}: {
  children: React.ReactNode
  distance?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const progress = useMotionValue(0)
  const y = useTransform(progress, [0, 1], [distance, -distance])
  const smooth = useSpring(y, { stiffness: 120, damping: 26, mass: 0.5 })

  React.useEffect(() => {
    if (reduce) return
    const el = ref.current
    if (!el) return

    const update = () => {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      progress.set(Math.min(1, Math.max(0, 1 - (r.top + r.height / 2) / vh)))
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [progress, reduce])

  if (reduce) return <div className={className}>{children}</div>

  return (
    <motion.div ref={ref} className={className} style={{ y: smooth }}>
      {children}
    </motion.div>
  )
}
