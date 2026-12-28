import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS, PROJECTS, img } from './data'

// The toolbox: "Pencil first. Then these." One tile of real work per tool, in the order he reaches for them: the
// pencil page first and biggest, then the four apps, each tagged with its app icon as a die-cut sticker. Coming into
// view the tiles are dealt one by one, each sticker slaps on, and the pen circles the keeper on the sketch page. With
// a mouse a tile tips towards the pointer (its sticker floats above it); any tile opens its work large in the viewer.

// the circle round the keeper on the sketch page, in the page's own units (it sits at 40,24 and is 920 x 658)
const LOOP = 'M667.4 172.6 C667.4 43.4 918.4 45.5 915.9 180.5 C915.9 311.6 663.7 307.7 671.2 192.5 C664.9 143.7 702.2 87.1 760.6 77.2'
const SKETCH = { src: './p8/tools/sketch-age.webp', w: 2000, h: 1430, alt: 'A sketchbook page of Age Essential logo tries in pen, with the keeper circled' }
const PIC = Object.fromEntries(PROJECTS.flatMap(p => p.images).map(im => [im.id, im]))
PIC.sketch = SKETCH
// every picture on the tiles, in order, for the viewer, and where each tool's pictures start
const VIEW = { name: 'Pencil first, then these', images: TOOLS.flatMap(t => t.pics.map(id => PIC[id])) }
const FIRST = TOOLS.map((_, i) => TOOLS.slice(0, i).reduce((n, t) => n + t.pics.length, 0))
// how far each sticker leans
const LEAN = { pencil: -10, ai: 7, ps: -6, id: 9, figma: -8 }

// The app icons as stickers: a white die-cut edge round the icon and a soft gloss across its top.
const APP = { ai: ['#330000', '#FF9A00', 'Ai'], ps: ['#001E36', '#31A8FF', 'Ps'], id: ['#49021F', '#FF3366', 'Id'] }
function Sticker({ id }) {
  const bg = id === 'pencil' ? '#FF6421' : id === 'figma' ? '#1E1E1E' : APP[id][0]
  return (
    <svg className="tk-stick" viewBox="0 0 100 100" aria-hidden="true" style={{ '--r': `${LEAN[id]}deg` }}>
      <rect width="100" height="100" rx="28" fill="#FFFDF8" />
      <rect x="7" y="7" width="86" height="86" rx="22" fill={bg} />
      {id === 'pencil' && (
        // a pencil: eraser, ferrule, body, sharpened wood and lead
        <g transform="rotate(-42 50 50) translate(50 50) scale(1.22) translate(-50 -50)">
          <rect x="21" y="43" width="10" height="14" rx="3.5" fill="#F7A6B2" />
          <rect x="29" y="43" width="7" height="14" fill="#E9E3D8" />
          <path d="M31.5 43 V57 M33.5 43 V57" stroke="#B9B2A5" strokeWidth="1" />
          <rect x="36" y="43" width="29" height="14" fill="#17161A" />
          <path d="M36 47.7 H65 M36 52.3 H65" stroke="#2E2D33" strokeWidth="1.2" />
          <path d="M65 43 L79 50 L65 57 Z" fill="#F4D4A2" />
          <path d="M74.2 47.6 L79 50 L74.2 52.4 Z" fill="#17161A" />
        </g>
      )}
      {id === 'figma' && (
        <g transform="translate(36.3 29.5) scale(.72)">
          <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
          <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
          <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
          <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
          <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
        </g>
      )}
      {APP[id] && <text x="50" y="63.5" textAnchor="middle" className="tk-stick-t" fill={APP[id][1]}>{APP[id][2]}</text>}
      <path d="M7 29A22 22 0 0 1 29 7H71A22 22 0 0 1 93 29V41C70 49 30 49 7 41Z" fill="#fff" opacity=".13" />
    </svg>
  )
}

// What sits on each tile
function Art({ t }) {
  if (t.id === 'pencil') return (
    <svg className="tk-sketch" viewBox="40 24 920 658" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs><clipPath id="p8-tk-note"><rect className="tk-nclip" x="684" y="312" width="200" height="64" /></clipPath></defs>
      <image href={SKETCH.src} x="40" y="24" width="920" height="658" />
      <path className="tk-loop" d={LOOP} />
      <text className="tk-hand" x="694" y="358" clipPath="url(#p8-tk-note)">this one!</text>
    </svg>
  )
  if (t.id === 'figma') return (
    // a bit of Figma canvas: the posts as frames side by side, the middle one selected
    <span className="tk-canvas">
      {t.pics.map((id, k) => (
        <span key={id} className="tk-frame">
          <em>Post 0{k + 1}</em>
          <img src={img(id)} alt="" width={PIC[id].w} height={PIC[id].h} loading="lazy" decoding="async" />
          {k === 1 && <span className="tk-sel" aria-hidden="true"><i /><i /><i /><i /><b>1080 × 1350</b></span>}
        </span>
      ))}
    </span>
  )
  const im = PIC[t.pics[0]]
  return <img className="tk-img" src={img(im.id)} alt="" width={im.w} height={im.h} loading="lazy" decoding="async" />
}

