import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useFit, sheetTop } from './fit'
import { useMagnet } from './Cursor'
import { STACK, useNarrow } from './Hero'
import { PROJECTS, img } from './data'

// A project poster in the brand's own colours: a tab with its name along the top (the part that peeks in under the
// poster before it), the name set huge, one line, three facts, and two of its pictures taped on.
export function Poster({ p, index, onOpen }) {
  const root = useRef(null), title = useRef(null), btn = useRef(null)
  const narrow = useNarrow(STACK)
  useFit(title, { group: true, max: 240, maxH: narrow ? 0.24 : 0.4, deps: [narrow] })
  useMagnet(btn)
  const nextName = PROJECTS[index + 1]?.name

  useGSAP(() => {
    const s = root.current, q = gsap.utils.selector(s)
    const tab = () => q('.tab')[0].offsetHeight
    // as it slides in: the pictures come up a little slower than the paper, like they're being pressed on
    gsap.fromTo(q('.ph'), { y: i => 140 + i * 60, rotation: i => (i ? -9 : 7) }, {
      y: 0, rotation: 0, ease: 'none',
      scrollTrigger: { scrub: true, invalidateOnRefresh: true, start: () => sheetTop(s) - (innerHeight - tab()), end: () => sheetTop(s) },
    })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ paused: true })
      .from(q('.pt-t'), { yPercent: 104, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0)
      .from(q('.pz-lead, .pz-facts > div, .pz-btn'), { y: 24, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.25)
      .from(q('.tape'), { scaleX: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1 }, 0.35)
    ScrollTrigger.create({
      invalidateOnRefresh: true, once: true,
      start: () => sheetTop(s) - (innerHeight - tab()) * 0.45,
      onEnter: () => tl.play(),
    })
  }, { scope: root, dependencies: [narrow], revertOnUpdate: true })

  return (
    <section className={`sheet poster ${p.shape}`} id={index ? p.id : 'work'} ref={root}
      style={{ '--bg': p.bg, '--fg': p.fg, '--ti': p.ti, '--ac': p.accent ?? p.ti }} aria-labelledby={`${p.id}-name`}>
      <header className="tab">
        <span className="tab-num">{p.num}</span>
        <h2 className="tab-name" id={`${p.id}-name`}>{p.name}</h2>
        <span className="tab-cat">{p.cat}{p.year && ` · ${p.year}`}</span>
        {nextName ? <a className="tab-next" href={`#${PROJECTS[index + 1].id}`}>Next: {nextName} <span aria-hidden="true">↓</span></a>
          : <a className="tab-next" href="#studio">What I do <span aria-hidden="true">↓</span></a>}
      </header>
      <div className="pz">
        <div className="pz-text">
          <p className="pz-title" ref={title} aria-hidden="true">
            {p.lines.map(l => <span key={l} className="pt" data-fit><span className="pt-t">{l}</span></span>)}
          </p>
          <p className="pz-lead">{p.lead}</p>
          <span className="pz-btn">
            <button className="pz-open" type="button" ref={btn} data-magnet onClick={() => onOpen(p, 0)}>
              Open the case <span aria-hidden="true">→</span>
            </button>
          </span>
          <dl className="pz-facts">
            {p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        <div className="pz-wall">
          {p.wall.map((k, j) => {
            const im = p.images[k]
            return (
              <button key={im.id} type="button" className={`ph ph-${j}`} data-cursor="Open" onClick={() => onOpen(p, k)}
                aria-label={`Open ${p.name}: ${im.alt}`}>
                <span className="ph-in"><img src={img(im.id)} alt="" loading="lazy" width={im.w} height={im.h} /></span>
                <i className="tape" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="shade" />
    </section>
  )
}
