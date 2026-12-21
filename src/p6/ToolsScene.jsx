import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, ContactShadows, Float, RoundedBox, Text3D } from '@react-three/drei'
import * as THREE from 'three'
import font from './tools-font.json'
import { TOOLS } from './data'

// The toolbox in 3D: app tiles (Illustrator, Photoshop, InDesign, Figma) and a pencil, floating over the paper.
// The group leans towards the pointer and can be dragged round with a mouse; the tile that is "on" (hovered here or
// in the list) turns to face you, spins once and lifts. onHover(i | -1) reports the tile under the pointer.
const PLACES = [
  { p: [-2.25, 0.75, -0.2], r: [0.12, 0.42, -0.1] },
  { p: [-0.75, -0.25, 0.45], r: [-0.1, 0.18, 0.08] },
  { p: [0.85, 0.85, -0.35], r: [0.1, -0.2, 0.06] },
  { p: [2.3, -0.05, 0.1], r: [-0.06, -0.45, -0.08] },
  { p: [0.35, -1.25, 0.9], r: [0.2, 0, 0.22] },
]

function Tile({ tool }) {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: tool.bg, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 }), [tool.bg])
  const ink = useMemo(() => new THREE.MeshStandardMaterial({ color: tool.fg, roughness: 0.3, metalness: 0.05 }), [tool.fg])
  return (
    <group>
      <RoundedBox args={[1.3, 1.3, 0.26]} radius={0.22} smoothness={5} material={mat} />
      <RoundedBox args={[1.1, 1.1, 0.04]} radius={0.13} smoothness={4} position={[0, 0, 0.12]} material={ink} />
      <RoundedBox args={[1.02, 1.02, 0.05]} radius={0.1} smoothness={4} position={[0, 0, 0.13]} material={mat} />
      <Center position={[0, -0.02, 0.2]}>
        <Text3D font={font} size={0.42} height={0.08} bevelEnabled bevelSize={0.008} bevelThickness={0.01} curveSegments={6} letterSpacing={-0.01} material={ink}>
          {tool.short}
        </Text3D>
      </Center>
    </group>
  )
}

// Figma's mark: five rounded pieces in two columns, the right middle one a circle
function FigmaTile() {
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
    const opts = { depth: 0.06, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 20 }
    return [[half(-1), s, '#F24E1E'], [half(1), s, '#FF7262'], [half(-1), 0, '#A259FF'], [circle, 0, '#1ABCFE'], [drop, -s, '#0ACF83']]
      .map(([sh, y, color]) => ({ geo: new THREE.ExtrudeGeometry(sh, opts), y, color }))
  }, [])
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#1E1E1E', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 }), [])
  return (
    <group>
      <RoundedBox args={[1.3, 1.3, 0.26]} radius={0.22} smoothness={5} material={mat} />
      <group position={[0, 0, 0.12]} scale={1.1}>
        {pieces.map((p, i) => <mesh key={i} geometry={p.geo} position={[0, p.y, 0]}><meshStandardMaterial color={p.color} roughness={0.35} /></mesh>)}
      </group>
    </group>
  )
}

function Pencil() {
  return (
    <group rotation={[0, 0, Math.PI / 2]} scale={0.9}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.13, 0.13, 2.1, 6]} /><meshStandardMaterial color="#FFC21A" roughness={0.45} flatShading /></mesh>
      <mesh position={[0, -1.06, 0]}><cylinderGeometry args={[0.13, 0.04, 0.42, 6]} /><meshStandardMaterial color="#E9C49A" roughness={0.8} flatShading /></mesh>
      <mesh position={[0, -1.33, 0]}><cylinderGeometry args={[0.04, 0.003, 0.13, 6]} /><meshStandardMaterial color="#2B2B30" roughness={0.5} /></mesh>
      <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.137, 0.137, 0.22, 16]} /><meshStandardMaterial color="#B9BCC4" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 1.56, 0]}><cylinderGeometry args={[0.13, 0.13, 0.22, 16]} /><meshStandardMaterial color="#F48FB1" roughness={0.7} /></mesh>
    </group>
  )
}

