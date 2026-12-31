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
const NEED_LINES = { 'Brand strategy': 'Love a good “why”.', 'Brand identity': 'The whole look. Nice.', 'Logo design': 'A logo! My favourite.', 'Packaging design': 'Boxes are my thing.', 'Not sure yet': 'No problem, we’ll work it out.' }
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
      <p className="ct-sub">Got a project in mind? Share a few details below and I’ll get back to you with any questions and a clear next step. Prefer email? Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      <div className="ct-grid">
        <form className="ct-form" onSubmit={send} noValidate onFocus={e => e.target.matches('input, textarea') && guide.current?.peek(true)} onBlur={() => guide.current?.peek(false)}>
          <fieldset>
            <legend><b>01</b> — What are you looking for?</legend>
            <div className="chips">{NEEDS.map(n => <button key={n} type="button" aria-pressed={needs.includes(n)} onClick={() => toggle(n)}>{n}</button>)}</div>
          </fieldset>
          <fieldset>
            <legend><b>02</b> — When are you hoping to start?</legend>
            <div className="chips" role="radiogroup" aria-label="When are you hoping to start?">{WHEN.map((w, i) => <button key={w} type="button" role="radio" aria-checked={when === w} onClick={() => choose(w, i)}>{w}</button>)}</div>
          </fieldset>
          <div className="ct-two">
            <label><span><b>03</b> — Your name</span><input value={f.name} onChange={set('name')} onBlur={hello} autoComplete="name" required /></label>
            <label><span>Your email address</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" inputMode="email" required /></label>
          </div>
          <label className="ct-idea"><span><b>04</b> — Tell me about your project</span><textarea rows="4" value={f.idea} onChange={set('idea')} placeholder="Tell me a little about what you’re building, who it’s for and what you’d like help with." required /></label>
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
// the footer's sign-off: "Made by Winter" with a turning snowflake after it, and snow that falls onto "Winter" and melts (CSS only, off with reduced motion)
const YEAR = new Date().getFullYear()
const SNOW = [[4, 0, 3.6, 5, 'dot'], [16, 1.5, 4.2, 10, 'ice'], [29, 2.7, 3.8, 6, 'dot'], [41, 0.8, 4.6, 9, 'ice'], [53, 3.3, 4, 4.5, 'dot'], [64, 2, 3.5, 11, 'ice'], [76, 0.4, 4.4, 5.5, 'dot'], [88, 2.3, 3.9, 9, 'ice'], [22, 4.2, 4.8, 4, 'dot'], [70, 3.9, 4.1, 5, 'dot']] // left %, delay, fall time, size, kind
// one arm of the crystal, pointing up: a spine, two pairs of branches, a little pair near the middle and a diamond tip
const ARM = 'M0 -7 V-42 M0 -12 L-4.5 -16.5 M0 -12 L4.5 -16.5 M0 -20 L-10 -29 M0 -20 L10 -29 M0 -31 L-7 -37.5 M0 -31 L7 -37.5'
const TIP = 'M0 -40 L-3.6 -44.5 L0 -49 L3.6 -44.5 Z'
const HEX = r => Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 90) * Math.PI / 180; return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}` }).join(' ') + ' Z'
const SIX = [0, 60, 120, 180, 240, 300]
// the big snowflake: an ice crystal in bluish white, a blue rim so it shows on the paper, white light along the spines
function Crystal(props) {
  return (
    <svg viewBox="-52 -52 104 104" aria-hidden="true" focusable="false" {...props}>
      <defs>
        <radialGradient id="ft-ice" cx="0" cy="0" r="50" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#E6F0FF" /><stop offset="1" stopColor="#B9D2F6" />
        </radialGradient>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        <g fill="#7C9FDB" stroke="#7C9FDB" strokeWidth="7.6">{SIX.map(r => <g key={r} transform={`rotate(${r})`}><path d={ARM} fill="none" /><path d={TIP} strokeWidth="4" /></g>)}<path d={HEX(9)} strokeWidth="5" /></g>
        <g fill="url(#ft-ice)" stroke="url(#ft-ice)" strokeWidth="4.2">{SIX.map(r => <g key={r} transform={`rotate(${r})`}><path d={ARM} fill="none" /><path d={TIP} strokeWidth="1.2" /></g>)}<path d={HEX(9)} strokeWidth="1.5" /></g>
        <g fill="none" stroke="#FFFFFF" strokeWidth="1.3" opacity=".95">{SIX.map(r => <path key={r} transform={`rotate(${r})`} d="M0 -10 V-38" />)}</g>
        <path d={HEX(4.2)} fill="#FFFFFF" stroke="#A8C4F0" strokeWidth="1.4" />
      </g>
    </svg>
  )
}
// a falling crystal: the same idea, simpler so it reads at a few pixels
function Mini(props) {
  return (
    <svg viewBox="-13 -13 26 26" aria-hidden="true" focusable="false" {...props}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[['#8AABE3', 4.2], ['#F4F8FF', 2]].map(([c, w]) => <g key={c} stroke={c} strokeWidth={w}>{[0, 60, 120].map(r => <path key={r} transform={`rotate(${r})`} d="M0 -10 V10 M-3.4 -7.6 L0 -4.6 L3.4 -7.6 M-3.4 7.6 L0 4.6 L3.4 7.6" />)}</g>)}
      </g>
    </svg>
  )
}

export function Footer({ guide }) {
  const ref = useRef(null)
  useGSAP(() => {
    ScrollTrigger.create({ trigger: ref.current, start: 'top 70%', once: true, onEnter: () => { ref.current?.classList.add('ft-on'); guide.current?.say(LINES.bye, 3.2); guide.current?.wave() } }) // ft-on: the drift starts to build once you get here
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
            <span className="ft-w">Winter<span className="ft-snow" aria-hidden="true">{SNOW.map(([x, d, t, s, k], i) => {
              const style = { '--x': `${x}%`, '--d': `${d}s`, '--t': `${t}s`, '--s': `${s}px` }
              return k === 'ice' ? <Mini key={i} className="ft-fl" style={style} /> : <i key={i} className="ft-fl ft-dot" style={style} />
            })}</span>
              {/* the underline, and the little drift that collects on it */}
              <svg className="ft-drift" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <defs><linearGradient id="ft-drift-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D9E6FC" /></linearGradient></defs>
                <path d="M0 10 C4 8.6 7 6.4 12 6.8 C17 7.2 19 4.4 25 4.6 C31 4.8 33 7 38 6.6 C44 6.2 46 2.8 53 3.2 C60 3.6 61 6.6 67 6.2 C73 5.8 75 3.8 81 4.4 C87 5 90 7.6 95 8 C97.5 8.2 99 9 100 10 Z" fill="url(#ft-drift-g)" />
              </svg>
              <i className="ft-line" />
            </span>
            <Crystal className="ft-flake" />
          </span>
        </p>
      </div>
    </footer>
  )
}
