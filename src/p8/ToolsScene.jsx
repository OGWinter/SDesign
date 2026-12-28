import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, Environment, Float, Lightformer, RoundedBox, Text3D } from '@react-three/drei'
import * as THREE from 'three'
import font from './tools-font.json'
import { TOOLS } from './data'

// The toolbox's 3D: the pencil and the four app icons, one at a time, in the middle of the screen. Tools.jsx scrolls
// through them like chapters and tells this scene where it is (clock: c = which chapter, fractions in between;
// fin = how far into the closing line-up). The tool whose chapter it is hangs in the middle, turning gently and
// leaning towards the pointer; between chapters it spins up and away while the next one spins up from below; at
// the end all five come back and stand in a row. Clicking the one in the middle opens its work (onPick).

const BODY = { ai: '#2B0700', ps: '#001A30', id: '#3E0119', figma: '#161618' }
const MARK = { ai: ['Ai', '#FF9A00'], ps: ['Ps', '#31A8FF'], id: ['Id', '#FF3366'] }
const GAP = 1.78 // between the objects, in scene units

function glossy(color) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06 })
}

// an app icon: a thick rounded tile with a sunken face and its letters standing out in the app's colour
function Icon({ id, glow }) {
  const body = useMemo(() => glossy(BODY[id]), [id])
  const [txt, col] = MARK[id]
  const ink = useMemo(() => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.28, metalness: 0.1 }), [col])
  glow.current = ink
  return (
    <group>
      <RoundedBox args={[1.36, 1.36, 0.3]} radius={0.24} smoothness={6} material={body} />
      <RoundedBox args={[1.12, 1.12, 0.05]} radius={0.14} smoothness={4} position={[0, 0, 0.14]} material={ink} />
      <RoundedBox args={[1.05, 1.05, 0.06]} radius={0.11} smoothness={4} position={[0, 0, 0.15]} material={body} />
      <Center position={[0, -0.01, 0.22]}>
        <Text3D font={font} size={0.46} height={0.09} bevelEnabled bevelSize={0.01} bevelThickness={0.012} curveSegments={8} letterSpacing={-0.02} material={ink}>
          {txt}
        </Text3D>
      </Center>
    </group>
  )
}

// Figma's icon: the dark tile with the five-piece mark standing out of it
function Figma({ glow }) {
  const body = useMemo(() => glossy(BODY.figma), [])
  const pieces = useMemo(() => {
    const r = 0.17, s = 0.34
    const half = dir => { // a square, rounded fully on its left (dir -1) or right (dir 1) side
      const sh = new THREE.Shape()
      if (dir < 0) { sh.moveTo(0, -r); sh.lineTo(0, r); sh.lineTo(-r, r); sh.absarc(-r, 0, r, Math.PI / 2, Math.PI * 1.5, false); sh.lineTo(0, -r) }
      else { sh.moveTo(0, -r); sh.lineTo(r, -r); sh.absarc(r, 0, r, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(0, r); sh.lineTo(0, -r) }
      return sh
    }
    const drop = new THREE.Shape() // round on the left and bottom, square at the top right
    drop.moveTo(0, r); drop.lineTo(-r, r); drop.absarc(-r, 0, r, Math.PI / 2, Math.PI * 2, false); drop.lineTo(0, r)
    const circle = new THREE.Shape(); circle.absarc(r, 0, r, 0, Math.PI * 2, false)
    const opts = { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 24 }
    return [[half(-1), s, '#F24E1E'], [half(1), s, '#FF7262'], [half(-1), 0, '#A259FF'], [circle, 0, '#1ABCFE'], [drop, -s, '#0ACF83']]
      .map(([sh, y, color]) => ({ geo: new THREE.ExtrudeGeometry(sh, opts), y, mat: new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.18, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }) }))
  }, [])
  glow.current = pieces.map(p => p.mat)
  return (
    <group>
      <RoundedBox args={[1.36, 1.36, 0.3]} radius={0.24} smoothness={6} material={body} />
      <group position={[0, 0, 0.13]} scale={1.12}>
        {pieces.map((p, i) => <mesh key={i} geometry={p.geo} material={p.mat} position={[0, p.y, 0]} />)}
      </group>
    </group>
  )
}

// a real pencil, standing on its end and leaning: six-sided orange body, bare wood cone, graphite, a metal ferrule
// with its rings, and a pink eraser
function Pencil({ glow }) {
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#FF6421', emissive: '#FF6421', emissiveIntensity: 0.06, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, flatShading: true }), [])
  glow.current = body
  return (
    <group rotation={[0.1, 0.4, -0.22]} scale={0.8}>
      <mesh material={body}><cylinderGeometry args={[0.15, 0.15, 2.05, 6]} /></mesh>
      <mesh position={[0, 1.24, 0]}><cylinderGeometry args={[0.035, 0.15, 0.44, 6]} /><meshStandardMaterial color="#E7C08E" roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.004, 0.036, 0.1, 12]} /><meshStandardMaterial color="#2A2A30" roughness={0.35} metalness={0.6} /></mesh>
      <mesh position={[0, -1.17, 0]}><cylinderGeometry args={[0.158, 0.158, 0.3, 32]} /><meshStandardMaterial color="#C9CCD3" roughness={0.18} metalness={1} /></mesh>
      {[-1.06, -1.28].map(y => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.158, 0.012, 8, 32]} /><meshStandardMaterial color="#9EA2AB" roughness={0.2} metalness={1} /></mesh>)}
      <mesh position={[0, -1.44, 0]}><cylinderGeometry args={[0.15, 0.15, 0.26, 32]} /><meshStandardMaterial color="#F29AAE" roughness={0.75} /></mesh>
    </group>
  )
}

