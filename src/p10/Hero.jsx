import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useFit } from './fit'
import { useMagnet } from './Cursor'
import { PROJECTS, SITE, img } from './data'

// The first poster. The black line is printed in three plates (cyan, magenta, yellow, multiplied on the orange
// paper): they come down off-register and pull into place, and they slip apart again when you scroll fast.
const WIDE = [{ t: 'Let’s build', ink: true }, { t: 'your idea.' }]
const MID = [{ t: 'Let’s', ink: true }, { t: 'build', ink: true }, { t: 'your idea.' }]
const NARROW = [{ t: 'Let’s', ink: true }, { t: 'build', ink: true }, { t: 'your' }, { t: 'idea.' }]
const PLATES = ['c', 'm', 'y']
// the three posters fanned out at the bottom: which project, which picture, how it's cropped
const FAN = [
  { p: 0, i: 0, pos: '50% 40%', href: '#work' },
  { p: 1, i: 4, pos: '50% 50%', href: '#age-essential' },
  { p: 2, i: 0, pos: '52% 50%', href: '#happy-hand' },
]

export function Bar({ children }) {
  return (
    <div className="bar">
      <a className="logo" href="#top" aria-label="Shakti Studio, back to the top">shakti<i>.</i></a>
      <span className="bar-mid">{children ?? 'Brand strategy · Identity · Logo · Packaging'}</span>
      <nav aria-label="Main"><a href="#work">Work</a><a href="#studio">Studio</a><a href="#contact">Contact</a></nav>
    </div>
  )
}

export function Plates({ text }) {
  return (
    <span className="pls">
      {PLATES.map((c, i) => (
        <span key={c} className={`pl pl-${c}`} aria-hidden={i ? true : undefined}><span className="pl-i">{text}</span></span>
      ))}
    </span>
  )
}

export function Badge({ text = 'Shakti Studio • Andhra Pradesh • ', mark = 'S.' }) {
  const r = 72, len = 2 * Math.PI * r
  return (
    <span className="badge" aria-hidden="true">
      <span className="badge-spin">
        <svg viewBox="0 0 190 190">
          <defs><path id="p10-badge" d={`M95 95 m-${r} 0 a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 -${2 * r} 0`} /></defs>
          <text textLength={len - 6} lengthAdjust="spacing"><textPath href="#p10-badge">{text.toUpperCase()}</textPath></text>
        </svg>
      </span>
      <b>{mark}</b>
    </span>
  )
}

// Scroll fast (or sweep the mouse across) and the plates of every black line in el slip out of register, then settle back.
export function useRegister(ref, deps = []) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    const els = [...el.querySelectorAll('.hl.ink')].map(l => ({
      l, c: l.querySelector('.pl-c'), m: l.querySelector('.pl-m'), y: l.querySelector('.pl-y'),
    }))
    let last = scrollY, v = 0, px = null, pv = 0, idle = false
    const onMove = e => { if (px !== null) pv += (e.clientX - px) * 0.04; px = e.clientX }
    el.addEventListener('pointermove', onMove)
    const tick = () => {
      const dy = scrollY - last; last = scrollY
      v += (dy - v) * 0.18; pv *= 0.86
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return
      if (Math.abs(v) < 0.02 && Math.abs(pv) < 0.02) { if (idle) return; idle = true } else idle = false
      for (const { l, c, m, y } of els) {
        const fs = parseFloat(l.style.fontSize) || 200, k = fs / 300
        const s = gsap.utils.clamp(-26, 26, v * 0.9) * k, h = gsap.utils.clamp(-18, 18, pv) * k
        c.style.transform = `translate(${(-h * 0.8).toFixed(2)}px, ${(-s).toFixed(2)}px)`
        m.style.transform = `translate(${h.toFixed(2)}px, ${(s * 0.55).toFixed(2)}px)`
        y.style.transform = `translate(${(h * 0.3).toFixed(2)}px, ${(s * 1.1).toFixed(2)}px)`
      }
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); el.removeEventListener('pointermove', onMove) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useNarrow(q = '(max-width: 699px)') {
  const [n, setN] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q), on = () => setN(m.matches)
    m.addEventListener('change', on); return () => m.removeEventListener('change', on)
  }, [q])
  return n
}

// phones set the headline in four lines, tablets held upright in three
export const STACK = '(max-width: 699px), (max-width: 1023px) and (max-aspect-ratio: 4/5)'

