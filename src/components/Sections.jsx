import { useEffect, useLayoutEffect, useRef, useState, lazy, Suspense } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring, animate, useMotionValue } from 'motion/react'
import BlurText from './reactbits/BlurText'
import RotatingText from './reactbits/RotatingText'
import ScrollVelocity from './reactbits/ScrollVelocity'
import SpotlightCard from './reactbits/SpotlightCard'
import Magnet from './reactbits/Magnet'
import { Mark } from './Logo'
import Cover from './Cover'
import { SITE, SERVICES, WORK, STEPS, TOOLS } from '../data'

const Hero3D = lazy(() => import('./Hero3D'))
const ease = [0.22, 1, 0.36, 1]

export const useIsSmall = () => {
  const q = '(max-width: 820px)'
  const [s, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q); const f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return s
}

/* ---------------- Loader ---------------- */
export function Loader({ onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const c = animate(0, 100, { duration: 2.2, ease: [0.65, 0, 0.35, 1], onUpdate: v => setN(Math.round(v)), onComplete: () => setTimeout(onDone, 250) })
    return () => c.stop()
  }, [onDone])
  return (
    <motion.div className="loader" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease }}>
        <Mark size={84} bg="#fff" fg="#251FB3" draw />
      </motion.div>
      <div className="loader-row">
        <span>Shakti Studio</span>
        <span className="loader-n">{n}<small>%</small></span>
      </div>
      <div className="loader-bar"><motion.i style={{ scaleX: n / 100 }} /></div>
    </motion.div>
  )
}

/* ---------------- Nav ---------------- */
function Roll({ children }) {
  return <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
}
export function Nav({ ready }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => { const f = () => setSolid(scrollY > 40); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  return (
    <motion.header className={`nav ${solid ? 'solid' : ''}`} initial={{ y: -80 }} animate={{ y: ready ? 0 : -80 }} transition={{ duration: 0.8, ease, delay: 0.2 }}>
      <a href="#top" className="brand"><Mark size={34} /><span>Shakti Studio</span></a>
      <nav>
        {['Work', 'Services', 'About'].map(l => <a key={l} href={`#${l.toLowerCase()}`}><Roll>{l}</Roll></a>)}
      </nav>
      <Magnet padding={60} magnetStrength={4}><a className="btn" href="#contact"><Roll>Let's talk</Roll><span className="arrow">↗</span></a></Magnet>
    </motion.header>
  )
}

/* ---------------- Hero ---------------- */
export function Hero({ ready }) {
  const small = useIsSmall()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const o = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero-bg" />
      <motion.div className="hero-3d" style={{ opacity: o }} initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 1.2 }}>
        {ready && <Suspense fallback={null}><Hero3D compact={small} /></Suspense>}
      </motion.div>
      <motion.div className="hero-copy" style={{ y }}>
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, ease, delay: 0.3 }}>
          <span className="dot" /> Available for new projects, 2027
        </motion.p>
        <h1>
          {ready && <BlurText text="I design" delay={90} animateBy="words" direction="bottom" className="h1-line" />}
          <span className="h1-rot">
            {ready && <RotatingText texts={['brand strategy', 'brand identities', 'logos', 'packaging']} mainClassName="rot" staggerFrom="last" staggerDuration={0.025} splitLevelClassName="rot-split" rotationInterval={2400} animatePresenceMode="popLayout" />}
          </span>
          {ready && <BlurText text="that people remember." delay={90} animateBy="words" direction="bottom" className="h1-line" />}
        </h1>
        <motion.div className="hero-foot" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.1, duration: 0.8 }}>
          <p>Shakti Studio is an independent design practice in {SITE.place}, building calm, lasting brands for businesses that want to be remembered.</p>
          <div className="row">
            <a className="btn" href="#work"><Roll>See my work</Roll><span className="arrow">↓</span></a>
            <a className="btn ghost" href="#contact"><Roll>Start a project</Roll></a>
          </div>
        </motion.div>
      </motion.div>
      <motion.div className="scroll-cue" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.6 }}>
        <span>Scroll</span><i />
      </motion.div>
    </section>
  )
}

/* ---------------- Marquee ---------------- */
export function Marquee() {
  return (
    <div className="marquee">
      <ScrollVelocity texts={['Brand Strategy  ✳  Brand Identity  ✳  ', 'Logo Design  ✳  Packaging Design  ✳  ']} velocity={40} className="mq-text" numCopies={6} />
    </div>
  )
}

/* ---------------- Work ---------------- */
function WorkCard({ w, i, onOpen }) {
  return (
    <motion.button className="work-card" onClick={() => onOpen(i)} data-cursor="View"
      initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.9, ease, delay: (i % 2) * 0.1 }}>
      <motion.div className="work-img" layoutId={`img-${w.id}`}>
        <motion.div className="work-zoom" whileHover={{ scale: 1.05 }} transition={{ duration: 0.8, ease }}><Cover type={w.cover} /></motion.div>
      </motion.div>
      <div className="work-meta">
        <h3>{w.name}</h3>
        <span>{w.cat} · {w.year}</span>
      </div>
    </motion.button>
  )
}

