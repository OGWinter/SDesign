import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PROJECTS, img, srcset, thumbSet, SIZES, LQIP } from './data'

// The four projects. Each title ends in a spot where the guide stands with the project's prop.
export function Work({ spotRefs, onOpen }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.utils.toArray('.pj').forEach(pj => {
      const q = gsap.utils.selector(pj)
      gsap.timeline({ scrollTrigger: { trigger: pj, start: 'top 80%' } })
        .from(q('.pj-name'), { yPercent: 110, duration: 1.05, ease: 'power4.out' })
        .from(q('.pj-meta > *'), { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: 'power2.out' }, 0.1)
      gsap.timeline({ scrollTrigger: { trigger: q('.pj-body')[0], start: 'top 85%' } })
        .fromTo(q('.pj-key'), { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.3, ease: 'expo.out' })
        .from(q('.pj-key img'), { scale: 1.3, duration: 1.8, ease: 'expo.out' }, 0)
        .from(q('.pj-side > *'), { y: 34, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out' }, 0.2)
        .from(q('.pj-thumbs button'), { y: 24, autoAlpha: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out' }, 0.45)
        .from(q('.pj-pal i'), { scale: 0, duration: 0.5, stagger: 0.06, ease: 'back.out(2.5)' }, 0.5)
      // the key image drifts inside its frame as you scroll past
      gsap.fromTo(q('.pj-key img'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: q('.pj-key')[0], start: 'top bottom', end: 'bottom top', scrub: true } })
    })
    // the page takes on a pale tint of each brand while you are on it
    const W = ref.current
    gsap.utils.toArray('.pj').forEach((pj, i) => ScrollTrigger.create({
      trigger: pj, start: 'top 55%', end: 'bottom 45%',
      onToggle: self => gsap.to(W, { '--tint': self.isActive ? PROJECTS[i].tint : 'rgba(244,239,230,0)', duration: 0.8, ease: 'power2.out', overwrite: 'auto' }),
    }))
  }, { scope: ref })

  return (
    <section className="work" id="work" ref={ref} aria-label="Selected work">
      {PROJECTS.map((p, i) => <Project key={p.id} p={p} flip={i === 2 || i === 3} spotRef={spotRefs[i]} onOpen={onOpen} />)}
    </section>
  )
}

function Project({ p, flip, spotRef, onOpen }) {
  const key = p.images[0]
  return (
    <article className={`pj ${p.shape}${flip ? ' flip' : ''}${p.name.length > 13 ? ' long' : ''}`} id={p.id} aria-labelledby={`${p.id}-t`}>
      <p className="pj-meta"><b>{p.num}</b><span>{p.cat}</span><span>{p.year}</span></p>
      <h3 className="pj-title" id={`${p.id}-t`}>
        <span className="pj-line"><span className="pj-name">{p.name}</span><span className="pj-spot" ref={spotRef} /></span>
      </h3>
      <div className="pj-body">
        <button className="pj-key" type="button" data-cursor="view" onClick={() => onOpen(p, 0)} style={{ aspectRatio: `${key.w} / ${key.h}` }} aria-label={`Open ${p.name} images`}>
          <span className="pj-zoom" style={LQIP[key.id] ? { backgroundImage: `url(${LQIP[key.id]})` } : undefined}><img src={img(key.id)} srcSet={srcset(key.id, key.w)} sizes={SIZES[p.shape]} alt={key.alt} width={key.w} height={key.h} loading="lazy" decoding="async" /></span>
          <span className="pj-view">View all {p.images.length}</span>
        </button>
        <div className="pj-side">
          <p className="pj-intro">{p.intro}</p>
          {p.note && <p className="pj-note">{p.note}</p>}
          <p className="pj-pal" aria-label={`Brand colours: ${p.palette.join(', ')}`}>{p.palette.map(c => <i key={c} style={{ background: c }} title={c} />)}</p>
          <dl className="pj-story">
            {p.story.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="pj-thumbs">
            {p.images.slice(1).map((im, j) => (
              <button type="button" data-cursor="view" key={im.id} onClick={() => onOpen(p, j + 1)} style={{ aspectRatio: `${im.w} / ${im.h}` }} aria-label={`Open image ${j + 2} of ${p.images.length}`}>
                <img src={img(im.id)} srcSet={thumbSet(im.id, im.w)} sizes={SIZES.thumb} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

// Full-screen image viewer: arrows, swipe, Esc, focus kept inside
export function Viewer({ item, onClose, onMove }) {
  const ref = useRef(null)
  const shown = useRef(false)
  useEffect(() => {
    if (!item) return
    const back = document.activeElement
    const key = e => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('button')], i = f.indexOf(document.activeElement)
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus()
      }
    }
    let x0 = null
    const down = e => { x0 = e.touches?.[0]?.clientX ?? null }
    const up = e => {
      if (x0 === null) return
      const dx = (e.changedTouches?.[0]?.clientX ?? x0) - x0
      if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1)
      x0 = null
    }
    const el = ref.current
    addEventListener('keydown', key)
    el.addEventListener('touchstart', down, { passive: true }); el.addEventListener('touchend', up)
    if (!shown.current) gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
    gsap.fromTo(el.querySelector('img'), { scale: 0.96, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'expo.out' })
    shown.current = true
    el.querySelector('.vw-close').focus({ preventScroll: true })
    return () => {
      removeEventListener('keydown', key)
      el.removeEventListener('touchstart', down); el.removeEventListener('touchend', up)
      back?.focus?.({ preventScroll: true })
    }
  }, [item, onClose, onMove])
  useEffect(() => { if (!item) shown.current = false }, [item])
  useEffect(() => {
    if (!item) return
    const n = item.p.images.length
    for (const d of [1, -1]) { const im = new Image(); im.decoding = 'async'; im.src = img(item.p.images[(item.i + d + n) % n].id) }
  }, [item])
  if (!item) return null
  const { p, i } = item, im = p.images[i]
  return (
    <div className="vw" ref={ref} role="dialog" aria-modal="true" aria-label={`${p.name}, image ${i + 1} of ${p.images.length}`} data-lenis-prevent onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <img src={img(im.id)} alt={im.alt} width={im.w} height={im.h} />
      <p className="vw-cap"><b>{p.name}</b><span>{i + 1} / {p.images.length}</span></p>
      <button className="vw-btn vw-prev" type="button" onClick={() => onMove(-1)} aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button className="vw-btn vw-next" type="button" onClick={() => onMove(1)} aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      <button className="vw-btn vw-close" type="button" onClick={onClose} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
    </div>
  )
}
