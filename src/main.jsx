import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const params = new URLSearchParams(location.search)
if (import.meta.env.DEV && params.get('render')) {
  // Dev-only: bake project images (see scripts/bake.cjs)
  document.fonts.ready.then(() => import('./render.jsx').then(m => m.mountRender(params.get('render'), +params.get('shot') || 0)))
} else {
  // Always open at the top: stop the browser restoring the old scroll position on reload
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  window.scrollTo(0, 0)
  import('./App.jsx').then(({ default: App }) => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>))
}
