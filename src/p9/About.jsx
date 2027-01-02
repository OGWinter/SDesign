import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ABOUT } from './data'

// About: the person behind the studio. Portrait on the left, the words on the right (stacked on phones: heading,
// portrait, then the rest). The guide stands at the end of the "About" label, like he does at every section title.
export function About({ spotRef }) {
  const ref = useRef(null)
  const [before, accent, after] = ABOUT.title

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // the portrait opens up from a smaller window while the photo settles; the label is left alone (he stands on it)
    gsap.timeline({ scrollTrigger: { trigger: '.ab-fig', start: 'top 82%' } })
      .fromTo('.ab-fig', { clipPath: 'inset(14% 10% 14% 10% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.3, ease: 'expo.out' })
      .from('.ab-fig img', { scale: 1.14, duration: 1.6, ease: 'expo.out' }, 0)
      .from('.ab-cap', { yPercent: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 0.5)
    gsap.from('.ab-title', { y: 34, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.ab-head', start: 'top 82%' } })
    gsap.from('.ab-body > *', { y: 26, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.ab-body', start: 'top 85%' } })
  }, { scope: ref })

  return (
    <section className="ab" id="about" ref={ref} aria-labelledby="ab-h">
      <div className="ab-head">
        <p className="sec-meta ab-meta">About<span className="pj-spot ab-spot" ref={spotRef} /></p>
        <h2 className="ab-title" id="ab-h">{before}<em>{accent}</em>{after}</h2>
      </div>
      <figure className="ab-fig" style={{ backgroundImage: `url(${ABOUT.photo.lqip})` }}>
        <img src={ABOUT.photo.src} srcSet={ABOUT.photo.srcset} sizes={ABOUT.photo.sizes} width={ABOUT.photo.w} height={ABOUT.photo.h} alt={ABOUT.photo.alt} loading="lazy" decoding="async" />
        <figcaption className="ab-cap"><b>{ABOUT.caption[0]}</b><span>{ABOUT.caption[1]}</span></figcaption>
      </figure>
      <div className="ab-body">
        <p className="ab-lede">{ABOUT.intro}</p>
        <p className="ab-more">{ABOUT.approach}</p>
        <dl className="ab-facts">
          {ABOUT.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <ul className="ab-pills" aria-label="How I work">
          {ABOUT.pills.map(t => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </section>
  )
}
