// Live three.js view of the Blender-modelled Shakti box (exported from blender/hero.py as a GLB).
import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, Lightformer, ContactShadows } from '@react-three/drei'

const URL_GLB = './p3/shakti-box.json' // glTF with the buffer embedded (made by blender/glb2json.py)

// OrbitControls blocks all touch scrolling on its canvas; let vertical swipes scroll the page and horizontal ones turn the box.
function TouchScroll({ controls }) {
  useEffect(() => { const el = controls.current?.domElement; if (el) el.style.touchAction = 'pan-y' })
  return null
}

function Box() {
  const { scene } = useGLTF(URL_GLB)
  useEffect(() => { scene.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material.map) o.material.map.anisotropy = 8 } }) }, [scene])
  return <primitive object={scene} position={[0, -0.72, 0]} />
}

export default function Viewer() {
  const wrap = useRef(null)
  const [on, setOn] = useState(true)
  const controls = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting))
    io.observe(wrap.current); return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="viewer">
      <Canvas dpr={[1, 2]} frameloop={on ? 'always' : 'never'} camera={{ position: [2.6, 1.3, 3.4], fov: 30 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[-3, 5, 4]} intensity={1.6} />
        <Suspense fallback={null}>
          <Box />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[-4, 3, 4]} scale={[6, 4, 1]} />
            <Lightformer form="rect" intensity={1.2} color="#dfe4ff" position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[5, 3, 1]} />
            <Lightformer form="circle" intensity={2} position={[0, 6, -2]} scale={3} />
          </Environment>
        </Suspense>
        <ContactShadows position={[0, -0.73, 0]} scale={5} blur={2.4} far={1.2} opacity={0.45} color="#0B1040" />
        <OrbitControls ref={controls} enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.4} enableDamping minPolarAngle={0.85} maxPolarAngle={1.45} />
        <TouchScroll controls={controls} />
      </Canvas>
    </div>
  )
}
useGLTF.preload(URL_GLB)
