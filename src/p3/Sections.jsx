import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SITE, SERVICES, WORK, STEPS, TOOLS, shot, frame, FRAMES } from './data'
import { Mark } from './Chrome'

const Viewer = lazy(() => import('./Viewer'))

/* Headline that rises line by line when it scrolls into view */
function Title({ as: Tag = 'h2', children, className = '' }) {
  const ref = useRef(null)
  useGSAP(() => {
    SplitText.create(ref.current, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: self => gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: ref.current, start: 'top 85%' } })
    })
  })
  return <Tag ref={ref} className={`title ${className}`}>{children}</Tag>
}

/* ---------- Statement: words light up as you read ---------- */
export function Statement() {
  const ref = useRef(null)
  useGSAP(() => {
    SplitText.create('.st-text', {
      type: 'words', autoSplit: true,
      onSplit: self => gsap.fromTo(self.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.st-text', start: 'top 80%', end: 'bottom 50%', scrub: true } })
    })
  }, { scope: ref })
  return (
    <section className="statement wrap" ref={ref}>
      <p className="label mono">(The studio)</p>
      <p className="st-text">Shakti Studio is a small, independent practice in Andhra Pradesh. I help founders find what makes their brand worth remembering, then give it a name, a mark, a voice and a pack that earns its place on the shelf.</p>
    </section>
  )
}

/* ---------- Work ---------- */
export function Work({ onOpen }) {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.utils.toArray('.wk').forEach(card => {
      const media = card.querySelector('.wk-media'), imgs = card.querySelectorAll('.wk-media img')
      gsap.fromTo(media, { clipPath: 'inset(12% 9% 12% 9% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: card, start: 'top 100%', end: 'top 35%', scrub: true } })
      gsap.fromTo(imgs, { yPercent: -6, scale: 1.18 }, { yPercent: 6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } })
      const split = SplitText.create(card.querySelector('h3'), { type: 'words,chars', mask: 'chars' })
      gsap.from(split.chars, { yPercent: 110, stagger: 0.025, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: card.querySelector('.wk-meta'), start: 'top 92%' } })
    })
  }, { scope: ref })
  return (
    <section id="work" className="work wrap" ref={ref}>
      <div className="sec-head">
        <p className="label mono">(Selected work)</p>
        <Title>Four brands, <em>built to last.</em></Title>
        <p className="note">Sample projects for now: swap in your own four in <code>src/data.js</code>.</p>
      </div>
      <div className="work-grid">
        {WORK.map((w, i) => (
          <article key={w.id} className={`wk wk-${i}`} data-cursor="View">
            <button className="wk-hit" onClick={() => onOpen(i)} aria-label={`Open the ${w.name} case study`} />
            <div className="wk-media">
              <img src={shot(w.id, 0)} alt={`${w.name}: product photography of the ${w.cat.toLowerCase()} project`} width="1600" height="1100" loading="lazy" />
              <img className="wk-alt" src={shot(w.id, 1)} alt="" width="1600" height="1100" loading="lazy" />
            </div>
            <div className="wk-meta">
              <span className="mono">0{i + 1}</span>
              <h3>{w.name}</h3>
              <span className="mono wk-cat">{w.cat} · {w.year}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

/* ---------- Case study overlay ---------- */
export function CaseStudy({ index, onClose, onNext }) {
  const ref = useRef(null), panel = useRef(null), wasOpen = useRef(false), opener = useRef(null)
  const [shown, setShown] = useState(null)
  useEffect(() => { if (index !== null) setShown(index) }, [index])
  useGSAP(() => {
    if (index !== null && shown === index) {
      panel.current.scrollTop = 0
      if (!wasOpen.current) {
        wasOpen.current = true
        opener.current = document.activeElement
        gsap.timeline()
          .fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
          .fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0)
          .from('.cs-anim', { y: 40, autoAlpha: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out' }, 0.25)
        panel.current.querySelector('.cs-close')?.focus({ preventScroll: true })
      } else {
        // next project: swap the content in place
        gsap.from('.cs-anim', { y: 40, autoAlpha: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out' })
      }
    } else if (index === null && wasOpen.current) {
      wasOpen.current = false
      gsap.timeline({ onComplete: () => { setShown(null); opener.current?.focus?.({ preventScroll: true }) } })
        .to(panel.current, { yPercent: 100, duration: 0.6, ease: 'expo.in' })
        .to(ref.current, { autoAlpha: 0, duration: 0.25 }, '-=0.2')
    }
  }, { scope: ref, dependencies: [index, shown] })
  useEffect(() => {
    if (index === null) return
    const k = e => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [index, onClose])
  const w = shown === null ? null : WORK[shown]
  return (
    <div className="cs" ref={ref} role="dialog" aria-modal="true" aria-label={w ? `${w.name} case study` : undefined} style={{ visibility: 'hidden' }} onClick={e => { if (e.target === ref.current) onClose() }}>
      <div className="cs-panel" ref={panel} data-lenis-prevent>
        {w && (<>
          <button className="cs-close" onClick={onClose}>Close <span aria-hidden="true">✕</span></button>
          <div className="cs-head">
            <p className="mono cs-anim">{w.cat} · {w.year}</p>
            <h2 className="cs-anim">{w.name}</h2>
          </div>
          <img className="cs-img cs-anim" src={shot(w.id, 0)} alt={`${w.name}: the full range`} width="1600" height="1100" />
          <div className="cs-cols">
            <div><h4 className="mono">The brief</h4><p>{w.brief}</p></div>
            <div><h4 className="mono">The idea</h4><p>{w.idea}</p></div>
            <div><h4 className="mono">What I did</h4><ul>{w.did.map(d => <li key={d}>{d}</li>)}</ul></div>
          </div>
          <img className="cs-img" src={shot(w.id, 1)} alt={`${w.name}: detail`} width="1600" height="1100" loading="lazy" />
          <button className="cs-next" onClick={onNext}><span className="mono">Next project</span><b>{WORK[(shown + 1) % WORK.length].name} →</b></button>
        </>)}
      </div>
    </div>
  )
}

/* ---------- Services: an accordion of four ---------- */
const SERVICE_IMG = { strategy: ['veda', 1], identity: ['kalam', 1], logo: ['nila', 1], packaging: ['aranya', 1] }
export function Services() {
  const ref = useRef(null)
  const [open, setOpen] = useState(0)
  useGSAP(() => {
    gsap.utils.toArray('.sv').forEach(el => gsap.from(el.querySelector('.sv-line'), { scaleX: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }))
  }, { scope: ref })
  useGSAP(() => {
    gsap.utils.toArray('.sv-body').forEach((b, i) => gsap.to(b, { height: i === open ? 'auto' : 0, duration: 0.7, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() }))
  }, { scope: ref, dependencies: [open] })
  return (
    <section id="services" className="services wrap" ref={ref}>
      <div className="sec-head">
        <p className="label mono">(Services)</p>
        <Title>Four ways I can <em>help.</em></Title>
      </div>
      <div className="sv-list">
        {SERVICES.map((s, i) => (
          <div key={s.id} className={`sv ${open === i ? 'on' : ''}`}>
            <i className="sv-line" />
            <button className="sv-btn" aria-expanded={open === i} aria-controls={`sv-${s.id}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="mono">0{i + 1}</span><span className="sv-name">{s.name}</span><span className="sv-plus" aria-hidden="true" />
            </button>
            <div className="sv-body" id={`sv-${s.id}`} style={{ height: i === 0 ? 'auto' : 0 }}>
              <div className="sv-in">
                <p>{s.text}</p>
                <ul>{s.items.map(it => <li key={it}>{it}</li>)}</ul>
                <img src={shot(...SERVICE_IMG[s.id])} alt="" width="1600" height="1100" loading="lazy" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- Turn it around: the Blender model, live in three.js ---------- */
// If the model or WebGL fails, show the finished render instead of letting the error take the whole page down.
class StillOnError extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? this.props.still : this.props.children }
}

export function Turn() {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '600px' })
    io.observe(ref.current); return () => io.disconnect()
  }, [])
  const still = <img className="turn-still" src={frame('land', FRAMES - 1)} alt="The finished Shakti box, rendered in Blender" width="1280" height="800" />
  return (
    <section className="turn" ref={ref}>
      <div className="turn-in wrap">
        <div className="turn-copy">
          <p className="label mono">(In 3D)</p>
          <Title>Turn it <em>around.</em></Title>
          {failed
            ? <p>This is the box from the top of the page, modelled in Blender from its flat dieline and rendered in Cycles.</p>
            : <p>This is the box from the top of the page, modelled in Blender from its flat dieline and running live in your browser. Drag it to see every side.</p>}
          {!failed && <p className="mono turn-tip">Drag to rotate</p>}
        </div>
        <div className="turn-stage" data-cursor={failed ? undefined : 'Drag'}>
          {near && (
            <StillOnError still={still} onFail={() => setFailed(true)}>
              <Suspense fallback={<div className="turn-wait mono">Loading model…</div>}><Viewer /></Suspense>
            </StillOnError>
          )}
        </div>
      </div>
    </section>
  )
}

/* ---------- Process ---------- */
export function Process() {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.fromTo('.pr-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.pr-grid', start: 'top 75%', end: 'bottom 45%', scrub: true } })
    gsap.from('.pr-step', { y: 50, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.pr-grid', start: 'top 80%' } })
  }, { scope: ref })
  return (
    <section className="process wrap" ref={ref}>
      <div className="sec-head">
        <p className="label mono">(Process)</p>
        <Title>Four steps, <em>no surprises.</em></Title>
      </div>
      <div className="pr-track"><i className="pr-fill" /></div>
      <ol className="pr-grid">
        {STEPS.map((s, i) => <li key={s.name} className="pr-step"><span className="mono">0{i + 1}</span><h3>{s.name}</h3><p>{s.text}</p></li>)}
      </ol>
    </section>
  )
}

/* ---------- About ---------- */
function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()))
    f(); const id = setInterval(f, 15000); return () => clearInterval(id)
  }, [])
  return <span>{t} in Andhra Pradesh</span>
}
export function About() {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.fromTo('.ab-photo', { clipPath: 'inset(20% 15% 20% 15% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: '.ab-photo', start: 'top 95%', end: 'top 40%', scrub: true } })
    gsap.fromTo('.ab-photo img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ab-photo', start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.from('.ab-text .fx', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.ab-text', start: 'top 80%' } })
  }, { scope: ref })
  return (
    <section id="about" className="about wrap" ref={ref}>
      <figure className="ab-photo"><img src="./img/portrait.webp" alt={`Portrait of ${SITE.person}, ${SITE.role.toLowerCase()} at ${SITE.studio}`} width="800" height="800" loading="lazy" /></figure>
      <div className="ab-text">
        <p className="label mono fx">(About)</p>
        <Title>Hi, I’m Gnana. I design brands that <em>hold their shape.</em></Title>
        <p className="fx">{SITE.studio} is a graphic design practice based in {SITE.place}. I work closely with a small number of founders each year on brand strategy, identity, logos and packaging, and I stay with every project until the first box is printed.</p>
        <div className="ab-facts fx">
          <div><span className="mono">Role</span><b>{SITE.role}</b></div>
          <div><span className="mono">Local time</span><b><Clock /></b></div>
        </div>
        <div className="ab-tools fx">{TOOLS.map(t => <span key={t}>{t}</span>)}</div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
export function Contact() {
  const ref = useRef(null)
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
  const copy = async () => {
    try { await navigator.clipboard.writeText(SITE.email); setCopied(true); setTimeout(() => setCopied(false), 1800) }
    catch { setNote(`Copy didn't work here. The address is ${SITE.email}.`) }
  }
  useGSAP(() => {
    const big = ref.current.querySelector('.ct-big')
    const split = SplitText.create(big, { type: 'words,chars', mask: 'chars' })
    gsap.from(split.chars, { yPercent: 115, stagger: 0.02, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: big, start: 'top 85%' } })
    gsap.from('.ct-form', { y: 50, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.ct-form', start: 'top 90%' } })
    // magnetic email link
    const m = ref.current.querySelector('.ct-mail')
    if (matchMedia('(hover: hover)').matches) {
      const xTo = gsap.quickTo(m, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' }), yTo = gsap.quickTo(m, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      const mv = e => { const r = m.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35) }
      const lv = () => { xTo(0); yTo(0) }
      m.addEventListener('pointermove', mv); m.addEventListener('pointerleave', lv)
      return () => { m.removeEventListener('pointermove', mv); m.removeEventListener('pointerleave', lv) }
    }
  }, { scope: ref })
  return (
    <section id="contact" className="contact" ref={ref}>
      <div className="wrap">
        <p className="label mono light">(Contact)</p>
        <h2 className="ct-big">Let’s fold your idea into a brand.</h2>
        <div className="ct-grid">
          <div className="ct-side">
            <a className="ct-mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <button className="ct-copy mono" onClick={copy}>{copied ? 'Copied ✓' : 'Copy email'}</button>
            <div className="ct-links">{SITE.links.map(l => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label} <span aria-hidden="true">↗</span></a>)}</div>
          </div>
          <form className="ct-form" onSubmit={send} noValidate>
            <div className="two">
              <label>Name<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
              <label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
            </div>
            <fieldset>
              <legend>I need help with</legend>
              <div className="chips">{SERVICES.map(s => (
                <label key={s.id} className={f.service === s.name ? 'on' : ''}><input type="radio" name="p3service" value={s.name} checked={f.service === s.name} onChange={set('service')} />{s.name}</label>
              ))}</div>
            </fieldset>
            <label>About your project<textarea rows="4" value={f.msg} onChange={set('msg')} placeholder="What are you building, and who is it for?" /></label>
            <button className="btn white" type="submit">Send message <span aria-hidden="true">→</span></button>
            <p className="ct-note" role="status">{note}</p>
          </form>
        </div>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
export function Footer() {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.from('.ft-word span', { yPercent: 100, stagger: 0.05, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ft-word', start: 'top 95%' } })
  }, { scope: ref })
  return (
    <footer className="ft" ref={ref}>
      <div className="ft-word" aria-hidden="true">{'shakti.'.split('').map((c, i) => <span key={i}>{c}</span>)}</div>
      <div className="ft-row wrap">
        <span className="ft-brand"><Mark size={22} disc="#fff" line="#0B1040" /> © {new Date().getFullYear()} {SITE.studio}, {SITE.place}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
