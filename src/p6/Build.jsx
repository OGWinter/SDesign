import { useEffect, useRef, useState } from 'react'
import { UPDATED, DAY, STEPS } from './log'

// While Prototype 6 is being built live: a pill in the nav with the progress, opening the step list.
export function BuildChip() {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const done = STEPS.filter(s => s.state === 'done').length
  useEffect(() => {
    if (!open) return
    const off = e => { if (!root.current?.contains(e.target)) setOpen(false) }
    const esc = e => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', off); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className="bc" ref={root}>
      <button className="bc-btn" type="button" aria-expanded={open} aria-controls="bc-pop" onClick={() => setOpen(o => !o)}>
        <span className="pulse" aria-hidden="true" /><span className="bc-l">Building live</span><b>{done}/{STEPS.length}</b>
      </button>
      <div className="bc-pop" id="bc-pop" hidden={!open}>
        <p className="bc-h">Built live while you watch. Updated {UPDATED}, {DAY} (IST).</p>
        <ol className="bc-steps">
          {STEPS.map(s => (
            <li key={s.text} className={s.state}>
              <span className="m" aria-label={s.state === 'done' ? 'Done' : s.state === 'now' ? 'In progress' : 'Next'} />
              <span>{s.text}</span>
              <span className="t">{s.state === 'done' ? s.time : s.state === 'now' ? 'now' : ''}</span>
            </li>
          ))}
        </ol>
        <p className="bc-f">Nothing goes to GitHub or your live site until you say so.</p>
      </div>
    </div>
  )
}
