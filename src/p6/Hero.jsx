import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { istStatus } from './data'
import { BuildChip } from './Build'

export function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <a className="logo" href="#top" aria-label="Shakti Studio, back to the top">shakti<i>.</i></a>
      <BuildChip />
      <div className="nav-links">
        <a href="#work">Work</a>
        <a href="#services">Services</a>
        <a className="nav-cta" href="#contact">Let’s talk</a>
      </div>
    </nav>
  )
}

// The first screen: their own sign-off as the headline. The full stop and the spot where he stands are part of the
// second line (anchorRef, dotRef), so he lines up with the type at every screen size.
export function Hero({ anchorRef, dotRef, intro }) {
  const root = useRef(null)
  const [status, setStatus] = useState(istStatus)
  useEffect(() => {
    const id = setInterval(() => setStatus(istStatus()), 15000)
    return () => clearInterval(id)
  }, [])

  useGSAP(() => {
    if (!intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from('.nav > *', { y: -14, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 })
    gsap.from('.h-in', { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.12, delay: 0.12 })
    gsap.from('.h-foot > *', { y: 26, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.75 })
  }, { scope: root })

  return (
    <header className="h" id="top" ref={root}>
      <Nav />
      <div className="h-main">
        <h1 className="h-title" aria-label="Let’s build your idea.">
          <span className="h-line"><span className="h-in">Let’s build</span></span>
          <span className="h-line h-line-2"><span className="h-in">your idea</span><span className="h-dot" ref={dotRef} /><span className="h-spot" ref={anchorRef} /></span>
        </h1>
      </div>
      <div className="h-foot">
        <p className="h-lede">I’m Gnana Kumar. At Shakti Studio I turn ideas into brands: the strategy, the identity, the logo and the box it comes in.</p>
        <p className="h-status"><span className="pulse" aria-hidden="true" /><span><b>{status.time}</b> in Andhra Pradesh.<br />{status.text}</span></p>
        <a className="h-cta" href="#work"><span>See the work</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></a>
      </div>
    </header>
  )
}
