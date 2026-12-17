"use client"

import * as React from "react"
import Link from "next/link"
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react"

import { ArrowLink } from "@/components/ds/button"
import { Corners } from "@/components/ds/frame"
import { Icon } from "@/components/ds/icon"
import { renderTitle } from "@/components/ds/section"
import { SpiralFieldMount } from "@/components/three/spiral-field-mount"
import type { Solution, SolutionsContent } from "@/lib/content-types"
import {
  cardProgress,
  clamp01,
  goldenSquares,
  HOLD_TAIL,
  P_READ,
  PERSPECTIVE,
  railPath,
  readBeat,
  spiralAt,
} from "@/lib/golden-spiral"
import { cn } from "@/lib/utils"

/**
 * The seven levers, delivered along a golden spiral.
 *
 * The section pins for three viewports; that scroll drives the cards out of
 * the eye of the spiral, forward through a reading beat, and past the camera.
 * Everything visible is DOM, so the text stays crisp at any zoom, the links
 * stay real links and the whole list stays in the accessibility tree in order.
 * three.js contributes only the depth field behind it.
 *
 * The maths lives in `lib/golden-spiral.ts`, shared with the drawn rail so the
 * cards provably ride the curve rather than something near it.
 */

/** Total scroll the pin consumes, in viewport heights. */
const SCROLL_VH = 300

/**
 * The eye of the spiral, as a fraction of the stage.
 *
 * Not the middle, because the figure is not centred on its own eye. From the
 * eye the path runs down and right to the reading beat, then up and right to
 * leave, so it wants roughly 400px of room up and right, 340 down and 150
 * left. Placing the eye low and left of centre is what puts the *figure* in
 * the middle of the stage.
 */
const EYE_X = 0.36
const EYE_Y = 0.44

/** Reading radius, as a fraction of the stage's short side. */
const UNIT_RATIO = 0.27

const clamp = (min: number, v: number, max: number) =>
  v < min ? min : v > max ? max : v

export function GoldenSpiralSolutions({
  content,
}: {
  content: SolutionsContent
}) {
  const reduce = useReducedMotion()

  // Reduced motion gets the list itself, not a faster spiral. It is also what
  // renders on the server and for the first client frame, so the content is
  // in the document whether or not the scene ever runs.
  if (reduce) return <SolutionsList content={content} />

  return <SpiralScene content={content} />
}

/* ── the scene ─────────────────────────────────────────────────────────── */

