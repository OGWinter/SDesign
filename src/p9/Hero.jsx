import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SERVICES } from './data'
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
        <a href="#about">About</a>
        <a className="nav-cta" href="#contact" ref={cta}>Let’s talk</a>
      </div>
    </nav>
  )
}

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

// The first screen: their own line as the headline (Let’s turn your idea into a brand., 2 Jan 2027), acted out in three
// seconds. Type guides draw across the page, the letters of "turn" turn over into place, "idea" is first scribbled by
// hand, gets selected like in Illustrator, is turned into outlines and lands as bold type, and then "brand" goes from a
// keyline to solid ink and is underlined by hand. The full stop and the spot where he stands are part of the second line (anchorRef, dotRef), so he lines
// up with the type at every screen size.
export function Hero({ anchorRef, dotRef, intro }) {
  const root = useRef(null), cta = useRef(null), marq = useRef(null)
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
      .fromTo(q('.h-scrib path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.4, ease: 'power2.out' }, 1.05)
      // selected, like in Illustrator
      .fromTo(q('.h-sel'), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, 1.35)
      .from(q('.h-sel i'), { scale: 0, duration: 0.25, ease: 'back.out(3)', stagger: 0.025 }, 1.4)
      .fromTo(q('.h-tag'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 1.6)
      // ...and turned into outlines: the sketch gives way to the bold word
      .to(q('.h-sketch'), { autoAlpha: 0, scale: 0.94, duration: 0.25, ease: 'power2.in' }, 2.05)
      .fromTo(q('.h-bold'), { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'back.out(2.2)' }, 2.12)
      .to(q('.h-sel, .h-tag'), { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 2.55)
      .to(q('.h-rule'), { opacity: 0.45, duration: 0.8 }, 2.55)
      // "turn": each letter turns over into place
      .fromTo(q('.h-tc'), { rotationX: -100, opacity: 0, transformPerspective: 600 }, { rotationX: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.08 }, 0.3)
      // "brand": drawn first as a keyline, then filled with ink once the idea is outlined, and underlined by hand
      .fromTo(q('.h-bf'), { clipPath: 'inset(-20% 100% -30% 0%)' }, { clipPath: 'inset(-20% -12% -30% 0%)', duration: 0.65, ease: 'power2.inOut', clearProps: 'clipPath' }, 2.5)
      .fromTo(q('.h-brand'), { scale: 1 }, { scale: 1.04, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 }, 3.05)
      .fromTo(q('.h-swash path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.55, ease: 'power2.out' }, 3.1)
      .from(q('.h-foot > *, .h-marq'), { y: 26, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09 }, 0.8)
    return () => { st.kill(); tl.kill() }
  }, { scope: root })

  return (
    <header className="h" id="top" ref={root}>
      <Nav />
      <div className="h-main">
        <h1 className="h-title" aria-label="Let’s turn your idea into a brand.">
          <span className="h-line" aria-hidden="true">
            <i className="h-rule h-rule-cap" /><i className="h-rule h-rule-base" />
            <span className="h-mask"><span className="h-in">Let’s</span></span>{' '}
            <span className="h-turn">{[...'turn'].map((c, k) => <span key={k} className="h-tc">{c}</span>)}</span>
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
          </span>
          <span className="h-line h-line-3" aria-hidden="true">
            <i className="h-rule h-rule-cap" /><i className="h-rule h-rule-base" />
            <i className="h-rule h-rule-cap h-rule-4" /><i className="h-rule h-rule-base h-rule-4" />
            <span className="h-mask h-into"><span className="h-in">into a</span></span>{' '}
            <span className="h-brand">
              <span className="h-mask"><span className="h-in"><span className="h-bk">brand</span><span className="h-bf">brand</span></span></span>
              <svg className="h-swash" viewBox="0 0 100 16"><path pathLength="1" d="M3 9 C 24 5, 50 11, 74 6 S 94 3, 98 5 M 60 13 C 72 11, 84 10, 93 10" /></svg>
            </span>
            <span className="h-dot" ref={dotRef} /><span className="h-spot" ref={anchorRef} />
          </span>
        </h1>
      </div>
      <div className="h-foot">
        <p className="h-lede">I’m Gnana Kumar, an independent brand designer behind Shakti Studio. I help founders turn early ideas into clear, distinctive brands — from the first strategic questions to the identity and packaging that bring them into the world.</p>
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
