import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { istStatus, SERVICES } from './data'
import { useMagnet } from './Cursor'

export function Nav() {
  const cta = useRef(null)
  useMagnet(cta, 0.3, 50)
  return (
    <nav className="nav" aria-label="Main">
      <a className="logo" href="#top" aria-label="Shakti Studio, back to the top">shakti<i>.</i></a>
      <div className="nav-links">
        <a href="#work">Work</a>
        <a href="#process">What I do</a>
        <a href="#tools">Tools</a>
        <a className="nav-cta" href="#contact" ref={cta}>Let’s talk</a>
      </div>
    </nav>
  )
}

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

// The first screen: their own sign-off as the headline, and the way he works in two seconds. Type guides draw across
// the page, "idea" is first scribbled by hand, gets selected like in Illustrator, is turned into outlines and lands as
// bold type. The full stop and the spot where he stands are part of the second line (anchorRef, dotRef), so he lines
// up with the type at every screen size.
export function Hero({ anchorRef, dotRef, intro }) {
  const root = useRef(null), cta = useRef(null), marq = useRef(null)
  const [status, setStatus] = useState(istStatus)
  useEffect(() => {
    const id = setInterval(() => setStatus(istStatus()), 15000)
    return () => clearInterval(id)
  }, [])
  useMagnet(cta)

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    // the services strip: drifts on its own and speeds up with the scroll
    // two identical halves, each wider than any screen (the words repeat inside a half), so sliding one half's width
    // and jumping back is seamless; the speed stays about 32 px a second whatever the width
    const drift = gsap.to(marq.current, { xPercent: -50, repeat: -1, duration: Math.max(20, marq.current.scrollWidth / 2 / 32), ease: 'none', paused: reduced })
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom top',
      onUpdate: s => { if (!reduced) gsap.to(drift, { timeScale: 1 + Math.min(5, Math.abs(s.getVelocity()) / 260), duration: 0.2, overwrite: true, onComplete: () => gsap.to(drift, { timeScale: 1, duration: 0.8 }) }) },
    })
    if (!intro || reduced) return () => st.kill()

    gsap.set(q('.h-bold'), { autoAlpha: 0 })
    const tl = gsap.timeline({ delay: 0.1 })
      .from(q('.nav > *'), { y: -14, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0)
      .from(q('.h-rule'), { scaleX: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.07 }, 0)
      .from(q('.h-in'), { yPercent: 112, duration: 1.05, ease: 'power4.out', stagger: 0.12 }, 0.1)
      // scribbled by hand
      .fromTo(q('.h-sketch'), { autoAlpha: 1, clipPath: 'inset(-20% 100% -40% 0)' }, { clipPath: 'inset(-20% 0% -40% 0)', duration: 0.75, ease: 'power1.inOut' }, 0.45)
      .fromTo(q('.h-scrib path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, 1.05)
      // selected, like in Illustrator
      .fromTo(q('.h-sel'), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, 1.35)
      .from(q('.h-sel i'), { scale: 0, duration: 0.25, ease: 'back.out(3)', stagger: 0.025 }, 1.4)
      .fromTo(q('.h-tag'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 1.6)
      // ...and turned into outlines: the sketch gives way to the bold word
      .to(q('.h-sketch'), { autoAlpha: 0, scale: 0.94, duration: 0.25, ease: 'power2.in' }, 2.05)
      .fromTo(q('.h-bold'), { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'back.out(2.2)' }, 2.12)
      .to(q('.h-sel, .h-tag'), { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 2.55)
      .to(q('.h-rule'), { opacity: 0.45, duration: 0.8 }, 2.55)
      .from(q('.h-foot > *, .h-marq'), { y: 26, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09 }, 0.8)
    return () => { st.kill(); tl.kill() }
  }, { scope: root })

  return (
    <header className="h" id="top" ref={root}>
      <Nav />
      <div className="h-main">
        <h1 className="h-title" aria-label="Let’s build your idea.">
          <span className="h-line" aria-hidden="true">
            <i className="h-rule h-rule-cap" /><i className="h-rule h-rule-base" />
            <span className="h-mask"><span className="h-in">Let’s build</span></span>
          </span>
          <span className="h-line h-line-2" aria-hidden="true">
            <i className="h-rule h-rule-cap" /><i className="h-rule h-rule-base" />
            <span className="h-mask"><span className="h-in">your</span></span>{' '}
            <span className="h-word">
              <span className="h-bold">idea</span>
              <span className="h-sketch">idea<svg className="h-scrib" viewBox="0 0 100 12"><path pathLength="1" d="M2 7 C 20 3, 40 10, 60 5 S 90 4, 98 8" /></svg></span>
              <span className="h-sel">
                {HANDLES.map(h => <i key={h} className={`h-hd h-hd-${h}`} />)}
                <b className="h-tag">Type › Create Outlines</b>
              </span>
            </span>
            <span className="h-dot" ref={dotRef} /><span className="h-spot" ref={anchorRef} />
          </span>
        </h1>
      </div>
      <div className="h-foot">
        <p className="h-lede">I’m Gnana Kumar, brand designer at Shakti Studio. I take ideas from the first sketch to the shelf: the strategy, the identity, the logo and the box it comes in.</p>
        <p className="h-status"><span className="pulse" aria-hidden="true" /><span><b>{status.time}</b> in Andhra Pradesh.<br />{status.text}</span></p>
        <a className="h-cta" href="#work" ref={cta}><span>See the work</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></a>
      </div>
      <div className="h-marq" aria-hidden="true">
        <div className="h-marq-in" ref={marq}>
          {[0, 1].map(k => (
            <span key={k} className="h-marq-set">
              {[0, 1, 2, 3].flatMap(r => SERVICES.map(s => ({ ...s, key: `${r}-${s.id}` }))).map(s => <span key={s.key} className="h-marq-item">{s.name}<svg viewBox="-10 -10 20 20"><path d="M0 -9Q0 0 9 0Q0 0 0 9Q0 0 -9 0Q0 0 0 -9Z" /></svg></span>)}
            </span>
          ))}
        </div>
      </div>
    </header>
  )
}
