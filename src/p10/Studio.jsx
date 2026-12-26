import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useFit, sheetTop } from './fit'
import { useNarrow } from './Hero'
import { SERVICES, sk } from './data'

// What I do: a black poster with the four services, each pinned next to one of his real sketchbook pages.
// Click a page to see it up close.
export function Studio() {
  const root = useRef(null), title = useRef(null)
  const narrow = useNarrow()
  const [zoom, setZoom] = useState(null)
  useFit(title, { group: true, max: 210, maxH: narrow ? 1 : 0.3, deps: [narrow] })

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const s = root.current, q = gsap.utils.selector(s)
    const tab = () => q('.tab')[0].offsetHeight
    const tl = gsap.timeline({ paused: true })
      .from(q('.pt-t'), { yPercent: 104, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0)
      .from(q('.st-intro > *'), { y: 22, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0.2)
      .from(q('.sv'), { y: 90, rotation: i => [-6, 4, -3, 5][i], autoAlpha: 0, duration: 0.9, ease: 'back.out(1.3)', stagger: 0.09 }, 0.3)
    ScrollTrigger.create({
      invalidateOnRefresh: true, once: true,
      start: () => sheetTop(s) - (innerHeight - tab()) * (narrow ? 0.9 : 0.45),
      onEnter: () => tl.play(),
    })
  }, { scope: root, dependencies: [narrow], revertOnUpdate: true })

  return (
    <section className="sheet studio" id="studio" ref={root} data-grow style={{ '--bg': '#141414', '--fg': '#FFF3DE', '--ti': '#FF5A1F' }} aria-labelledby="studio-name">
      <header className="tab">
        <span className="tab-num">✶</span>
        <h2 className="tab-name" id="studio-name">What I do</h2>
        <span className="tab-cat">Strategy · Identity · Logo · Packaging</span>
        <a className="tab-next" href="#contact">Say hello <span aria-hidden="true">↓</span></a>
      </header>
      <div className="st">
        <div className="st-head">
          <p className="pz-title st-title" ref={title} aria-hidden="true">
            <span className="pt" data-fit><span className="pt-t">It starts</span></span>
            <span className="pt" data-fit><span className="pt-t">with a pencil.</span></span>
          </p>
          <div className="st-intro">
            <p>Every brand I make begins in my sketchbook: notes, scribbles and pages of tries. These are the real pages.</p>
            <p className="st-tools">Then Illustrator and Photoshop, until it’s ready for print.</p>
          </div>
        </div>
        <ol className="st-list">
          {SERVICES.map(s => (
            <li key={s.id} className="sv">
              <button type="button" className="sv-page" data-cursor="Look" onClick={() => setZoom(s)} aria-label={`See the sketch page up close: ${s.alt}`}>
                <span className="sv-paper"><img src={sk(s.page)} alt="" loading="lazy" width={s.w} height={s.h} /></span>
                <i className="tape" aria-hidden="true" />
              </button>
              <h3><span>{s.num}</span>{s.name}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="shade" />
      <Zoom item={zoom} onClose={() => setZoom(null)} />
    </section>
  )
}

function Zoom({ item, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!item) return
    const el = ref.current, back = document.activeElement
    document.documentElement.classList.add('p10-lock')
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 })
    gsap.fromTo(el.querySelector('.zm-paper'), { scale: 0.85, rotation: -4, y: 40 }, { scale: 1, rotation: -1, y: 0, duration: 0.7, ease: 'expo.out' })
    el.querySelector('button').focus({ preventScroll: true })
    const key = e => { if (e.key === 'Escape') onClose(); if (e.key === 'Tab') e.preventDefault() }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); document.documentElement.classList.remove('p10-lock'); back?.focus?.({ preventScroll: true }) }
  }, [item, onClose])
  if (!item) return null
  // into the site's root, not the poster: a poster in the pile has a transform, which would trap a fixed overlay
  return createPortal(
    <div className="zm" ref={ref} role="dialog" aria-modal="true" aria-label={item.alt} onClick={onClose} data-cursor="Close">
      <div className="zm-paper"><img src={sk(item.page)} alt={item.alt} width={item.w} height={item.h} /></div>
      <p className="zm-cap">{item.num} · {item.name}: from his sketchbook</p>
      <button type="button" className="zm-close" onClick={onClose}>Close <span aria-hidden="true">✕</span></button>
    </div>, document.querySelector('.p10') ?? document.body,
  )
}
