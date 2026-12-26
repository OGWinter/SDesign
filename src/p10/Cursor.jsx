import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// The mouse follower, for a real mouse only: a small ink dot, and a label that pops out of it over things you can
// open, tear or look at ([data-cursor="Word"]). Links and buttons swell the dot.
export function Cursor() {
  const dot = useRef(null), tag = useRef(null)
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))
    if (!fine) return
    const D = dot.current, T = tag.current
    document.documentElement.classList.add('p10-cursor')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dx = gsap.quickTo(D, 'x', { duration: reduced ? 0 : 0.18, ease: 'power3' }), dy = gsap.quickTo(D, 'y', { duration: reduced ? 0 : 0.18, ease: 'power3' })
    const tx = gsap.quickTo(T, 'x', { duration: reduced ? 0 : 0.45, ease: 'power3' }), ty = gsap.quickTo(T, 'y', { duration: reduced ? 0 : 0.45, ease: 'power3' })
    let shown = false, word = ''
    const set = (w, link) => {
      D.classList.toggle('is-link', link && !w)
      if (w === word) return
      word = w
      if (w) { T.firstChild.textContent = w; gsap.to(T, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(2)', overwrite: 'auto' }) }
      else gsap.to(T, { scale: 0.4, autoAlpha: 0, duration: 0.2, ease: 'power2.in', overwrite: 'auto' })
      D.classList.toggle('is-word', !!w)
    }
    const move = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      if (!shown) { shown = true; gsap.set([D, T], { x: e.clientX, y: e.clientY }); gsap.to(D, { autoAlpha: 1, duration: 0.2 }) }
      dx(e.clientX); dy(e.clientY); tx(e.clientX); ty(e.clientY)
      const t = e.target instanceof Element ? e.target : null
      const w = t?.closest('[data-cursor]')?.dataset.cursor ?? ''
      set(w, !!t?.closest('a, button, [role="button"]'))
    }
    const leave = () => { shown = false; gsap.to([D, T], { autoAlpha: 0, duration: 0.2 }); word = '' }
    const down = () => D.classList.add('is-down'), up = () => D.classList.remove('is-down')
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    addEventListener('pointerdown', down); addEventListener('pointerup', up)
    return () => {
      document.documentElement.classList.remove('p10-cursor')
      removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave)
      removeEventListener('pointerdown', down); removeEventListener('pointerup', up)
    }
  }, [])
  return (
    <>
      <div className="cur" ref={dot} aria-hidden="true" />
      <div className="cur-tag" ref={tag} aria-hidden="true"><span /></div>
    </>
  )
}

// Magnetic buttons: near the pointer they lean towards it and stick a little, then spring back.
export function useMagnet(ref, { strength = 0.38, reach = 70 } = {}) {
  useEffect(() => {
    const el = ref.current
    if (!el || !(matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine')))) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3' }), yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3' })
    let near = false
    const move = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2 - gsap.getProperty(el, 'x'), cy = r.top + r.height / 2 - gsap.getProperty(el, 'y')
      const ddx = e.clientX - cx, ddy = e.clientY - cy
      if (Math.abs(ddx) < r.width / 2 + reach && Math.abs(ddy) < r.height / 2 + reach) {
        near = true; xTo(ddx * strength); yTo(ddy * strength)
      } else if (near) { near = false; xTo(0); yTo(0) }
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [ref, strength, reach])
}
