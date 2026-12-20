import './styles.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { Loader, Nav, Cursor } from './Chrome'
import Hero from './Hero'
import { Statement, Work, CaseStudy, Services, Turn, Process, About, Contact, Footer } from './Sections'
import { WORK } from './data'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
ScrollTrigger.config({ ignoreMobileResize: true })

export default function App() {
  const [frames, setFrames] = useState(0)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(null)
  const lenis = useRef(null)
  // the loader only needs to know when the first 15% of hero frames are in, so stop re-rendering after that
  const onFrames = useCallback(p => setFrames(f => (f >= 0.15 ? f : p)), [])

  useEffect(() => {
    const l = new Lenis({ lerp: 0.1 })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = t => l.raf(t * 1000)
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    const onClick = e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return
      const id = a.getAttribute('href'); if (id.length < 2) return
      const el = document.querySelector(id); if (!el) return
      e.preventDefault(); l.scrollTo(el, { duration: 1.4 })
    }
    document.addEventListener('click', onClick)
    const refresh = () => ScrollTrigger.refresh()
    addEventListener('load', refresh)
    return () => { gsap.ticker.remove(tick); l.destroy(); document.removeEventListener('click', onClick); removeEventListener('load', refresh) }
  }, [])

  const closeCase = useCallback(() => setOpen(null), [])
  const nextCase = useCallback(() => setOpen(i => (i + 1) % WORK.length), [])
  const locked = !ready || open !== null
  useEffect(() => {
    document.documentElement.classList.toggle('p3-lock', locked)
    if (locked) lenis.current?.stop(); else lenis.current?.start()
  }, [locked])

  useEffect(() => {
    if (!ready) return
    window.scrollTo(0, 0); lenis.current?.scrollTo(0, { immediate: true })
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [ready])

  return (
    <div className="p3">
      <a className="skip" href="#work">Skip to work</a>
      <Cursor />
      <Loader progress={frames} onDone={() => setReady(true)} />
      <Nav />
      <main>
        <Hero ready={ready} onFrames={onFrames} />
        <Statement />
        <Work onOpen={setOpen} />
        <Services />
        <Turn />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
      <CaseStudy index={open} onClose={closeCase} onNext={nextCase} />
    </div>
  )
}
