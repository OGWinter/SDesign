// Dev-only page used to bake realistic project images: /?render=aranya&shot=0
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { PROJECT_SCENES, Studio, ShaktiSet } from './three/scenes'

function Cam({ pos, target }) {
  const { camera } = useThree()
  useEffect(() => { camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix() }, [camera, pos, target])
  return null
}
function Done({ after }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === after) window.__ready = true })
  return null
}

export function mountRender(id, shot) {
  const s = id === 'shakti' ? { C: ShaktiSet, bg: '#EEF1FF', shadow: '#151270', shots: [{ pos: [0, 2.3, 7.2], target: [0, 0.75, 0.3] }] } : PROJECT_SCENES[id]
  const sh = s.shots[shot] || s.shots[0]
  document.body.style.margin = 0
  const root = document.getElementById('root'); root.style.cssText = 'position:fixed;inset:0'
  createRoot(root).render(
    <Canvas shadows dpr={1} gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ fov: 30, position: sh.pos }}>
      <color attach="background" args={[s.bg]} />
      <Cam {...sh} />
      <Studio shadow={s.shadow} bg={s.bg}><s.C /></Studio>
      <Done after={140} />
    </Canvas>
  )
}
