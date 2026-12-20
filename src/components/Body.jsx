import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react'
import ScrollVelocity from './reactbits/ScrollVelocity'
import Magnet from './reactbits/Magnet'
import { Reveal, Roll, ease, useMedia } from './ui'
import { SITE, SERVICES, WORK, STEPS, TOOLS, img } from '../data'

/* ---------- Marquee ---------- */
export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <ScrollVelocity texts={['Brand Strategy ✳ Brand Identity ✳ ', 'Logo Design ✳ Packaging Design ✳ ']} velocity={35} className="mq-text" numCopies={6} />
    </div>
  )
}

/* ---------- Work: sticky cards that stack as you scroll ---------- */
function ProjectCard({ w, i, n, progress, onOpen }) {
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - i - 1) * 0.045])
  const dim = useTransform(progress, [Math.min(1, (i + 0.4) / n), Math.min(1, (i + 1) / n)], [0, i < n - 1 ? 0.3 : 0])
  const inner = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: inner, offset: ['start end', 'end start'] })
  const imgY = useTransform(p, [0, 1], ['-8%', '8%'])
  return (
    <div className="stack-slot" style={{ top: `calc(11vh + ${i * 18}px)` }} ref={inner}>
      <motion.button className="stack-card" style={{ scale }} onClick={() => onOpen(i)} data-cursor="View" aria-label={`Open case study: ${w.name}`}>
        <div className="stack-img">
          <motion.img src={img(`${w.id}-0`)} alt={`${w.name} packaging and identity mockup`} style={{ y: imgY }} loading={i ? 'lazy' : 'eager'} width="1600" height="1200" />
        </div>
        <div className="stack-info">
          <span className="stack-n">{String(i + 1).padStart(2, '0')}</span>
          <div><h3>{w.name}</h3><p>{w.cat} · {w.year}</p></div>
          <span className="stack-cta">View case study <i>→</i></span>
        </div>
        <motion.div className="stack-dim" style={{ opacity: dim }} />
      </motion.button>
    </div>
  )
}

export function Work({ onOpen }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section id="work" className="work">
      <div className="sec-head wrap">
        <p className="label">Selected work</p>
        <Reveal text="Four brands, each built from one *clear idea." />
        <p className="note">Sample projects shown. Swap in your own four in src/data.js.</p>
      </div>
      <div className="stack wrap" ref={ref}>
        {WORK.map((w, i) => <ProjectCard key={w.id} w={w} i={i} n={WORK.length} progress={scrollYProgress} onOpen={onOpen} />)}
      </div>
    </section>
  )
}

/* ---------- Case study: full-screen panel with a curtain wipe ---------- */
export function CaseStudy({ i, setOpen }) {
  const w = WORK[i], next = WORK[(i + 1) % WORK.length]
  const box = useRef(null)
  useEffect(() => { box.current?.scrollTo({ top: 0 }) }, [i])
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', k); box.current?.focus(); return () => removeEventListener('keydown', k)
  }, [setOpen])
  return (
    <motion.div className="case" role="dialog" aria-modal="true" aria-label={w.name} ref={box} tabIndex={-1} data-lenis-prevent
      initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
      <button className="case-x" onClick={() => setOpen(null)} aria-label="Close case study"><Roll>Close</Roll> ✕</button>
      <AnimatePresence mode="wait">
        <motion.article key={w.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.6, ease, delay: 0.25 }}>
          <header className="case-head wrap">
            <p className="label">{w.cat} · {w.year}</p>
            <h2>{w.name}</h2>
          </header>
          <div className="case-hero"><img src={img(`${w.id}-0`)} alt={`${w.name} main mockup`} width="1600" height="1200" /></div>
          <div className="case-grid wrap">
            <div><h4>The brief</h4><p>{w.brief}</p></div>
            <div><h4>The idea</h4><p>{w.idea}</p></div>
            <div><h4>Delivered</h4><ul>{w.did.map(d => <li key={d}>{d}</li>)}</ul></div>
          </div>
          <div className="case-hero wrap"><img src={img(`${w.id}-1`)} alt={`${w.name} detail view`} loading="lazy" width="1600" height="1200" /></div>
          <button className="case-next" onClick={() => setOpen((i + 1) % WORK.length)} data-cursor="Next">
            <span>Next project</span><strong>{next.name} →</strong>
          </button>
        </motion.article>
      </AnimatePresence>
    </motion.div>
  )
}

