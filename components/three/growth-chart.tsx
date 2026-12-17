"use client"

import * as React from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { AdaptiveDpr, OrbitControls } from "@react-three/drei"
import { useReducedMotion } from "motion/react"
import * as THREE from "three"

/**
 * The hero's 3D growth chart: the logo's rising bars and arrow, rebuilt as a
 * scene that sits directly on the page rather than inside a framed panel.
 *
 * Behaviour:
 *  - bars rise in sequence, the arrow draws itself through their tops and the
 *    head lands at the end;
 *  - the model turns slowly and continuously, on its own;
 *  - pointing at a bar drives it up into the arrow, which gives way, bends
 *    around the contact and wobbles back;
 *  - a mouse can grab and orbit it. Touch is deliberately left out, since a
 *    one-finger drag there belongs to the page, not to the model.
 */

// One step lighter than the logo's own ramp: on a paper ground the deepest
// navy read as flat black, and the bars stopped looking blue at all.
const BAR_COLORS = ["#749dc4", "#5f88ae", "#4c7095", "#41627f", "#33506a"]
const EDGE = "#b5d9fd"
const ARROW = "#6f97bd"
const GRID = "#749dc4"

const HEIGHTS = [1.15, 1.75, 2.5, 3.35, 4.3]
const BAR_W = 0.82
const GAP = 1.36
const X0 = -((HEIGHTS.length - 1) * GAP) / 2
const BAR_X = HEIGHTS.map((_, i) => X0 + i * GAP)

/** How far above each bar's top the arrow's centre line runs. */
const ARROW_ABOVE_BAR = 0.5
const TUBE_RADIUS = 0.105

/**
 * The arrow's path. Built once at module scope because both the tube geometry
 * and the bars' contact height are derived from it, and they have to agree.
 *
 * A Catmull-Rom curve passes exactly through its control points, so the
 * underside of the tube sits precisely CLEARANCE above every bar top.
 */
const ARROW_CURVE = (() => {
  const pts = [new THREE.Vector3(X0 - 1.5, 0.35, 0)]
  HEIGHTS.forEach((h, i) =>
    pts.push(new THREE.Vector3(BAR_X[i], h + ARROW_ABOVE_BAR, 0))
  )
  pts.push(new THREE.Vector3(X0 + (HEIGHTS.length - 0.35) * GAP, 5.9, 0))
  pts.push(new THREE.Vector3(X0 + (HEIGHTS.length + 0.15) * GAP, 7.15, 0))
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.35)
})()

/**
 * The arrow's tube, and the reference copy of its vertices.
 *
 * Built once at module scope rather than in a hook, because the bend writes
 * into the position buffer every frame and React's compiler (rightly) refuses
 * mutation of memoised values. The hero mounts exactly one chart, and the
 * geometry is deterministic, so a single shared instance is correct here.
 */
const ARROW_GEO = (() => {
  const tube = new THREE.TubeGeometry(ARROW_CURVE, 260, TUBE_RADIUS, 14, false)
  const end = ARROW_CURVE.getPointAt(1)
  const tangent = ARROW_CURVE.getTangentAt(1).normalize()

  return {
    tube,
    indexCount: tube.index?.count ?? 0,
    // Every frame's bend is applied to these rather than accumulated onto the
    // live buffer, so repeated hovers never let the shape drift.
    basePos: Float32Array.from(tube.attributes.position.array as Float32Array),
    headPos: end.clone().addScaledVector(tangent, 0.42),
    headQuat: new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    ),
  }
})()

/**
 * The standoff kept between a bar's top face and the underside of the tube.
 *
 * The tube runs down the middle of the bar's depth, and the camera looks down
 * at about 18 degrees, so the bar's top face covers a screen band roughly
 * BAR_W * sin(18°) tall above its front edge. Anything closer than that and
 * the near half of the bar occludes the bottom of the tube, which reads as the
 * arrow being swallowed rather than pushed. This clears most of that band.
 */
const CONTACT_GAP = 0.2

/** The distance a hovered bar rises before it meets the underside of the arrow. */
const CLEARANCE = ARROW_ABOVE_BAR - TUBE_RADIUS - CONTACT_GAP

/**
 * How far a hovered bar tries to rise. Deliberately more than CLEARANCE: the
 * surplus is what the bar presses into the arrow, and the arrow gives way by
 * that much rather than the bar passing through it.
 */
const HOP = 0.45

/** Width of the arrow's bend around a contact point, in world units. */
const BEND_FALLOFF = 0.95

