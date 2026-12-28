import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS, PROJECTS, img } from './data'

// The toolbox: "Pencil first. Then these." told as a scroll story. The heading sits on the page; then the screen
// holds still and each tool gets a chapter of its own, in that app's own colours: its name runs huge behind it, the
// tool itself hangs in the middle in 3D (ToolsScene, loaded only when the section is near), what he uses it for sits
// at the bottom and a piece he made with it floats at the side (click = the viewer). Scrolling spins the tool up and
// away, the colours change and the next one spins up from below. It ends with all five standing in a row.
const ToolsScene = lazy(() => import('./ToolsScene'))

const SKETCH = { src: './p8/tools/sketch-age.webp', w: 2000, h: 1430, alt: 'A sketchbook page of Age Essential logo tries in pen, with the keeper circled' }
const PIC = Object.fromEntries(PROJECTS.flatMap(p => p.images).map(im => [im.id, im]))
PIC.sketch = SKETCH
// every picture of every tool, in order, for the viewer, and where each tool's pictures start
const VIEW = { name: 'Pencil first, then these', images: TOOLS.flatMap(t => t.pics.map(id => PIC[id])) }
const FIRST = TOOLS.map((_, i) => TOOLS.slice(0, i).reduce((n, t) => n + t.pics.length, 0))

// each chapter's colours (the app's own: background, ink) and the word that runs behind it
const LOOK = {
  pencil: { bg: 'var(--paper)', fg: 'var(--ink)', word: 'Pencil' }, // the page's own colours (they follow the theme)
  ai: { bg: '#FF9A00', fg: '#2B0700', word: 'Illustrator' },
  ps: { bg: '#31A8FF', fg: '#001E36', word: 'Photoshop' },
  id: { bg: '#FF3366', fg: '#49021F', word: 'InDesign' },
  figma: { bg: '#A259FF', fg: '#1E1E1E', word: 'Figma' },
}
const N = TOOLS.length
// the story in timeline units: each chapter holds still for HOLD, then MOVEs to the next; the last one moves into the
// line-up, which holds for END
const HOLD = 1.3, MOVE = 1, END = 1, SEG = HOLD + MOVE, TOTAL = N * SEG + END
const smooth = t => t * t * (3 - 2 * t)
function where(time) {
  const i = Math.min(N - 1, Math.floor(time / SEG)), r = time - i * SEG
  const m = smooth(Math.min(1, Math.max(0, (r - HOLD) / MOVE)))
  return i === N - 1 ? { c: N - 1, fin: m } : { c: i + m, fin: 0 }
}
// a tone between two colours, for the giant word
const tone = (a, b, t) => '#' + [1, 3, 5].map(n => Math.round(parseInt(a.slice(n, n + 2), 16) * (1 - t) + parseInt(b.slice(n, n + 2), 16) * t).toString(16).padStart(2, '0')).join('')

