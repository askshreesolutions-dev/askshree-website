/**
 * The golden-spiral geometry shared by the scroll scene and the rail drawn
 * behind it. Kept in one place because the cards have to ride *exactly* the
 * curve the SVG draws: if the two ever disagree the whole illusion collapses.
 *
 * ── The idea ───────────────────────────────────────────────────────────────
 * A logarithmic spiral whose radius multiplies by phi every quarter turn:
 *
 *     r(theta) = r0 * phi^(theta / (pi/2))
 *
 * Every card travels the same path, just offset in time. Because consecutive
 * cards are launched exactly a quarter turn apart (see STEP/LIFE below), any
 * two neighbours on screen sit at radii in the ratio phi : 1. That is not
 * decoration, it is the actual construction, and it is measurable with a ruler
 * on a screenshot, which is the point.
 *
 * ── Screen space, not world space ─────────────────────────────────────────
 * The spiral is laid out in *screen* space and depth is a separate, controlled
 * axis. A literal 3D cone-spiral flying at the camera compounds two
 * exponentials (radius x perspective) and the cards go from invisible to
 * off-screen with no readable middle. Here the projected position is the
 * golden spiral by construction, and `scale` is authored independently, so the
 * proportion stays visible while the depth stays legible.
 */

export const PHI = (1 + Math.sqrt(5)) / 2
export const INV_PHI = 1 / PHI
const QUARTER = Math.PI / 2

/** Where in a card's life it is fully forward, sharp and readable. 1/phi. */
export const P_READ = INV_PHI

/**
 * Angle swept by one card over its whole life: exactly one turn.
 *
 * A turn and a half was the first try and it does not fit. Phi per quarter
 * turn means an eighteen-fold spread of radius over six quarters, and a stage
 * only five card-widths wide cannot hold both ends of that: the near cards
 * left the frame while the far ones were already a smudge. One turn is a
 * spread of phi^4, about seven to one, which does fit, and it still reads as
 * a spiral because the card is going round a whole revolution to get here.
 */
export const SWEEP = 2 * Math.PI

/** Radius growth: phi per quarter turn, so phi^4 across a full life. */
export const RADIUS_EXP = SWEEP / QUARTER

/**
 * Apparent-size growth, deliberately asymmetric about the reading beat.
 *
 * Symmetric growth was the second thing that did not work: a card kept
 * swelling after its beat, so the biggest, boldest thing on screen was always
 * the one already leaving, and the card actually being read sat second. In
 * front of the beat the size is what carries depth, so it is steep; past it
 * the card only needs to drift forward while it fades, so it is nearly flat.
 * Almost all of the "coming forward" is therefore in the approach, which is
 * the half a reader is actually watching.
 */
const SCALE_IN = 4.2
const SCALE_OUT = 1.15

/**
 * Cards alive at once. Also fixes the stagger: with LIFE = ALIVE * STEP the
 * angular gap between neighbours is SWEEP / ALIVE = pi/2 exactly, which is
 * what puts their radii in golden ratio.
 */
const ALIVE = 4

/** Scroll fraction at which card 01 reaches its reading beat. */
const FIRST_READ = 0.08
/**
 * ...and the last one. Deliberately 1: the final lever lands square in the
 * reading position exactly as the scene runs out of scroll, so the section
 * ends on a held frame rather than on an empty spiral.
 */
const LAST_READ = 1

/**
 * The tail of the pin that holds the finished frame. Raw scroll is divided by
 * this, so the last 8% of the pinned range re-shows the settled scene while
 * the section is already sliding away.
 */
export const HOLD_TAIL = 0.92

/**
 * Where the reading beat sits on the dial, measured counter-clockwise.
 *
 * Chosen for the exit, not for the beat. A card leaves at THETA_READ plus
 * roughly 137 degrees, and at minus 32 degrees that put the exit up and to the
 * left, straight across the headline. From minus 70 the card arrives below and
 * right of the eye and leaves up and right, so the whole path stays on the
 * stage and well clear of the type.
 */
export const THETA_READ = -0.389 * Math.PI

/** CSS `perspective` for the stage, in px. Cards never approach it. */
export const PERSPECTIVE = 1600

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/**
 * Per-card timing. Returns the card's own life progress `p` for a given
 * overall scene progress `P`; `p` runs 0 (born at the eye) to 1 (swept past),
 * and is allowed outside that range so callers can tell "not yet" from "gone".
 */
export function cardProgress(index: number, count: number, scene: number) {
  const step = (LAST_READ - FIRST_READ) / Math.max(1, count - 1)
  const life = ALIVE * step
  const birth = FIRST_READ - P_READ * life + index * step
  return (scene - birth) / life
}

