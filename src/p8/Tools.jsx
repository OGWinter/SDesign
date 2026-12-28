import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS, PROJECTS, img } from './data'

// The toolbox: "Pencil first. Then these." A swatch fan, the kind every print designer keeps on the desk: one card
// per tool, in the order he reaches for them, pinned together by a brass rivet. It comes in closed and fans open,
// pencil in front. Pointing at a card (or tapping it on a phone) pulls it up out of the fan and its colour chip turns
// into the piece he made with that tool; clicking it opens the piece large in the viewer.

const SKETCH = { src: './p8/tools/sketch-age.webp', w: 2000, h: 1430, alt: 'A sketchbook page of Age Essential logo tries in pen, with the keeper circled' }
const PIC = Object.fromEntries(PROJECTS.flatMap(p => p.images).map(im => [im.id, im]))
PIC.sketch = SKETCH
// every picture of every card, in order, for the viewer, and where each tool's pictures start
const VIEW = { name: 'Pencil first, then these', images: TOOLS.flatMap(t => t.pics.map(id => PIC[id])) }
const FIRST = TOOLS.map((_, i) => TOOLS.slice(0, i).reduce((n, t) => n + t.pics.length, 0))

// each card's colour chip (app colours), how its piece sits in the chip, and its angle in the open fan (wide
// screens, and the narrower spread on phones); the fan comes in closed at CLOSED
const CHIP = {
  pencil: { bg: '#FF6421', pos: '100% 50%', back: '#FBF8F1' }, // the sketch page is see-through: give it its paper
  ai: { bg: '#330000', fg: '#FF9A00', ab: 'Ai', fit: 'contain', back: '#A30545', zoom: 2.4 }, // the whole slide, zoomed in on the logo
  ps: { bg: '#001E36', fg: '#31A8FF', ab: 'Ps', pos: '50% 45%' },
  id: { bg: '#49021F', fg: '#FF3366', ab: 'Id', pos: '84% 50%' },
  figma: { bg: '#1E1E1E', pos: '50% 40%' },
}
const ANGLE = [14, -2, -18, -34, -50]
const ANGLE_S = [10, -1, -12, -23, -34]
const CLOSED = 17

const PENCIL = (
  <g transform="rotate(-42 50 50) translate(50 50) scale(1.22) translate(-50 -50)">
    <rect x="21" y="43" width="10" height="14" rx="3.5" fill="#F7A6B2" />
    <rect x="29" y="43" width="7" height="14" fill="#E9E3D8" />
    <path d="M31.5 43 V57 M33.5 43 V57" stroke="#B9B2A5" strokeWidth="1" />
    <rect x="36" y="43" width="29" height="14" fill="#17161A" />
    <path d="M36 47.7 H65 M36 52.3 H65" stroke="#2E2D33" strokeWidth="1.2" />
    <path d="M65 43 L79 50 L65 57 Z" fill="#F4D4A2" />
    <path d="M74.2 47.6 L79 50 L74.2 52.4 Z" fill="#17161A" />
  </g>
)
const FIGMA = (
  <g transform="translate(31 21.5) scale(1)">
    <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
    <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
    <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
    <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
    <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
  </g>
)

// the colour chip: the app's colour with its mark, and the piece made with it waiting underneath
function Chip({ t }) {
  const c = CHIP[t.id], im = PIC[t.pics[0]]
  return (
    <span className="sw-chip" style={{ background: c.bg }}>
      {c.ab ? <b className="sw-ab" style={{ color: c.fg }}>{c.ab}</b>
        : <svg className="sw-mark" viewBox="0 0 100 100" aria-hidden="true">{t.id === 'pencil' ? PENCIL : FIGMA}</svg>}
      <img className="sw-img" src={im.src ?? img(im.id)} alt="" width={im.w} height={im.h} loading="lazy" decoding="async"
        style={{ objectFit: c.fit ?? 'cover', objectPosition: c.pos ?? '50% 50%', background: c.back, '--z': c.zoom }} />
    </span>
  )
}

// headless test browsers report no mouse: ?fine turns pointing on in development, as for the cursor
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))