export function Tools({ spotRef, onOpen }) {
  const ref = useRef(null), pin = useRef(null)
  const clock = useRef({ c: 0, fin: 0 })
  const [now, setNow] = useState(0)
  const [hover, setHover] = useState(false)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [small, setSmall] = useState(false)
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const el = ref.current
    const fit = () => setSmall(innerWidth < 700)
    fit(); addEventListener('resize', fit)
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 })
    a.observe(el); b.observe(pin.current)
    return () => { a.disconnect(); b.disconnect(); removeEventListener('resize', fit) }
  }, [])

  // each giant word is sized to fill the width of the screen
  useLayoutEffect(() => {
    const words = [...pin.current.querySelectorAll('.tc-word span')]
    const size = () => {
      const room = pin.current.clientWidth * (innerWidth < 700 ? 0.94 : 0.9)
      for (const w of words) { w.style.fontSize = '100px'; w.style.fontSize = `${Math.min(100 * room / w.scrollWidth, innerHeight * 0.42)}px` }
    }
    size(); document.fonts?.ready.then(size)
    addEventListener('resize', size)
    return () => removeEventListener('resize', size)
  }, [])

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    const words = q('.tc-word span'), layers = q('.tc-layer'), says = q('.tc-say > div'), cards = q('.tc-card'), fills = q('.tc-bar i b')
    const at = calm ? MOVE / 2 : 0, d = calm ? 0.01 : MOVE // reduced motion: a clean cut halfway, nothing flies
    const ink = () => getComputedStyle(ref.current).getPropertyValue('--ink').trim() // the page's ink (it follows the colour theme)
    const SHUT = 'inset(100% 0% 0% 0% round 50vw 50vw 0vw 0vw)', OPEN = 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)'
    gsap.set(layers.slice(1), { clipPath: SHUT })
    gsap.set(words.slice(1), { yPercent: 115 })
    gsap.set(says.slice(1), { autoAlpha: 0, y: 40 })
    gsap.set(cards.slice(1), { autoAlpha: 0, y: () => innerHeight * 0.7, rotation: -14 })
    gsap.set(q('.tc-end'), { autoAlpha: 0, y: 40 })
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: pin.current, start: 'top top', end: () => `+=${innerHeight * 5.6}`, pin: true, scrub: calm ? true : 0.6, invalidateOnRefresh: true },
      onUpdate() {
        const w = where(tl.time())
        clock.current = calm ? { c: Math.round(w.c), fin: Math.round(w.fin) } : w
        setNow(w.fin > 0.5 ? N : Math.round(w.c))
      },
    })
    tl.set({}, {}, TOTAL) // the timeline runs the whole length, holds included
    TOOLS.forEach((t, i) => {
      const go = i * SEG + HOLD + at, last = i === N - 1
      const next = last ? { fg: ink } : LOOK[TOOLS[i + 1].id]
      tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: SEG }, i * SEG)
      // the next colour wipes up over this one (a dome-shaped edge that flattens as it fills the screen)
      tl.fromTo(layers[i + 1], { clipPath: SHUT }, { clipPath: OPEN, duration: d, ease: 'power3.inOut', immediateRender: false }, go)
      tl.to(pin.current, { '--fg': next.fg, duration: d * 0.4 }, go + d * 0.4)
      // out: the words and the piece fly up
      tl.to(says[i], { autoAlpha: 0, y: -40, duration: d * 0.5, ease: 'power2.in' }, go)
      tl.to(cards[i], { autoAlpha: 0, y: () => -innerHeight * 0.75, rotation: 16, duration: d, ease: 'power2.in' }, go)
      if (last) {
        tl.to(q('.tc-end'), { autoAlpha: 1, y: 0, duration: d * 0.6, ease: 'power3.out' }, go + d * 0.4)
        return
      }
      // in: the next one's
      tl.to(words[i + 1], { yPercent: 0, duration: d * 0.7, ease: 'power3.out' }, go + d * 0.3)
      tl.to(says[i + 1], { autoAlpha: 1, y: 0, duration: d * 0.5, ease: 'power3.out' }, go + d * 0.5)
      tl.to(cards[i + 1], { autoAlpha: 1, y: 0, rotation: 0, duration: d * 0.85, ease: 'power3.out' }, go + d * 0.15)
    })
    // the heading above the story
    gsap.from(q('.sec-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: q('.sec-title')[0], start: 'top 82%' } })
    gsap.from(q('.tc-intro'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.tc-intro')[0], start: 'top 88%' } })
  }, { scope: ref })

  const open = i => onOpen?.(VIEW, FIRST[i])

  return (
    <section className="tc" id="tools" ref={ref} aria-labelledby="tc-h">
      <div className="tc-head">
        <div>
          <p className="sec-meta">Tools</p>
          <h2 className="sec-title" id="tc-h">
            <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
            <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
          </h2>
        </div>
        <p className="tc-intro">Every idea starts on paper. Then it moves through four apps until it is ready to print, post or put on a shelf.</p>
      </div>

      <div className="tc-pin" ref={pin}>
        {/* one layer of colour per chapter (and paper for the end), each wiping up over the last, with its word */}
        <div className="tc-layers" aria-hidden="true">
          {TOOLS.map(t => {
            const L = LOOK[t.id]
            return (
              <div key={t.id} className="tc-layer" style={{ backgroundColor: L.bg }}>
                <div className="tc-word"><span style={{ color: t.id === 'pencil' ? 'color-mix(in srgb, var(--ink) 8%, var(--paper))' : tone(L.bg, L.fg, 0.2) }}>{L.word}</span></div>
              </div>
            )
          })}
          <div className="tc-layer" style={{ backgroundColor: 'var(--paper)' }} />
        </div>

        <div className="tc-stage" data-cursor={hover ? 'view' : undefined} aria-hidden="true">
          {near && (
            <Suspense fallback={null}>
              <ToolsScene clock={clock} visible={visible} small={small} calm={calm} onHover={i => setHover(i >= 0)} onPick={i => open(i)} />
            </Suspense>
          )}
        </div>

        <div className="tc-top" aria-hidden="true">
          <span>Tools</span>
          <span className="tc-bar">{TOOLS.map(t => <i key={t.id}><b /></i>)}</span>
          <span className="tc-count">{String(Math.min(now, N - 1) + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
        </div>

        <div className="tc-cards">
          {TOOLS.map((t, i) => (
            <div key={t.id} className={`tc-card${t.pics.length > 1 ? ' is-fan' : ''}`}>
              <div className="tc-card-in" style={{ '--r': `${i % 2 ? 3 : -4}deg` }}>
                <button type="button" onClick={() => open(i)} data-cursor="view" aria-label={`${t.name}: ${t.made}. Open it larger`}>
                  {t.pics.slice(0, 3).map(id => {
                    const im = PIC[id]
                    return <img key={id} src={im.src ?? img(im.id)} alt="" width={im.w} height={im.h} loading="lazy" decoding="async" />
                  })}
                </button>
                <p className="tc-made"><small>Made with it</small>{t.made}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="tc-say">
          {TOOLS.map((t, i) => (
            <div key={t.id}>
              <span className="tc-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t.name}</h3>
              <p>{t.use}</p>
            </div>
          ))}
        </div>

        <div className="tc-end">
          <p>That’s the whole kit.</p>
          <button type="button" onClick={() => open(0)} data-cursor="view">See what it made</button>
        </div>
      </div>
    </section>
  )
}
