import { useEffect, useRef } from 'react'
import { Character } from './Character'

// Dev-only page for drawing and timing the character: /?p=5&lab
export default function Lab() {
  const c = useRef(null)
  useEffect(() => {
    const move = e => c.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    addEventListener('pointermove', move)
    window.__char = c
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'end', gap: 40, padding: 40, minHeight: '100vh', boxSizing: 'border-box' }}>
      <Character ref={c} className="lab-char" />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignSelf: 'center' }}>
        {['wave', 'sip', 'hop', 'walk', 'stop'].map(a => <button key={a} onClick={() => c.current?.[a]()} style={{ font: '600 16px system-ui', padding: '10px 16px' }}>{a}</button>)}
      </div>
      <style>{'.lab-char { width: 100%; max-height: 86vh; }'}</style>
    </div>
  )
}