const N = TOOLS.length
const SIZE = { pencil: 1.05, ai: 1.5, ps: 1.5, id: 1.5, figma: 1.5 } // how big each stands in its own chapter
const mix = (a, b, t) => a + (b - a) * t

// a soft shadow under a floating tool
const shadowMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { o: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float o; varying vec2 vU; void main() { float d = length((vU - 0.5) * 2.0); gl_FragColor = vec4(0.0, 0.0, 0.0, o * smoothstep(1.0, 0.0, d) * 0.55); }',
})

function Thing({ i, tool, clock, onPick, onHover, calm }) {
  const ref = useRef(null), inner = useRef(null), shade = useRef(null), glow = useRef(null)
  const shadow = useMemo(shadowMat, [])
  const fit = useThree(st => Math.min(1, st.viewport.width / (N * 1.35 + 0.5)))
  const tall = useThree(st => st.viewport.aspect < 0.8) // phones: a little lower and smaller, clear of the words and the piece
  const low = tall ? -0.35 : 0.15
  useFrame(({ clock: t, pointer }, dt) => {
    const g = ref.current
    if (!g) return
    const { c, fin } = clock.current
    const d = i - c, a = Math.min(1, Math.abs(d)) // d > 0: still to come (below), d < 0: done (gone above)
    const big = SIZE[tool.id] * (tall ? 0.82 : 1)
    // its chapter: a vertical carousel that spins each tool in and out
    let x = 0, y = low - d * 3.3, z = -a * 1.6, s = big * (1 - a * 0.4), ry = d * Math.PI * 1.15
    // the closing line-up
    const row = (i - (N - 1) / 2) * 1.35 * fit
    x = mix(x, row, fin); y = mix(y, 0.05, fin); z = mix(z, 0, fin); s = mix(s, big * 0.4 * fit, fin); ry = mix(ry, 0, fin)
    g.visible = a < 0.999 || fin > 0.001
    g.position.set(x, y, z)
    g.scale.setScalar(Math.max(0.001, s))
    // alive: a slow sway, and a lean towards the pointer for the one in the middle
    const k = Math.min(1, dt * 3), here = (1 - a) * (1 - fin)
    const sway = calm ? 0 : Math.sin(t.elapsedTime * 0.55 + i) * 0.22
    const n = inner.current
    n.rotation.y += (ry + (sway + pointer.x * 0.45) * here - n.rotation.y) * (Math.abs(d) < 1 ? 1 : k)
    n.rotation.x += (-pointer.y * 0.25 * here - n.rotation.x) * k
    // lights up when it's in the middle
    for (const m of [].concat(glow.current || [])) m.emissiveIntensity = mix(tool.id === 'pencil' ? 0.05 : 0.2, tool.id === 'pencil' ? 0.12 : 0.55, here)
    shadow.uniforms.o.value = Math.max(here, fin * 0.6)
    const pen = tool.id === 'pencil'
    shade.current.position.set(x, y - (pen ? 1.5 : 1.0) * s, z - 0.6)
    shade.current.scale.set((pen ? 1.3 : 2.1) * s, (pen ? 0.3 : 0.42) * s, 1)
  })
  const Obj = tool.id === 'pencil' ? Pencil : tool.id === 'figma' ? Figma : Icon
  return (
    <>
      <mesh ref={shade} material={shadow}><planeGeometry args={[1, 1]} /></mesh>
      <group ref={ref}>
        <group ref={inner} onPointerOver={e => { e.stopPropagation(); onHover(i) }} onPointerOut={() => onHover(-1)}
          onClick={e => { e.stopPropagation(); onPick(i) }}>
          <Float enabled={!calm} speed={1.4} rotationIntensity={0.15} floatIntensity={0.5} floatingRange={[-0.07, 0.07]}>
            <Obj id={tool.id} glow={glow} />
          </Float>
        </group>
      </group>
    </>
  )
}

export default function ToolsScene({ clock, onPick, onHover, visible, small, calm }) {
  return (
    <Canvas frameloop={visible ? 'always' : 'never'} dpr={small ? [1, 1.5] : [1, 1.75]} camera={{ position: [0, 0, 8], fov: small ? 36 : 30 }}
      gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#FFE2CC" />
      {/* what the gloss reflects: a big soft panel above, long strips at the sides */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[0, 2, -6]} scale={4} />
      </Environment>
      {TOOLS.map((t, i) => <Thing key={t.id} i={i} tool={t} clock={clock} onPick={onPick} onHover={onHover} calm={calm} />)}
    </Canvas>
  )
}
