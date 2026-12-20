// Realistic packaging props built from primitives + canvas-painted labels (no image files needed).
import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

export const BLUE = '#251FB3'
export const NAVY = '#0B1040'

/* ---------- canvas helpers ---------- */
export function drawMark(g, cx, cy, r, bg = BLUE, fg = '#fff') {
  g.save()
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip()
  g.fillStyle = bg; g.fillRect(cx - r, cy - r, r * 2, r * 2)
  const s = (r * 2) / 100, ox = cx - r, oy = cy - r
  g.strokeStyle = fg; g.lineWidth = 7.6 * s; g.lineCap = 'square'
  ;[[65, -3, 28, 42.6], [27.4, 32.2, 65.2, 67.4], [65, 56.6, 29.5, 103]].forEach(([a, b, c, d]) => {
    g.beginPath(); g.moveTo(ox + a * s, oy + b * s); g.lineTo(ox + c * s, oy + d * s); g.stroke()
  })
  g.restore()
}
export function text(g, str, x, y, { size = 40, weight = 600, color = '#000', align = 'center', track = 0, font = 'Geist' } = {}) {
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'
  g.font = `${weight} ${size}px ${font}, system-ui, sans-serif`
  if ('letterSpacing' in g) g.letterSpacing = `${track}px`
  g.fillText(str, x, y)
  if ('letterSpacing' in g) g.letterSpacing = '0px'
}
function grain(g, w, h, amt = 10) {
  const d = g.getImageData(0, 0, w, h), a = d.data
  for (let i = 0; i < a.length; i += 4) { const n = (Math.random() - 0.5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n }
  g.putImageData(d, 0, 0)
}
export function useCanvasTex(w, h, paint, deps = []) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d'); paint(g, w, h); grain(g, w, h, 6)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return t
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}
let paperBump
function usePaperBump() {
  return useMemo(() => {
    if (paperBump) return paperBump
    const c = document.createElement('canvas'); c.width = c.height = 256
    const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 60)
    paperBump = new THREE.CanvasTexture(c); paperBump.wrapS = paperBump.wrapT = THREE.RepeatWrapping; paperBump.repeat.set(4, 4)
    return paperBump
  }, [])
}
const paperProps = bump => ({ roughness: 0.82, bumpMap: bump, bumpScale: 0.6, clearcoat: 0.08, clearcoatRoughness: 0.6 })

/* ---------- Box (carton with printed front and side) ---------- */
export function Box({ size = [1, 1.4, 0.5], color = '#fff', front, side, top, ...p }) {
  const bump = usePaperBump()
  const [w, h, d] = size
  return (
    <group {...p}>
      <RoundedBox args={size} radius={0.012} smoothness={3} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} {...paperProps(bump)} />
      </RoundedBox>
      {front && <mesh position={[0, 0, d / 2 + 0.0015]}><planeGeometry args={[w - 0.004, h - 0.004]} /><meshPhysicalMaterial map={front} {...paperProps(bump)} /></mesh>}
      {side && <mesh position={[w / 2 + 0.0015, 0, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[d - 0.004, h - 0.004]} /><meshPhysicalMaterial map={side} {...paperProps(bump)} /></mesh>}
      {top && <mesh position={[0, h / 2 + 0.0015, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[w - 0.004, d - 0.004]} /><meshPhysicalMaterial map={top} {...paperProps(bump)} /></mesh>}
    </group>
  )
}

/* ---------- Lathe helper ---------- */
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)

/* ---------- Tin can ---------- */
export function Tin({ color = BLUE, label, r = 0.5, h = 1.2, metal = '#c9cdd8', ...p }) {
  const geo = useMemo(() => lathe([[0, 0], [r - 0.02, 0], [r + 0.015, 0.02], [r, 0.05], [r, h - 0.05], [r + 0.015, h - 0.02], [r - 0.02, h], [0, h]]), [r, h])
  return (
    <group {...p}>
      <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color={color} metalness={0.7} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} /></mesh>
      <mesh position={[0, h + 0.002, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[r - 0.03, 64]} /><meshStandardMaterial color={metal} metalness={1} roughness={0.25} /></mesh>
      {label && <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r + 0.004, r + 0.004, h * 0.62, 96, 1, true]} /><meshPhysicalMaterial map={label} roughness={0.55} clearcoat={0.3} /></mesh>}
    </group>
  )
}

/* ---------- Bottle (frosted glass or plastic) ---------- */
export function Bottle({ color = BLUE, label, cap = '#ffffff', glass = false, scale = 1, ...p }) {
  const geo = useMemo(() => lathe([[0, 0], [0.36, 0], [0.4, 0.03], [0.41, 0.08], [0.41, 1.15], [0.37, 1.3], [0.2, 1.42], [0.15, 1.46], [0.15, 1.58], [0, 1.58]]), [])
  return (
    <group scale={scale} {...p}>
      <mesh geometry={geo} castShadow receiveShadow>
        {glass
          ? <meshPhysicalMaterial color={color} transmission={0.75} thickness={0.6} roughness={0.35} ior={1.45} clearcoat={1} clearcoatRoughness={0.1} />
          : <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={1} clearcoatRoughness={0.15} />}
      </mesh>
      {label && <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.415, 0.415, 0.78, 96, 1, true, -Math.PI * 0.42, Math.PI * 0.84]} /><meshPhysicalMaterial map={label} transparent roughness={0.6} side={THREE.DoubleSide} /></mesh>}
      <mesh position={[0, 1.72, 0]} castShadow><cylinderGeometry args={[0.19, 0.19, 0.34, 48]} /><meshPhysicalMaterial color={cap} roughness={0.3} clearcoat={0.8} /></mesh>
    </group>
  )
}

