import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS } from './data'

// The 3D scene (three.js) loads only when the section comes near, and stops drawing when it is off screen
const ToolsScene = lazy(() => import('./ToolsScene'))

export function Tools({ spotRef }) {
  const ref = useRef(null), stage = useRef(null)
  const [active, setActive] = useState(-1)
  const [near, setNear] = useState(false), [visible, setVisible] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting) setNear(true) }, { rootMargin: '300px 0px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from('.tl .sec-name', { yPercent: 110, duration: 1.05, ease: 'power4.out', scrollTrigger: { trigger: '.tl .sec-title', start: 'top 82%' } })
    gsap.from('.tl-list li', { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.tl-list', start: 'top 85%' } })
  }, { scope: ref })

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h">
      <p className="sec-meta">Tools</p>
      <h2 className="sec-title" id="tl-h"><span className="pj-line"><span className="sec-name">My toolbox</span><span className="pj-spot" ref={spotRef} /></span></h2>
      <div className="tl-grid">
        <ul className="tl-list">
          {TOOLS.map((t, i) => (
            <li key={t.id} className={active === i ? 'on' : ''}>
              <button type="button" onPointerEnter={e => e.pointerType === 'mouse' && setActive(i)} onPointerLeave={e => e.pointerType === 'mouse' && setActive(-1)}
                onClick={() => setActive(a => (a === i ? -1 : i))} onFocus={() => setActive(i)} onBlur={() => setActive(-1)} aria-pressed={active === i}>
                <span className="tl-dot" style={{ background: t.fg || (t.id === 'figma' ? '#A259FF' : '#FFC21A') }} aria-hidden="true" />
                <span className="tl-name">{t.name}</span>
                <span className="tl-use">{t.use}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="tl-stage" ref={stage}>
          {near && <Suspense fallback={null}><ToolsScene active={active} onHover={setActive} visible={visible} /></Suspense>}
          <p className="tl-hint" aria-hidden="true"><span className="tl-hint-d">Point at one, or drag them round</span><span className="tl-hint-t">Tap a name to spin it</span></p>
        </div>
      </div>
    </section>
  )
}
