import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { mountSwitch } from './switch.js'

const params = new URLSearchParams(location.search)
if (import.meta.env.DEV && params.get('render')) {
  // Dev-only: bake project images (see scripts/bake.cjs)
  import('./styles.css')
  document.fonts.ready.then(() => import('./render.jsx').then(m => m.mountRender(params.get('render'), +params.get('shot') || 0)))
} else {
  // Always open at the top: stop the browser restoring the old scroll position on reload
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  window.scrollTo(0, 0)
  // Prototype 1 = first React build (src/p1), 2 = redesign (src/), 3 = GSAP + Blender build (src/p3),
  // 5 = character build (src/p5), 6 = character build, second round (src/p6), 7 = the same build with the new
  // mascot and the sketchbook "What I do" (src/p7), 8 = Prototype 7 with Age Essential in the projects (src/p8),
  // 10 = the poster wall, a redesign from scratch (src/p10).
  // Each loads only its own code and styles. With no ?p=, VITE_DEFAULT_PROTO decides (2 unless set).
  const proto = [1, 2, 3, 5, 6, 7, 8, 10].includes(+params.get('p')) ? +params.get('p') : +(import.meta.env.VITE_DEFAULT_PROTO || 2)
  const load = proto === 1 ? import('./p1/App.jsx') : proto === 3 ? import('./p3/App.jsx') : proto === 5 ? import('./p5/App.jsx') : proto === 6 ? import('./p6/App.jsx') : proto === 7 ? import('./p7/App.jsx') : proto === 8 ? import('./p8/App.jsx') : proto === 10 ? import('./p10/App.jsx') : import('./App.jsx')
  load.then(({ default: App }) => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>))
  mountSwitch(proto)
}
