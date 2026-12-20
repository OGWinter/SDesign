import './styles.css'
import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import Lenis from 'lenis'
import ClickSpark from './components/reactbits/ClickSpark'
import { Loader, Nav, Hero, Marquee, Work, Services, Process, About, Contact, Footer } from './components/Sections'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches

function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 })
  const [label, setLabel] = useState(''), [hot, setHot] = useState(false)
  useEffect(() => {
    const m = e => {
      x.set(e.clientX); y.set(e.clientY)
      const t = e.target.closest?.('a,button,[data-cursor],input,textarea,label')
      setHot(!!t); setLabel(t?.closest('[data-cursor]')?.dataset.cursor || '')
    }
    addEventListener('pointermove', m); return () => removeEventListener('pointermove', m)
  }, [x, y])
  return (
    <motion.div className={`cursor ${hot ? 'hot' : ''} ${label ? 'big' : ''}`} style={{ x: sx, y: sy }} aria-hidden="true">
      <span>{label}</span>
    </motion.div>
  )
}

export default function App() {
  const [ready, setReady] = useState(still)
  const done = useCallback(() => setReady(true), [])
  const fine = matchMedia('(pointer: fine)').matches

  useEffect(() => {
    if (still) return
    const lenis = new Lenis({ lerp: 0.1 })
    lenis.scrollTo(0, { immediate: true, force: true })
    window.__lenis = lenis
    const go = e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; const h = a.getAttribute('href'); const el = h === '#top' ? 0 : document.querySelector(h); if (el === null) return; e.preventDefault(); lenis.scrollTo(el, { offset: h === '#work' ? 0 : -70, duration: 1.4 }) }
    document.addEventListener('click', go)
    let id; const raf = t => { lenis.raf(t); id = requestAnimationFrame(raf) }; id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); document.removeEventListener('click', go); lenis.destroy() }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('lock', !ready)
    window.__lenis?.[ready ? 'start' : 'stop']()
    if (ready) { window.scrollTo(0, 0); window.__lenis?.scrollTo(0, { immediate: true, force: true }) }
  }, [ready])

  return (
    <ClickSpark sparkColor="#251FB3" sparkSize={10} sparkRadius={22} sparkCount={8} duration={450}>
      <AnimatePresence>{!ready && <Loader key="l" onDone={done} />}</AnimatePresence>
      {fine && !still && <Cursor />}
      <Nav ready={ready} />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <Work />
        <Services />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
    </ClickSpark>
  )
}