export function Hero() {
  const root = useRef(null), head = useRef(null), cta = useRef(null)
  const narrow = useNarrow(STACK), phone = useNarrow()
  const lines = phone ? NARROW : narrow ? MID : WIDE
  // on short laptop screens the headline gives the fan of posters a bit more room
  useFit(head, { maxH: () => (narrow ? 0.7 : innerHeight < 820 ? 0.56 : 0.63), deps: [narrow, phone] })
  useMagnet(cta)

  // the intro, once
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const q = gsap.utils.selector(root)
    const off = { c: [-0.07, -0.05], m: [0.06, 0.035], y: [0.025, 0.08] } // in em of each line
    const tl = gsap.timeline({ delay: 0.1 })
    tl.from(q('.bar > *'), { y: -18, autoAlpha: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, 0)
      .from(q('.rule'), { scaleX: 0, transformOrigin: '0 50%', duration: 1, ease: 'expo.inOut' }, 0)
    q('.hl.ink').forEach((l, li) => {
      const fs = parseFloat(l.style.fontSize) || 200
      PLATES.forEach((c, i) => {
        const el = l.querySelector(`.pl-${c} .pl-i`)
        tl.fromTo(el, { x: off[c][0] * fs, y: off[c][1] * fs - fs * 0.25, autoAlpha: 0 },
          { y: off[c][1] * fs, autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0.2 + li * 0.08 + i * 0.07)
          .to(el, { x: 0, y: 0, duration: 1.2, ease: 'expo.inOut' }, 0.75 + li * 0.08 + i * 0.05)
      })
    })
    tl.from(q('.hl.cr .ch'), { yPercent: 108, duration: 0.9, ease: 'expo.out', stagger: 0.04 }, 0.6)
      .from(q('.badge'), { scale: 0, rotation: -160, duration: 1.1, ease: 'back.out(1.6)' }, 1.05)
      .from(q('.fan-card'), { y: 360, rotation: i => [-30, 4, 30][i], duration: 1.2, ease: 'expo.out', stagger: 0.09 }, 0.85)
      .from(q('.hfoot > *'), { y: 26, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 1.1)
  }, { scope: root, dependencies: [narrow, phone], revertOnUpdate: true })

  useRegister(root, [narrow, phone])

  // the fan leans after the mouse
  useEffect(() => {
    const fan = root.current.querySelector('.fan')
    if (!fan || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const rx = gsap.quickTo(fan, 'rotation', { duration: 0.8, ease: 'power3' })
    const tx = gsap.quickTo(fan, 'x', { duration: 0.8, ease: 'power3' })
    const on = e => { const k = e.clientX / innerWidth - 0.5; rx(k * 3); tx(k * 26) }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [narrow])

  return (
    <section className="sheet hero" id="top" ref={root} style={{ '--bg': '#FF5A1F', '--fg': '#121212' }}>
      <Bar />
      <div className="rule" />
      <h1 className="hx" ref={head} aria-label="Let’s build your idea.">
        {lines.map(({ t, ink }, i) => (
          <span key={t} className={`hl ${ink ? 'ink' : 'cr'}`} data-fit aria-hidden="true">
            <span className="hl-t">
              {ink ? <Plates text={t} /> : [...t].map((ch, j) => <span key={j} className="ch">{ch === ' ' ? '\u00A0' : ch}</span>)}
            </span>
            {i === lines.length - 1 && <Badge />}
          </span>
        ))}
      </h1>
      <div className="hfoot">
        <p><b>{SITE.name}</b> builds brands from the first pencil line to the box on the shelf.</p>
        <span className="hcta"><a className="cta" href="#work" ref={cta} data-magnet>See the work <span aria-hidden="true">↓</span></a></span>
      </div>
      <div className="fan" aria-label="Three projects">
        {FAN.map(({ p, i, pos, href }, k) => {
          const pr = PROJECTS[p], im = pr.images[i]
          return (
            <a key={pr.id} className={`fan-card fc-${k}`} href={href} data-cursor="Look" aria-label={pr.name}>
              <span className="fan-in"><img src={img(im.id)} alt="" style={{ objectPosition: pos }} /></span>
            </a>
          )
        })}
      </div>
      <div className="shade" />
    </section>
  )
}