function SpiralScene({ content }: { content: SolutionsContent }) {
  const { page, items } = content
  const count = items.length

  const sectionRef = React.useRef<HTMLElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const cardRefs = React.useRef<(HTMLElement | null)[]>([])
  const activeRef = React.useRef(0)
  const progressRef = React.useRef(0)

  const [stage, setStage] = React.useState({ w: 0, h: 0 })
  const [active, setActive] = React.useState(0)
  const [onScreen, setOnScreen] = React.useState(false)
  const [fieldColor, setFieldColor] = React.useState("#749dc4")

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  // A light spring on top of Lenis. Lenis already smooths the wheel; this only
  // takes the last edge off the mapping, so it is stiff and well damped. Any
  // looser and the cards visibly lag the page they are pinned to.
  const smooth = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 38,
    mass: 0.35,
  })

  /* stage measurement ---------------------------------------------------- */

  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setStage((prev) =>
        Math.abs(prev.w - width) < 1 && Math.abs(prev.h - height) < 1
          ? prev
          : { w: width, h: height }
      )
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /* only animate, and only run WebGL, while the section is on screen ------ */

  React.useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* the dust takes its colour from the live palette ---------------------- */

  React.useEffect(() => {
    const read = () => {
      const v = getComputedStyle(document.documentElement)
        .getPropertyValue("--color-steel-500")
        .trim()
      if (v) setFieldColor(v)
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    })
    return () => mo.disconnect()
  }, [])

  /* geometry ------------------------------------------------------------- */

  const eyeX = stage.w * EYE_X
  const eyeY = stage.h * EYE_Y
  const unit = Math.min(stage.w, stage.h) * UNIT_RATIO
  const cardW = clamp(214, stage.w * 0.34, 292)

  // Depth of field is the one genuinely expensive part of the scene. It is
  // worth it on a desktop GPU and it is not worth it on a phone.
  const depthOfField = stage.w >= 640

  const rail = React.useMemo(
    () => (unit > 0 ? railPath(eyeX, eyeY, unit) : ""),
    [eyeX, eyeY, unit]
  )
  const squares = React.useMemo(
    () => (unit > 0 ? goldenSquares(unit, -4, 0) : []),
    [unit]
  )

  /* the per-frame write -------------------------------------------------- */

  const apply = React.useCallback(
    (raw: number) => {
      if (unit <= 0) return
      // The last slice of the pin holds the settled frame, so the final lever
      // is still square in the reading position as the section slides away.
      const scene = clamp01(raw / HOLD_TAIL)

      let nearest = 0
      let nearestD = Infinity

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i]
        if (!el) continue

        const p = cardProgress(i, count, scene)

        if (p < -0.1 || p > 1.1) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          continue
        }

        const { x, y, z, scale, theta } = spiralAt(p, unit)

        const fadeIn = clamp01((p - 0.02) / 0.3)
        // Squared, and started early: a linear fade left the card that had
        // just been read sitting at a quarter opacity and half again the size
        // of the one now at the beat, so the loudest thing on the stage was
        // always the one leaving it. Squaring drops it away fast enough that
        // the card at the beat is reliably the front-most thing on screen.
        const out = 1 - clamp01((p - 0.66) / 0.2)
        const opacity = fadeIn * out * out

        // Out of focus at both ends: too far to resolve, then too close.
        const blur = depthOfField
          ? (1 - fadeIn) * 4.5 + clamp01((p - 0.66) / 0.22) * 6
          : 0

        // A plate turning as it swings past, and a gentle bank into the curve.
        // Both stay small; the card has to stay readable at the beat.
        const ry = clamp(-28, (P_READ - p) * 34, 28)
        const rz = Math.sin(theta) * 3.4

        el.style.transform =
          `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px)` +
          ` rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`
        el.style.opacity = opacity.toFixed(3)
        el.style.filter = blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : "none"
        el.style.zIndex = String(Math.round(scale * 1000))

        const d = Math.abs(p - P_READ)
        if (d < nearestD) {
          nearestD = d
          nearest = i
        }

        // Only the card at the beat is clickable. Anything behind it is
        // half-transparent and half-blurred; catching a click there would be
        // catching it on something the reader cannot actually see.
        el.style.pointerEvents = d < 0.1 && opacity > 0.9 ? "auto" : "none"
      }

      if (nearest !== activeRef.current) {
        activeRef.current = nearest
        setActive(nearest)
      }

      sectionRef.current?.style.setProperty("--scene", scene.toFixed(4))
    },
    [count, unit, depthOfField]
  )

  useMotionValueEvent(smooth, "change", (v) => {
    progressRef.current = v
    apply(v)
  })

  // Lay the scene out on mount and after any resize, without waiting for a
  // scroll event that may never come.
  React.useLayoutEffect(() => {
    apply(scrollYProgress.get())
  }, [apply, scrollYProgress])

  /* jumping to a lever --------------------------------------------------- */

  const scrollToCard = React.useCallback(
    (i: number) => {
      const el = sectionRef.current
      if (!el) return
      const range = el.offsetHeight - window.innerHeight
      if (range <= 0) return
      const top =
        el.getBoundingClientRect().top +
        window.scrollY +
        readBeat(i, count) * HOLD_TAIL * range
      window.scrollTo({ top, behavior: "smooth" })
    },
    [count]
  )

  // A deep link into one lever should land on that lever, not on the top of a
  // three-viewport section that happens to contain it.
  React.useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const i = items.findIndex((item) => item.id === id)
    if (i < 0) return
    const t = window.setTimeout(() => scrollToCard(i), 120)
    return () => window.clearTimeout(t)
  }, [items, scrollToCard])

  return (
    <section
      ref={sectionRef}
      id="solutions"
      className="relative border-b border-line bg-gradient-to-b from-steel-100 via-paper to-steel-100"
      style={{ height: `${SCROLL_VH}vh` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          className="bp-grid absolute inset-0 opacity-45 [mask-image:radial-gradient(90%_80%_at_62%_50%,transparent_0%,#000_78%)]"
          aria-hidden
        />

        <div className="shell flex h-full flex-col gap-4 pt-[calc(var(--header-h)+20px)] pb-8 lg:flex-row lg:items-center lg:gap-10 lg:pb-12">
          {/* The column is 38.2% of the pair, the short arm of the golden
              section. The stage takes the long arm. */}
          {/* Above every card: a card's z-index tracks its depth and runs into
              the thousands, and a half-faded one drifting over the headline
              must still lose to it. */}
          <div className="relative z-[3000] shrink-0 lg:w-[38.2%]">
            <Index
              page={page}
              items={items}
              active={active}
              onPick={scrollToCard}
            />
          </div>

          <div ref={stageRef} className="relative min-h-0 flex-1 self-stretch">
            {/* The depth field, mounted centred on the eye so its vanishing
                point lands there without an off-axis projection. */}
            {unit > 0 && (
              <div
                className="pointer-events-none absolute"
                style={{
                  left: eyeX,
                  top: eyeY,
                  width: 2 * Math.max(eyeX, stage.w - eyeX),
                  height: 2 * Math.max(eyeY, stage.h - eyeY),
                  transform: "translate(-50%,-50%)",
                }}
                aria-hidden
              >
                <SpiralFieldMount
                  unit={unit}
                  color={fieldColor}
                  progress={progressRef}
                  active={onScreen}
                />
              </div>
            )}

            {/* A soft core so the cards read as arriving out of something. */}
            {unit > 0 && (
              <div
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: eyeX,
                  top: eyeY,
                  width: unit * 6,
                  height: unit * 6,
                  transform: "translate(-50%,-50%)",
                  background:
                    "radial-gradient(circle, color-mix(in srgb, var(--color-steel-300) 55%, transparent) 0%, transparent 62%)",
                }}
                aria-hidden
              />
            )}

            <Rail
              width={stage.w}
              height={stage.h}
              eyeX={eyeX}
              eyeY={eyeY}
              unit={unit}
              path={rail}
              squares={squares}
            />

            <div
              className="absolute inset-0"
              style={{
                perspective: `${PERSPECTIVE}px`,
                perspectiveOrigin: `${eyeX}px ${eyeY}px`,
              }}
            >
              {items.map((item, i) => (
                <Card
                  key={item.id}
                  item={item}
                  width={cardW}
                  // Before the stage has been measured there is no eye to
                  // hang the cards on, so they fall back to the middle. This
                  // is what the server renders and what shows for the moment
                  // before hydration: the first lever, centred, rather than
                  // three viewports of nothing.
                  left={stage.w ? eyeX : "50%"}
                  top={stage.h ? eyeY : "50%"}
                  restingOpacity={stage.w ? 0 : i === 0 ? 1 : 0}
                  isActive={i === active}
                  onFocus={() => scrollToCard(i)}
                  ref={(el) => {
                    cardRefs.current[i] = el
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── the drawn construction ────────────────────────────────────────────── */

/**
 * The rail the cards ride, plus the construction it comes from.
 *
 * Both are drawn from the same numbers the cards are positioned with, so the
 * figure is the drafting under the scene rather than an illustration of it:
 * every square has two corners sitting on the curve, and the ticks mark the
 * quarter turns where one card's distance from the eye is exactly phi times
 * the last one's. Faint on purpose. It should reward a second look, not ask
 * for the first one.
 */
function Rail({
  width,
  height,
  eyeX,
  eyeY,
  unit,
  path,
  squares,
}: {
  width: number
  height: number
  eyeX: number
  eyeY: number
  unit: number
  path: string
  /** Each square as an SVG points list, relative to the eye. */
  squares: string[]
}) {
  if (unit <= 0) return null

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
    >
      <defs>
        <radialGradient
          id="gs-rail"
          gradientUnits="userSpaceOnUse"
          cx={eyeX}
          cy={eyeY}
          r={unit * 2.8}
        >
          <stop offset="0%" stopColor="var(--color-steel-400)" stopOpacity="0" />
          <stop
            offset="34%"
            stopColor="var(--color-steel-500)"
            stopOpacity="0.8"
          />
          <stop
            offset="100%"
            stopColor="var(--color-steel-500)"
            stopOpacity="0.18"
          />
        </radialGradient>
      </defs>

      <g
        transform={`translate(${eyeX} ${eyeY})`}
        stroke="var(--color-steel-400)"
        fill="none"
        strokeWidth="1"
        opacity="0.5"
      >
        {squares.map((points, i) => (
          <polygon key={i} points={points} />
        ))}
      </g>

      <path d={path} fill="none" stroke="url(#gs-rail)" strokeWidth="1.5" />

      {/* Registration ticks at the quarter turns: the stations where one
          card's distance from the eye is exactly phi times the last one's. */}
      <g fill="var(--color-steel-500)" opacity="0.5">
        {[-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((k) => {
          const { radius, theta } = spiralAt(P_READ + k, unit)
          return (
            <circle
              key={k}
              cx={eyeX + radius * Math.cos(theta)}
              cy={eyeY - radius * Math.sin(theta)}
              r={k === 0 ? 2.6 : 1.5}
            />
          )
        })}
      </g>
    </svg>
  )
}

/* ── a card ────────────────────────────────────────────────────────────── */

const Card = React.forwardRef<
  HTMLElement,
  {
    item: Solution
    width: number
    left: number | string
    top: number | string
    /** What the card shows until the scene first lays itself out. */
    restingOpacity: number
    isActive: boolean
    onFocus: () => void
  }
>(function Card(
  { item, width, left, top, restingOpacity, isActive, onFocus },
  ref
) {
  return (
    <article
      ref={ref}
      id={item.id}
      onFocus={onFocus}
      className={cn(
        "bp absolute bg-raised shadow-sheet transition-[border-color,box-shadow] duration-500 ease-sheet",
        isActive && "border-steel-400 shadow-sheet-lg"
      )}
      style={{
        left,
        top,
        width,
        opacity: restingOpacity,
        transform: "translate(-50%,-50%)",
        pointerEvents: "none",
        willChange: "transform, opacity, filter",
        backfaceVisibility: "hidden",
      }}
    >
      <div className="flex flex-col gap-3 p-6">
        <div className="flex items-center justify-between gap-4">
          <span className="font-heading text-[12px] tracking-[0.2em] text-steel-500">
            {item.n}
          </span>
          <Icon name={item.icon} className="text-steel-600" size={20} />
        </div>

        <h3 className="font-heading text-[23px] leading-tight font-semibold tracking-[-0.01em] text-steel-900">
          {item.title}
        </h3>

        <p className="text-[14.5px] leading-[1.6] text-ink-800">{item.body}</p>

        {item.href && (
          <Link
            href={item.href}
            className="mt-1 inline-flex w-fit items-center gap-2 font-heading text-[12px] tracking-[0.16em] text-steel-700 uppercase no-underline"
          >
            {item.linkLabel}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        )}
      </div>
      <Corners />
    </article>
  )
})

/* ── the column beside the scene ───────────────────────────────────────── */

/**
 * The heading, and the list of seven as an index.
 *
 * The index is not a decoration: with the cards pinned to a scroll position,
 * it is how a reader gets to a lever directly, how the keyboard gets there,
 * and how anyone who would rather not scroll three screens reads the list.
 */
function Index({
  page,
  items,
  active,
  onPick,
}: {
  page: SolutionsContent["page"]
  items: Solution[]
  active: number
  onPick: (i: number) => void
}) {
  return (
    <>
      <span className="kicker">{page.kicker}</span>
      <h2 className="mt-3 mb-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.02] font-bold tracking-[-0.022em] text-steel-900">
        {renderTitle(page.title)}
      </h2>
      <p className="mb-6 hidden max-w-[34ch] text-[15px] leading-relaxed text-ink-800 sm:block">
        {page.intro}
      </p>

      <ol className="mb-6 hidden border-t border-line sm:block">
        {items.map((item, i) => {
          const isActive = i === active
          return (
            <li key={item.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={isActive ? "true" : undefined}
                className="group/idx flex w-full cursor-pointer items-baseline gap-3 py-2 text-left"
              >
                <span
                  className={cn(
                    "font-heading text-[11px] tracking-[0.18em] transition-colors duration-300",
                    isActive ? "text-steel-700" : "text-steel-500"
                  )}
                >
                  {item.n}
                </span>
                <span
                  className={cn(
                    "font-heading text-[15px] font-semibold transition-colors duration-300",
                    isActive
                      ? "text-steel-900"
                      : "text-ink-700 group-hover/idx:text-steel-700"
                  )}
                >
                  {item.title}
                </span>
                {/* The rule fills under whichever lever is at the beat. */}
                <span
                  className={cn(
                    "ml-auto h-px flex-1 origin-left bg-steel-400 transition-transform duration-500 ease-sheet",
                    isActive ? "scale-x-100" : "scale-x-0"
                  )}
                  aria-hidden
                />
              </button>
            </li>
          )
        })}
      </ol>

      <ArrowLink href="/solutions">See all seven in detail</ArrowLink>
    </>
  )
}

/* ── the flat list ─────────────────────────────────────────────────────── */

/**
 * What the section is under `prefers-reduced-motion`: the original index,
 * unanimated. Also the shape the content takes for a screen reader, since the
 * scene above renders the same seven items in the same order.
 */
function SolutionsList({ content }: { content: SolutionsContent }) {
  const { page, items } = content

  return (
    <section
      id="solutions"
      className="relative border-b border-line bg-paper py-20 md:py-26"
    >
      <div className="shell flex flex-wrap gap-14">
        <div className="min-w-0 flex-[1_1_300px]">
          <span className="kicker">{page.kicker}</span>
          <h2 className="mt-4 mb-5 text-[clamp(2.1rem,4.2vw,3.25rem)] leading-none font-bold tracking-[-0.022em] text-steel-900">
            {renderTitle(page.title)}
          </h2>
          <p className="max-w-[36ch] text-base leading-relaxed text-ink-800">
            {page.intro}
          </p>
        </div>

        <div className="min-w-0 flex-[1_1_560px] border-t border-line">
          {items.map((item) => {
            const inner = (
              <div className="flex flex-wrap gap-6 py-6 pr-2">
                <span className="w-11 flex-none pt-1.5 font-heading text-[13px] tracking-[0.18em] text-steel-500">
                  {item.n}
                </span>
                <div className="min-w-0 flex-[1_1_240px]">
                  <h3 className="mb-2 font-heading text-[27px] leading-tight font-semibold tracking-[-0.01em] text-steel-900">
                    {item.title}
                  </h3>
                  <p className="max-w-[54ch] text-[15.5px] leading-[1.68] text-ink-800">
                    {item.body}
                  </p>
                  {item.href && (
                    <span className="mt-3.5 inline-flex items-center gap-2 font-heading text-[12px] tracking-[0.16em] text-steel-700 uppercase">
                      {item.linkLabel}
                    </span>
                  )}
                </div>
              </div>
            )

            return item.href ? (
              <Link
                key={item.id}
                href={item.href}
                id={item.id}
                className="block border-b border-line no-underline"
              >
                {inner}
              </Link>
            ) : (
              <div
                key={item.id}
                id={item.id}
                className="block border-b border-line"
              >
                {inner}
              </div>
            )
          })}

          <div className="pt-8">
            <ArrowLink href="/solutions">See all seven in detail</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  )
}
