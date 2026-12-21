import { useEffect, useRef } from 'react'
import { Character } from './Character'

// Dev-only page for drawing and timing the character: /?p=6&lab. Shows a row of poses side by side.
const SHEET = [
  ['calm', c => {}],
  ['wave', c => c.wave()],
  ['talk', c => { c.face('calm'); c.mouth('open') }],
  ['point', c => c.pose('point')],
  ['think', c => c.pose('think')],
  ['draw', c => c.pose('draw')],
  ['present', c => c.pose('present')],
  ['wink', c => c.face('wink')],
  ['wow', c => c.air(true)],
  ['watch', c => c.watch()],
]
export default function Lab() {
  const refs = useRef([])
  useEffect(() => {
    window.__chars = refs.current
    window.__char = { current: refs.current[0] }
    const t = setTimeout(() => SHEET.forEach(([, f], i) => f(refs.current[i])), 300)
    return () => clearTimeout(t)
  }, [])
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '30px 10px', padding: 30 }}>
      {SHEET.map(([n], i) => (
        <figure key={n} style={{ margin: 0, textAlign: 'center', font: '600 14px system-ui' }}>
          <Character ref={el => { refs.current[i] = el }} className="lab-char" />
          <figcaption>{n}</figcaption>
        </figure>
      ))}
      <style>{'.lab-char { width: 100%; height: 360px; }'}</style>
    </div>
  )
}
