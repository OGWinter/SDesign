import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

export const Mark = ({ size = 32, disc = '#251FB3', line = '#fff', className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <clipPath id={`mk${size}${disc.slice(1)}`}><circle cx="50" cy="50" r="50" /></clipPath>
    <g clipPath={`url(#mk${size}${disc.slice(1)})`}>
      <circle cx="50" cy="50" r="50" fill={disc} />
      <g stroke={line} strokeWidth="7.6" strokeLinecap="square">
        <line x1="65" y1="-3" x2="28" y2="42.6" /><line x1="27.4" y1="32.2" x2="65.2" y2="67.4" /><line x1="65" y1="56.6" x2="29.5" y2="103" />
      </g>
    </g>
  </svg>
)

/* Loader: counts while the first hero frames download, then lifts away. */
export function Loader({ progress, onDone }) {
  const root = useRef(null), num = useRef(null), p = useRef(0), done = useRef(false)
  p.current = progress
  useGSAP(() => {
    const v = { n: 0 }, t0 = performance.now()
    let fonts = false
    document.fonts.ready.then(() => { fonts = true })
    const show = () => { if (num.current) num.current.textContent = String(Math.round(v.n)).padStart(3, '0') }
    gsap.from('.ld-in > *', { yPercent: 120, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' })
    const crawl = gsap.to(v, { n: 84, duration: 2.4, ease: 'power2.out', onUpdate: show })
    const check = () => {
      if (done.current) return
      const t = performance.now() - t0
      if (!((p.current >= 0.15 && fonts && t > 1200) || t > 7000)) return
      done.current = true; crawl.kill(); gsap.ticker.remove(check)
      gsap.timeline()
        .to(v, { n: 100, duration: 0.45, ease: 'power2.inOut', onUpdate: show })
        .to('.ld-in > *, .ld-bottom > *', { yPercent: -120, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power3.in' }, '+=0.1')
        .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut', onStart: onDone }, '-=0.15')
        .set(root.current, { display: 'none' })
    }
    gsap.ticker.add(check)
    return () => gsap.ticker.remove(check)
  }, { scope: root })
  return (
    <div className="ld" ref={root} aria-hidden="true">
      <div className="ld-in"><Mark size={64} disc="#fff" line="#251FB3" /><span className="ld-word">Shakti Studio</span></div>
      <div className="ld-bottom"><span className="mono">Folding a brand</span><span className="mono ld-num" ref={num}>000</span></div>
    </div>
  )
}

export function Nav() {
  const ref = useRef(null)
  useGSAP(() => {
    let hidden = false
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: self => {
        const y = self.scroll()
        ref.current.classList.toggle('solid', y > 40)
        const hide = self.direction === 1 && y > 240
        if (hide !== hidden) { hidden = hide; gsap.to(ref.current, { yPercent: hide ? -120 : 0, duration: 0.6, ease: 'power3.out' }) }
      }
    })
  })
  return (
    <header className="nav" ref={ref}>
      <a href="#top" className="brand" aria-label="Shakti Studio, back to top"><Mark size={30} /><span>Shakti Studio</span></a>
      <nav aria-label="Main"><a href="#work">Work</a><a href="#services">Services</a><a href="#about">About</a></nav>
      <a className="pill" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
    </header>
  )
}

/* Small dot that follows the pointer and grows into a label over projects. Fine pointers only. */
export function Cursor() {
  const ref = useRef(null), label = useRef(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ref.current; el.style.display = 'block'
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' }), yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })
    let state = null
    const move = e => {
      xTo(e.clientX); yTo(e.clientY); el.style.opacity = 1
      const t = e.target.closest?.('[data-cursor],a,button,input,textarea,label')
      const big = t?.closest('[data-cursor]')
      const s = big ? 'big' : t ? 'hot' : ''
      if (s !== state) { state = s; el.dataset.s = s; label.current.textContent = big?.dataset.cursor || '' }
    }
    const leave = () => { el.style.opacity = 0 }
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', leave)
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave) }
  }, [])
  return <div className="cur" ref={ref} aria-hidden="true"><span ref={label} /></div>
}