/**
 * The figure spans x from the tail of the arrow at X0 - 1.5 to its tip at
 * X0 + 5.15 * GAP, so its horizontal centre is very near the origin. Turning
 * about that centre keeps the swept radius at ~4.3 instead of ~5.6, which is
 * what lets the camera sit this close without the arrow or the first bar
 * leaving frame at any point in the rotation.
 */
const CENTRE_X = (X0 - 1.5 + (X0 + (HEIGHTS.length + 0.15) * GAP)) / 2
const PIVOT = new THREE.Vector3(CENTRE_X, 0, 0)

const TARGET = new THREE.Vector3(CENTRE_X, 3.7, 0)
/** Radius of the sphere the camera frames. Smaller means the model fills more. */
const RADIUS = 5.5
/** The three-quarter view the figure is composed for. */
const VIEW_DIR = new THREE.Vector3(0.66, 0.4, 1).normalize()

const DUR_BARS = 1.5
const STAGGER = 0.17
const DRAW_AT = 0.7
const DRAW_DUR = 1.25

/**
 * The idle turn is a slow, continuous sweep rather than a full revolution.
 *
 * A complete rotation looks fine in the abstract, but half of it shows this
 * particular figure from behind: bars descending left to right with the arrow
 * pointing down. On a growth company's hero that reads as decline, and near
 * 90 degrees the model is edge-on and unreadable. The sweep keeps the chart
 * always moving and always legible as growth.
 */
const SWEEP_RAD = 0.5
const SWEEP_PERIOD = 16

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Overshoot is tuned to 0.55 rather than the usual 1.70. At the stock value the
 * tallest bar rose about 10% past its height, which is more than the arrow's
 * clearance above it, so the bar visibly punched through the tube before
 * settling. This still reads as a spring, but stays under the arrow.
 */
const easeOutBack = (t: number, c = 0.55) =>
  1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** A damped spring, integrated per frame. */
function stepSpring(
  value: number,
  velocity: number,
  target: number,
  dt: number,
  stiffness: number,
  damping: number
) {
  const a = (target - value) * stiffness - velocity * damping
  const v = velocity + a * dt
  return [value + v * dt, v] as const
}

/**
 * The hover interaction, shared between the bars and the arrow because they
 * are in contact: `hop` is how far the bar has risen, `lift` is how far the
 * arrow has been pushed up at that bar's position.
 */
interface BarState {
  over: boolean
  hop: number
  hopV: number
  lift: number
  liftV: number
}

const makeBarStates = (): BarState[] =>
  HEIGHTS.map(() => ({ over: false, hop: 0, hopV: 0, lift: 0, liftV: 0 }))

/**
 * The arrow's vertical displacement at a given x, summed over every bar
 * currently pressing into it. A Gaussian falloff makes the tube bend around
 * the contact rather than kink at it.
 */
function bendAt(x: number, bars: BarState[]): number {
  let dy = 0
  for (let k = 0; k < bars.length; k++) {
    const lift = bars[k].lift
    if (lift > -1e-4 && lift < 1e-4) continue
    const d = (x - BAR_X[k]) / BEND_FALLOFF
    dy += lift * Math.exp(-d * d)
  }
  return dy
}

function Bars({
  clock,
  bars,
}: {
  clock: React.RefObject<number>
  bars: React.RefObject<BarState[]>
}) {
  const groups = React.useRef<(THREE.Group | null)[]>([])

  const geometries = React.useMemo(
    () => HEIGHTS.map((h) => new THREE.BoxGeometry(BAR_W, h, BAR_W)),
    []
  )
  const edges = React.useMemo(
    () => geometries.map((g) => new THREE.EdgesGeometry(g)),
    [geometries]
  )

  React.useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose())
      edges.forEach((g) => g.dispose())
    },
    [geometries, edges]
  )

  useFrame(() => {
    const t = clock.current

    groups.current.forEach((g, i) => {
      if (!g) return

      const p = clamp01((t - i * STAGGER) / DUR_BARS)
      g.scale.y = Math.max(0.0001, p > 0 ? easeOutBack(p) : 0.0001)

      // The bar rises until it meets the arrow, then only as far as the arrow
      // has given way. Springs are integrated once, in Scene, because the two
      // are in contact and have to be stepped in the same order every frame.
      const s = bars.current[i]
      g.position.y = Math.min(s.hop, CLEARANCE + s.lift)
    })
  })

  return (
    <>
      {HEIGHTS.map((h, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el
          }}
          position={[X0 + i * GAP, 0, 0]}
          scale={[1, 0.0001, 1]}
          onPointerOver={(e) => {
            e.stopPropagation()
            bars.current[i].over = true
          }}
          onPointerOut={() => {
            bars.current[i].over = false
          }}
        >
          <mesh geometry={geometries[i]} position={[0, h / 2, 0]} castShadow>
            <meshStandardMaterial
              color={BAR_COLORS[i]}
              roughness={0.42}
              metalness={0.28}
            />
          </mesh>
          {/* Hairline edges: the blueprint line drawing surviving into 3D. */}
          <lineSegments geometry={edges[i]} position={[0, h / 2, 0]}>
            <lineBasicMaterial color={EDGE} transparent opacity={0.55} />
          </lineSegments>
        </group>
      ))}
    </>
  )
}

