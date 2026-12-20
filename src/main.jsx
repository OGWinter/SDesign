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
  // Prototype 1 = previous build (src/p1), prototype 2 = current design (default). Each loads only its own code and styles.
  const proto = params.get('p') === '1' ? 1 : 2
  const load = proto === 1 ? import('./p1/App.jsx') : import('./App.jsx')
  load.then(({ default: App }) => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>))
  mountSwitch(proto)
}