export function Work() {
  const small = useIsSmall()
  const [open, setOpen] = useState(null)
  const wrap = useRef(null), track = useRef(null)
  const [dist, setDist] = useState(0)
  useLayoutEffect(() => {
    if (small) return
    const ro = new ResizeObserver(() => setDist(Math.max(0, track.current.scrollWidth - innerWidth)))
    ro.observe(track.current); return () => ro.disconnect()
  }, [small])
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  const xRaw = useTransform(scrollYProgress, v => -v * dist)
  const x = useSpring(xRaw, { stiffness: 120, damping: 30, mass: 0.4 })
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1])

  useEffect(() => {
    document.documentElement.classList.toggle('lock', open !== null)
    window.__lenis?.[open !== null ? 'stop' : 'start']()
    const k = e => { if (open === null) return; if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') setOpen((open + 1) % WORK.length); if (e.key === 'ArrowLeft') setOpen((open + WORK.length - 1) % WORK.length) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])

  const head = (
    <div className="work-head">
      <p className="label">Selected work</p>
      <h2><BlurText text="Four brands, each built from one clear idea." delay={60} animateBy="words" direction="bottom" /></h2>
      <p className="note">Sample projects shown. Swap in your own four.</p>
    </div>
  )

  return (
    <section id="work" className="work" ref={wrap} style={small ? {} : { height: `calc(100vh + ${dist}px)` }}>
      <div className={small ? 'work-stack' : 'work-sticky'}>
        <motion.div className="work-track" ref={track} style={small ? {} : { x }}>
          {head}
          {WORK.map((w, i) => <WorkCard key={w.id} w={w} i={i} onOpen={setOpen} />)}
        </motion.div>
        {!small && <div className="work-progress"><motion.i style={{ scaleX: bar }} /></div>}
      </div>
      <AnimatePresence>{open !== null && <CaseStudy key="case" i={open} setOpen={setOpen} />}</AnimatePresence>
    </section>
  )
}

function CaseStudy({ i, setOpen }) {
  const w = WORK[i]
  return (
    <motion.div className="case-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
      <motion.div className="case" role="dialog" aria-modal="true" aria-label={w.name} onClick={e => e.stopPropagation()}
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ duration: 0.6, ease }} data-lenis-prevent>
        <button className="case-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
        <motion.div className="case-img" layoutId={`img-${w.id}`}><Cover type={w.cover} /></motion.div>
        <div className="case-body">
          <div>
            <p className="label">{w.cat} · {w.year}</p>
            <h2>{w.name}</h2>
          </div>
          <div className="case-text">
            <h4>The brief</h4><p>{w.brief}</p>
            <h4>The idea</h4><p>{w.idea}</p>
            <h4>Delivered</h4>
            <ul>{w.did.map(d => <li key={d}>{d}</li>)}</ul>
          </div>
        </div>
        <div className="case-nav">
          <button className="btn ghost" onClick={() => setOpen((i + WORK.length - 1) % WORK.length)}>← Previous</button>
          <button className="btn" onClick={() => setOpen((i + 1) % WORK.length)}>Next project →</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------- Services ---------------- */
const icons = {
  strategy: <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" /><path d="M24 10l5 14-5 14-5-14z" fill="currentColor" stroke="none" /></svg>,
  identity: <svg viewBox="0 0 48 48"><rect x="8" y="8" width="14" height="14" /><circle cx="33" cy="15" r="7" /><path d="M8 40l7-12 7 12z" /><rect x="26" y="26" width="14" height="14" rx="7" fill="currentColor" stroke="none" /></svg>,
  logo: <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" /><path d="M30 10L19 24l11 10-10 12" /></svg>,
  packaging: <svg viewBox="0 0 48 48"><path d="M8 16l16-8 16 8v18l-16 8-16-8z" /><path d="M8 16l16 8 16-8M24 24v18" /></svg>
}
export function Services() {
  return (
    <section id="services" className="services">
      <div className="sec-head">
        <p className="label">Services</p>
        <h2><BlurText text="Everything a brand needs, from the first why to the shelf." delay={50} animateBy="words" direction="bottom" /></h2>
      </div>
      <div className="svc-grid">
        {SERVICES.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease, delay: i * 0.08 }}>
            <SpotlightCard className="svc" theme="light" spotlightColor="rgba(37,31,179,0.55)" intensity={0.5}>
              <div className="svc-ic">{icons[s.id]}</div>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <ul>{s.items.map(x => <li key={x}>{x}</li>)}</ul>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------------- Process ---------------- */
export function Process() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  return (
    <section className="process" ref={ref}>
      <div className="sec-head">
        <p className="label">Process</p>
        <h2><BlurText text="Four steps. No black box." delay={60} animateBy="words" direction="bottom" /></h2>
      </div>
      <div className="steps">
        <div className="steps-line"><motion.i style={{ scaleX: fill }} /></div>
        {STEPS.map((s, i) => (
          <motion.div className="step" key={s.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease, delay: i * 0.12 }}>
            <span className="step-dot">{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------------- About ---------------- */
export function About() {
  const rx = useMotionValue(0), ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 150, damping: 15 }), sry = useSpring(ry, { stiffness: 150, damping: 15 })
  const move = e => { const b = e.currentTarget.getBoundingClientRect(); ry.set(((e.clientX - b.left) / b.width - 0.5) * 16); rx.set(-((e.clientY - b.top) / b.height - 0.5) * 16) }
  return (
    <section id="about" className="about">
      <motion.figure className="portrait" onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0) }} style={{ rotateX: srx, rotateY: sry }}
        initial={{ clipPath: 'inset(100% 0 0 0)' }} whileInView={{ clipPath: 'inset(0% 0 0 0)' }} viewport={{ once: true }} transition={{ duration: 1.2, ease }}>
        <img src="./img/portrait.webp" alt={`Portrait of ${SITE.person}, ${SITE.role.toLowerCase()} at ${SITE.studio}`} width="800" height="800" loading="lazy" />
        <figcaption><b>{SITE.person}</b><span>{SITE.role}, {SITE.studio}</span></figcaption>
      </motion.figure>
      <div className="about-text">
        <p className="label">About</p>
        <h2><BlurText text="An independent practice for calm, lasting brands." delay={50} animateBy="words" direction="bottom" /></h2>
        <p>Shakti Studio is a graphic design practice based in {SITE.place}. I work closely with a small number of founders each year on brand strategy, identity, logos and packaging, and I stay with each project until the first box is printed.</p>
        <div className="facts">
          <div><span>Based in</span><b>{SITE.place}</b></div>
          <div><span>Practice</span><b>Brand and packaging design</b></div>
        </div>
        <div className="tools">{TOOLS.map(t => <motion.span key={t} whileHover={{ y: -4, scale: 1.05 }}>{t}</motion.span>)}</div>
      </div>
    </section>
  )
}

/* ---------------- Contact ---------------- */
export function Contact() {
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)
  const [f, setF] = useState({ name: '', email: '', service: SERVICES[1].name, msg: '' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const send = e => {
    e.preventDefault()
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !f.msg.trim()) { setNote('Please add your name, a valid email and a few lines about the project.'); return }
    const body = `${f.msg}\n\nService: ${f.service}\n\n${f.name}\n${f.email}`
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`New project: ${f.service} for ${f.name}`)}&body=${encodeURIComponent(body)}`
    setNote(`Your email app should open with this message. If it doesn't, write to ${SITE.email}.`)
  }
  const copy = async () => { try { await navigator.clipboard.writeText(SITE.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setNote(`Copy failed. The address is ${SITE.email}.`) } }
  return (
    <section id="contact" className="contact">
      <div className="contact-glow" />
      <div className="contact-in">
        <div>
          <p className="label light">Contact</p>
          <h2 className="big"><BlurText text="Let's turn ideas into identity." delay={70} animateBy="words" direction="bottom" /></h2>
          <div className="mail-row">
            <Magnet padding={80} magnetStrength={3}>
              <a className="mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </Magnet>
            <button className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button>
          </div>
          <div className="socials">{SITE.links.map(l => <a key={l.label} href={l.href} target="_blank" rel="noreferrer"><Roll>{l.label}</Roll> ↗</a>)}</div>
        </div>
        <form className="form" onSubmit={send} noValidate>
          <div className="two">
            <label>Name<input id="fname" value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Email<input id="femail" type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
          </div>
          <fieldset>
            <legend>I need help with</legend>
            <div className="chips">{SERVICES.map(s => (
              <label key={s.id} className={f.service === s.name ? 'on' : ''}><input type="radio" name="service" value={s.name} checked={f.service === s.name} onChange={set('service')} />{s.name}</label>
            ))}</div>
          </fieldset>
          <label>About your project<textarea id="fmsg" rows="4" value={f.msg} onChange={set('msg')} placeholder="What are you building, and who is it for?" /></label>
          <button className="btn white" type="submit"><Roll>Send message</Roll><span className="arrow">→</span></button>
          <p className="form-note" role="status">{note}</p>
        </form>
      </div>
    </section>
  )
}

/* ---------------- Footer ---------------- */
export function Footer() {
  return (
    <footer className="footer">
      <motion.div className="footer-word" initial={{ y: '40%', opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease }}>shakti.</motion.div>
      <div className="footer-row">
        <span>Where design meets power</span>
        <span>© {new Date().getFullYear()} {SITE.studio}, {SITE.place}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
