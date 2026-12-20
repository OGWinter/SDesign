import './styles.css'
import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import Lenis from 'lenis'
import ClickSpark from './components/reactbits/ClickSpark'
import { Loader, Nav, Hero } from './components/Top'
import { Marquee, Work, CaseStudy, Services, Process, About, Contact, Footer } from './components/Body'
import { Cursor, useMedia } from './components/ui'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [ready, setReady] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [open, setOpen] = useState(null)
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const done = useCallback(() => setReady(true), [])
  const onScene = useCallback(() => setSceneReady(true), [])

  // Never wait on the 3D scene for more than 6 seconds (slow phones, WebGL off)
  useEffect(() => { const t = setTimeout(() => setSceneReady(true), 6000); return () => clearTimeout(t) }, [])

  // Smooth scrolling; anchor links scroll smoothly too
  useEffect(() => {
    if (still) return
    const lenis = new Lenis({ lerp: 0.1 })
    window.__lenis = lenis
    lenis.scrollTo(0, { immediate: true, force: true })
    const go = e => {
      const a = e.target.closest?.('a[href^="#"]'); if (!a) return
      const h = a.getAttribute('href'); const el = h === '#top' ? 0 : document.querySelector(h)
      if (el === null) return
      e.preventDefault(); lenis.scrollTo(el, { offset: h === '#top' ? 0 : -40, duration: 1.4 })
    }
    document.addEventListener('click', go)
    let id; const raf = t => { lenis.raf(t); id = requestAnimationFrame(raf) }; id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); document.removeEventListener('click', go); lenis.destroy(); window.__lenis = null }
  }, [])

  // Lock page scroll while the loader or a case study is open
  useEffect(() => {
    const lock = !ready || open !== null
    document.documentElement.classList.toggle('lock', lock)
    window.__lenis?.[lock ? 'stop' : 'start']()
    if (ready && open === null && !window.__started) { window.__started = true; window.scrollTo(0, 0); window.__lenis?.scrollTo(0, { immediate: true, force: true }) }
  }, [ready, open])

  return (
    <MotionConfig reducedMotion="user">
      <ClickSpark sparkColor="#251FB3" sparkSize={10} sparkRadius={22} sparkCount={8} duration={450}>
        <a className="skip" href="#work">Skip to work</a>
        <AnimatePresence>{!ready && <Loader key="l" sceneReady={sceneReady} onDone={done} />}</AnimatePresence>
        {fine && !still && <Cursor />}
        <Nav ready={ready} />
        <main>
          <Hero ready={ready} onSceneReady={onScene} />
          <Marquee />
          <Work onOpen={setOpen} />
          <Services />
          <Process />
          <About />
          <Contact />
        </main>
        <Footer />
        <AnimatePresence>{open !== null && <CaseStudy key="case" i={open} setOpen={setOpen} />}</AnimatePresence>
      </ClickSpark>
    </MotionConfig>
  )
}
