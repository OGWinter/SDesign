import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS, PROJECTS, img } from './data'

// The toolbox: "Pencil first. Then these." One rubber stamp per tool, inked onto the paper in the order he reaches for
// them. Coming into view a wooden stamp thuds each one down in turn (a squash, a few ink specks) and lifts away.
// Pointing at a stamp (or tapping it on a phone) slides out a print of the piece he made with that tool, the ink
// sitting over its corner like an approval stamp; clicking it opens the piece large in the viewer.

const SKETCH = { src: './p8/tools/sketch-age.webp', w: 2000, h: 1430, alt: 'A sketchbook page of Age Essential logo tries in pen, with the keeper circled' }
const PIC = Object.fromEntries(PROJECTS.flatMap(p => p.images).map(im => [im.id, im]))
PIC.sketch = SKETCH
// every picture of every stamp, in order, for the viewer, and where each tool's pictures start
const VIEW = { name: 'Pencil first, then these', images: TOOLS.flatMap(t => t.pics.map(id => PIC[id])) }
const FIRST = TOOLS.map((_, i) => TOOLS.slice(0, i).reduce((n, t) => n + t.pics.length, 0))

const ORANGE = '#FF6421', BLUE = '#251FB3', INK = '#17161A'

// text round a circle of radius r, starting at the left and running over the top, stretched to go all the way round
function Ring({ id, r, size, children }) {
  return (
    <>
      <defs><path id={id} d={`M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0`} /></defs>
      <text fontSize={size} fontWeight="800" letterSpacing="2"><textPath href={`#${id}`} textLength={2 * Math.PI * r * 0.985} lengthAdjust="spacing">{children}</textPath></text>
    </>
  )
}

// a few ink specks flicked off round the edge when the stamp lands (fixed spots, so every visit looks the same)
const Specks = ({ dots }) => <g className="st-specks">{dots.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} />)}</g>

// The five stamps, drawn as their impressions. w is the drawing's width in its own units (all share one scale), so
// the stamps keep their sizes relative to each other; ink is the stamp's colour.
const STAMP = {
  pencil: {
    ink: ORANGE, w: 270, box: '-135 -135 270 270',
    art: (
      <>
        <circle r="128" fill="none" strokeWidth="7" />
        <circle r="92" fill="none" strokeWidth="3" />
        <Ring id="p8-st-r-pencil" r={104} size={19}>PENCIL &amp; PAPER · WHERE EVERY IDEA STARTS ·</Ring>
        <g transform="translate(0 -14) rotate(-35)" fill="none" strokeWidth="6" strokeLinejoin="round">
          <path d="M-46 -10 H22 L46 0 L22 10 H-46 Z M-32 -10 V10 M22 -10 V10" />
          <path d="M38 -3.4 L46 0 L38 3.4 Z" className="st-fill" />
        </g>
        <text y="58" textAnchor="middle" fontSize="34" fontWeight="800">HB</text>
        <Specks dots={[[-140, -40, 2.4], [126, 70, 1.8], [-96, 118, 1.4], [139, -18, 1.2]]} />
      </>
    ),
  },
  ai: {
    ink: BLUE, w: 250, box: '0 0 250 250',
    art: (
      <>
        <rect x="5" y="5" width="240" height="240" rx="34" fill="none" strokeWidth="7" />
        <rect x="22" y="22" width="206" height="206" rx="22" fill="none" strokeWidth="2.5" />
        <text x="125" y="62" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2.2">LOGOS · MARKS · DIELINES</text>
        <text x="125" y="146" textAnchor="middle" fontSize="112" fontWeight="800" letterSpacing="-6">Ai</text>
        <text x="125" y="190" textAnchor="middle" fontSize="17" fontWeight="800" letterSpacing="5">ILLUSTRATOR</text>
        <Specks dots={[[-6, 200, 2], [254, 40, 1.6], [190, 258, 1.3], [60, -7, 1.2]]} />
      </>
    ),
  },
  ps: {
    ink: INK, w: 260, box: '-130 -130 260 260',
    art: (
      <>
        <circle r="124" fill="none" strokeWidth="3" strokeDasharray="2 7" />
        <circle r="110" fill="none" strokeWidth="7" />
        <Ring id="p8-st-r-ps" r={86} size={18}>PHOTOSHOP · MOCKUPS · RETOUCHING ·</Ring>
        <text y="30" textAnchor="middle" fontSize="84" fontWeight="800" letterSpacing="-4">Ps</text>
        <Specks dots={[[118, -76, 2.2], [-131, 40, 1.5], [40, 132, 1.3], [-70, -122, 1.1]]} />
      </>
    ),
  },
  id: {
    ink: ORANGE, w: 300, box: '0 0 300 190',
    art: (
      <>
        <path d="M18 6 H282 A12 12 0 0 0 294 18 V172 A12 12 0 0 0 282 184 H18 A12 12 0 0 0 6 172 V18 A12 12 0 0 0 18 6 Z" fill="none" strokeWidth="6" />
        <path d="M24 60 H276 M24 140 H276" strokeWidth="2.5" />
        <text x="150" y="44" textAnchor="middle" fontSize="16" fontWeight="800" letterSpacing="5">INDESIGN</text>
        <text x="150" y="124" textAnchor="middle" fontSize="72" fontWeight="800" letterSpacing="-3">Id</text>
        <text x="150" y="168" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="2.6">BRAND BOOKS · PRINT</text>
        <Specks dots={[[302, 120, 2.1], [-4, 40, 1.6], [220, 194, 1.3], [90, -5, 1.2]]} />
      </>
    ),
  },
  figma: {
    ink: BLUE, w: 230, box: '-115 -115 230 230',
    art: (
      <>
        <circle r="108" fill="none" strokeWidth="6" />
        <Ring id="p8-st-r-figma" r={84} size={18}>FIGMA · POSTS · DECKS · LAYOUTS ·</Ring>
        <g transform="translate(-24 -36) scale(1.27)" fill="none" strokeWidth="3.2">
          <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
        </g>
        <Specks dots={[[-112, -64, 2], [104, 84, 1.6], [116, -30, 1.2], [-40, 116, 1.3]]} />
      </>
    ),
  },
}
// how each stamp lies on the paper: degrees, and a nudge down on wide screens so the row isn't ruler-straight
const LIE = { pencil: [-8, 0], ai: [5, 4], ps: [-4, -2], id: [7, 6], figma: [-6, 1] }
const MAXW = Math.max(...Object.values(STAMP).map(s => s.w))

