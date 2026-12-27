import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Character } from './Character'
import { LINES } from './data'

// The character's drawing box (see Character.jsx): 248 x 362 units, x = 0 is 124 units in, the ground 352 units down.
const BW = 248, MID = 124, GROUND = 352
const WAIT = 1.55 // the walk-in starts while the headline's "idea" is being sketched (Hero.jsx)
const clamp = gsap.utils.clamp
const easeIO = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

// Gnana as the site's guide. He has spots on the page (spots[0] is the end of the headline, then one at the end of
// each project title): whenever one of them is fully on screen he jumps onto it, holds its prop and says its line;
// when none is, he jumps down into the bottom-left corner and walks in place as you scroll, facing the way you go.
// On first load he walks in from the right, dribbling the headline's orange full stop into place. Tap him any time.
// While he stands on a spot his layer is absolute, so it scrolls with the text and never lags behind it; during a
// jump and in the corner it is fixed.
export function Guide({ rootRef, spots, dotRef, intro, apiRef }) {
  const wrap = useRef(null), flip = useRef(null), hit = useRef(null), ch = useRef(null), ball = useRef(null), bub = useRef(null), bubIn = useRef(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const W = wrap.current, B = bub.current, BI = bubIn.current, BALL = ball.current, FL = flip.current
    // at: the spot he is on or heading to (-1 = the corner); t: 0..1 through a jump from src (a frozen point)
    const g = { at: 0, t: 1, src: null, cur: null, arc: 90, off: 0, face: 1, fixed: null, ready: false, intro: false,
      lastY: scrollY, vel: 0, still: 0, cand: 0, candN: 0, landedAt: 0, said: {}, bw: 0, bh: 0, side: '', hx: 0, hy: 0, docked: false, peek: 0, dist: 1 }
    let timers = [], hideCall, landCall, propCall, cancelled = false, taps = 0

    const vwNow = () => document.documentElement.clientWidth
    // the corner; peek (0..1) tucks him below the bottom edge while someone types on a phone
    const dockPos = () => { const k = (vwNow() < 700 ? 96 : 124) / 362; return { fx: 12 + 74 * k, fy: innerHeight - 8 + g.peek * 300 * k, k } }
    const spotPos = i => {
      const r = spots[i].ref.current.getBoundingClientRect(), k = r.width / BW
      return { fx: r.left + MID * k + (i === 0 ? g.off : 0), fy: r.top, k }
    }
    const posOf = p => (p < 0 ? dockPos() : spotPos(p))

    // where he should be: the spot whose whole body fits on screen nearest the middle (the one he is on is kept until
    // it is mostly gone), else the corner
    const pick = () => {
      const vh = innerHeight
      let best = -1, bestD = Infinity
      spots.forEach((s, i) => {
        const el = s.ref.current
        if (!el) return
        const r = el.getBoundingClientRect(), k = r.width / BW, head = r.top - 345 * k
        const ok = i === g.at ? head > -70 * k && r.top < vh + 30 : head > 8 && r.top < vh - 12
        if (!ok) return
        // the spot he is on gets a head start, so two spots near the middle can't trade him back and forth
        const d = Math.abs(r.top - 170 * k - vh / 2) - (i === g.at ? vh * 0.12 : 0)
        if (d < bestD) { bestD = d; best = i }
      })
      return best
    }
    // he only sets off once the same new place has been wanted for a few frames in a row (a fast fling passes
    // spots by in a blink: he waits for the page to settle instead of chasing every one), and not again until he
    // has landed and stood for a moment, unless the place he is on or heading to has gone off screen
    const decide = () => {
      const want = pick()
      if (want === g.at) { g.cand = g.at; g.candN = 0; return }
      if (want !== g.cand) { g.cand = want; g.candN = 0 }
      g.candN++
      const busy = g.t < 1 || performance.now() - g.landedAt < 700
      const gone = !stillOk(g.at)
      if (g.candN >= (gone ? 4 : busy ? 40 : 8)) go(want)
    }
    // is the place he is on (or heading to) still a fair place to be?
    const stillOk = i => {
      if (i < 0) return true
      const el = spots[i].ref.current
      if (!el) return false
      const r = el.getBoundingClientRect(), k = r.width / BW
      return r.top - 345 * k > -70 * k && r.top < innerHeight + 30
    }

    const pinnedNow = i => {
      if (i < 0) return false
      const pin = spots[i].ref.current?.closest('.pin-spacer')?.firstElementChild
      return !!pin && pin.style.position === 'fixed'
    }
    const setFixed = on => {
      if (g.fixed === on) return
      g.fixed = on
      W.style.position = B.style.position = BALL.style.position = on ? 'fixed' : 'absolute'
    }
    const turn = (f, d = 0.22) => {
      if (g.face === f) return
      g.face = f
      gsap.to(FL, { scaleX: f, duration: reduced ? 0 : d, ease: 'power2.inOut', overwrite: true })
    }

    // speech bubble: the line types itself out while his mouth moves, in an optional mood (see Character FACES)
    const PER = 0.034
    const say = (text, secs = 3.4, mood) => {
      if (!text) return
      const T = BI.querySelector('.bub-t')
      T.replaceChildren(...[...text].map(c => { const s = document.createElement('span'); s.textContent = c; return s }))
      g.bw = BI.offsetWidth; g.bh = BI.offsetHeight
      hideCall?.kill()
      gsap.fromTo(BI, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: reduced ? 0 : 0.42, ease: 'back.out(2.2)', overwrite: true })
      let talkFor = 0
      if (!reduced) {
        gsap.fromTo(T.children, { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: PER, delay: 0.1 })
        talkFor = ch.current.talk(text, PER, 0.1)
      }
      if (mood) ch.current.face(mood, secs * 0.8)
      hideCall = gsap.delayedCall(secs + talkFor * 0.6, () => gsap.to(BI, { scale: 0.85, autoAlpha: 0, duration: 0.2, ease: 'power2.in', overwrite: true }))
    }

    // the walk-in: he enters from the right edge facing left, the full stop rolling ahead of his feet
    const showDot = () => { BALL.style.visibility = 'hidden'; dotRef.current.style.opacity = 1 }
    const startIntro = () => {
      const a = spots[0].ref.current.getBoundingClientRect(), kh = a.width / BW
      const dist = vwNow() - (a.left + MID * kh) + 150 * kh // far enough that no part of him (mug, hair) peeks in
      g.off = g.dist = dist; g.intro = true
      turn(-1, 0)
      BALL.style.visibility = 'visible'
      const dur = clamp(0.9, 2.4, dist / (212 * 1.9 * kh)) // 212 units/s is his ground speed at walk(1)
      const walk = gsap.to(g, { off: 0, duration: dur, delay: WAIT, ease: 'none', onStart: () => ch.current.walk(dist / (dur * 212 * kh)), onComplete: arrive })
      timers = [walk, gsap.delayedCall(WAIT + dur - 0.1, () => ch.current.stop())]
    }
    const arrive = () => {
      g.intro = false; g.off = 0
      showDot(); ch.current.stop(); turn(1, 0.26)
      timers = [gsap.delayedCall(0.22, () => { ch.current.wave(); say(LINES.hello, 2.8, 'happy') }), gsap.delayedCall(3.9, () => { if (g.at === 0) say(LINES.scroll, 4.6) })]
    }
    // cut the intro short (he has to jump before he has arrived)
    const skipIntro = () => {
      timers.forEach(t => t.kill()); timers = []
      if (!g.intro) return
      g.intro = false; g.off = 0; showDot(); ch.current.stop()
    }

    // jump from wherever he is now to a spot or the corner
    const go = to => {
      skipIntro()
      const from = g.cur || posOf(g.at), dst = posOf(to)
      g.src = { ...from }; g.at = to; g.t = 0
      const dist = Math.hypot(dst.fx - from.fx, dst.fy - from.fy)
      g.arc = clamp(36, 120, dist * 0.22)
      turn(dst.fx < from.fx - 4 ? -1 : 1)
      const dur = reduced ? 0.01 : clamp(0.55, 0.9, 0.45 + dist / 2200)
      gsap.to(g, { t: 1, duration: dur, ease: 'none', overwrite: 'auto', onComplete: () => land(to) })
      landCall?.kill(); propCall?.kill()
      if (to !== 0) ch.current.mug(false) // the coffee stays on the first screen
      ch.current.stop()
      if (!reduced) { ch.current.air(true); landCall = gsap.delayedCall(dur * 0.8, () => ch.current.air(false)) }
      else ch.current.prop(null)
    }
    const land = p => {
      if (p !== g.at) return
      g.landedAt = performance.now()
      if (p === 0) ch.current.mug(true)
      if (landCall?.isActive() || landCall?.progress() < 1) { landCall.kill(); if (!reduced) ch.current.air(false) }
      if (p < 0) { if (!g.docked) { g.docked = true; say(LINES.dock, 2.6, 'wink') } return }
      const s = spots[p]
      turn(1)
      if (s.prop) propCall = gsap.delayedCall(reduced ? 0 : 0.16, () => { if (g.at === p && g.t >= 1) ch.current.prop(s.prop) })
      else if (s.pose) propCall = gsap.delayedCall(reduced ? 0 : 0.2, () => { if (g.at === p && g.t >= 1) ch.current.pose(s.pose()) })
      const now = performance.now(), fresh = now - (g.said[p] || -1e9) > 9000
      if (fresh && !s.quiet?.()) { g.said[p] = now; say(typeof s.land === 'function' ? s.land() : s.land, 4) }
    }

    const tick = () => {
      const root = rootRef.current
      if (!g.ready || !root || !spots[0].ref.current) return
      const rr = root.getBoundingClientRect(), vw = vwNow()

      decide()

      // in the corner he walks while the page scrolls, facing the way it goes
      const y = scrollY, v = y - g.lastY
      g.lastY = y; g.vel += (v - g.vel) * 0.25
      if (g.at < 0 && g.t >= 1 && !reduced) {
        if (Math.abs(g.vel) > 0.6) { ch.current.walk(clamp(0.6, 2.4, Math.abs(g.vel) / 8)); turn(g.vel > 0 ? 1 : -1); g.still = 0 }
        else if (++g.still === 6) ch.current.stop()
      }

      // where his feet are (fx, fy, viewport px) and how many px one drawing unit is (k)
      let p = posOf(g.at)
      if (g.t < 1) {
        const a = g.src, e = easeIO(g.t)
        p = { fx: a.fx + (p.fx - a.fx) * e, fy: a.fy + (p.fy - a.fy) * e - Math.sin(Math.PI * g.t) * g.arc, k: a.k + (p.k - a.k) * e }
      }
      g.cur = p
      const { fx, fy, k } = p
      // on a spot his layer scrolls with the page, except while that spot's section is pinned (the "What I do"
      // board): then the spot stays put on screen, so he must too, or phones (which scroll before scripts run)
      // show him sliding off and snapping back on every scroll
      setFixed(!(g.t >= 1 && g.at >= 0) || pinnedNow(g.at))
      const ox = g.fixed ? 0 : -rr.left, oy = g.fixed ? 0 : -rr.top // viewport -> layer coordinates
      W.style.transform = `translate(${fx - MID * k + ox}px,${fy - GROUND * k + oy}px) scale(${k})`
      g.hx = fx; g.hy = fy - 262 * k

      if (g.intro) {
        // the ball waits off the right edge with him and rolls in a little ahead of his feet, landing as the full stop
        const d = dotRef.current.getBoundingClientRect(), lead = Math.max(1, (vw + 12 - d.left) / g.dist)
        BALL.style.width = BALL.style.height = `${d.width}px`
        BALL.style.transform = `translate(${d.left + g.off * lead + ox}px,${d.top + oy}px)`
      }

      // the bubble sits beside his head: on the side he faces if it fits, else the other side, else above him
      if (g.bw) {
        const bw = g.bw, bh = g.bh, m = 10, R = fx + 72 * k + 8, L = fx - 72 * k - 8 - bw, bottom = fy - 284 * k
        const fitR = R + bw <= vw - m, fitL = L >= m
        const side = g.face > 0 ? (fitR ? 'r' : fitL ? 'l' : 't') : (fitL ? 'l' : fitR ? 'r' : 't')
        let bx = side === 'r' ? R : L, by = Math.max(m, bottom - bh) // beside his head, but never above the top of the screen
        if (side === 't') {
          bx = clamp(m, vw - m - bw, fx - bw / 2); by = fy - 360 * k - 16 - bh
          BI.style.setProperty('--tx', `${clamp(20, bw - 20, fx - bx)}px`)
        }
        if (side !== g.side) { g.side = side; BI.dataset.side = side }
        B.style.transform = `translate(${bx + ox}px,${by + oy}px)`
        B.style.visibility = g.peek > 0.3 ? 'hidden' : '' // tucked away while someone types on a phone
      }
    }

    const onMove = e => {
      if (!g.ready) return
      ch.current.look((e.clientX - g.hx) / (innerWidth * 0.45) * g.face, (e.clientY - g.hy) / (innerHeight * 0.5))
    }
    const onTap = () => {
      if (g.t < 1) return
      skipIntro()
      const s = g.at >= 0 ? spots[g.at] : null
      if (s?.prop && ch.current.burst()) { say(s.tap, 3); return }
      const [move, line, mood] = LINES.taps[taps++ % LINES.taps.length]
      ch.current[move](); say(line, 3, mood)
    }

    // for the sections: make him talk, nod, scribble on his notepad or cheer, wherever he is
    if (apiRef) apiRef.current = {
      say,
      nod: () => ch.current.nod(),
      scribble: () => ch.current.scribble(),
      // on spot i (standing there, not mid-jump): strike a pose and say a line
      poseAt: (i, pose, line) => { if (g.at === i && g.t >= 1) { ch.current.pose(pose); if (!spots[i].quiet?.()) say(line, 3.2) } },
      cheer: () => { if (g.t < 1) return; if (!ch.current.burst()) ch.current.hop() },
      wave: () => { if (g.t >= 1 && !(g.at >= 0 && spots[g.at].prop)) ch.current.wave() },
      peek: on => gsap.to(g, { peek: on && vwNow() < 700 ? 1 : 0, duration: reduced ? 0 : 0.4, ease: 'power2.inOut', overwrite: 'auto' }),
    }

    gsap.ticker.add(tick)
    addEventListener('pointermove', onMove, { passive: true })
    const button = hit.current
    button.addEventListener('click', onTap)
    document.fonts.ready.then(() => {
      if (cancelled) return
      g.ready = true
      const first = pick() // opened scrolled down: go straight to the right place
      if (first !== 0) { g.cand = first; go(first) }
      tick()
      ch.current.idle(true)
      if (g.at === 0) ch.current.mug(true)
      W.style.visibility = 'visible'
      if (g.at !== 0) return // the page opened scrolled down: no walk-in
      if (intro && !reduced) startIntro()
      else { showDot(); timers = [gsap.delayedCall(0.5, () => say(LINES.hello, 4))] }
    })
    return () => {
      cancelled = true
      gsap.ticker.remove(tick)
      removeEventListener('pointermove', onMove)
      button.removeEventListener('click', onTap)
      timers.forEach(t => t.kill()); hideCall?.kill(); landCall?.kill(); propCall?.kill(); gsap.killTweensOf(g)
    }
  }, [rootRef, spots, dotRef, intro, apiRef])

  return (
    <>
      <div className="guide-ball" ref={ball} aria-hidden="true" />
      <div className="guide" ref={wrap}>
        <div className="guide-flip" ref={flip}>
          <button className="guide-hit" type="button" ref={hit} data-cursor="hi" aria-label="Gnana, the little guide. Tap him to say hi">
            <Character ref={ch} />
          </button>
        </div>
      </div>
      <div className="bub" ref={bub} aria-hidden="true">
        <div className="bub-in" ref={bubIn} data-side="r">
          <span className="bub-t" />
          <svg className="bub-tail" viewBox="0 0 22 16" aria-hidden="true"><path d="M5 0 L1 14.5 L17 0" /></svg>
        </div>
      </div>
    </>
  )
}
