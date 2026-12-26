import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useFit, sheetTop } from './fit'
import { useMagnet } from './Cursor'
import { Plates, STACK, useNarrow, useRegister } from './Hero'
import { SITE } from './data'

// The last poster: a street flyer with tear-off tabs along the bottom. Tear one off and the email is copied.
const WIDE = [{ t: 'Got an idea?' }, { t: 'Let’s build it.', ink: true }]
const NARROW = [{ t: 'Got an' }, { t: 'idea?' }, { t: 'Let’s', ink: true }, { t: 'build it.', ink: true }]

export function Contact() {
  const root = useRef(null), head = useRef(null), mail = useRef(null)
  const narrow = useNarrow(STACK), phone = useNarrow()
  const lines = narrow ? NARROW : WIDE
  const n = phone ? 6 : 10
  const [torn, setTorn] = useState(() => new Set())
  const [toast, setToast] = useState(null)
  useFit(head, { maxH: narrow ? 0.46 : 0.45, deps: [narrow] })
  useMagnet(mail, { strength: 0.25 })
  useRegister(root, [narrow])

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const s = root.current, q = gsap.utils.selector(s)
    const tab = () => q('.tab')[0].offsetHeight
    const tl = gsap.timeline({ paused: true })
      .from(q('.hl-t'), { yPercent: 104, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0)
    q('.hl.ink').forEach((l, li) => {
      const fs = parseFloat(l.style.fontSize) || 120
      ;[['c', -0.06, -0.04], ['m', 0.05, 0.03], ['y', 0.02, 0.07]].forEach(([c, x, y], i) => {
        tl.fromTo(l.querySelector(`.pl-${c} .pl-i`), { x: x * fs, y: y * fs }, { x: 0, y: 0, duration: 1.1, ease: 'expo.inOut' }, 0.35 + li * 0.08 + i * 0.05)
      })
    })
    tl.from(q('.ct-row > *'), { y: 22, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0.25)
      .from(q('.tear'), { yPercent: -100, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.03 }, 0.4)
    ScrollTrigger.create({
      invalidateOnRefresh: true, once: true,
      start: () => sheetTop(s) - (innerHeight - tab()) * 0.5,
      onEnter: () => tl.play(),
    })
  }, { scope: root, dependencies: [narrow], revertOnUpdate: true })

  const say = useCallback(text => setToast({ text, k: Date.now() }), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const copy = useCallback(() => {
    const done = () => say(<>Copied <b>{SITE.email}</b>. Talk soon!</>)
    const fail = () => say(<>Write to <b>{SITE.email}</b></>)
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(SITE.email).then(done, fail)
    else fail()
  }, [say])

  const tear = (i, el) => {
    copy()
    if (torn.has(i)) return
    const add = () => setTorn(t => new Set(t).add(i))
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gsap.set(el, { autoAlpha: 0 }); add(); return }
    const r = Math.random() - 0.5
    gsap.timeline({ onComplete: add })
      .to(el, { rotation: r * 18 + (r > 0 ? 4 : -4), transformOrigin: '50% 0%', duration: 0.16, ease: 'power2.out' })
      .to(el, { y: innerHeight * 0.85, x: r * 180, rotation: r * 160, autoAlpha: 0, duration: 1.15, ease: 'power2.in' })
  }

  // all gone: a fresh strip gets printed
  useEffect(() => {
    if (torn.size < n) return
    const t = setTimeout(() => {
      const els = root.current.querySelectorAll('.tear')
      gsap.set(els, { clearProps: 'all' })
      gsap.from(els, { yPercent: -100, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.04 })
      setTorn(new Set())
    }, 900)
    return () => clearTimeout(t)
  }, [torn, n])

  return (
    <section className="sheet contact" id="contact" ref={root} style={{ '--bg': '#FF5A1F', '--fg': '#121212' }} aria-labelledby="contact-name">
      <header className="tab">
        <span className="tab-num">✉</span>
        <h2 className="tab-name" id="contact-name">Say hello</h2>
        <span className="tab-cat">{SITE.studio} · {SITE.place}</span>
        <a className="tab-next" href="#top">Back to the top <span aria-hidden="true">↑</span></a>
      </header>
      <div className="ct">
        <p className="hx ct-head" ref={head} aria-label={WIDE.map(l => l.t).join(' ')}>
          {lines.map(({ t, ink }) => (
            <span key={t} className={`hl ${ink ? 'ink' : 'cr'}`} data-fit aria-hidden="true">
              <span className="hl-t">{ink ? <Plates text={t} /> : t}</span>
            </span>
          ))}
        </p>
        <div className="ct-row">
          <p className="ct-lead">Tell me about your brand, your product or the pack you have in mind.</p>
          <a className="ct-mail" href={`mailto:${SITE.email}`} ref={mail} data-magnet data-cursor="Write">{SITE.email}</a>
          <a className="ct-ig" href={SITE.instagram} target="_blank" rel="noreferrer" data-cursor="Follow">Instagram <b>{SITE.handle}</b></a>
        </div>
      </div>
      <footer className="ct-foot">
        <span>© 2026 {SITE.studio}</span>
        <span>{SITE.place}, India</span>
      </footer>
      <div className="tabs" role="group" aria-label="Tear off a tab to copy the email address">
        {Array.from({ length: n }, (_, i) => (
          <button key={i} type="button" className={`tear${torn.has(i) ? ' gone' : ''}`} data-cursor="Tear"
            onClick={e => tear(i, e.currentTarget)} aria-label={`Copy the email address ${SITE.email}`} disabled={torn.has(i)}>
            <span>{SITE.email}</span><small>shakti.</small>
          </button>
        ))}
      </div>
      {toast && createPortal(<div className="toast" key={toast.k} role="status">{toast.text}</div>, root.current.closest('.p10') ?? document.body)}
    </section>
  )
}