/* ---------- Services: rows with a floating preview image ---------- */
export function Services() {
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const [hover, setHover] = useState(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 22 }), sy = useSpring(y, { stiffness: 180, damping: 22 })
  const list = useRef(null)
  const move = e => { const b = list.current.getBoundingClientRect(); x.set(e.clientX - b.left); y.set(e.clientY - b.top) }
  return (
    <section id="services" className="services wrap">
      <div className="sec-head">
        <p className="label">Services</p>
        <Reveal text="Everything a brand needs, from the first why to the *shelf." />
      </div>
      <div className="svc-list" ref={list} onPointerMove={fine ? move : undefined} onPointerLeave={() => setHover(null)}>
        {SERVICES.map((s, i) => (
          <motion.div key={s.id} className={`svc-row ${hover === i ? 'on' : ''}`} onPointerEnter={() => setHover(i)}
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.8, ease, delay: i * 0.06 }}>
            <span className="svc-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
            <ul>{s.items.map(t => <li key={t}>{t}</li>)}</ul>
          </motion.div>
        ))}
        {fine && (
          <motion.div className="svc-float" style={{ x: sx, y: sy }} animate={{ opacity: hover === null ? 0 : 1, scale: hover === null ? 0.6 : 1 }} transition={{ duration: 0.35, ease }}>
            {SERVICES.map((s, i) => <img key={s.id} src={img(s.img)} alt="" style={{ opacity: hover === i ? 1 : 0 }} />)}
          </motion.div>
        )}
      </div>
    </section>
  )
}

/* ---------- Process ---------- */
export function Process() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 28 })
  return (
    <section className="process wrap" ref={ref}>
      <div className="sec-head">
        <p className="label">Process</p>
        <Reveal text="Four steps. No black box." />
      </div>
      <div className="steps">
        <div className="steps-line" aria-hidden="true"><motion.i style={{ scaleX: fill }} /></div>
        {STEPS.map((s, i) => (
          <motion.div className="step" key={s.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease, delay: i * 0.1 }}>
            <span className="step-dot">{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- About ---------- */
export function About() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])
  return (
    <section id="about" className="about wrap" ref={ref}>
      <motion.figure className="portrait" initial={{ clipPath: 'inset(18% 12% 18% 12% round 28px)' }} whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 28px)' }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.3, ease }}>
        <motion.img src="./img/portrait.webp" alt={`Portrait of ${SITE.person}, ${SITE.role.toLowerCase()} at ${SITE.studio}`} width="800" height="800" loading="lazy" style={{ y: imgY, scale: 1.2 }} />
        <figcaption><b>{SITE.person}</b><span>{SITE.role}, {SITE.studio}</span></figcaption>
      </motion.figure>
      <div className="about-text">
        <p className="label">About</p>
        <Reveal text="An independent practice for calm, *lasting brands." />
        <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.2 }}>
          {SITE.studio} is a graphic design practice based in {SITE.place}. I work closely with a small number of founders each year on brand strategy, identity, logos and packaging, and I stay with every project until the first box is printed.
        </motion.p>
        <div className="facts">
          <div><span>Based in</span><b>{SITE.place}</b></div>
          <div><span>Practice</span><b>Brand and packaging design</b></div>
        </div>
        <div className="tools">{TOOLS.map(t => <span key={t}>{t}</span>)}</div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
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
  const copy = async () => { try { await navigator.clipboard.writeText(SITE.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setNote(`Copy didn't work here. The address is ${SITE.email}.`) } }
  return (
    <section id="contact" className="contact">
      <div className="contact-in wrap">
        <div>
          <p className="label light">Contact</p>
          <Reveal className="big" text="Let's turn ideas into *identity." />
          <div className="mail-row">
            <Magnet padding={70} magnetStrength={3}><a className="mail" href={`mailto:${SITE.email}`}>{SITE.email}</a></Magnet>
            <button className="copy" onClick={copy}>{copied ? 'Copied ✓' : 'Copy email'}</button>
          </div>
          <div className="socials">{SITE.links.map(l => <a key={l.label} href={l.href} target="_blank" rel="noreferrer"><Roll>{l.label}</Roll> ↗</a>)}</div>
        </div>
        <motion.form className="form" onSubmit={send} noValidate initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease }}>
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
        </motion.form>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
export function Footer() {
  return (
    <footer className="footer">
      <motion.div className="footer-word" aria-hidden="true" initial="h" whileInView="s" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.06 }}>
        {'shakti.'.split('').map((c, i) => <motion.span key={i} variants={{ h: { y: '100%' }, s: { y: '0%', transition: { duration: 1, ease } } }}>{c}</motion.span>)}
      </motion.div>
      <div className="footer-row wrap">
        <span>Where design meets power</span>
        <span>© {new Date().getFullYear()} {SITE.studio}, {SITE.place}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