/* ---------- Jar with lid ---------- */
export function Jar({ color = '#fff', lid = BLUE, label, ...p }) {
  const geo = useMemo(() => lathe([[0, 0], [0.55, 0], [0.6, 0.04], [0.6, 0.5], [0.56, 0.56], [0.52, 0.58], [0, 0.58]]), [])
  return (
    <group {...p}>
      <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color={color} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} /></mesh>
      {label && <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.605, 0.605, 0.34, 96, 1, true, -Math.PI * 0.35, Math.PI * 0.7]} /><meshPhysicalMaterial map={label} transparent roughness={0.5} side={THREE.DoubleSide} /></mesh>}
      <mesh position={[0, 0.68, 0]} castShadow><cylinderGeometry args={[0.62, 0.62, 0.22, 96]} /><meshPhysicalMaterial color={lid} roughness={0.3} metalness={0.2} clearcoat={0.8} /></mesh>
    </group>
  )
}

/* ---------- Stand-up pouch ---------- */
export function Pouch({ color = '#fff', front, size = [1.1, 1.5, 0.42], ...p }) {
  const bump = usePaperBump()
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(size[0], size[1], size[2], 24, 32, 8)
    const pos = g.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const t = Math.min(1, Math.max(0, (v.y + size[1] / 2) / size[1])) // 0 bottom, 1 top
      const pinch = Math.pow(t, 1.6)
      v.z *= 1 - pinch * 0.92 + Math.sin(t * Math.PI) * 0.08
      v.x *= 1 + Math.sin(t * Math.PI) * 0.03
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals(); return g
  }, [size[0], size[1], size[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  const mats = useMemo(() => {
    const base = { color, roughness: 0.6, clearcoat: 0.4, clearcoatRoughness: 0.35, bumpMap: bump, bumpScale: 0.3 }
    const plain = new THREE.MeshPhysicalMaterial(base)
    const face = new THREE.MeshPhysicalMaterial({ ...base, color: '#fff', map: front })
    return [plain, plain, plain, plain, face, plain]
  }, [front, color, bump])
  return (
    <group {...p}>
      <mesh geometry={geo} material={mats} castShadow receiveShadow />
      <mesh position={[0, size[1] / 2 - 0.12, 0]}><boxGeometry args={[size[0] - 0.02, 0.012, 0.06]} /><meshStandardMaterial color="#000" transparent opacity={0.08} /></mesh>
    </group>
  )
}

/* ---------- Flat items ---------- */
export function Card({ size = [1.75, 1, 0.02], color = '#fff', front, back, ...p }) {
  const mats = useMemo(() => {
    const side = new THREE.MeshPhysicalMaterial({ color, roughness: 0.8 })
    return [side, side, side, side,
      new THREE.MeshPhysicalMaterial({ map: front || null, color: front ? '#fff' : color, roughness: 0.75, clearcoat: 0.1 }),
      new THREE.MeshPhysicalMaterial({ map: back || null, color: back ? '#fff' : color, roughness: 0.75 })]
  }, [front, back, color])
  return <mesh {...p} castShadow receiveShadow material={mats}><boxGeometry args={size} /></mesh>
}

export function Cup({ color = '#fff', ...p }) {
  const geo = useMemo(() => lathe([[0, 0.02], [0.28, 0], [0.32, 0.03], [0.4, 0.72], [0.42, 0.75], [0.39, 0.75], [0.3, 0.08], [0, 0.08]]), [])
  return (
    <group {...p}>
      <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.66, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.375, 64]} /><meshStandardMaterial color="#2a170c" roughness={0.3} /></mesh>
      <mesh position={[0.42, 0.42, 0]} rotation-z={Math.PI / 2} castShadow><torusGeometry args={[0.15, 0.035, 16, 48, Math.PI]} /><meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} /></mesh>
    </group>
  )
}

export function Beans({ n = 14, spread = 1.2, ...p }) {
  const beans = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = i * 2.4, r = 0.25 + ((i * 37) % 10) / 10 * spread
    return { pos: [Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.6], rot: [0.2, a * 3, 0.1 * i] }
  }), [n, spread])
  return (
    <group {...p}>{beans.map((b, i) => (
      <mesh key={i} position={b.pos} rotation={b.rot} scale={[0.065, 0.04, 0.095]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshPhysicalMaterial color="#4a2c1a" roughness={0.45} clearcoat={0.3} /></mesh>
    ))}</group>
  )
}

export function Pencil({ length = 2, color = BLUE, ...p }) {
  return (
    <group {...p}>
      <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.05, 0.05, length, 6]} /><meshPhysicalMaterial color={color} roughness={0.4} clearcoat={0.6} /></mesh>
      <mesh rotation-z={-Math.PI / 2} position={[length / 2 + 0.1, 0, 0]} castShadow><coneGeometry args={[0.05, 0.2, 6]} /><meshStandardMaterial color="#e8c9a0" roughness={0.8} /></mesh>
      <mesh rotation-z={-Math.PI / 2} position={[length / 2 + 0.17, 0, 0]}><coneGeometry args={[0.016, 0.06, 6]} /><meshStandardMaterial color="#222" /></mesh>
    </group>
  )
}

export function Pebble({ color = '#e9ebf3', scale = [0.4, 0.22, 0.32], ...p }) {
  return <mesh {...p} scale={scale} castShadow receiveShadow><sphereGeometry args={[1, 48, 32]} /><meshPhysicalMaterial color={color} roughness={0.7} /></mesh>
}
