import { Fragment, useEffect, useRef, useState } from 'react'
import { THEMES } from './data'

// The colour button: sits above the prototype switch and opens a list of colour themes; picking one recolours the
// whole page at once (App puts it on .p8 as data-theme) and is remembered for the next visit.
const KEY = 'p8-theme'
export function firstTheme() {
  const ask = new URLSearchParams(location.search).get('theme')
  let kept = null
  try { kept = localStorage.getItem(KEY) } catch { /* storage can be blocked */ }
  return [ask, kept].find(id => THEMES.some(t => t.id === id)) ?? THEMES[0].id
}

const Dots = ({ sw }) => (
  <span className="cl-dots" aria-hidden="true">{sw.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
)

export default function Colours({ theme, onPick }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const panel = useRef(null)
  const now = THEMES.find(t => t.id === theme) ?? THEMES[0]

  useEffect(() => {
    if (!open) return
    // the list can be taller than a phone screen (it scrolls on its own, past the page's smooth scroll): show the picked one
    panel.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest' })
    const away = e => { if (!box.current?.contains(e.target)) setOpen(false) }
    const key = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) }
  }, [open])

  const pick = id => {
    onPick(id)
    try { localStorage.setItem(KEY, id) } catch { /* fine, it just won't be remembered */ }
  }

  return (
    <div className="cl" ref={box}>
      {open && (
        <div className="cl-panel" role="group" aria-label="Colour themes" data-lenis-prevent ref={panel}>
          {THEMES.map((t, i) => (
            <Fragment key={t.id}>
              {(t.group ?? 'Colours') !== (THEMES[i - 1]?.group ?? (i ? 'Colours' : '')) && <p className="cl-head">{t.group ?? 'Colours'}</p>}
              <button type="button" className={'cl-opt' + (t.id === theme ? ' on' : '')} aria-pressed={t.id === theme} onClick={() => pick(t.id)}>
                <Dots sw={t.sw} />
                <span className="cl-txt"><b>{t.name}</b><small>{t.note}</small></span>
              </button>
            </Fragment>
          ))}
        </div>
      )}
      <button type="button" className="cl-btn" aria-expanded={open} aria-label={`Colours: ${now.name}`} onClick={() => setOpen(o => !o)}>
        <Dots sw={now.sw} /><span>Colours</span>
      </button>
    </div>
  )
}
