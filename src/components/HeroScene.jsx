import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox, ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

const BLUE = '#251FB3'

// Draws the Shakti "S" mark onto a canvas so no image files are needed.
function drawMark(g, cx, cy, r, bg, fg) {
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

function useTex(w, h, paint) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    paint(c.getContext('2d'), w, h)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return t
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function Box(props) {
  const face = useTex(512, 640, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h)
    drawMark(g, w / 2, h * 0.4, 120, BLUE, '#fff')
    g.fillStyle = BLUE; g.font = '700 56px Geist, sans-serif'; g.textAlign = 'center'; g.fillText('shakti.', w / 2, h * 0.75)
    g.fillRect(w / 2 - 40, h * 0.8, 80, 6)
  })
  return (
    <group {...props}>
      <RoundedBox args={[1.3, 1.65, 0.62]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.312]}><planeGeometry args={[1.22, 1.56]} /><meshStandardMaterial map={face} roughness={0.4} /></mesh>
    </group>
  )
}

function Tin(props) {
  const band = useTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) drawMark(g, 128 + i * 256, h / 2, 70, BLUE, '#fff')
  })
  band.wrapS = THREE.RepeatWrapping
  return (
    <group {...props}>
      <mesh><cylinderGeometry args={[0.5, 0.5, 1.25, 64]} /><meshStandardMaterial color={BLUE} metalness={0.55} roughness={0.25} /></mesh>
      <mesh><cylinderGeometry args={[0.505, 0.505, 0.6, 64, 1, true]} /><meshStandardMaterial map={band} roughness={0.4} /></mesh>
      <mesh position={[0, 0.64, 0]}><cylinderGeometry args={[0.52, 0.52, 0.06, 64]} /><meshStandardMaterial color="#d8dcf5" metalness={0.8} roughness={0.2} /></mesh>
    </group>
  )
}

function Card(props) {
  const face = useTex(700, 420, (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h)
    drawMark(g, 90, 90, 44, '#fff', BLUE)
    g.fillStyle = '#fff'; g.font = '600 40px Geist, sans-serif'; g.fillText('Shakti Studio', 50, h - 90)
    g.font = '400 24px Geist, sans-serif'; g.globalAlpha = 0.75; g.fillText('Brand identity & packaging', 50, h - 50)
  })
  return (
    <group {...props}>
      <RoundedBox args={[1.75, 1.05, 0.03]} radius={0.012} smoothness={2}><meshStandardMaterial color={BLUE} roughness={0.5} /></RoundedBox>
      <mesh position={[0, 0, 0.016]}><planeGeometry args={[1.75, 1.05]} /><meshStandardMaterial map={face} roughness={0.5} /></mesh>
    </group>
  )
}

function Rig({ scroll }) {
  useFrame(({ camera, pointer }, dt) => {
    const s = scroll.current
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.8, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 + pointer.y * 0.5 - s * 0.8, 3, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 7 - s * 1.5, 3, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Spin({ children, speed = 0.15, ...props }) {
  const ref = useRef()
  useFrame((_, dt) => { ref.current.rotation.y += dt * speed })
  return <group ref={ref} {...props}>{children}</group>
}

// Objects grow in and settle once the loader has finished
function Intro({ started, scale, children, ...props }) {
  const ref = useRef()
  const t = useRef(0)
  useFrame((_, dt) => {
    if (started) t.current = Math.min(1, t.current + dt / 1.6)
    const k = 1 - Math.pow(1 - t.current, 4)
    ref.current.scale.setScalar(Math.max(0.0001, scale * k))
    ref.current.rotation.y = (1 - k) * -0.9
    ref.current.position.y = props.position[1] - (1 - k) * 1.2
  })
  return <group ref={ref} {...props}>{children}</group>
}

function Ready({ onReady }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) onReady?.() })
  return null
}

export default function HeroScene({ small, started, onReady, scroll }) {
  const wrap = useRef(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(wrap.current); return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="hero-canvas">
      <Canvas dpr={small ? [1, 1.5] : [1, 2]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0.2, 7], fov: 35 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <Intro started={started} scale={small ? 0.5 : 0.8} position={[small ? 0 : 2.05, small ? 1.05 : 0.25, 0]}>
          <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.8}>
            <Spin speed={0.18}><Box position={[0, 0, 0]} rotation={[0.08, -0.45, 0]} /></Spin>
          </Float>
          <Float speed={1.8} rotationIntensity={0.6} floatIntensity={1}>
            <Tin position={[-1.75, -0.35, -0.6]} rotation={[0.2, 0, 0.18]} />
          </Float>
          <Float speed={1.2} rotationIntensity={1} floatIntensity={1.2}>
            <Card position={[1.55, 0.95, -0.4]} rotation={[-0.2, -0.5, 0.18]} />
          </Float>
          <Float speed={2} floatIntensity={1.5}>
            <mesh position={[1.35, -1.05, 0.5]}><sphereGeometry args={[0.32, 64, 64]} /><meshPhysicalMaterial color="#ffffff" roughness={0.1} clearcoat={1} /></mesh>
          </Float>
          <Float speed={1.6} rotationIntensity={2} floatIntensity={1}>
            <mesh position={[-1.25, 1.25, -1]} rotation={[0.8, 0.3, 0]}><torusGeometry args={[0.36, 0.11, 32, 96]} /><meshStandardMaterial color={BLUE} metalness={0.4} roughness={0.2} /></mesh>
          </Float>
          <Float speed={2.2} floatIntensity={1.4}>
            <mesh position={[-0.45, -1.35, 0.9]}><sphereGeometry args={[0.16, 48, 48]} /><meshStandardMaterial color={BLUE} roughness={0.2} /></mesh>
          </Float>
        </Intro>
        <ContactShadows position={[0, -1.9, 0]} opacity={0.35} scale={12} blur={2.8} far={4} color="#1a1680" />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.5} color="#b9c3ff" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer form="circle" intensity={2} position={[5, 1, -2]} rotation-y={-Math.PI / 2} scale={3} />
        </Environment>
        <Rig scroll={scroll} />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  )
}
