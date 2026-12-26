import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PROJECTS, img } from './data'

// A project's case: one more poster slapped on top of the pile, in the project's colours, with the whole story on
// the left and every picture on the right (it scrolls on its own). Opens at the picture that was clicked.
export function Case({ item, onClose, onNext }) {
  const [cur, setCur] = useState(item)
  const ref = useRef(null), back = useRef(null)

  // open, swap and close with a little paper motion (it stays mounted until it has slid away)
  useLayoutEffect(() => {
    const el = ref.current
    if (item && !cur) { setCur(item); return }
    if (item && cur && item !== cur) {
      if (item.p === cur.p) { setCur(item); return }
      gsap.to(el.querySelector('.case-in'), { opacity: 0, y: -30, duration: 0.25, ease: 'power2.in', onComplete: () => setCur(item) })
      return
    }
    if (!item && cur && el) {
      gsap.to(el, { yPercent: 104, rotation: 2, duration: 0.55, ease: 'power3.in', onComplete: () => setCur(null) })
    }
  }, [item, cur])

  // after it shows (or shows another project): slide in, jump to the picture, focus Close
  useLayoutEffect(() => {
    const el = ref.current
    if (!cur || !el) return
    const scroller = el
    const fig = el.querySelectorAll('.case-imgs figure')[cur.i]
    scroller.scrollTop = cur.i && fig ? fig.offsetTop - 24 : 0
    if (!back.current) {
      back.current = document.activeElement
      gsap.fromTo(el, { yPercent: 104, rotation: -2.5 }, { yPercent: 0, rotation: 0, duration: 0.8, ease: 'expo.out' })
    }
    // opacity only: a hidden (visibility) box can't take the focus
    gsap.fromTo(el.querySelector('.case-in'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', delay: 0.15 })
    el.querySelector('.case-close').focus({ preventScroll: true })
  }, [cur])

  useEffect(() => {
    if (cur) return
    back.current?.focus?.({ preventScroll: true }); back.current = null
  }, [cur])

  useEffect(() => {
    if (!cur) return
    const key = e => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('button, a[href]')], i = f.indexOf(document.activeElement)
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus()
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [cur, onClose])

  if (!cur) return null
  const { p } = cur, next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]
  return (
    <div className={`case ${p.shape}`} ref={ref} role="dialog" aria-modal="true" aria-labelledby="p10-case-title" data-lenis-prevent
      style={{ '--bg': p.bg, '--fg': p.fg, '--ti': p.ti, '--ac': p.accent ?? p.ti }}>
      <div className="case-in">
        <header className="case-top">
          <span>{p.num} / 0{PROJECTS.length}</span>
          <span className="case-cat">{p.cat}{p.year && ` · ${p.year}`}</span>
          <button className="case-close" type="button" onClick={onClose} data-cursor="Close">Close <span aria-hidden="true">✕</span></button>
        </header>
        <div className="case-grid">
          <aside className="case-side">
            <h2 className="case-title" id="p10-case-title">{p.name}</h2>
            <p className="case-intro">{p.intro}</p>
            <dl className="case-story">
              {p.story.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <button className="case-next" type="button" onClick={onNext} data-cursor="Next">Next: {next.name} <span aria-hidden="true">→</span></button>
          </aside>
          <div className="case-imgs">
            {p.images.map(im => (
              <figure key={im.id} className={im.w < im.h ? 'tall' : ''}>
                <img src={img(im.id)} alt={im.alt} width={im.w} height={im.h} loading="lazy" />
              </figure>
            ))}
            <button type="button" className="case-up" onClick={onNext} data-cursor="Next" style={{ '--nb': next.bg, '--nt': next.ti, '--nf': next.fg }}>
              <span className="case-up-k">Next poster · {next.num}</span>
              <span className="case-up-t">{next.lines.map(l => <span key={l}>{l}</span>)}</span>
              <span className="case-up-a" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
