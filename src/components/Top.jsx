import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, animate, useMotionValue, useTransform, useScroll, useMotionValueEvent } from 'motion/react'
import RotatingText from './reactbits/RotatingText'
import Magnet from './reactbits/Magnet'
import { Mark } from './Logo'
import { Reveal, Roll, ease, useIsSmall } from './ui'
import { SITE } from '../data'

const HeroScene = lazy(() => import('./HeroScene'))

/* ---------- Loader: counts while the 3D scene and fonts really load ---------- */
export function Loader({ sceneReady, onDone }) {
  const v = useMotionValue(0)
  const [n, setN] = useState(0)
  const [minDone, setMinDone] = useState(false)
  useMotionValueEvent(v, 'change', x => setN(Math.round(x)))
  const scale = useTransform(v, [0, 100], [0, 1])
  useEffect(() => {
    const a = animate(v, 88, { duration: 1.8, ease: [0.3, 0, 0.2, 1] })
    const t = setTimeout(() => setMinDone(true), 1800)
    return () => { a.stop(); clearTimeout(t) }
  }, [v])
  useEffect(() => {
    if (!minDone || !sceneReady) return
    const a = animate(v, 100, { duration: 0.5, ease: 'easeOut', onComplete: () => setTimeout(onDone, 200) })
    return () => a.stop()
  }, [minDone, sceneReady, v, onDone])
  return (
    <motion.div className="loader" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}>
      <motion.div className="loader-mark" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease }} exit={{ y: -60, opacity: 0 }}>
        <Mark size={88} bg="#fff" fg="#251FB3" draw />
      </motion.div>
      <motion.div className="loader-row" exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.5 }}>
        <span>Shakti Studio<br /><small>Brand identity and packaging</small></span>
        <span className="loader-n">{n}<small>%</small></span>
      </motion.div>
      <div className="loader-bar"><motion.i style={{ scaleX: scale }} /></div>
    </motion.div>
  )
}

/* ---------- Nav: hides on scroll down, returns on scroll up ---------- */
export function Nav({ ready }) {
  const { scrollY } = useScroll()
  const [hide, setHide] = useState(false), [solid, setSolid] = useState(false)
  useMotionValueEvent(scrollY, 'change', y => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 40); setHide(y > 300 && y > prev + 2 ? true : y < prev - 2 ? false : hide)
  })
  return (
    <motion.header className={`nav ${solid ? 'solid' : ''}`} initial={{ y: -90 }} animate={{ y: !ready || hide ? -90 : 0 }} transition={{ duration: 0.6, ease }}>
      <a href="#top" className="brand" aria-label="Shakti Studio, back to top"><Mark size={34} /><span>Shakti Studio</span></a>
      <nav aria-label="Main">
        {['Work', 'Services', 'About'].map(l => <a key={l} href={`#${l.toLowerCase()}`}><Roll>{l}</Roll></a>)}
      </nav>
      <Magnet padding={50} magnetStrength={4}><a className="btn" href="#contact"><Roll>Let's talk</Roll><span className="arrow">↗</span></a></Magnet>
    </motion.header>
  )
}

/* ---------- Hero ---------- */
export function Hero({ ready, onSceneReady }) {
  const small = useIsSmall()
  const ref = useRef(null)
  const scroll = useRef(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  useMotionValueEvent(scrollYProgress, 'change', v => { scroll.current = v })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  return (
    <section className="hero" id="top" ref={ref}>
      <Suspense fallback={null}><HeroScene small={small} started={ready} onReady={onSceneReady} scroll={scroll} /></Suspense>
      <motion.div className="hero-copy" style={{ y, opacity: fade }}>
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, ease, delay: 0.5 }}>
          <span className="dot" /> Available for new projects in 2027
        </motion.p>
        <h1 aria-label="I design brand strategy, identities, logos and packaging that people remember.">
          <span className="h1-row" aria-hidden="true"><motion.span initial={{ y: '110%' }} animate={ready ? { y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.35 }}>I design</motion.span></span>
          <span className="h1-row h1-rot" aria-hidden="true">
            <motion.span initial={{ y: '110%' }} animate={ready ? { y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.45 }}>
              {ready ? <RotatingText texts={['brand strategy', 'identities', 'logos', 'packaging']} mainClassName="rot" splitLevelClassName="rot-split" staggerFrom="last" staggerDuration={0.02} rotationInterval={2600} animatePresenceMode="popLayout" /> : <span className="rot">brand strategy</span>}
            </motion.span>
          </span>
          <span className="h1-row" aria-hidden="true"><motion.span initial={{ y: '110%' }} animate={ready ? { y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.55 }}>people remember.</motion.span></span>
        </h1>
        <motion.div className="hero-foot" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.9, duration: 0.9, ease }}>
          <p>{SITE.studio} is an independent design practice in {SITE.place}, building calm, lasting brands for businesses that want to be remembered.</p>
          <div className="row">
            <a className="btn" href="#work"><Roll>See my work</Roll><span className="arrow">↓</span></a>
            <a className="btn ghost" href="#contact"><Roll>Start a project</Roll></a>
          </div>
        </motion.div>
      </motion.div>
      <motion.div className="scroll-cue" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.6 }} aria-hidden="true"><i /></motion.div>
    </section>
  )
}

export { Reveal }
