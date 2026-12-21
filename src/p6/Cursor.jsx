import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// The mouse follower: a pen nib (the real pointer position) that leaves a short orange ink line behind it, and a ring
// that trails a beat behind and changes with what is under it:
//   links and buttons: the ring grows
//   [data-cursor="view" | "drag" | "hi" | ...]: the ring fills and shows that word (data-cursor-label overrides it)
//   text fields: the follower steps aside for the normal text cursor
// Only for a real mouse (not touch), and without the ink line when the visitor prefers reduced motion.
export function Cursor() {
  const ring = useRef(null), nib = useRef(null), label = useRef(null), ink = useRef(null)

  useEffect(() => {
    // (headless test browsers report no mouse: ?fine turns it on in development)
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))
    if (!fine) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const R = ring.current, N = nib.current, L = label.current, cv = ink.current, cx = cv.getContext('2d')
    document.documentElement.classList.add('p6-cursor')

    const rx = gsap.quickTo(R, 'x', { duration: reduced ? 0 : 0.42, ease: 'power3' })
    const ry = gsap.quickTo(R, 'y', { duration: reduced ? 0 : 0.42, ease: 'power3' })
    const nx = gsap.quickSetter(N, 'x', 'px'), ny = gsap.quickSetter(N, 'y', 'px')
    let mode = '', shown = false, last = null

    // the ink line: recent points, drawn as one smooth stroke that thins and fades towards its tail
    const pts = []
    let dpr = 1
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr }
    size()
    const draw = () => {
      const now = performance.now()
      while (pts.length && now - pts[0].t > 420) pts.shift()
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cx.clearRect(0, 0, innerWidth, innerHeight)
      if (pts.length < 3 || mode === 'text') return
      cx.lineCap = 'round'; cx.lineJoin = 'round'
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i - 1], b = pts[i], c = pts[i + 1], k = i / (pts.length - 1)
        cx.beginPath()
        cx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
        cx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
        cx.strokeStyle = `rgba(255,100,33,${0.85 * k})`
        cx.lineWidth = 0.6 + 2.6 * k
        cx.stroke()
      }
    }
    if (!reduced) gsap.ticker.add(draw)

    // the ring hugs a magnetic button while the cursor is on it (it takes the button's size and sits on its centre)
    const F = R.firstElementChild
    let hug = null
    const stuck = (x, y) => {
      const el = document.elementFromPoint(x, y)?.closest('[data-magnet]')
      if (el !== hug) {
        hug = el
        R.classList.toggle('is-stuck', !!el)
        if (!el) { F.style.width = F.style.height = F.style.borderRadius = '' }
      }
      if (!el) return null
      const r = el.getBoundingClientRect()
      F.style.width = `${r.width + 14}px`; F.style.height = `${r.height + 14}px`; F.style.borderRadius = '999px'
      return { x: r.left + r.width / 2 + (x - (r.left + r.width / 2)) * 0.12, y: r.top + r.height / 2 + (y - (r.top + r.height / 2)) * 0.12 }
    }
    const setMode = (m, text = '') => {
      if (m === mode && L.textContent === text) return
      mode = m
      R.dataset.mode = m
      L.textContent = text
      R.classList.toggle('is-label', !!text)
    }
    const onMove = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      const x = e.clientX, y = e.clientY
      nx(x); ny(y)
      const mag = stuck(x, y)
      if (mag) { rx(mag.x); ry(mag.y) } else { rx(x); ry(y) }
      if (!shown) { shown = true; gsap.set(R, { x, y }); gsap.to([R, N], { autoAlpha: 1, duration: 0.2 }) }
      if (!reduced && (!last || Math.hypot(x - last.x, y - last.y) > 2)) { pts.push({ x, y, t: performance.now() }); last = { x, y } }
      const el = e.target instanceof Element ? e.target : null
      const tagged = el?.closest('[data-cursor]')
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) setMode('text')
      else if (tagged) setMode(tagged.dataset.cursor, tagged.dataset.cursorLabel ?? WORDS[tagged.dataset.cursor] ?? '')
      else if (el?.closest('a, button, [role="button"], label')) setMode('link')
      else setMode('')
    }
    const onLeave = () => { shown = false; pts.length = 0; gsap.to([R, N], { autoAlpha: 0, duration: 0.2 }) }
    const onDown = () => R.classList.add('is-down')
    const onUp = () => R.classList.remove('is-down')
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp)
    addEventListener('resize', size)
    return () => {
      document.documentElement.classList.remove('p6-cursor')
      gsap.ticker.remove(draw)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('pointerdown', onDown); removeEventListener('pointerup', onUp)
      removeEventListener('resize', size)
    }
  }, [])

  return (
    <div className="cur" aria-hidden="true">
      <canvas className="cur-ink" ref={ink} />
      <div className="cur-ring" ref={ring} data-mode=""><div className="cur-face"><span className="cur-label" ref={label} /></div></div>
      <div className="cur-nib" ref={nib}><i /></div>
    </div>
  )
}

const WORDS = { view: 'View', drag: 'Drag', hi: 'Say hi', open: 'Open', send: 'Send', copy: 'Copy' }

// Magnetic buttons: once the cursor comes within `reach` px of the button's edge it is pulled towards the cursor,
// its label and icon follow a little further (so it feels soft), and the icon turns to point at the cursor.
// The cursor ring snaps onto it (see stuck() above). Leaving the zone springs it back.
export function useMagnet(ref, strength = 0.4, reach = 90) {
  useEffect(() => {
    const el = ref.current
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))
    if (!el || !fine || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.magnet = reach
    const inner = el.querySelectorAll(':scope > span, :scope > svg')
    const icon = el.querySelector(':scope > svg')
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })
    const ix = [...inner].map(n => gsap.quickTo(n, 'x', { duration: 0.6, ease: 'power3' })), iy = [...inner].map(n => gsap.quickTo(n, 'y', { duration: 0.6, ease: 'power3' }))
    let on = false
    const move = e => {
      if (e.pointerType && e.pointerType !== 'mouse' && !import.meta.env.DEV) return
      const r = el.getBoundingClientRect(), x0 = gsap.getProperty(el, 'x'), y0 = gsap.getProperty(el, 'y')
      const cx = r.left - x0 + r.width / 2, cy = r.top - y0 + r.height / 2
      const dx = e.clientX - cx, dy = e.clientY - cy
      // distance from the button's edge (0 inside it)
      const ex = Math.max(0, Math.abs(dx) - r.width / 2), ey = Math.max(0, Math.abs(dy) - r.height / 2)
      const near = Math.hypot(ex, ey) < reach
      if (near) {
        on = true
        const k = strength * (1 - Math.hypot(ex, ey) / reach * 0.5)
        xTo(dx * k); yTo(dy * k)
        ix.forEach(f => f(dx * k * 0.35)); iy.forEach(f => f(dy * k * 0.35))
        if (icon) gsap.to(icon, { scale: 1.12, duration: 0.3, overwrite: 'auto' })
      } else if (on) {
        on = false
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: true })
        gsap.to(inner, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: true })
        if (icon) gsap.to(icon, { scale: 1, duration: 0.3 })
      }
    }
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); delete el.dataset.magnet }
  }, [ref, strength, reach])
}
