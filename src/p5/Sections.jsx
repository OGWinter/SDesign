import { useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SITE, SERVICES, NEEDS, WHEN, LINES } from './data'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// A big section title that ends in one of the guide's spots
function SpotTitle({ id, text, spotRef }) {
  return (
    <h2 className="sec-title" id={id}>
      <span className="pj-line"><span className="sec-name">{text}</span><span className="pj-spot" ref={spotRef} /></span>
    </h2>
  )
}

/* ---------- services: hover a row (or scroll to it on a phone) and he explains it ---------- */
const ICONS = {
  strategy: <><circle pathLength="1" cx="32" cy="32" r="22" /><circle pathLength="1" cx="32" cy="32" r="12" /><path pathLength="1" d="M32 32 L52 12 M45 12 H52 V19" /></>,
  identity: <><path pathLength="1" d="M32 10 C18 10 9 20 9 32 C9 44 19 54 30 54 C35 54 36 50 34 46 C32 42 35 38 40 38 H46 C51 38 55 34 55 28 C55 17 45 10 32 10 Z" /><circle pathLength="1" cx="21" cy="30" r="3.5" /><circle pathLength="1" cx="27" cy="19" r="3.5" /><circle pathLength="1" cx="39" cy="18" r="3.5" /><circle pathLength="1" cx="47" cy="27" r="3.5" /></>,
  logo: <><path pathLength="1" d="M32 54 L17 31 L25 11 H39 L47 31 Z" /><path pathLength="1" d="M32 54 V37" /><circle pathLength="1" cx="32" cy="32" r="4.5" /></>,
  packaging: <><path pathLength="1" d="M10 22 L32 12 L54 22 L32 32 Z" /><path pathLength="1" d="M10 22 V44 L32 54 V32" /><path pathLength="1" d="M54 22 V44 L32 54" /><path pathLength="1" d="M21 17 L43 27 V35" /></>,
}

