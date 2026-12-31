import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// The mouse follower: a pen nib (the real pointer position) that leaves a short orange ink line behind it, and a small
// ring that sits right on it and changes with what is under it:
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
    document.documentElement.classList.add('p8-cursor')

    // the ring sits exactly on the pointer; only when it hugs a magnetic button does it glide (hugTick)
    const sx = gsap.quickSetter(R, 'x', 'px'), sy = gsap.quickSetter(R, 'y', 'px')
    let ringX = 0, ringY = 0
    const place = (x, y) => { ringX = x; ringY = y; sx(x); sy(y) }
    const nx = gsap.quickSetter(N, 'x', 'px'), ny = gsap.quickSetter(N, 'y', 'px')
    let mode = '', shown = false, last = null

    // the ink line: recent points, drawn as one smooth stroke that thins and fades towards its tail
    const pts = []
    let dpr = 1
    // sized to the canvas as it is drawn on screen, not the window: with a visible scrollbar the window is wider than
    // the canvas, which squeezed the line to the left of the pointer
    let W = 0, H = 0
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr }
    size()
    const draw = () => {
      const now = performance.now()
      while (pts.length && now - pts[0].t > 420) pts.shift()
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cx.clearRect(0, 0, W, H)
      if (!pts.length || mode === 'text') return
      // the line runs right into the pointer: its live position is always the last point, so the ink comes out of
      // the centre dot instead of stopping short of it
      const p = pts.slice(), end = p[p.length - 1]
      if (Math.hypot(px - end.x, py - end.y) > 0.5) p.push({ x: px, y: py })
      if (p.length < 3) return
      cx.lineCap = 'round'; cx.lineJoin = 'round'
      for (let i = 1; i < p.length - 1; i++) {
        const a = p[i - 1], b = p[i], c = p[i + 1], k = i / (p.length - 1)
        cx.beginPath()
        cx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
        cx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
        cx.strokeStyle = `rgba(255,100,33,${0.85 * k})`
        cx.lineWidth = 0.6 + 2.6 * k
        cx.stroke()
      }
      // the last half step, from the last curve straight into the pointer, at full strength
      const a = p[p.length - 2], b = p[p.length - 1]
      cx.beginPath()
      cx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
      cx.lineTo(b.x, b.y)
      cx.strokeStyle = 'rgba(255,100,33,.85)'
      cx.lineWidth = 3.2
      cx.stroke()
    }
    if (!reduced) gsap.ticker.add(draw)

    // the ring hugs a magnetic button while the cursor is on it: it takes the button's size and sits on its centre,
    // and follows it every frame (the button keeps moving on its spring after the mouse stops)
    const F = R.firstElementChild
    let hug = null, px = 0, py = 0
    const unhug = () => { hug = null; R.classList.remove('is-stuck'); F.style.width = F.style.height = F.style.borderRadius = '' }
    const hugTick = () => {
      if (!hug) return
      const r = hug.getBoundingClientRect()
      F.style.width = `${r.width + 14}px`; F.style.height = `${r.height + 14}px`; F.style.borderRadius = '999px'
      const mx = r.left + r.width / 2, my = r.top + r.height / 2
      const k = reduced ? 1 : 0.22
      place(ringX + (mx + (px - mx) * 0.12 - ringX) * k, ringY + (my + (py - my) * 0.12 - ringY) * k)
    }
    const stuck = (x, y) => {
      const el = document.elementFromPoint(x, y)?.closest('[data-magnet]') ?? null
      if (el !== hug) { if (el) { hug = el; R.classList.add('is-stuck') } else unhug() }
      return !!el
    }
    gsap.ticker.add(hugTick)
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
      nx(x); ny(y); px = x; py = y
      if (!stuck(x, y)) place(x, y)
      if (!shown) { shown = true; place(x, y); gsap.to([R, N], { autoAlpha: 1, duration: 0.2 }) }
      if (!reduced && (!last || Math.hypot(x - last.x, y - last.y) > 2)) { pts.push({ x, y, t: performance.now() }); last = { x, y } }
      const el = e.target instanceof Element ? e.target : null
      const tagged = el?.closest('[data-cursor]')
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) setMode('text')
      else if (tagged) setMode(tagged.dataset.cursor, tagged.dataset.cursorLabel ?? WORDS[tagged.dataset.cursor] ?? '')
      else if (el?.closest('a, button, [role="button"], label')) setMode('link')
      else setMode('')
    }
    const onLeave = () => { unhug(); shown = false; pts.length = 0; gsap.to([R, N], { autoAlpha: 0, duration: 0.2 }) }
    const onDown = () => R.classList.add('is-down')
    const onUp = () => R.classList.remove('is-down')
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp)
    addEventListener('resize', size)
    // the scrollbar can come and go (the intro, the image viewer) without the window resizing
    const ro = new ResizeObserver(size); ro.observe(cv)
    return () => {
      document.documentElement.classList.remove('p8-cursor')
      gsap.ticker.remove(draw); gsap.ticker.remove(hugTick)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('pointerdown', onDown); removeEventListener('pointerup', onUp)
      removeEventListener('resize', size)
      ro.disconnect()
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

// Magnetic buttons: once the cursor comes within `reach` px of the button's edge the button is pulled towards it,
// softly at the edge of that zone and fully on the button, and its label and arrow follow a little further.
// Moving away lets it go with a small springy wobble. The cursor ring snaps onto it (see hugTick above).
// It runs on its own spring (no tweens), so nothing can stop it after the first use.
export function useMagnet(ref, strength = 0.4, reach = 90, max = 22) {
  useEffect(() => {
    const el = ref.current
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || (import.meta.env.DEV && location.search.includes('fine'))
    if (!el || !fine || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.magnet = reach
    const inner = [...el.querySelectorAll(':scope > span, :scope > svg')]
    const icon = el.querySelector(':scope > svg')
    const setX = gsap.quickSetter(el, 'x', 'px'), setY = gsap.quickSetter(el, 'y', 'px')
    const inX = inner.map(n => gsap.quickSetter(n, 'x', 'px')), inY = inner.map(n => gsap.quickSetter(n, 'y', 'px'))
    // two springs: the button, and its contents (looser, so they lag and overshoot a touch more)
    const b = { x: 0, y: 0, vx: 0, vy: 0 }, c = { x: 0, y: 0, vx: 0, vy: 0 }
    const target = { x: 0, y: 0 }
    let px = null, py = null, near = false, running = false
    const step = (s, tx, ty, k, d, dt) => {
      s.vx += (k * (tx - s.x) - d * s.vx) * dt; s.vy += (k * (ty - s.y) - d * s.vy) * dt
      s.x += s.vx * dt; s.y += s.vy * dt
    }
    const tick = (time, deltaMs) => {
      const dt = Math.min(deltaMs, 40) / 1000
      step(b, target.x, target.y, 180, 16, dt)
      step(c, target.x * 0.35, target.y * 0.35, 120, 10, dt)
      setX(b.x); setY(b.y)
      inX.forEach(f => f(c.x)); inY.forEach(f => f(c.y))
      const still = [b, c].every(s => Math.abs(s.vx) + Math.abs(s.vy) < 0.5) && Math.abs(b.x - target.x) + Math.abs(b.y - target.y) < 0.3
      if (still) {
        Object.assign(b, { x: target.x, y: target.y, vx: 0, vy: 0 }); Object.assign(c, { x: target.x * 0.35, y: target.y * 0.35, vx: 0, vy: 0 })
        setX(b.x); setY(b.y); inX.forEach(f => f(c.x)); inY.forEach(f => f(c.y))
        gsap.ticker.remove(tick); running = false
      }
    }
    const aim = () => {
      let tx = 0, ty = 0, isNear = false
      if (px !== null) {
        // measure where the button sits at rest (take off its own offset)
        const r = el.getBoundingClientRect()
        const cx = r.left - b.x + r.width / 2, cy = r.top - b.y + r.height / 2
        const dx = px - cx, dy = py - cy
        const ex = Math.max(0, Math.abs(dx) - r.width / 2), ey = Math.max(0, Math.abs(dy) - r.height / 2)
        const t = Math.min(1, Math.hypot(ex, ey) / reach)
        const w = 1 - t * t * (3 - 2 * t)   // 1 on the button, easing smoothly to 0 at the edge of the zone
        isNear = w > 0
        // capped, so a button never slides over its neighbours
        tx = gsap.utils.clamp(-max, max, dx * strength * w); ty = gsap.utils.clamp(-max * 0.6, max * 0.6, dy * strength * w)
      }
      target.x = tx; target.y = ty
      if (isNear !== near) { near = isNear; if (icon) gsap.to(icon, { scale: near ? 1.12 : 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }) }
      if (!running) { running = true; gsap.ticker.add(tick) }
    }
    const move = e => { if (e.pointerType && e.pointerType !== 'mouse' && !import.meta.env.DEV) return; px = e.clientX; py = e.clientY; aim() }
    const away = () => { px = py = null; aim() }
    const scrolled = () => { if (px !== null) aim() }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', scrolled, { passive: true })
    document.documentElement.addEventListener('pointerleave', away)
    return () => {
      removeEventListener('pointermove', move); removeEventListener('scroll', scrolled)
      document.documentElement.removeEventListener('pointerleave', away)
      gsap.ticker.remove(tick); delete el.dataset.magnet
    }
  }, [ref, strength, reach, max])
}