function Item({ i, tool, on, onHover, spin }) {
  const ref = useRef(null), turn = useRef(0)
  const base = PLACES[i]
  useEffect(() => { if (on) turn.current += Math.PI * 2 }, [on])
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const k = Math.min(1, dt * 6)
    const ty = on ? 0 : base.r[1], tx = on ? 0 : base.r[0], tz = on ? 0 : base.r[2]
    spin.current[i] += (turn.current - spin.current[i]) * Math.min(1, dt * 3.2)
    g.rotation.x += (tx - g.rotation.x) * k
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y - spin.current[i], ty, k) + spin.current[i]
    g.rotation.z += (tz - g.rotation.z) * k
    const s = on ? 1.16 : 1
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k)
    g.position.z += ((on ? base.p[2] + 0.6 : base.p[2]) - g.position.z) * k
  })
  return (
    <group position={[base.p[0], base.p[1], base.p[2]]} ref={ref}
      onPointerOver={e => { e.stopPropagation(); onHover(i) }} onPointerOut={() => onHover(-1)}>
      <Float speed={1.4 + i * 0.25} rotationIntensity={0.35} floatIntensity={0.5} floatingRange={[-0.08, 0.08]}>
        {tool.id === 'figma' ? <FigmaTile /> : tool.id === 'pencil' ? <Pencil /> : <Tile tool={tool} />}
      </Float>
    </group>
  )
}

function Rig({ children, drag }) {
  const ref = useRef(null)
  const fit = useThree(st => Math.min(1, st.viewport.width / 6.9)) // the set is about 6.9 units wide: shrink it on narrow screens
  useFrame(({ pointer }, dt) => {
    const g = ref.current, k = Math.min(1, dt * 3)
    drag.current.v *= Math.pow(0.04, dt) // the flick slows down
    drag.current.y += drag.current.v * dt
    g.rotation.y += (pointer.x * 0.25 + drag.current.y - g.rotation.y) * k
    g.rotation.x += (-pointer.y * 0.12 - g.rotation.x) * k
  })
  return <group ref={ref} scale={fit}>{children}</group>
}

export default function ToolsScene({ active, onHover, visible }) {
  const spin = useRef(TOOLS.map(() => 0))
  const drag = useRef({ y: 0, v: 0, on: false, x: 0, t: 0 })
  const wrap = useRef(null)
  // drag with a mouse to turn the whole set (touch is left alone so the page still scrolls)
  useEffect(() => {
    const el = wrap.current
    const down = e => { if (e.pointerType !== 'mouse') return; drag.current.on = true; drag.current.x = e.clientX; drag.current.t = performance.now() }
    const move = e => {
      const d = drag.current
      if (!d.on) return
      const now = performance.now(), dx = e.clientX - d.x
      d.y += dx * 0.008; d.v = dx * 0.008 / Math.max(0.016, (now - d.t) / 1000); d.x = e.clientX; d.t = now
    }
    const up = () => { drag.current.on = false }
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up)
    return () => { el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  }, [])
  return (
    <div className="tl-canvas" ref={wrap} data-cursor="drag">
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 2]} camera={{ position: [0, 0.2, 7.8], fov: 38 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.8} />
        <hemisphereLight args={['#FFF4E6', '#C9B8A0', 0.9]} />
        <directionalLight position={[3, 5, 6]} intensity={2.2} />
        <directionalLight position={[-5, 2, 3]} intensity={0.7} color="#FFD9C2" />
        <Rig drag={drag}>
          {TOOLS.map((t, i) => <Item key={t.id} i={i} tool={t} on={active === i} onHover={onHover} spin={spin} />)}
        </Rig>
        <ContactShadows position={[0, -2.1, 0]} opacity={0.32} scale={12} blur={2.6} far={4} resolution={512} color="#6B5A45" />
      </Canvas>
    </div>
  )
}