export function Tools({ spotRef, onOpen }) {
  const ref = useRef(null)

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // everything simply shows, the circle drawn
    const loop = q('.tk-loop')[0], L = loop.getTotalLength()
    gsap.set(loop, { strokeDasharray: `${L} ${L * 2}`, strokeDashoffset: L * 1.01 })
    gsap.set(q('.tk-nclip'), { attr: { width: 0 } })

    gsap.from(q('.sec-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: q('.sec-title')[0], start: 'top 82%' } })
    gsap.from(q('.tl-intro'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.tl-intro')[0], start: 'top 88%' } })

    // deal the tiles, pencil first: each wipes up into place as it comes on screen, its picture settling, then its
    // sticker slaps on (tiles side by side go one after the other)
    const items = q('.tk-item'), tops = items.map(it => it.getBoundingClientRect().top)
    items.forEach((it, i) => {
      const beside = items.slice(0, i).filter((_, k) => Math.abs(tops[k] - tops[i]) < 60).length
      const deal = gsap.timeline({ delay: beside * 0.16, scrollTrigger: { trigger: it, start: 'top 86%' } })
      deal.fromTo(it.querySelector('.tk-tile'), { clipPath: 'inset(100% 0% 0% 0% round 18px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.05, ease: 'expo.out', clearProps: 'clipPath' }, 0)
        .from(it.querySelectorAll('.tk-img, .tk-sketch, .tk-canvas'), { scale: 1.16, duration: 1.5, ease: 'expo.out' }, 0)
        .from(it.querySelector('.tk-cap'), { y: 16, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 0.3)
        .from(it.querySelector('.tk-stick'), { scale: 0, rotation: '-=55', duration: 0.65, ease: 'back.out(2.4)' }, 0.42)
        .from(it.querySelector('.tk-tag'), { y: 10, autoAlpha: 0, duration: 0.5, ease: 'power3.out' }, 0.5)
      // the pen circles the keeper and writes its note; on the Figma canvas the posts drop in and one gets selected
      if (it.classList.contains('tk-pencil')) deal.to(loop, { strokeDashoffset: 0, duration: 1.1, ease: 'power1.inOut' }, 0.8)
        .to(q('.tk-nclip'), { attr: { width: 200 }, duration: 0.55, ease: 'none' }, 1.8)
      if (it.classList.contains('tk-figma')) deal.from(q('.tk-frame'), { y: 26, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.12 }, 0.35)
        .from(q('.tk-sel'), { autoAlpha: 0, scale: 1.06, duration: 0.35, ease: 'power2.out' }, 1)
    })

    // with a mouse, a tile tips towards the pointer (less for the big one) and its sticker floats above it
    // (headless test browsers report no mouse: ?fine turns it on in development, as for the cursor)
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches && !(import.meta.env.DEV && location.search.includes('fine'))) return
    const offs = q('.tk-item').map(it => {
      const w = it.querySelector('.tk-tilt')
      gsap.set(w, { transformPerspective: 1000 })
      gsap.set(it.querySelector('.tk-stick'), { z: 34 })
      const rx = gsap.quickTo(w, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(w, 'rotationY', { duration: 0.6, ease: 'power3' })
      const move = e => {
        if (e.pointerType !== 'mouse' && !import.meta.env.DEV) return
        const r = w.getBoundingClientRect(), max = 7 * Math.min(1, 440 / r.width)
        ry(((e.clientX - r.left) / r.width - 0.5) * max); rx(-((e.clientY - r.top) / r.height - 0.5) * max)
      }
      const leave = () => { rx(0); ry(0) }
      it.addEventListener('pointermove', move); it.addEventListener('pointerleave', leave)
      return () => { it.removeEventListener('pointermove', move); it.removeEventListener('pointerleave', leave) }
    })
    return () => offs.forEach(f => f())
  }, { scope: ref })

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
      <ul className="tk">
        {TOOLS.map((t, i) => (
          <li key={t.id} className={`tk-item tk-${t.id}`}>
            <div className="tk-tilt">
              <button type="button" className="tk-tile" data-cursor="view" aria-label={`${t.name}: ${t.made}. Open it larger`} onClick={() => onOpen?.(VIEW, FIRST[i])}>
                <span className="tk-zoom"><Art t={t} /></span>
                <span className="tk-tag">{t.made}</span>
              </button>
              <Sticker id={t.id} />
            </div>
            <p className="tk-cap"><b>{t.name}</b> {t.use}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
