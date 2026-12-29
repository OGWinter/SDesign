import './styles.css'
import { createRef, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { Hero } from './Hero'
import { Guide } from './Guide'
import { Cursor } from './Cursor'
import { Work, Viewer } from './Work'
import { Contact, Footer } from './Sections'
import { Process } from './Process'
import { Tools } from './Tools'
import Colours, { firstBand, firstTheme } from './Colours'
import { PROJECTS, PROCESS, TOOLS_SPOT, CONTACT_SPOT } from './data'

gsap.registerPlugin(ScrollTrigger, useGSAP)
ScrollTrigger.config({ ignoreMobileResize: true })

const Lab = import.meta.env.DEV ? lazy(() => import('./Lab')) : null

// Prototype 8: Prototype 7 with Age Essential in the projects (in place of Lumina) and its logo tries on the
// toolbox pencil page. From Prototype 7: the guide redrawn after Gnana's own mascot drawing, with a coffee mug on
// the first screen, "What I do" built on his real sketchbook pages (Process.jsx), and the app-window toolbox.
export default function App() {
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('lab')) return <div className="p8"><Suspense><Lab /></Suspense></div>
  return <Site />
}

function Site() {
  const root = useRef(null), dot = useRef(null), lenis = useRef(null), guide = useRef(null)
  const [intro] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  // the colour theme (the colour button); firefox.com's colours are the page's own, so they need no data-theme
  const [theme, setTheme] = useState(firstTheme)
  const [band, setBand] = useState(firstBand) // a gradient for just the hero and footer, or 'site'
  useEffect(() => { dispatchEvent(new Event('p8-theme')) }, [theme, band])
  const [view, setView] = useState(null) // { p, i } while the image viewer is open
  // the guide's spots: the end of the headline, the process board, each project title, the toolbox and contact titles
  const proc = useRef(0) // the step of "what I do" that is showing
  const spots = useMemo(() => [
    { ref: createRef() },
    { ref: createRef(), pose: () => PROCESS[proc.current].pose, land: () => PROCESS[proc.current].line, quiet: () => innerWidth < 860 },
    ...PROJECTS.map(p => ({ ref: createRef(), prop: p.prop, land: p.land, tap: p.tap })),
    { ref: createRef(), ...TOOLS_SPOT },
    { ref: createRef(), ...CONTACT_SPOT },
  ], [])
  const projectSpots = useMemo(() => spots.slice(2, 2 + PROJECTS.length).map(s => s.ref), [spots])
  const n = spots.length
  const onStep = useCallback(i => {
    proc.current = i
    guide.current?.poseAt(1, PROCESS[i].pose, PROCESS[i].line)
  }, [])

  useEffect(() => {
    const l = new Lenis({ lerp: 0.1 })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = t => l.raf(t * 1000)
    gsap.ticker.add(tick, false, true); gsap.ticker.lagSmoothing(0)
    const onClick = e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return
      const id = a.getAttribute('href'); if (id.length < 2) return
      const el = document.querySelector(id); if (!el) return
      e.preventDefault(); l.scrollTo(id === '#top' ? 0 : el, { duration: 1.4, offset: id === '#top' ? 0 : -24 })
    }
    document.addEventListener('click', onClick)
    const refresh = () => ScrollTrigger.refresh()
    addEventListener('load', refresh)
    document.fonts.ready.then(refresh)
    return () => { gsap.ticker.remove(tick); l.destroy(); document.removeEventListener('click', onClick); removeEventListener('load', refresh) }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('p8-lock', view !== null)
    if (view) lenis.current?.stop(); else lenis.current?.start()
  }, [view])

  const open = useCallback((p, i) => setView({ p, i }), [])
  const close = useCallback(() => setView(null), [])
  const move = useCallback(d => setView(v => v && { p: v.p, i: (v.i + d + v.p.images.length) % v.p.images.length }), [])

  return (
    <div className="p8" ref={root} data-theme={theme === 'firefox' ? undefined : theme} data-band={band === 'site' ? undefined : band}>
      <Hero anchorRef={spots[0].ref} dotRef={dot} intro={intro} />
      <main>
        <Process spotRef={spots[1].ref} onStep={onStep} />
        <Work spotRefs={projectSpots} onOpen={open} />
        <Tools spotRef={spots[n - 2].ref} />
        <Contact spotRef={spots[n - 1].ref} guide={guide} />
      </main>
      <Footer guide={guide} />
      <Guide rootRef={root} spots={spots} dotRef={dot} intro={intro} apiRef={guide} />
      <Viewer item={view} onClose={close} onMove={move} />
      <Cursor />
      <Colours theme={theme} band={band} onTheme={setTheme} onBand={setBand} />
    </div>
  )
}