export function Services({ spotRef, guide }) {
  const ref = useRef(null)
  const [on, setOn] = useState(-1)
  const last = useRef(-1)
  const pick = useCallback(i => {
    setOn(i)
    if (last.current === i) return
    last.current = i
    guide.current?.say(SERVICES[i].line, 3.4); guide.current?.nod()
  }, [guide])

  useGSAP(() => {
    if (!reducedMotion()) {
      gsap.from('.sec-name', { yPercent: 110, duration: 1.05, ease: 'power4.out', scrollTrigger: { trigger: '.sec-title', start: 'top 82%' } })
      gsap.from('.sv-row', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.sv-list', start: 'top 82%' } })
    }
    // without a mouse, the row in the middle of the screen is the one he talks about
    if (!matchMedia('(hover: hover)').matches) {
      gsap.utils.toArray('.sv-row').forEach((row, i) => ScrollTrigger.create({ trigger: row, start: 'top 58%', end: 'bottom 42%', onToggle: self => self.isActive && pick(i) }))
    }
  }, { scope: ref })

  return (
    <section className="sv" id="services" ref={ref} aria-labelledby="sv-h">
      <p className="sec-meta">Services</p>
      <SpotTitle id="sv-h" text="What I do" spotRef={spotRef} />
      <ol className="sv-list">
        {SERVICES.map((s, i) => (
          <li key={s.id} className={`sv-row${on === i ? ' on' : ''}`} onPointerEnter={e => e.pointerType === 'mouse' && pick(i)}>
            <span className="sv-n">0{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
            <svg className="sv-ic" viewBox="0 0 64 64" aria-hidden="true">{ICONS[s.id]}</svg>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ---------- contact: build a brief while he takes notes, then send it by email ---------- */
const NEED_LINES = { 'Brand strategy': 'Love a good “why”.', 'Brand identity': 'The whole look. Nice.', 'Logo design': 'A logo! My favourite.', Packaging: 'Boxes are my thing.', 'Not sure yet': 'No problem, we’ll work it out.' }
const WHEN_LINES = ['On it. Let’s move fast.', 'Plenty of time to do it well.', 'Happy to just chat.']

export function Contact({ spotRef, guide }) {
  const ref = useRef(null)
  const [needs, setNeeds] = useState([])
  const [when, setWhen] = useState('')
  const [f, setF] = useState({ name: '', email: '', idea: '' })
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)
  const typed = useRef(0)

  const toggle = n => {
    const add = !needs.includes(n)
    setNeeds(list => (list.includes(n) ? list.filter(x => x !== n) : [...list, n]))
    if (add) { guide.current?.say(NEED_LINES[n], 2.6); guide.current?.scribble() }
  }
  const choose = (w, i) => { setWhen(w); guide.current?.say(WHEN_LINES[i], 2.6); guide.current?.scribble() }
  const set = k => e => {
    setF({ ...f, [k]: e.target.value })
    const now = Date.now()
    if (now - typed.current > 700) { typed.current = now; guide.current?.scribble() }
  }
  const hello = () => { const first = f.name.trim().split(/\s+/)[0]; if (first) guide.current?.say(`Nice to meet you, ${first}!`, 2.6) }

  const send = e => {
    e.preventDefault()
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email.trim()) || !f.idea.trim()) {
      setNote('Please add your name, a working email and a line or two about your idea.')
      guide.current?.say('Just a little more, please!', 2.6)
      return
    }
    const lines = [`Hi Gnana,`, '', `What I need: ${needs.length ? needs.join(', ') : 'Not sure yet'}`, `When: ${when || 'Not sure yet'}`, '', 'The idea:', f.idea.trim(), '', f.name.trim(), f.email.trim()]
    const subject = `New brief from ${f.name.trim()}${needs.length ? `: ${needs.join(', ')}` : ''}`
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
    setNote(`Your email app should open with the brief ready to send. If it doesn’t, write to ${SITE.email}.`)
    guide.current?.cheer(); guide.current?.say('Sent! Talk soon.', 3)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(SITE.email); setCopied(true); setTimeout(() => setCopied(false), 1800); guide.current?.say('Copied!', 2) }
    catch { setNote(`Copying didn’t work here. The address is ${SITE.email}.`) }
  }

  useGSAP(() => {
    if (reducedMotion()) return
    gsap.from('.sec-name', { yPercent: 110, duration: 1.05, ease: 'power4.out', scrollTrigger: { trigger: '.sec-title', start: 'top 82%' } })
    gsap.from('.ct-form > *, .ct-sub', { y: 30, autoAlpha: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.ct-grid', start: 'top 80%' } })
    gsap.from('.ct-paper', { y: 60, rotation: 6, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.ct-grid', start: 'top 75%' } })
  }, { scope: ref })

  const dash = <span className="ct-empty">…</span>
  return (
    <section className="ct" id="contact" ref={ref} aria-labelledby="ct-h">
      <p className="sec-meta">Let’s talk</p>
      <SpotTitle id="ct-h" text="Got an idea?" spotRef={spotRef} />
      <p className="ct-sub">Put together a quick brief and I’ll reply within a day. Or just write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      <div className="ct-grid">
        <form className="ct-form" onSubmit={send} noValidate onFocus={e => e.target.matches('input, textarea') && guide.current?.peek(true)} onBlur={() => guide.current?.peek(false)}>
          <fieldset>
            <legend><b>1</b> What do you need?</legend>
            <div className="chips">{NEEDS.map(n => <button key={n} type="button" aria-pressed={needs.includes(n)} onClick={() => toggle(n)}>{n}</button>)}</div>
          </fieldset>
          <fieldset>
            <legend><b>2</b> When?</legend>
            <div className="chips" role="radiogroup" aria-label="When">{WHEN.map((w, i) => <button key={w} type="button" role="radio" aria-checked={when === w} onClick={() => choose(w, i)}>{w}</button>)}</div>
          </fieldset>
          <div className="ct-two">
            <label><span><b>3</b> Your name</span><input value={f.name} onChange={set('name')} onBlur={hello} autoComplete="name" required /></label>
            <label><span>Your email</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" inputMode="email" required /></label>
          </div>
          <label className="ct-idea"><span><b>4</b> Your idea</span><textarea rows="4" value={f.idea} onChange={set('idea')} placeholder="A sentence or two is plenty." required /></label>
          <div className="ct-actions">
            <button className="h-cta" type="submit"><span>Send the brief</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
            <button className="ct-copy" type="button" onClick={copy}>{copied ? 'Copied!' : 'Copy my email'}</button>
          </div>
          <p className="ct-note" role="status">{note}</p>
        </form>
        <aside className="ct-paper" aria-label="Your brief so far">
          <p className="ct-paper-h">Brief</p>
          <dl>
            <div><dt>From</dt><dd>{f.name.trim() || dash}</dd></div>
            <div><dt>Needs</dt><dd>{needs.length ? needs.join(', ') : dash}</dd></div>
            <div><dt>When</dt><dd>{when || dash}</dd></div>
            <div><dt>Idea</dt><dd>{f.idea.trim() || dash}</dd></div>
          </dl>
          <p className="ct-sign">taken down by Gnana</p>
        </aside>
      </div>
    </section>
  )
}

/* ---------- footer: he waves goodbye ---------- */
export function Footer({ guide }) {
  const ref = useRef(null)
  useGSAP(() => {
    ScrollTrigger.create({ trigger: ref.current, start: 'top 70%', once: true, onEnter: () => { guide.current?.say(LINES.bye, 3.2); guide.current?.wave() } })
    if (!reducedMotion()) gsap.from('.ft-word', { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: ref.current, start: 'top 85%' } })
  }, { scope: ref })
  return (
    <footer className="ft" ref={ref}>
      <div className="ft-links">
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <a href={SITE.instagram} target="_blank" rel="noreferrer">Instagram</a>
        <a href="#top">Back to top</a>
      </div>
      <p className="ft-word" aria-hidden="true">shakti<i>.</i></p>
      <p className="ft-small">© 2026 {SITE.studio}, {SITE.place}, India</p>
    </footer>
  )
}
