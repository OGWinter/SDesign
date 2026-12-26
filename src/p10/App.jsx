import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { Hero } from './Hero'
import { Poster } from './Poster'
import { Studio } from './Studio'
import { Contact } from './Contact'
import { Case } from './Case'
import { Cursor } from './Cursor'
import { PROJECTS } from './data'
import { sheetTop } from './fit'

gsap.registerPlugin(ScrollTrigger, useGSAP)
ScrollTrigger.config({ ignoreMobileResize: true })

// Prototype 10: the poster wall. Every section is a printed poster; scrolling pastes the next one over the last,
// which gets pushed back into the pile. The tab along the top of the next poster always peeks in at the bottom.
export default function App() {
  const root = useRef(null), lenis = useRef(null)
  const [open, setOpen] = useState(null) // { p, i } while a case is open

  useEffect(() => {
    const l = new Lenis({ lerp: 0.1 })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = t => l.raf(t * 1000)
    gsap.ticker.add(tick, false, true); gsap.ticker.lagSmoothing(0)
    // links to a poster: a stuck poster can't be measured where it sits, so go to its own place in the pile
    const onClick = e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return
      const id = a.getAttribute('href').slice(1)
      const el = id && document.getElementById(id); if (!el) return
      e.preventDefault()
      l.scrollTo(id === 'top' ? 0 : sheetTop(el), { duration: 1.6 })
    }
    document.addEventListener('click', onClick)
    const refresh = () => ScrollTrigger.refresh()
    addEventListener('load', refresh)
    document.fonts.ready.then(refresh)
    return () => { gsap.ticker.remove(tick); l.destroy(); document.removeEventListener('click', onClick); removeEventListener('load', refresh) }
  }, [])

  // the pile: while poster i slides up over poster i - 1, the one below shrinks a little, tilts and gets darker.
  // Only on screens tall enough for a poster to stay stuck; below desktop width What I do is taller than the screen and just scrolls on.
  useGSAP(() => {
    const sheets = gsap.utils.toArray('.sheet', root.current)
    const tilt = [-1.6, 1.3, -1.1, 1.5, -1.2]
    const mm = gsap.matchMedia()
    mm.add({ tall: '(min-height: 560px)', desk: '(min-width: 1024px)' }, ({ conditions: { tall, desk } }) => {
      if (!tall) return
      sheets.forEach((s, i) => {
        const prev = sheets[i - 1]
        if (!prev || (prev.hasAttribute('data-grow') && !desk)) return
        const tl = gsap.timeline({ defaults: { ease: 'none' } })
          .to(prev, { scale: 0.9, rotation: tilt[(i - 1) % tilt.length], yPercent: -1.5 }, 0)
          .to(prev.querySelector(':scope > .shade'), { opacity: 0.62 }, 0)
        ScrollTrigger.create({
          animation: tl, scrub: true, invalidateOnRefresh: true,
          start: () => sheetTop(s) - (innerHeight - tabHeight(s)),
          end: () => sheetTop(s),
        })
      })
    })
    return () => mm.revert()
  }, { scope: root })

  useEffect(() => {
    document.documentElement.classList.toggle('p10-lock', open !== null)
    if (open) lenis.current?.stop(); else lenis.current?.start()
  }, [open])

  const show = useCallback((p, i = 0) => setOpen({ p, i }), [])
  const close = useCallback(() => setOpen(null), [])
  const next = useCallback(() => setOpen(o => o && { p: PROJECTS[(PROJECTS.indexOf(o.p) + 1) % PROJECTS.length], i: 0 }), [])

  return (
    <div className="p10" ref={root}>
      <main className="pile">
        <Hero />
        {PROJECTS.map((p, i) => <Poster key={p.id} p={p} index={i} onOpen={show} />)}
        <Studio />
        <Contact />
      </main>
      <Case item={open} onClose={close} onNext={next} />
      <Cursor />
    </div>
  )
}

function tabHeight(s) { return s.querySelector(':scope > .tab')?.offsetHeight ?? 0 }
