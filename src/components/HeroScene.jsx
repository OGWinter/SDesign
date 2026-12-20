import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Studio, ShaktiSet } from '../three/scenes'

const BG = '#E9EBF5'

function Rig({ small, started, scroll }) {
  const { camera } = useThree()
  const t = useRef(0)
  const look = useRef(new THREE.Vector3())
  const final = small ? { p: [0.1, 3.2, 13.5], l: [0, -0.9, 0] } : { p: [0.4, 1.9, 9.2], l: [0.3, 0.75, 0] }
  useEffect(() => { camera.position.set(final.p[0] - 2.5, final.p[1] + 3.5, final.p[2] + 5); look.current.set(...final.l) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ pointer }, dt) => {
    if (started) t.current = Math.min(1, t.current + dt / 2.6)
    const k = 1 - Math.pow(1 - t.current, 3)
    const s = scroll.current // 0..1 while hero scrolls away
    const px = final.p[0] - 2.5 * (1 - k) + pointer.x * 0.45 * k
    const py = final.p[1] + 3.5 * (1 - k) + pointer.y * 0.25 * k - s * 0.9
    const pz = final.p[2] + 5 * (1 - k) - s * 2.2
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, 4, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py, 4, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pz, 4, dt)
    camera.lookAt(look.current)
  })
  return null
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
      <Canvas shadows dpr={small ? [1, 1.5] : [1, 2]} frameloop={visible ? 'always' : 'never'} camera={{ fov: 30, near: 0.1, far: 80 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <color attach="background" args={[BG]} />
        <fog attach="fog" args={[BG, 16, 34]} />
        <Studio bg={BG} shadow="#151270" soft={!small}>
          <group position={small ? [-0.1, 0, 0] : [1.75, 0, 0]} scale={small ? 0.74 : 1}><ShaktiSet /></group>
        </Studio>
        <Rig small={small} started={started} scroll={scroll} />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  )
}
