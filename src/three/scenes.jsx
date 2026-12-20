import { useMemo } from 'react'
import * as THREE from 'three'
import { ContactShadows, SoftShadows, Environment, Lightformer } from '@react-three/drei'
import { Box, Tin, Bottle, Jar, Pouch, Card, Cup, Beans, Pencil, Pebble, useCanvasTex, drawMark, text, BLUE, NAVY } from './products'

/* ---------- lighting + soft baked shadows, like a product photo studio ---------- */
function Cyc({ color }) {
  // Curved seamless backdrop, like a photo studio sweep
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 30, 1, 48); g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i)
      if (z < -4) { const t = Math.min(1, (-4 - z) / 6); const a = t * Math.PI / 2; p.setY(i, 6 * (1 - Math.cos(a))); p.setZ(i, -4 - 6 * Math.sin(a) - Math.max(0, -10 - z) * 0) }
    }
    g.computeVertexNormals(); return g
  }, [])
  return <mesh geometry={geo} position={[0, 0, 2]} receiveShadow><meshStandardMaterial color={color} roughness={1} /></mesh>
}

export function Studio({ children, shadow = '#1a1a5a', bg = '#EEF1FF', cyc = true, soft = true }) {
  return (
    <>
      {soft && <SoftShadows size={28} samples={12} focus={0.6} />}
      <ambientLight intensity={0.15} />
      <directionalLight castShadow position={[4, 8, 6]} intensity={2.6} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.1, 30]} />
      </directionalLight>
      {cyc && <Cyc color={bg} />}
      {children}
      <ContactShadows position={[0, 0.005, 0]} scale={14} resolution={1024} far={0.9} blur={2.2} opacity={0.85} color={shadow} />
      <Environment resolution={512} frames={1} environmentIntensity={0.7}>
        <Lightformer form="rect" intensity={4} position={[0, 6, 3]} rotation-x={Math.PI / 2.4} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#e3e7ff" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={3} position={[6, 2.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} />
        <Lightformer form="circle" intensity={1.2} color="#c4ccff" position={[0, 1, -6]} scale={6} />
      </Environment>
    </>
  )
}

/* ---------- Shakti Studio's own set (hero) ---------- */
export function ShaktiSet() {
  const boxFront = useCanvasTex(660, 960, (g, w, h) => {
    g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, w, h)
    drawMark(g, w / 2, h * 0.36, 130)
    text(g, 'shakti.', w / 2, h * 0.64, { size: 92, weight: 700, color: BLUE })
    text(g, 'WHERE DESIGN MEETS POWER', w / 2, h * 0.72, { size: 22, weight: 500, color: '#5A6190', track: 4 })
    g.fillStyle = BLUE; g.fillRect(0, h - 70, w, 70)
    text(g, 'BRAND  ·  IDENTITY  ·  PACKAGING', w / 2, h - 35, { size: 20, weight: 500, color: '#fff', track: 3 })
  })
  const boxSide = useCanvasTex(330, 960, (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h)
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2)
    text(g, 'SHAKTI STUDIO', 0, 0, { size: 54, weight: 700, color: '#fff', track: 8 }); g.restore()
    drawMark(g, w / 2, h - 90, 40, '#fff', BLUE)
  })
  const tinLabel = useCanvasTex(2048, 512, (g, w, h) => {
    g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2; i++) {
      const x = w * 0.25 + i * w * 0.5
      drawMark(g, x, h * 0.42, 110); text(g, 'shakti.', x, h * 0.82, { size: 56, weight: 700, color: BLUE })
    }
  })
  const bottleLabel = useCanvasTex(1024, 700, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    text(g, 'shakti.', w / 2, h * 0.42, { size: 120, weight: 700, color: '#ffffff' })
    text(g, 'STUDIO EDITION  ·  01', w / 2, h * 0.62, { size: 30, weight: 500, color: '#ffffff', track: 5 })
  })
  const pouchFront = useCanvasTex(800, 1100, (g, w, h) => {
    g.fillStyle = NAVY; g.fillRect(0, 0, w, h)
    drawMark(g, w / 2, h * 0.45, 120, '#fff', NAVY)
    text(g, 'shakti.', w / 2, h * 0.68, { size: 80, weight: 700, color: '#fff' })
  })
  const card = useCanvasTex(1050, 600, (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h)
    drawMark(g, 110, 110, 54, '#fff', BLUE)
    text(g, 'Gnana Kumar', 70, h - 150, { size: 54, weight: 600, color: '#fff', align: 'left' })
    text(g, 'Creative director, Shakti Studio', 70, h - 90, { size: 32, weight: 400, color: '#c9cdff', align: 'left' })
  })
  const card2 = useCanvasTex(1050, 600, (g, w, h) => {
    g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, w, h)
    drawMark(g, w / 2, h / 2 - 30, 90); text(g, 'shakti.', w / 2, h / 2 + 110, { size: 56, weight: 700, color: BLUE })
  })
  return (
    <group>
      <Box size={[1.1, 1.6, 0.55]} front={boxFront} side={boxSide} position={[0, 0.8, 0]} rotation-y={-0.32} />
      <Tin label={tinLabel} position={[-1.35, 0, 0.45]} rotation-y={0.4} />
      <Bottle glass color="#3a35d6" label={bottleLabel} position={[1.25, 0, 0.55]} scale={0.82} rotation-y={-0.3} />
      <Pouch front={pouchFront} color={NAVY} position={[-0.75, 0.72, -1.05]} size={[1, 1.44, 0.4]} rotation-y={0.25} />
      <Card front={card} position={[0.95, 0.011, 1.75]} rotation={[-Math.PI / 2, 0, 0.35]} />
      <Card front={card2} position={[1.25, 0.032, 1.62]} rotation={[-Math.PI / 2, 0, -0.12]} size={[1.75, 1, 0.02]} />
      <Pebble position={[-0.35, 0.18, 1.35]} />
      <Pebble position={[2.1, 0.12, -0.2]} scale={[0.28, 0.16, 0.24]} color={BLUE} />
    </group>
  )
}