export function Tools({ spotRef, onOpen }) {
  const ref = useRef(null)
  const [on, setOn] = useState(null) // the card pulled out of the fan

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // the fan simply shows, open

    gsap.from(q('.sec-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: q('.sec-title')[0], start: 'top 82%' } })
    gsap.from(q('.tl-intro, .fan-hint'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: q('.tl-intro')[0], start: 'top 88%' } })

    // the closed swatch book rises into place, the rivet presses in, then the cards swing open one after another
    // (each card's --o goes from closed to open; the angles themselves stay in the CSS, so they follow the screen)
    const cards = q('.sw')
    gsap.timeline({
      scrollTrigger: { trigger: q('.fan')[0], start: 'top 78%' },
      onComplete: () => { if (!finePointer()) setOn(o => o ?? 0) }, // on a phone, pull the pencil card out to show what a tap does
    })
      .from(q('.fan-pin'), { y: 90, rotation: 8, autoAlpha: 0, duration: 0.9, ease: 'power3.out' }, 0)
      .from(q('.fan-rivet'), { scale: 0, duration: 0.5, ease: 'back.out(2.6)' }, 0.45)
      .fromTo(cards, { '--o': 0 }, { '--o': 1, duration: 1.15, ease: 'back.out(1.35)', stagger: 0.075 }, 0.6)
      .from(q('.fan-cap'), { y: 14, autoAlpha: 0, duration: 0.6, ease: 'power3.out' }, 1.1)
  }, { scope: ref })

  const pick = i => (finePointer() || on === i ? onOpen?.(VIEW, FIRST[i]) : setOn(i))
  const shown = TOOLS[on ?? 0], shownAt = on ?? 0

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h">
      <div className="tl-head">
        <p className="sec-meta">Tools</p>
        <h2 className="sec-title tl-title" id="tl-h">
          <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
          <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
        </h2>
        <p className="tl-intro">Every idea starts on paper. Then it moves through four apps until it is ready to print, post or put on a shelf.</p>
        <p className="fan-hint" aria-hidden="true">
          <span className="fan-hint-m">Point at a card to pull it out.</span><span className="fan-hint-t">Tap a card to pull it out.</span>
          <svg viewBox="0 0 120 50"><path d="M4 12 C 40 4, 80 10, 108 36 M92 34 L109 37 L106 20" /></svg>
        </p>
      </div>

      <div className="fan" onPointerLeave={e => e.pointerType === 'mouse' && setOn(null)}>
        <div className="fan-pin">
          {TOOLS.map((t, i) => (
            <div key={t.id} className={`sw sw-${t.id}${on === i ? ' is-on' : ''}`}
              style={{ '--a': `${ANGLE[i]}deg`, '--as': `${ANGLE_S[i]}deg`, '--c': `${CLOSED}deg`, zIndex: on === i ? 9 : TOOLS.length - i }}
              onPointerEnter={e => e.pointerType === 'mouse' && setOn(i)}>
              <button type="button" className="sw-card" data-cursor="view" aria-label={`${t.name}: ${t.use} Made with it: ${t.made}. Open it larger`}
                onFocus={e => e.target.matches(':focus-visible') && setOn(i)} onClick={() => pick(i)}>
                <Chip t={t} />
                <span className="sw-lab">
                  <small>SHAKTI</small>
                  <strong><i>{String(i + 1).padStart(2, '0')}</i>{t.name}</strong>
                  <span className="sw-use">{t.use}</span>
                  <em>{t.made}</em>
                </span>
                <span className="sw-hole" />
              </button>
            </div>
          ))}
          <span className="fan-rivet" aria-hidden="true" />
        </div>
      </div>

      {/* phones: the cards are too narrow for everything, so what the pulled-out card was used for sits under the fan */}
      <div className="fan-cap" aria-hidden="true">
        <p><i>{String(shownAt + 1).padStart(2, '0')}</i><b>{shown.name}</b><span>{shown.made}</span></p>
        <button type="button" tabIndex={-1} onClick={() => onOpen?.(VIEW, FIRST[shownAt])}>See {shown.made.split(' · ')[0]}</button>
      </div>
    </section>
  )
}
