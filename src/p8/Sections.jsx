import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SITE, NEEDS, WHEN, LINES } from './data'
import { useMagnet } from './Cursor'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// A big section title that ends in one of the guide's spots
function SpotTitle({ id, text, spotRef }) {
  return (
    <h2 className="sec-title" id={id}>
      <span className="pj-line"><span className="sec-name">{text}</span><span className="pj-spot" ref={spotRef} /></span>
    </h2>
  )
}

/* ---------- contact: build a brief while he takes notes, then send it by email ---------- */
const NEED_LINES = { 'Brand strategy': 'Love a good “why”.', 'Brand identity': 'The whole look. Nice.', 'Logo design': 'A logo! My favourite.', Packaging: 'Boxes are my thing.', 'Not sure yet': 'No problem, we’ll work it out.' }
const WHEN_LINES = ['On it. Let’s move fast.', 'Plenty of time to do it well.', 'Happy to just chat.']

export function Contact({ spotRef, guide }) {
  const ref = useRef(null), sendBtn = useRef(null)
  useMagnet(sendBtn)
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
      <p className="ct-sub">Tap a few answers and the brief writes itself. I reply within a day, usually with a question or two. Or just write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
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
            <button className="h-cta" type="submit" ref={sendBtn}><span>Send the brief</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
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
// the footer's sign-off: a snowflake that turns, and snow that falls onto "Winter" and melts (CSS only, off with reduced motion)
const YEAR = new Date().getFullYear()
const SNOW = [[4, 0, 3.6, 6], [16, 1.5, 4.2, 5], [29, 2.7, 3.8, 7], [41, 0.8, 4.6, 5], [53, 3.3, 4, 6.5], [64, 2, 3.5, 5], [76, 0.4, 4.4, 6], [88, 2.3, 3.9, 5.5], [22, 4.2, 4.8, 4.5], [70, 3.9, 4.1, 4.5]] // left %, delay, fall time, size
function Flake(props) {
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false" {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120].map(r => <path key={r} transform={`rotate(${r})`} d="M0 -10 V10 M-3.2 -7.4 L0 -4.4 L3.2 -7.4 M-3.2 7.4 L0 4.4 L3.2 7.4" />)}
      </g>
    </svg>
  )
}

export function Footer({ guide }) {
  const ref = useRef(null)
  useGSAP(() => {
    ScrollTrigger.create({ trigger: ref.current, start: 'top 70%', once: true, onEnter: () => { guide.current?.say(LINES.bye, 3.2); guide.current?.wave() } })
    if (!reducedMotion()) gsap.from('.ft-word', { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: ref.current, start: 'top 85%' } })
  }, { scope: ref })
  // the letters of the wordmark hop when the cursor runs over them
  const jump = e => { if (!reducedMotion()) gsap.fromTo(e.currentTarget, { y: 0 }, { keyframes: [{ y: '-14%', rotation: gsap.utils.random(-8, 8), duration: 0.18, ease: 'power2.out' }, { y: 0, rotation: 0, duration: 0.6, ease: 'bounce.out' }], overwrite: true }) }
  return (
    <footer className="ft" ref={ref}>
      <div className="ft-links">
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <a href={SITE.instagram} target="_blank" rel="noreferrer">Instagram</a>
        <a href="#top">Back to top</a>
      </div>
      <p className="ft-word" aria-hidden="true">{[...'shakti'].map((c, i) => <span key={i} onPointerEnter={jump}>{c}</span>)}<i onPointerEnter={jump}>.</i></p>
      <div className="ft-base">
        <p className="ft-small">© {YEAR} {SITE.studio}, {SITE.place}, India. All rights reserved.</p>
        <p className="ft-made">
          Made by{' '}
          <span className="ft-winter">
            <Flake className="ft-flake" />
            <span className="ft-w">Winter<span className="ft-snow" aria-hidden="true">{SNOW.map(([x, d, t, s], i) => <Flake key={i} style={{ '--x': `${x}%`, '--d': `${d}s`, '--t': `${t}s`, '--s': `${s}px` }} />)}</span></span>
          </span>
        </p>
      </div>
    </footer>
  )
}