/* ---------- Project scenes (rendered to images for the Work section) ---------- */
function Aranya() {
  const box = (name, color) => (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h)
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round'
    g.beginPath(); g.moveTo(w * 0.2, h * 0.46); g.lineTo(w * 0.38, h * 0.3); g.lineTo(w * 0.5, h * 0.4); g.lineTo(w * 0.62, h * 0.26); g.lineTo(w * 0.8, h * 0.46); g.stroke()
    g.beginPath(); g.arc(w * 0.66, h * 0.17, 26, 0, Math.PI * 2); g.fillStyle = color; g.fill()
    text(g, 'ARANYA', w / 2, h * 0.6, { size: 74, weight: 700, color: '#fff', track: 10 })
    text(g, 'ORGANICS', w / 2, h * 0.66, { size: 24, weight: 500, color: '#c9cdff', track: 8 })
    g.fillStyle = '#fff'; g.fillRect(w * 0.2, h * 0.76, w * 0.6, 2)
    text(g, name, w / 2, h * 0.83, { size: 40, weight: 500, color: '#fff' })
    text(g, 'Eastern Ghats  ·  100 g', w / 2, h * 0.89, { size: 22, weight: 400, color: '#c9cdff' })
  }
  const f1 = useCanvasTex(640, 1000, box('Turmeric', '#ffb703'))
  const f2 = useCanvasTex(640, 1000, box('Red chilli', '#ef476f'))
  const side = useCanvasTex(320, 1000, (g, w, h) => { g.fillStyle = '#1d189a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); text(g, 'ARANYA ORGANICS', 0, 0, { size: 40, weight: 700, color: '#fff', track: 8 }); g.restore() })
  const tin = useCanvasTex(2048, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = w * 0.25 + i * w * 0.5; text(g, 'ARANYA', x, h * 0.42, { size: 90, weight: 700, color: BLUE, track: 14 }); text(g, 'GARAM MASALA', x, h * 0.66, { size: 36, weight: 500, color: '#5A6190', track: 8 }) } })
  return (
    <group>
      <Box size={[1, 1.56, 0.5]} front={f1} side={side} position={[-0.45, 0.78, 0]} rotation-y={0.28} />
      <Box size={[1, 1.56, 0.5]} front={f2} side={side} position={[0.75, 0.78, -0.35]} rotation-y={-0.22} />
      <Tin label={tin} color="#ffffff" r={0.42} h={0.9} position={[1.55, 0, 0.75]} />
      <Pebble position={[-1.45, 0.12, 0.7]} scale={[0.3, 0.15, 0.25]} color="#ffb703" />
    </group>
  )
}

