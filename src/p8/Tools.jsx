import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS, PROJECTS, img } from './data'

// The toolbox: "Pencil first. Then these." The page goes dark for a product-shot moment: the pencil and the four app
// icons stand in a row on a mirror floor (ToolsScene, 3D, loaded only when the section is near), and behind them the
// piece made with the tool in the spotlight fills the stage. The tools take turns in the spotlight on their own;
// pointing at one (or its name) puts it there, clicking opens its work large in the viewer.
const ToolsScene = lazy(() => import('./ToolsScene'))

const SKETCH = { src: './p8/tools/sketch-age.webp', w: 2000, h: 1430, alt: 'A sketchbook page of Age Essential logo tries in pen, with the keeper circled' }
const PIC = Object.fromEntries(PROJECTS.flatMap(p => p.images).map(im => [im.id, im]))
PIC.sketch = SKETCH
// every picture of every tool, in order, for the viewer, and where each tool's pictures start
const VIEW = { name: 'Pencil first, then these', images: TOOLS.flatMap(t => t.pics.map(id => PIC[id])) }
const FIRST = TOOLS.map((_, i) => TOOLS.slice(0, i).reduce((n, t) => n + t.pics.length, 0))
const TURN = 3.6 // seconds each tool stays in the spotlight when nobody is pointing

// headless test browsers report no mouse: ?fine turns pointing on in development, as for the cursor
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))

export function Tools({ spotRef, onOpen }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0) // whose turn it is
  const [hover, setHover] = useState(-1) // what the pointer is on
  const [near, setNear] = useState(false) // close enough to load the 3D
  const [visible, setVisible] = useState(false)
  const [small, setSmall] = useState(false)
  const calm = useRef(false)
  const shown = hover >= 0 ? hover : active
  const tool = TOOLS[shown], im = PIC[tool.pics[0]]

  useEffect(() => {
    const el = ref.current
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fit = () => setSmall(innerWidth < 700)
    fit(); addEventListener('resize', fit)
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    a.observe(el); b.observe(el)
    return () => { a.disconnect(); b.disconnect(); removeEventListener('resize', fit) }
  }, [])

  // turns in the spotlight, while the stage is on screen and nobody is pointing at anything
  useEffect(() => {
    if (!visible || hover >= 0 || calm.current) return
    const t = setTimeout(() => setActive(a => (a + 1) % TOOLS.length), TURN * 1000 + (active === 0 ? 1800 : 0))
    return () => clearTimeout(t)
  }, [visible, hover, active])

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from(q('.sec-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: q('.sec-title')[0], start: 'top 82%' } })
    gsap.from(q('.tl-intro'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.tl-intro')[0], start: 'top 88%' } })
    gsap.from(q('.tl-names li, .tl-info'), { y: 20, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: q('.tl-names')[0], start: 'top 92%' } })
  }, { scope: ref })

  const open = i => onOpen?.(VIEW, FIRST[i])
  // pointing at the 3D tools (mice only): letting go waits a moment, so crossing from one tool to the next doesn't
  // flash back to whoever's turn it is
  const letGo = useRef(0)
  const pointAt = i => {
    clearTimeout(letGo.current)
    if (!finePointer()) return
    if (i >= 0) setHover(i)
    else letGo.current = setTimeout(() => setHover(-1), 260)
  }
  useEffect(() => () => clearTimeout(letGo.current), [])
  // a name: with a mouse, pointing puts it in the spotlight and a click opens it; on a phone a tap puts it there
  const pickName = i => (finePointer() || shown === i ? open(i) : setActive(i))

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h">
      <div className="tl-head">
        <div>
          <p className="sec-meta">Tools</p>
          <h2 className="sec-title tl-title" id="tl-h">
            <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
            <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
          </h2>
        </div>
        <p className="tl-intro">Every idea starts on paper. Then it moves through four apps until it is ready to print, post or put on a shelf.</p>
      </div>

      <div className="tl-stage" data-cursor={hover >= 0 ? 'view' : undefined} aria-hidden="true">
        {near && (
          <Suspense fallback={null}>
            <ToolsScene active={shown} visible={visible} small={small} calm={calm.current}
              onHover={pointAt} onPick={i => (finePointer() || shown === i ? open(i) : setActive(i))} />
          </Suspense>
        )}
      </div>

      <div className="tl-now">
        <ol className="tl-names">
          {TOOLS.map((t, i) => (
            <li key={t.id}>
              <button type="button" className={i === shown ? 'is-on' : ''} aria-label={`${t.name}: ${t.use} Made with it: ${t.made}. Open it larger`}
                onPointerEnter={e => e.pointerType === 'mouse' && setHover(i)} onPointerLeave={e => e.pointerType === 'mouse' && setHover(-1)}
                onFocus={e => e.target.matches(':focus-visible') && setHover(i)} onBlur={() => setHover(-1)} onClick={() => pickName(i)}>
                <i>{String(i + 1).padStart(2, '0')}</i>{t.name}
                {/* how long this one has left in the spotlight */}
                {i === shown && hover < 0 && <span key={`${shown}-${visible}`} className="tl-time" style={{ animationDuration: `${TURN + (shown === 0 ? 1.8 : 0)}s`, animationPlayState: visible ? 'running' : 'paused' }} />}
              </button>
            </li>
          ))}
        </ol>
        <div className="tl-info" aria-live="polite">
          <p className="tl-use">{tool.use}</p>
          <button type="button" className="tl-see" onClick={() => open(shown)} data-cursor="view">
            <img src={im.src ?? img(im.id)} alt="" width={im.w} height={im.h} loading="lazy" decoding="async" />
            <span><small>Made with it</small>{tool.made}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