// The ink: a little roughness on every edge, flecks where the rubber missed, and patches where it pressed lighter;
// a different seed per stamp, so no two wear the same way.
function InkFilter({ id, seed }) {
  return (
    <filter id={id} x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed={seed} result="fine" />
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed={seed + 7} result="broad" />
      <feDisplacementMap in="SourceGraphic" in2="fine" scale="2" result="rough" />
      <feColorMatrix in="fine" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.45" result="fleck" />
      <feColorMatrix in="broad" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.75" result="press" />
      <feComposite in="rough" in2="fleck" operator="in" result="flecked" />
      <feComposite in="flecked" in2="press" operator="in" />
    </filter>
  )
}

// the wooden stamp that presses each one down (seen from the front): knob, neck, collar, block and the inked rubber;
// its drawing ends at the rubber's face, so its bottom edge is where it meets the paper
function Hand({ id, ink }) {
  const wood = `url(#p8-wood-${id})`
  return (
    <svg className="st-tool" viewBox="0 0 200 238" aria-hidden="true">
      <defs>
        <linearGradient id={`p8-wood-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#B8743B" /><stop offset=".45" stopColor="#DDA266" /><stop offset="1" stopColor="#A9652F" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="40" rx="36" ry="33" fill={wood} />
      <ellipse cx="90" cy="28" rx="13" ry="8" fill="#fff" opacity=".22" />
      <path d="M84 68 L116 68 L122 148 L78 148 Z" fill={wood} />
      <rect x="44" y="146" width="112" height="16" rx="6" fill="#8E5527" />
      <rect x="14" y="160" width="172" height="66" rx="9" fill={wood} />
      <rect x="14" y="160" width="172" height="10" rx="5" fill="#fff" opacity=".18" />
      <rect x="18" y="224" width="164" height="14" rx="3" fill={ink} />
    </svg>
  )
}

// headless test browsers report no mouse: ?fine turns pointing on in development, as for the cursor
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))

export function Tools({ spotRef, onOpen }) {
  const ref = useRef(null)
  const [on, setOn] = useState(null) // the stamp whose print is out

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // the stamps are simply there

    gsap.from(q('.sec-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: q('.sec-title')[0], start: 'top 82%' } })
    gsap.from(q('.tl-intro, .st-hint'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: q('.tl-intro')[0], start: 'top 88%' } })

    // stamp them down in turn: stamps side by side go one after another, a new row starts as it comes on screen
    const items = q('.st-item'), tops = items.map(it => it.getBoundingClientRect().top)
    items.forEach((it, i) => {
      const beside = items.slice(0, i).filter((_, k) => Math.abs(tops[k] - tops[i]) < 80).length
      const tool = it.querySelector('.st-tool'), ink = it.querySelector('.st-ink'), specks = it.querySelectorAll('.st-specks circle')
      gsap.set(ink, { autoAlpha: 0 })
      gsap.set(specks, { scale: 0, transformOrigin: '50% 50%' })
      gsap.timeline({ delay: beside * 0.48, scrollTrigger: { trigger: it, start: 'top 84%' } })
        // in from above, speeding up, and down onto the paper
        .fromTo(tool, { yPercent: -95, rotation: -9 }, { yPercent: 0, rotation: 0, duration: 0.5, ease: 'power3.in' })
        .fromTo(tool, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0)
        // thud: the stamp squashes, the ink is there, a few specks fly
        .to(tool, { scaleY: 0.92, scaleX: 1.03, duration: 0.07, ease: 'power2.out', yoyo: true, repeat: 1, transformOrigin: '50% 100%' })
        .fromTo(ink, { autoAlpha: 1, scale: 1.035 }, { scale: 1, duration: 0.35, ease: 'power3.out', immediateRender: false }, '<')
        .to(specks, { scale: 1, duration: 0.22, ease: 'back.out(3)', stagger: 0.02 }, '<')
        // and lifted away
        .to(tool, { yPercent: -125, rotation: 7, duration: 0.55, ease: 'power2.in' }, '+=0.12')
        .to(tool, { autoAlpha: 0, duration: 0.18, ease: 'none' }, '<0.37') // gone only once it's clear of the ink
        .from(it.querySelector('.st-cap'), { y: 12, autoAlpha: 0, duration: 0.5, ease: 'power3.out' }, '<-0.25')
    })
  }, { scope: ref })

  const pick = i => (finePointer() || on === i ? onOpen?.(VIEW, FIRST[i]) : setOn(i))

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h">
      <svg className="st-defs" width="0" height="0" aria-hidden="true">
        <defs>{TOOLS.map((t, i) => <InkFilter key={t.id} id={`p8-ink-${t.id}`} seed={3 + i * 5} />)}</defs>
      </svg>
      <div className="tl-head">
        <div>
          <p className="sec-meta">Tools</p>
          <h2 className="sec-title tl-title" id="tl-h">
            <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
            <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
          </h2>
        </div>
        <div className="tl-side">
          <p className="tl-intro">Every idea starts on paper. Then it moves through four apps until it is ready to print, post or put on a shelf.</p>
          <p className="st-hint" aria-hidden="true">
            <span className="st-hint-m">Point at a stamp to see what it made.</span><span className="st-hint-t">Tap a stamp to see what it made.</span>
          </p>
        </div>
      </div>

      <ul className="st" onPointerLeave={e => e.pointerType === 'mouse' && setOn(null)}>
        {TOOLS.map((t, i) => {
          const s = STAMP[t.id], im = PIC[t.pics[0]], tall = im.h > im.w, [, , bw, bh] = s.box.split(' ').map(Number), ar = `${bw} / ${bh}`
          return (
            <li key={t.id} className={`st-item st-${t.id}${on === i ? ' is-on' : ''}${tall ? ' is-tall' : ''}`}
              style={{ '--r': `${LIE[t.id][0]}deg`, '--dy': LIE[t.id][1], '--sw': `${(s.w / MAXW) * 100}%` }}
              onPointerEnter={e => e.pointerType === 'mouse' && setOn(i)}>
              <button type="button" className="st-hit" data-cursor="view" aria-label={`${t.name}: ${t.use} Made with it: ${t.made}. Open it larger`}
                onFocus={e => e.target.matches(':focus-visible') && setOn(i)} onClick={() => pick(i)}>
                <span className="st-pad">
                  <span className="st-print">
                    <img src={im.src ?? img(im.id)} alt="" width={im.w} height={im.h} loading="lazy" decoding="async" />
                  </span>
                  {/* the ink (printed over the print, multiplied like real ink) and, above it, the stamp that makes it */}
                  <span className="st-lie st-lie-ink">
                    <span className="st-box" style={{ '--ar': ar }}>
                      <svg className="st-ink" viewBox={s.box} aria-hidden="true" style={{ '--ink': s.ink }}>
                        <g filter={`url(#p8-ink-${t.id})`}>{s.art}</g>
                      </svg>
                    </span>
                  </span>
                  <span className="st-lie"><span className="st-box" style={{ '--ar': ar }}><Hand id={t.id} ink={s.ink} /></span></span>
                </span>
                <span className="st-cap"><b>{t.name}</b>{t.made}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
