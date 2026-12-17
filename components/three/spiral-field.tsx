"use client"

import * as React from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { AdaptiveDpr } from "@react-three/drei"
import * as THREE from "three"

import { PHI, RADIUS_EXP, SWEEP } from "@/lib/golden-spiral"

/**
 * The atmosphere behind the spiral scene: a field of motes on the same golden
 * curve the cards ride, drifting out of the eye and past the camera.
 *
 * It is deliberately only dust. The rail, the squares and the cards are all
 * drawn in the DOM so their text stays crisp and their links stay real; what
 * three.js is here for is the one thing the DOM cannot do, which is genuine
 * depth, thousands of particles deep, at no layout cost. Nothing in this file
 * carries information, so it is safe for it to never load at all.
 *
 * The canvas is mounted centred on the spiral's eye by its parent, which is
 * what puts the vanishing point there without an off-axis projection.
 */

const COUNT = 900

/** How far back the field starts and how far past the camera it runs. */
const FAR_Z = -2900
const NEAR_Z = 760

/**
 * One full traverse, in seconds. Long: the motes should read as a slow
 * exhalation from the centre, not as snow.
 */
const TRAVERSE = 26

const VERT = /* glsl */ `
  attribute float aAngle;
  attribute float aRadius;
  attribute float aPhase;
  attribute float aScale;

  uniform float uTime;
  uniform float uUnit;
  uniform float uSwirl;
  uniform float uSize;
  uniform float uDpr;

  varying float vFade;

  const float PHI = ${PHI.toFixed(8)};
  const float SWEEP = ${SWEEP.toFixed(8)};
  const float RADIUS_EXP = ${RADIUS_EXP.toFixed(8)};

  void main() {
    // t runs 0 at the eye to 1 as the mote sweeps past the camera.
    float t = fract(aPhase + uTime);

    // The same law the cards obey: radius multiplied by phi every quarter
    // turn, with the reading beat at 1/phi through the life.
    float d = t - 0.6180339887;
    float r = aRadius * uUnit * pow(PHI, d * RADIUS_EXP);
    float a = aAngle + d * SWEEP + uSwirl;

    vec3 p = vec3(r * cos(a), r * sin(a), mix(${FAR_Z.toFixed(1)}, ${NEAR_Z.toFixed(1)}, t));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = max(-mv.z, 1.0);

    // Up out of the haze, then out again as it passes too close to focus.
    vFade = smoothstep(0.0, 0.26, t) * (1.0 - smoothstep(0.72, 1.0, t));

    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uDpr * (900.0 / dist);
  }
`

const FRAG = /* glsl */ `
  precision mediump float;

  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vFade;

  void main() {
    // A soft round mote. Squared falloff reads as a glow rather than a disc.
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;
    float a = 1.0 - d * 4.0;
    gl_FragColor = vec4(uColor, a * a * vFade * uOpacity);
  }
`

/**
 * The shader's uniforms, held at module scope rather than in a hook.
 *
 * They are written every frame, and React's compiler (rightly) refuses
 * mutation of memoised values. Exactly one field is ever mounted, and the
 * object is pure state for a single WebGL material, so a shared instance is
 * correct here. This is the same trade the hero's chart makes for its tube
 * geometry, for the same reason.
 */
const UNIFORMS = {
  uTime: { value: 0 },
  uUnit: { value: 0 },
  uSwirl: { value: 0 },
  uSize: { value: 4.6 },
  uDpr: { value: 1 },
  uColor: { value: new THREE.Color("#749dc4") },
  uOpacity: { value: 0.75 },
}

/** A tiny deterministic PRNG, so the dust is the same field every time. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function Motes({
  unit,
  color,
  opacity,
  progress,
}: {
  unit: number
  color: string
  opacity: number
  progress: React.RefObject<number>
}) {
  const material = React.useRef<THREE.ShaderMaterial>(null)
  const { gl } = useThree()

  const geometry = React.useMemo(() => {
    const g = new THREE.BufferGeometry()
    const angle = new Float32Array(COUNT)
    const radius = new Float32Array(COUNT)
    const phase = new Float32Array(COUNT)
    const scale = new Float32Array(COUNT)

    // Seeded rather than Math.random: the field is then identical on every
    // mount and between server and client, and nothing here has to be re-rolled
    // if React decides to render this component twice.
    const rand = mulberry32(0x5eed1e)

    for (let i = 0; i < COUNT; i++) {
      angle[i] = rand() * Math.PI * 2
      // Biased outward: an even spread in r piles everything at the centre
      // once the phi growth is applied on top.
      radius[i] = 0.25 + Math.sqrt(rand()) * 1.15
      phase[i] = rand()
      scale[i] = 0.5 + rand() * 1.1
    }

    // position is never read by the shader, but three.js needs one to compute
    // a bounding sphere; a single far point keeps the field from being culled.
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3)
    )
    g.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1))
    g.setAttribute("aRadius", new THREE.BufferAttribute(radius, 1))
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1))
    g.setAttribute("aScale", new THREE.BufferAttribute(scale, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5)
    return g
  }, [])

  React.useEffect(() => () => geometry.dispose(), [geometry])

  React.useEffect(() => {
    UNIFORMS.uUnit.value = unit
    UNIFORMS.uColor.value.set(color)
    UNIFORMS.uOpacity.value = opacity
    UNIFORMS.uDpr.value = gl.getPixelRatio()
  }, [unit, color, opacity, gl])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    UNIFORMS.uTime.value += dt / TRAVERSE
    // A slow counter-rotation of the whole field, nudged by the reader's own
    // scroll so the dust answers the cards instead of ignoring them.
    UNIFORMS.uSwirl.value = -UNIFORMS.uTime.value * 0.9 + progress.current * 1.1
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={UNIFORMS}
        vertexShader={VERT}
        fragmentShader={FRAG}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  )
}

/**
 * Pins the camera so that one world unit is one CSS pixel at z = 0, which is
 * what lets the motes share the `unit` constant with the DOM rail.
 */
function PixelCamera() {
  const { camera, size } = useThree()

  React.useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(0, 0, size.height / (2 * Math.tan((cam.fov * Math.PI) / 360)))
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
  }, [camera, size.height])

  return null
}

export default function SpiralField({
  unit,
  color,
  opacity,
  progress,
  active,
}: {
  unit: number
  color: string
  opacity: number
  progress: React.RefObject<number>
  active: boolean
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      camera={{ fov: 46, near: 1, far: 6000 }}
      style={{ width: "100%", height: "100%" }}
    >
      <PixelCamera />
      <Motes
        unit={unit}
        color={color}
        opacity={opacity}
        progress={progress}
      />
      <AdaptiveDpr pixelated />
    </Canvas>
  )
}
