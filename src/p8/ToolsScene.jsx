import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, Environment, Float, Lightformer, MeshReflectorMaterial, RoundedBox, Sparkles, SpotLight, Text3D } from '@react-three/drei'
import * as THREE from 'three'
import font from './tools-font.json'
import { TOOLS } from './data'

// The toolbox stage: the pencil and the four app icons as glossy objects standing in a row on a dark mirror floor,
// lit like a product shot (soft panels above and strips of light at the sides, all reflected in the gloss), a beam
// of light on the one in the spotlight and a little dust drifting through it. They
// rise out of the floor one after another when the stage first comes into view, then float. The tool that is "on"
// lifts, turns to face you with one full spin and lights up; pointing at one reports it (onHover), clicking opens
// its work (onPick).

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

const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)

function Item({ i, tool, on, risen, onHover, onPick, items, calm }) {
  const ref = useRef(null), glow = useRef(null), spin = useRef(0), turn = useRef(0), was = useRef(false)
  const x = (i - (TOOLS.length - 1) / 2) * GAP
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    if (on && !was.current && !calm) turn.current += Math.PI * 2 // one full spin each time it comes on
    was.current = on
    const k = Math.min(1, dt * 5)
    // rising out of the floor, one after another, with a half turn
    const r = risen.current < 0 ? 0 : ease((clock.elapsedTime - risen.current - i * 0.16) / 1.1)
    spin.current += (turn.current - spin.current) * Math.min(1, dt * 2.6)
    const lift = on ? 0.32 : 0
    g.position.y += ((r - 1) * 3.2 + lift - g.position.y) * (r < 1 ? 1 : k)
    g.position.z += ((on ? 0.7 : 0) - g.position.z) * k
    g.rotation.y = (1 - r) * Math.PI * 1.2 + spin.current + (on ? 0 : -x * 0.07)
    const s = (on ? 1.12 : 0.96) * (0.6 + 0.4 * r)
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * (r < 1 ? 1 : k))
    // the one that's on lights up
    const mats = [].concat(glow.current || [])
    for (const m of mats) m.emissiveIntensity += ((on ? 0.6 : tool.id === 'pencil' ? 0.06 : 0.2) - m.emissiveIntensity) * k
  })
  const Obj = tool.id === 'pencil' ? Pencil : tool.id === 'figma' ? Figma : Icon
  return (
    <group position={[x, 0, 0]}>
      {/* what the pointer finds: a still, see-through box per tool, so a spinning or lifting tool can't slip away
          from under it */}
      <mesh position={[0, 0.15, 0.35]} onPointerOver={e => { e.stopPropagation(); onHover(i) }} onPointerOut={() => onHover(-1)}
        onClick={e => { e.stopPropagation(); onPick(i) }}>
        <boxGeometry args={[GAP, 2.1, 1.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={el => { ref.current = el; items.current[i] = el }} position={[0, -3.2, 0]}>
        <Float enabled={!calm} speed={1.3 + i * 0.2} rotationIntensity={0.25} floatIntensity={0.45} floatingRange={[-0.06, 0.06]}>
          <Obj id={tool.id} glow={glow} />
        </Float>
      </group>
    </group>
  )
}

// keeps the whole row in frame on narrow screens, and leans the set a touch towards the pointer
function Rig({ children }) {
  const ref = useRef(null)
  const fit = useThree(st => Math.min(1, st.viewport.width / (GAP * TOOLS.length + 0.4)))
  useFrame(({ pointer }, dt) => {
    const g = ref.current, k = Math.min(1, dt * 2.5)
    g.rotation.y += (pointer.x * 0.12 - g.rotation.y) * k
    g.rotation.x += (-pointer.y * 0.05 - g.rotation.x) * k
  })
  return <group ref={ref} scale={fit} position={[0, 0.15, 0]}>{children}</group>
}

// the wall behind the stage: night, with a big soft glow in the colour of the tool in the spotlight sitting on the
// horizon (the mirror floor catches it). Its colours are written out as they are, so its edges match the page's night.
const TINT = { pencil: '#FF6421', ai: '#FF9A00', ps: '#2A8CFF', id: '#FF2D6B', figma: '#8B55FF' }
const rgb = hex => new THREE.Vector3(...[1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16) / 255))
const want = new THREE.Vector3()
// floor: the same glow laid flat from the foot of the wall towards you and added on top of the mirror, so floor and
// wall meet without a line (like a photo studio's curved backdrop)
const glowMat = floor => new THREE.ShaderMaterial({
  uniforms: { tint: { value: new THREE.Vector3() }, night: { value: rgb('#0E0D12') } },
  vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 tint; uniform vec3 night; varying vec2 vP;
    void main() {
      vec2 d = (vP - vec2(0.0, ${floor ? '0.0' : '-1.0'})) / vec2(10.5, ${floor ? '5.5' : '3.6'});
      float g = exp(-dot(d, d) * 1.7);
      vec2 e = d * vec2(1.7, 2.8);
      float core = exp(-dot(e, e) * 1.7);
      vec3 c = mix(night, tint * 0.62, g * 0.85) + tint * core * 0.2;
      gl_FragColor = vec4(${floor ? '(c - night) * 0.9' : 'c'}, 1.0);
    }`,
  ...(floor ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 } : {}),
})
function Backdrop({ active }) {
  const wall = useMemo(() => glowMat(false), []), floor = useMemo(() => glowMat(true), [])
  const first = useRef(true)
  useFrame((_, dt) => {
    want.copy(rgb(TINT[TOOLS[active].id]))
    const k = first.current ? 1 : Math.min(1, dt * 2.2)
    first.current = false
    wall.uniforms.tint.value.lerp(want, k); floor.uniforms.tint.value.copy(wall.uniforms.tint.value)
  })
  return (
    <>
      <mesh position={[0, 0, -4.6]} material={wall}><planeGeometry args={[80, 30]} /></mesh>
      <mesh position={[0, -1.04, -4.6]} rotation-x={-Math.PI / 2} material={floor}><planeGeometry args={[80, 30]} /></mesh>
    </>
  )
}

// a beam of light from above on the tool in the spotlight, gliding over to the next one when it changes
const at = new THREE.Vector3(), from = new THREE.Vector3()
function Beam({ items, active }) {
  const light = useRef(null)
  useFrame((_, dt) => {
    const L = light.current, it = items.current[active]
    if (!L || !it) return
    const k = Math.min(1, dt * 3.5)
    it.getWorldPosition(at)
    at.y = Math.max(at.y, -0.6) // still rising: aim at where it will stand
    L.target.position.lerp(at, k); L.target.updateMatrixWorld()
    L.position.lerp(from.set(at.x * 0.9, 4.6, at.z + 1.4), k)
  })
  return <SpotLight ref={light} volumetric position={[0, 4.6, 1.4]} distance={8} angle={0.34} penumbra={0.7} attenuation={6.5} anglePower={4}
    intensity={26} color="#FFE6D2" opacity={0.38} radiusTop={0.05} radiusBottom={1.5} />
}

// starts the rise the first time the stage is shown
function Riser({ risen, go }) {
  useFrame(({ clock }) => { if (go && risen.current < 0) risen.current = clock.elapsedTime + 0.15 })
  return null
}

export default function ToolsScene({ active, onHover, onPick, visible, small, calm }) {
  const risen = useRef(calm ? -100 : -1) // reduced motion: already standing
  const items = useRef([])
  return (
    <Canvas frameloop={visible ? 'always' : 'never'} dpr={small ? [1, 1.5] : [1, 2]} camera={{ position: [0, 1.1, 9.6], fov: small ? 40 : 30 }}
      gl={{ antialias: true, alpha: true }} onCreated={({ camera }) => camera.lookAt(0, 0.1, 0)}>
      <fog attach="fog" args={['#0E0D12', 12, 30]} />
      <ambientLight intensity={0.25} />
      <spotLight position={[0, 7, 4]} angle={0.5} penumbra={1} intensity={60} color="#FFF3E6" />
      <pointLight position={[-6, 1, 2]} intensity={14} color="#FF6421" distance={12} />
      <pointLight position={[6, 1.5, 2]} intensity={10} color="#4D6BFF" distance={12} />
      {/* the studio the gloss reflects: a big soft panel above, long strips at the sides, a warm one behind */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="ring" color="#FF8A55" intensity={1.6} position={[0, 1, -6]} scale={4} />
      </Environment>
      <Backdrop active={active} />
      <Riser risen={risen} go={visible} />
      <Rig>
        {TOOLS.map((t, i) => <Item key={t.id} i={i} tool={t} on={active === i} risen={risen} onHover={onHover} onPick={onPick} items={items} calm={calm} />)}
      </Rig>
      <Beam items={items} active={active} />
      <Sparkles count={small ? 24 : 50} speed={calm ? 0 : 0.25} scale={[9, 3.2, 3]} position={[0, 0.8, 0]} size={2.2} opacity={0.45} color="#FFD9C2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]}>
        <planeGeometry args={[200, 200]} />
        <MeshReflectorMaterial blur={[220, 70]} resolution={small ? 512 : 1024} mixBlur={0.8} mixStrength={55} roughness={1} depthScale={1.1}
          minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#121117" metalness={0.75} mirror={0.75} />
      </mesh>
    </Canvas>
  )
}