function Arrow({
  clock,
  bars,
}: {
  clock: React.RefObject<number>
  bars: React.RefObject<BarState[]>
}) {
  const headRef = React.useRef<THREE.Mesh>(null)
  /** True while the tube is displaced, so it is reset to rest exactly once. */
  const bent = React.useRef(false)

  // ARROW_GEO is referenced through the module constant rather than destructured
  // into locals: a local passed to a hook becomes render-tracked, and the bend
  // below writes into the geometry every frame.

  // Start hidden so the first frame doesn't flash the finished arrow.
  React.useEffect(() => {
    ARROW_GEO.tube.setDrawRange(0, 0)
  }, [])

  useFrame(() => {
    const t = clock.current
    const dp = clamp01((t - DRAW_AT) / DRAW_DUR)
    ARROW_GEO.tube.setDrawRange(
      0,
      Math.floor(easeOutCubic(dp) * ARROW_GEO.indexCount)
    )

    const state = bars.current
    const anyLift = state.some((b) => b.lift > 1e-4 || b.lift < -1e-4)

    // Rewriting ~4k vertices is cheap, but not free, so it only happens while
    // something is actually in contact, plus one final frame to settle flat.
    if (anyLift || bent.current) {
      const base = ARROW_GEO.basePos
      const attr = ARROW_GEO.tube.attributes.position
      const arr = attr.array as Float32Array
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] = base[i + 1] + (anyLift ? bendAt(base[i], state) : 0)
      }
      attr.needsUpdate = true
      bent.current = anyLift
    }

    if (headRef.current) {
      const hp = clamp01((t - DRAW_AT - DRAW_DUR + 0.12) / 0.52)
      const s = Math.max(0.0001, hp > 0 ? easeOutBack(hp) : 0.0001)
      headRef.current.scale.setScalar(s)
      // The head rides the same bend, so the tip nods when a bar hits near it.
      const { headPos } = ARROW_GEO
      headRef.current.position.y = headPos.y + bendAt(headPos.x, state)
    }
  })

  return (
    <>
      <mesh geometry={ARROW_GEO.tube} castShadow>
        <meshStandardMaterial color={ARROW} roughness={0.3} metalness={0.45} />
      </mesh>
      <mesh
        ref={headRef}
        position={ARROW_GEO.headPos}
        quaternion={ARROW_GEO.headQuat}
        scale={0.0001}
        castShadow
      >
        <coneGeometry args={[0.32, 0.95, 40]} />
        <meshStandardMaterial color={ARROW} roughness={0.28} metalness={0.5} />
      </mesh>
    </>
  )
}

function Ticks({ clock }: { clock: React.RefObject<number> }) {
  const group = React.useRef<THREE.Group>(null)
  const material = React.useRef<THREE.LineBasicMaterial>(null)

  const positions: [number, number, number][] = [
    [-4.6, 5.4, -1.5],
    [3.9, 6.6, -2.2],
    [-3.2, 2.4, 2.4],
    [4.8, 1.6, 1.9],
  ]

  const geo = React.useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.22, 0, 0),
      new THREE.Vector3(0.22, 0, 0),
      new THREE.Vector3(0, -0.22, 0),
      new THREE.Vector3(0, 0.22, 0),
    ])
    return g
  }, [])

  React.useEffect(() => () => geo.dispose(), [geo])

  useFrame((_, delta) => {
    const t = clock.current
    if (material.current)
      material.current.opacity = 0.45 * clamp01((t - 1.4) / 0.9)
    group.current?.children.forEach((child, i) => {
      child.rotation.z += delta * 0.12 * (i % 2 ? 1 : -1)
    })
  })

  return (
    <group ref={group}>
      {positions.map((p, i) => (
        <lineSegments key={i} geometry={geo} position={p}>
          <lineBasicMaterial
            ref={i === 0 ? material : undefined}
            color={GRID}
            transparent
            opacity={0}
          />
        </lineSegments>
      ))}
    </group>
  )
}