function Kalam() {
  const nb = useCanvasTex(900, 1200, (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 60) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, y, w, 2) } text(g, 'kalam', w / 2, h * 0.45, { size: 150, weight: 700, color: '#fff' }); text(g, 'NOTES  ·  A5', w / 2, h * 0.55, { size: 30, weight: 500, color: '#c9cdff', track: 8 }) })
  const sheet = useCanvasTex(1240, 1754, (g, w, h) => { g.fillStyle = '#fdfdfd'; g.fillRect(0, 0, w, h); text(g, 'kalam', 110, 140, { size: 64, weight: 700, color: BLUE, align: 'left' }); g.fillStyle = BLUE; g.fillRect(110, 190, 120, 6); for (let i = 0; i < 16; i++) { g.fillStyle = '#e3e6f5'; g.fillRect(110, 420 + i * 62, (i % 4 === 3 ? 0.55 : 0.85) * (w - 220), 14) } text(g, 'Kalam Stationery  ·  Vijayawada', 110, h - 100, { size: 28, color: '#5A6190', align: 'left', weight: 400 }) })
  const bc = useCanvasTex(1050, 600, (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); for (let y = 40; y < h; y += 44) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, y, w, 2) } text(g, 'kalam', 80, h / 2, { size: 110, weight: 700, color: '#fff', align: 'left' }) })
  const bc2 = useCanvasTex(1050, 600, (g, w, h) => { g.fillStyle = '#fdfdfd'; g.fillRect(0, 0, w, h); text(g, 'Anjali Rao', 80, 260, { size: 54, weight: 600, color: NAVY, align: 'left' }); text(g, 'Founder', 80, 330, { size: 34, weight: 400, color: '#5A6190', align: 'left' }); g.fillStyle = BLUE; g.fillRect(80, 470, 80, 8) })
  return (
    <group>
      <Card front={sheet} size={[2.1, 2.97, 0.008]} color="#fdfdfd" position={[-0.9, 0.005, -0.2]} rotation={[-Math.PI / 2, 0, 0.12]} />
      <Card front={nb} size={[1.48, 2.1, 0.12]} color={BLUE} position={[1.0, 0.06, -0.3]} rotation={[-Math.PI / 2, 0, -0.18]} />
      <Card front={bc} position={[0.35, 0.14, 1.25]} rotation={[-Math.PI / 2, 0, 0.3]} />
      <Card front={bc2} position={[-0.6, 0.02, 1.55]} rotation={[-Math.PI / 2, 0, -0.08]} />
      <Pencil position={[0.2, 0.05, 2.25]} rotation-y={0.15} length={2.2} />
    </group>
  )
}

function Veda() {
  const front = useCanvasTex(800, 1100, (g, w, h) => {
    g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, w, h)
    g.beginPath(); g.arc(w / 2, h * 0.38, 120, 0, Math.PI * 2); g.fillStyle = BLUE; g.fill()
    g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h * 0.42, 58, Math.PI * 1.1, Math.PI * 1.9); g.stroke()
    text(g, 'VEDA', w / 2, h * 0.62, { size: 110, weight: 700, color: NAVY, track: 12 })
    text(g, 'ARAKU VALLEY  ·  MEDIUM ROAST', w / 2, h * 0.7, { size: 26, weight: 500, color: BLUE, track: 4 })
    text(g, '250 g', w / 2, h * 0.86, { size: 30, weight: 500, color: '#5A6190' })
  })
  return (
    <group>
      <Pouch front={front} color="#fbfaf7" size={[1.15, 1.62, 0.46]} position={[-0.3, 0.81, 0]} rotation-y={0.18} />
      <Cup position={[1.05, 0, 0.6]} />
      <Beans position={[0.1, 0, 1.2]} />
    </group>
  )
}

function Nila() {
  const lab = useCanvasTex(1024, 700, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'nila', w / 2, h * 0.42, { size: 150, weight: 600, color: '#fff' }); text(g, 'HYDRATING SERUM  ·  30 ML', w / 2, h * 0.66, { size: 30, weight: 500, color: '#dfe3ff', track: 4 }) })
  const jarLab = useCanvasTex(1024, 360, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'nila', w / 2, h * 0.45, { size: 120, weight: 600, color: BLUE }); text(g, 'NIGHT CREAM', w / 2, h * 0.82, { size: 34, weight: 500, color: '#5A6190', track: 6 }) })
  return (
    <group>
      <Bottle glass color="#2f2ac9" label={lab} position={[-0.55, 0, 0]} rotation-y={0.1} />
      <Jar label={jarLab} position={[0.75, 0, 0.35]} />
      <Bottle color="#ffffff" cap={BLUE} position={[1.7, 0, -0.4]} scale={0.55} />
      <Pebble position={[-1.5, 0.16, 0.7]} />
      <Pebble position={[0.05, 0.1, 1.2]} scale={[0.25, 0.12, 0.2]} />
    </group>
  )
}

export const PROJECT_SCENES = {
  aranya: { C: Aranya, bg: '#E7EAFB', shadow: '#121060', shots: [{ pos: [0.5, 1.7, 5.4], target: [0.35, 0.7, 0.1] }, { pos: [-1.6, 1.3, 3.2], target: [-0.3, 0.9, 0] }] },
  kalam: { C: Kalam, bg: '#EEF0F8', shadow: '#1a1a50', shots: [{ pos: [0.15, 7.8, 2.9], target: [0.1, 0, 0.6] }, { pos: [2.2, 2.6, 4.2], target: [0.3, 0, 0.9] }] },
  veda: { C: Veda, bg: '#D9DEF6', shadow: '#0b1040', shots: [{ pos: [0.4, 1.6, 5.0], target: [0.3, 0.65, 0.3] }, { pos: [2.4, 1.4, 3.4], target: [0.6, 0.5, 0.5] }] },
  nila: { C: Nila, bg: '#DCE2FF', shadow: '#151270', shots: [{ pos: [0.2, 1.6, 5.4], target: [0.2, 0.7, 0.1] }, { pos: [-1.8, 1.4, 3.2], target: [-0.3, 0.8, 0] }] }
}