export interface SpiralPoint {
  /** Offset from the eye, in px, *before* perspective divides it. */
  x: number
  y: number
  /** CSS translateZ, in px. */
  z: number
  /** Apparent scale once perspective is applied. */
  scale: number
  /** Angle on the dial, radians, counter-clockwise. */
  theta: number
  /** Projected distance from the eye, in px. The drawn rail passes here. */
  radius: number
}

/**
 * The path, sampled at life progress `p`.
 *
 * `unit` is the projected distance from the eye at the reading beat, so the
 * whole figure scales with the stage from a single number.
 */
export function spiralAt(p: number, unit: number): SpiralPoint {
  const d = p - P_READ
  const theta = THETA_READ + d * SWEEP
  const radius = Math.pow(PHI, d * RADIUS_EXP) * unit
  const scale = Math.pow(PHI, d * (d <= 0 ? SCALE_IN : SCALE_OUT))

  // Screen y runs down, so negating sin makes increasing theta unwind
  // counter-clockwise, the orientation of the canonical figure.
  const sx = radius * Math.cos(theta)
  const sy = -radius * Math.sin(theta)

  // Perspective multiplies a child's offset by `scale`, so pre-dividing here
  // lands the card on the drawn rail no matter how deep it is.
  return {
    x: sx / scale,
    y: sy / scale,
    z: PERSPECTIVE * (1 - 1 / scale),
    scale,
    theta,
    radius,
  }
}

/**
 * The rail, as an SVG path in stage pixels, centred on (eyeX, eyeY).
 *
 * Bounded to a little either side of a single card's life. Running it further
 * out was the obvious thing to try and it is wrong: one more quarter turn is
 * another factor of phi, so the curve immediately leaves the stage and what is
 * left on it reads as an arc rather than as a spiral. Ending where the last
 * card ends keeps the whole figure inside the frame.
 */
export function railPath(eyeX: number, eyeY: number, unit: number): string {
  const from = -0.6
  const to = 1.02
  const steps = 260
  let d = ""
  for (let i = 0; i <= steps; i++) {
    const p = from + ((to - from) * i) / steps
    const { radius, theta } = spiralAt(p, unit)
    const x = eyeX + radius * Math.cos(theta)
    const y = eyeY - radius * Math.sin(theta)
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`
    if (i < steps) d += " "
  }
  return d
}

/**
 * The golden-rectangle construction, built off the rail rather than beside it.
 *
 * The first attempt subdivided an abstract golden rectangle and then rotated
 * the result onto the scene, which is how you get squares that share the right
 * proportions with the spiral and none of its actual position: on screen they
 * read as stray diagonals. These are derived from the curve instead.
 *
 * Take the quarter-turn stations C_k on the rail, where the radius is exactly
 * phi times the last one's. Two consecutive stations subtend a right angle at
 * the eye, so they are the opposite corners of the square whose quarter arc
 * joins them, and the remaining two corners follow. Every square therefore has
 * two of its corners sitting exactly on the drawn curve, by construction, and
 * the whole classical figure assembles itself in the right place.
 */
export function goldenSquares(unit: number, from = -3, to = 2): string[] {
  const station = (k: number) => {
    const theta = THETA_READ + k * QUARTER
    const r = unit * Math.pow(PHI, k)
    return { x: r * Math.cos(theta), y: -r * Math.sin(theta) }
  }

  const out: string[] = []
  for (let k = from; k <= to; k++) {
    const a = station(k)
    const b = station(k + 1)

    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    const dx = b.x - a.x
    const dy = b.y - a.y
    // The right-angle corner lies on the circle that has ab as its diameter,
    // half a diagonal off the midpoint, on the perpendicular.
    const px = -dy / 2
    const py = dx / 2

    // Two candidates; the outer one is the corner the arc is struck from.
    const c1 = { x: mx + px, y: my + py }
    const c2 = { x: mx - px, y: my - py }
    const corner =
      c1.x * c1.x + c1.y * c1.y > c2.x * c2.x + c2.y * c2.y ? c1 : c2
    const opposite = { x: a.x + b.x - corner.x, y: a.y + b.y - corner.y }

    out.push(
      [a, corner, b, opposite]
        .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
        .join(" ")
    )
  }
  return out
}

/**
 * Scene progress at which card `index` sits exactly on its reading beat. Used
 * by the index rail beside the scene to scroll straight to a lever, and to
 * answer a deep link into one.
 */
export function readBeat(index: number, count: number) {
  const step = (LAST_READ - FIRST_READ) / Math.max(1, count - 1)
  return FIRST_READ + index * step
}
