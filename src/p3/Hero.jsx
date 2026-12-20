import { useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { createSequence } from './sequence'
import { FRAMES, STORY } from './data'

// Where each caption sits on the scroll timeline (0..1), matched to the fold stages rendered in Blender.
const SPANS = [[0.14, 0.33], [0.35, 0.51], [0.53, 0.67], [0.69, 0.84]]

export default function Hero({ ready, onFrames }) {
  const root = useRef(null), cv = useRef(null), seq = useRef(null)

  useGSAP(() => {
    const s = createSequence(cv.current, { onProgress: onFrames })
    seq.current = s
    // a little pointer parallax so the opening frame feels alive before you scroll (fine pointers only)
    gsap.set(cv.current, { scale: 1.03 })
    let offPointer = () => {}
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const xTo = gsap.quickTo(cv.current, 'x', { duration: 1.2, ease: 'power3' }), yTo = gsap.quickTo(cv.current, 'y', { duration: 1.2, ease: 'power3' })
      const mv = e => { xTo((e.clientX / innerWidth - 0.5) * -24); yTo((e.clientY / innerHeight - 0.5) * -16) }
      addEventListener('pointermove', mv); offPointer = () => removeEventListener('pointermove', mv)
    }
    const ro = new ResizeObserver(() => s.resize()); ro.observe(cv.current)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const proxy = { f: 0 }
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: () => '+=' + innerHeight * 3.4, pin: true, scrub: 0.9, invalidateOnRefresh: true }
      })
      tl.to(proxy, { f: FRAMES - 1, duration: 1, ease: 'none', onUpdate: () => s.draw(Math.round(proxy.f)) }, 0)
      tl.to('.hero-hint', { autoAlpha: 0, duration: 0.03 }, 0.01)
      tl.to('.hero-intro', { autoAlpha: 0, y: -90, duration: 0.08, ease: 'power2.in' }, 0.05)
      tl.fromTo('.rail', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.1)
      tl.fromTo('.rail-fill', { scaleX: 0 }, { scaleX: 1, duration: 0.74, ease: 'none' }, 0.12)
      SPANS.forEach(([a, b], i) => {
        tl.fromTo(`.cap-${i}`, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.045 }, a)
          .to(`.cap-${i}`, { autoAlpha: 0, y: -50, duration: 0.04, ease: 'power2.in' }, b - 0.04)
          .to(`.rail-step-${i}`, { color: '#251FB3', duration: 0.02 }, a)
      })
      tl.to('.rail', { autoAlpha: 0, duration: 0.04 }, 0.86)
      tl.fromTo('.hero-final .fx', { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, stagger: 0.012, duration: 0.06 }, 0.87)
      tl.to({}, { duration: 0.1 })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      s.draw(FRAMES - 1)
      gsap.set('.hero-intro, .hero-hint', { autoAlpha: 0 }); gsap.set('.hero-final .fx', { autoAlpha: 1 })
    })
    return () => { ro.disconnect(); s.destroy(); offPointer() }
  }, { scope: root })

  // Opening reveal once the loader lifts
  useGSAP(() => {
    if (!ready) return
    const split = SplitText.create('.hero-intro h1', { type: 'lines', mask: 'lines', linesClass: 'ln' })
    gsap.timeline({ delay: 0.15 })
      .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.09, ease: 'expo.out' })
      .from('.hero-intro .fade', { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.35)
      .from('.hero-hint', { autoAlpha: 0, duration: 0.8 }, 0.8)
      .from(cv.current, { scale: 1.1, duration: 2.2, ease: 'expo.out' }, 0)
  }, { scope: root, dependencies: [ready] })

  return (
    <section id="top" className="hero" ref={root} aria-label="Introduction">
      <canvas ref={cv} className="hero-cv" role="img" aria-label="A flat printed dieline folds itself into a blue Shakti Studio box and lands on a studio floor." />
      <div className="hero-fade" />
      <div className="hero-intro wrap">
        <p className="eyebrow mono fade">Brand &amp; packaging design · Andhra Pradesh</p>
        <h1>Every brand starts as a <em>flat idea.</em></h1>
        <p className="hero-sub fade">I’m Gnana Kumar. I take ideas from strategy to shelf, giving them a structure, a face and a pack people want to pick up.</p>
      </div>
      <div className="hero-hint mono"><span className="hint-line" />Scroll to fold it</div>
      <div className="caps wrap" aria-hidden="true">
        {STORY.map((c, i) => (
          <div key={c.n} className={`cap cap-${i}`}><span className="mono">{c.n} — {c.name}</span><p>{c.line}</p></div>
        ))}
      </div>
      <div className="rail wrap" aria-hidden="true">
        <div className="rail-track"><i className="rail-fill" /></div>
        <ol>{STORY.map((c, i) => <li key={c.n} className={`rail-step-${i}`}><span className="mono">{c.n}</span>{c.name}</li>)}</ol>
      </div>
      <div className="hero-final wrap">
        <p className="eyebrow mono fx">From idea to shelf</p>
        <h2 className="fx">Brands people <em>remember.</em></h2>
        <div className="hero-cta fx">
          <a className="btn" href="#work">See the work <span aria-hidden="true">↓</span></a>
          <a className="btn ghost" href="#contact">Start a project</a>
        </div>
      </div>
    </section>
  )
}