/** The blueprint ground plane, fading up as the scene builds. */
function Grid({ clock }: { clock: React.RefObject<number> }) {
  const material = React.useRef<THREE.LineBasicMaterial>(null)

  useFrame(() => {
    if (material.current) {
      material.current.opacity = 0.24 * clamp01(clock.current / 0.9)
    }
  })

  return (
    <gridHelper args={[11, 11, GRID, GRID]}>
      <lineBasicMaterial
        ref={material}
        attach="material"
        color={GRID}
        transparent
        opacity={0}
      />
    </gridHelper>
  )
}

function Scene({ reduce }: { reduce: boolean }) {
  const world = React.useRef<THREE.Group>(null)
  // Reduced motion gets the finished figure, not a faster build: start the
  // clock past the end of every entrance.
  const clock = React.useRef(reduce ? 20 : 0)
  const framed = React.useRef(false)
  const bars = React.useRef<BarState[]>(makeBarStates())
  const { camera, size } = useThree()
  const controls = React.useRef<React.ComponentRef<typeof OrbitControls>>(null)

  // Frame the model to the viewport: pin the orbit radius so the chart fills
  // the space at every aspect instead of shrinking on narrow screens.
  React.useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const vFov = (cam.fov * Math.PI) / 180
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * cam.aspect)
    const dist =
      Math.max(RADIUS / Math.sin(vFov / 2), RADIUS / Math.sin(hFov / 2)) * 1.02

    const c = controls.current
    if (!c) return

    c.minDistance = dist
    c.maxDistance = dist
    c.target.copy(TARGET)

    // Compose the three-quarter view once. On later resizes only the radius is
    // re-pinned, so a viewer's own rotation survives an orientation change.
    if (!framed.current) {
      framed.current = true
      cam.position.copy(TARGET).addScaledVector(VIEW_DIR, dist)
    }

    c.update()
  }, [camera, size.width, size.height])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    clock.current += dt

    // Both springs of the contact are stepped here, before either Bars or
    // Arrow reads them, so the two always agree within a frame.
    for (const b of bars.current) {
      // The bar itself: firm and well damped, so it arrives and stays put.
      ;[b.hop, b.hopV] = stepSpring(
        b.hop,
        b.hopV,
        b.over ? HOP : 0,
        dt,
        200,
        17
      )

      // The arrow answers only the surplus the bar presses into it, on a
      // looser, deliberately under-damped spring. That is what makes it give
      // way, overshoot and wobble back rather than move as one rigid piece.
      const press = Math.max(0, b.hop - CLEARANCE)
      ;[b.lift, b.liftV] = stepSpring(b.lift, b.liftV, press, dt, 130, 6.5)
    }

    // Always in motion, never past the point where the chart stops reading as
    // growth. Hover is answered by the individual bars springing up rather than
    // by changing the rotation, so pointing at the model never yanks it around.
    if (world.current) {
      const t = clock.current
      world.current.rotation.y = reduce
        ? 0
        : Math.sin((t / SWEEP_PERIOD) * Math.PI * 2) * SWEEP_RAD
      world.current.position.y = reduce ? 0 : Math.sin(t * 0.8) * 0.06
    }
  })

  return (
    <>
      <hemisphereLight args={[0xffffff, 0x9fb4c9, 1.05]} />
      <directionalLight
        position={[6, 11, 7]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-far={40}
      />
      <directionalLight
        position={[-7, 4, -4]}
        intensity={0.5}
        color={0xcfe0f0}
      />

      {/* Outer group carries the rotation, sitting on the pivot; the inner one
          shifts the model back so it reads in its designed position. */}
      <group ref={world} position={PIVOT}>
        <group position={PIVOT.clone().negate()}>
          {/* Catches the model's shadow onto the paper without drawing a plane. */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[26, 26]} />
            <shadowMaterial opacity={0.13} />
          </mesh>

          <Grid clock={clock} />
          <Bars clock={clock} bars={bars} />
          <Arrow clock={clock} bars={bars} />
          <Ticks clock={clock} />
        </group>
      </group>

      <OrbitControls
        ref={controls}
        makeDefault
        target={TARGET}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.5}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.52}
        // A one-finger drag on a phone is the page scrolling, not a model turn.
        touches={{ ONE: undefined as never, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      />
      <AdaptiveDpr pixelated />
    </>
  )
}

export default function GrowthChart({ className }: { className?: string }) {
  const wrapper = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState(false)
  const reduce = !!useReducedMotion()

  // Render only while the chart is on screen. A WebGL canvas animating in a
  // scrolled-past hero is pure battery cost.
  React.useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.03 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapper} className={className}>
      <Canvas
        frameloop={active && !reduce ? "always" : "demand"}
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ fov: 32, near: 0.1, far: 200, position: [4.5, 6.2, 14] }}
        style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
      >
        <Scene reduce={reduce} />
      </Canvas>
    </div>
  )
}
