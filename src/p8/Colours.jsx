import { useEffect, useRef, useState } from 'react'
import { BANDS, THEMES } from './data'

// The colour button: sits above the prototype switch and opens two choices, both remembered for the next visit
// (?theme= and ?band= work too):
//   Whole site: a theme that recolours everything at once (App puts it on .p8 as data-theme)
//   Hero & footer: a gradient for just those two sections (data-band), or the site's own colours there
const pickFrom = (list, param, key) => {
  const ask = new URLSearchParams(location.search).get(param)
  let kept = null
  try { kept = localStorage.getItem(key) } catch { /* storage can be blocked */ }
  return [ask, kept].find(id => list.some(t => t.id === id)) ?? list[0].id
}
// the key changed when Purple page became the default (29 Dec), so earlier picks don't hide it
export const firstTheme = () => pickFrom(THEMES, 'theme', 'p8-theme-2')
export const firstBand = () => pickFrom(BANDS, 'band', 'p8-band')
const keep = (key, id) => { try { localStorage.setItem(key, id) } catch { /* fine, it just won't be remembered */ } }

const Dots = ({ sw }) => (
  <span className="cl-dots" aria-hidden="true">{sw.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
)

export default function Colours({ theme, band, onTheme, onBand }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null), panel = useRef(null)
  const now = THEMES.find(t => t.id === theme) ?? THEMES[0]
  const strip = BANDS.find(b => b.id === band && b.id !== 'site')
  // the button shows the page, the hero and footer (the band, if one is picked) and the accent
  const shown = strip ? [now.sw[0], strip.sw[0], strip.sw[1]] : now.sw

  useEffect(() => {
    if (!open) return
    // the panel can be taller than a phone screen (it scrolls on its own, past the page's smooth scroll)
    panel.current?.querySelector('.cl-opt.on')?.scrollIntoView({ block: 'nearest' })
    const away = e => { if (!box.current?.contains(e.target)) setOpen(false) }
    const key = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) }
  }, [open])

  return (
    <div className="cl" ref={box}>
      {open && (
        <div className="cl-panel" role="group" aria-label="Colours" data-lenis-prevent ref={panel}>
          <div className="cl-col">
          <p className="cl-head">Whole site</p>
          {THEMES.map(t => (
            <button key={t.id} type="button" className={'cl-opt' + (t.id === theme ? ' on' : '')} aria-pressed={t.id === theme} onClick={() => { onTheme(t.id); keep('p8-theme-2', t.id) }}>
              <Dots sw={t.sw} />
              <span className="cl-txt"><b>{t.name}{t.vibrant && <em className="cl-new">vibrant</em>}</b><small>{t.note}</small></span>
            </button>
          ))}
          </div>
          <div className="cl-col">
          <p className="cl-head">Hero &amp; footer only</p>
          <div className="cl-bands">
            {BANDS.map(b => (
              <button key={b.id} type="button" className={'cl-band' + (b.id === band ? ' on' : '')} aria-pressed={b.id === band} title={b.note} onClick={() => { onBand(b.id); keep('p8-band', b.id) }}>
                <span className={'cl-chip' + (b.sw.length ? '' : ' is-site')} style={b.sw.length ? { background: b.sw[0] } : undefined} aria-hidden="true">
                  {b.sw.length ? <i style={{ background: b.sw[1] }} /> : <Dots sw={now.sw} />}
                </span>
                <span className="cl-bname">{b.name}</span>
              </button>
            ))}
          </div>
          </div>
        </div>
      )}
      <button type="button" className="cl-btn" aria-expanded={open} aria-label={`Colours: ${now.name}${strip ? `, hero and footer ${strip.name}` : ''}`} onClick={() => setOpen(o => !o)}>
        <Dots sw={shown} /><span>Colours</span>
      </button>
    </div>
  )
}
