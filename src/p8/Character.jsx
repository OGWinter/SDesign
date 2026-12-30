import { forwardRef, useId, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// Gnana, the site's little guide: a chunky flat cartoon of the designer (a big cloud of curly black hair, round eyes
// and rosy cheeks, a red tee with a triangle badge, navy trousers, black sneakers), drawn with a thick ink outline.
// Drawn as an SVG rig: every limb is its own group that turns about its joint, so GSAP can make him breathe, blink,
// look at the cursor, talk (the mouth follows the words), pull faces, point, think, wave, sip coffee, walk and jump.
// Coordinates: the origin is on the ground between his feet; he is about 340 units tall and faces the viewer.

const C = {
  line: '#161515', hair: '#211D1C', hair2: '#2E2927', hairHi: '#4A4441', skin: '#D9956B', skin2: '#C47F57', skin3: '#9C5E3C',
  tee: '#EE4A2C', tee2: '#C93A22', tee3: '#FF6E4E', pant: '#1E2334', pant2: '#171A28', pantHi: '#3A4160', shoe: '#1A1918', sole: '#F3F0EA',
  blush: '#E8806A', lip: '#2A1210', tongue: '#E4685E',
}
// curls: [x, y, r]. The back mass is drawn twice (thick outline, then fill) so it reads as one cloud with a clean edge;
// the fringe curls are drawn one by one, each with its own outline, so the bumps show inside the hair as well.
const HAIR_BACK = [[0, -282, 54], [-50, -264, 19], [-56, -287, 19], [-46, -310, 21], [-24, -326, 23], [0, -332, 24], [24, -326, 23], [46, -310, 21], [56, -287, 19], [50, -264, 19], [-54, -250, 12], [54, -250, 12]]
const HAIR_FRONT = [[-46, -279, 15], [-25, -291, 18], [0, -295, 18.5], [25, -291, 18], [46, -279, 15]]

// props for the project scenes: popcorn (Nutri Pop), a night cream tube with calm stars (Age Essential), a chocolate box with
// hearts (Happy Hand); sunglasses and sparkles are spare
const PILE = [[29.5, -138, 4.6], [35.5, -143.5, 5.4], [42.5, -140.5, 5], [49, -145.5, 5.4], [55.5, -140.5, 5], [59, -136.5, 3.6], [40, -148, 4.4], [26.5, -135.5, 3.4]]
const POPS = [[35, -139], [44, -141], [53, -139]]
const heart = (x, y, s) => `M${x} ${y + s * 0.9}C${x - s * 1.35} ${y + s * 0.05} ${x - s * 0.95} ${y - s * 1.05} ${x} ${y - s * 0.32}C${x + s * 0.95} ${y - s * 1.05} ${x + s * 1.35} ${y + s * 0.05} ${x} ${y + s * 0.9}Z`
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
// Age Essential's calm star: four soft sides, flat tips
const calm = (x, y, r) => { const f = r * 0.1, k = r * 0.34; return `M${x - f} ${y - r}H${x + f}C${x + f} ${y - k} ${x + k} ${y - f} ${x + r} ${y - f}V${y + f}C${x + k} ${y + f} ${x + f} ${y + k} ${x + f} ${y + r}H${x - f}C${x - f} ${y + k} ${x - k} ${y + f} ${x - r} ${y + f}V${y - f}C${x - k} ${y - f} ${x - f} ${y - k} ${x - f} ${y - r}Z` }
const CALM = [[33, -157, 4.8], [46, -164, 6], [57.5, -155, 4.2]]
const SPARKS = [[-70, -322, 12, '#F71470'], [82, -306, 9, '#F78D60'], [74, -228, 7, '#F71470'], [-62, -230, 6.5, '#F78D60']]

// faces: brow lift/tilt (far, near), eyes ('open' | 'happy' | 'wink' | 'wide'), resting mouth
const FACES = {
  calm: { bf: [0, 0], bn: [0, 0], eyes: 'open', mouth: 'smile' },
  happy: { bf: [-3, -6], bn: [-3, 6], eyes: 'happy', mouth: 'grin' },
  wow: { bf: [-6, -4], bn: [-6, 4], eyes: 'wide', mouth: 'o' },
  think: { bf: [2, 8], bn: [-5, -2], eyes: 'open', mouth: 'flat' },
  wink: { bf: [1, 4], bn: [-4, 4], eyes: 'wink', mouth: 'grin' },
  sure: { bf: [-2, -3], bn: [1, 6], eyes: 'open', mouth: 'smirk' },
}
// which mouth a letter makes (very rough, but enough to read as talking)
const SHAPE = ch => /[aá]/.test(ch) ? 'open' : /[ou]/.test(ch) ? 'o' : /[eiy]/.test(ch) ? 'e' : /[mbp]/.test(ch) ? 'closed' : /[fv]/.test(ch) ? 'e' : 'mid'

export const Character = forwardRef(function Character({ className, title = 'Gnana, the designer, as a little cartoon' }, ref) {
  const id = useId().replace(/:/g, '')
  const root = useRef(null)
  const api = useRef({})
  useImperativeHandle(ref, () => api.current, []) // one stable object; its methods are filled in below

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const $ = s => q(s)[0]
    const parts = {
      body: $('.c-body'), head: $('.c-head'), torso: $('.c-torso'), hair: q('.c-hair'),
      thighN: $('.c-thigh-n'), shinN: $('.c-shin-n'), thighF: $('.c-thigh-f'), shinF: $('.c-shin-f'),
      armN: $('.c-arm-n'), foreN: $('.c-fore-n'), armF: $('.c-arm-f'), foreF: $('.c-fore-f'),
      eyes: q('.c-eye'), eyeF: $('.c-eye-f'), eyeN: $('.c-eye-n'), pupils: $('.c-pupils'), happy: $('.c-happy'), winkL: $('.c-wink'),
      browF: $('.c-brow-f'), browN: $('.c-brow-n'), mouths: Object.fromEntries(q('[data-m]').map(m => [m.dataset.m, m])),
      cup: $('.c-cup'), wrist: $('.c-wrist'), fist: $('.c-fist'), palm: $('.c-palm'), point: $('.c-point'), pen: $('.c-pen'), steam: q('.c-steam path'),
      bag: $('.c-bag'), pops: q('.c-pops > g'), box: $('.c-box'), hearts: q('.c-hearts path'), shades: $('.c-shades'), sparks: q('.c-sparks path'), tube: $('.c-tube'), calm: q('.c-calm path'), shoe: $('.c-shoe'), fizz: q('.c-fizz circle'),
      bulb: $('.c-bulb'), rays: q('.c-rays path'), pad: $('.c-pad'), ink: q('.c-ink path'), sweat: $('.c-sweat'),
    }
    // joints (in the drawing's own coordinates)
    const J = { neck: '0 -216', hipN: '16 -94', kneeN: '16 -58', hipF: '-16 -94', kneeF: '-16 -58', shN: '44 -200', elN: '53 -152', shF: '-44 -200', elF: '-53 -152' }
    gsap.set(parts.head, { svgOrigin: J.neck }); gsap.set(parts.torso, { svgOrigin: '0 -100' }); gsap.set(parts.body, { svgOrigin: '0 0' })
    gsap.set(parts.hair, { svgOrigin: '0 -250' })
    gsap.set(parts.thighN, { svgOrigin: J.hipN }); gsap.set(parts.shinN, { svgOrigin: J.kneeN })
    gsap.set(parts.thighF, { svgOrigin: J.hipF }); gsap.set(parts.shinF, { svgOrigin: J.kneeF })
    gsap.set(parts.armN, { svgOrigin: J.shN }); gsap.set(parts.foreN, { svgOrigin: J.elN })
    gsap.set(parts.armF, { svgOrigin: J.shF }); gsap.set(parts.foreF, { svgOrigin: J.elF })
    gsap.set(parts.eyes, { transformOrigin: '50% 50%' }); gsap.set(parts.wrist, { svgOrigin: '43.5 -102' }) // (inside a group moved 10 units out)
    gsap.set(parts.browF, { svgOrigin: '-18 -273' }); gsap.set(parts.browN, { svgOrigin: '18 -273' })
    gsap.set([parts.cup, parts.palm, parts.point, parts.pen, parts.happy, parts.winkL, parts.bag, parts.box, parts.tube, parts.shoe, parts.shades, parts.bulb, parts.pad, parts.sweat, ...parts.sparks, ...parts.pops, ...parts.hearts, ...parts.calm, ...parts.fizz], { autoAlpha: 0 })
    gsap.set(parts.cup, { transformOrigin: '30% 60%' })
    gsap.set(parts.bulb, { svgOrigin: '14 -372' }); gsap.set(parts.rays, { svgOrigin: '14 -394' })
    gsap.set([...parts.sparks, ...parts.pops, ...parts.hearts, ...parts.calm, ...parts.fizz], { transformOrigin: '50% 50%' })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---- face: mouth shapes, eyes, brows ----
    let mouthNow = null
    const mouth = n => {
      if (n === mouthNow || !parts.mouths[n]) return
      mouthNow = n
      for (const k in parts.mouths) parts.mouths[k].style.visibility = k === n ? 'visible' : 'hidden'
    }
    let faceNow = 'calm', faceCall
    const eyesAs = e => {
      gsap.set(parts.eyeF, { autoAlpha: e === 'open' || e === 'wide' ? 1 : 0 })
      gsap.set(parts.eyeN, { autoAlpha: e === 'open' || e === 'wide' || e === 'wink' ? 1 : 0 })
      gsap.set(parts.happy, { autoAlpha: e === 'happy' ? 1 : 0 }); gsap.set(parts.winkL, { autoAlpha: e === 'wink' ? 1 : 0 })
      gsap.to(parts.eyes, { scale: e === 'wide' ? 1.22 : 1, duration: 0.18, ease: 'back.out(3)', overwrite: 'auto' })
    }
    // face(name, secs): pull a face, and go back to calm after secs (0 = keep it)
    const face = (name = 'calm', secs = 0) => {
      const f = FACES[name] || FACES.calm
      faceNow = name; faceCall?.kill()
      gsap.to(parts.browF, { y: f.bf[0], rotation: f.bf[1], duration: reduced ? 0 : 0.2, ease: 'power2.out', overwrite: 'auto' })
      gsap.to(parts.browN, { y: f.bn[0], rotation: f.bn[1], duration: reduced ? 0 : 0.2, ease: 'power2.out', overwrite: 'auto' })
      eyesAs(f.eyes)
      if (!talking) mouth(f.mouth)
      if (secs) faceCall = gsap.delayedCall(secs, () => face('calm'))
    }
    // talk(text, per, delay): the mouth runs through shapes for the letters (one every two characters, in step with
    // the bubble typing them out at per seconds a character), then rests. Returns how long it takes.
    let talking = null
    const talk = (text = '', per = 0.04, delay = 0) => {
      talking?.kill()
      if (reduced || !text) return 0
      const tl = gsap.timeline({ delay, onComplete: () => { talking = null; mouth(FACES[faceNow]?.mouth || 'smile') } })
      let t = 0, i = 0, last = ''
      for (const ch of text.toLowerCase()) {
        if (i % 2 === 0) {
          let s = /[a-z]/.test(ch) ? SHAPE(ch) : /[.!?]/.test(ch) ? 'closed' : 'mid'
          if (s === last) s = s === 'mid' ? 'e' : 'mid'
          tl.call(mouth, [s], t); last = s
        }
        t += per; i++
      }
      tl.call(mouth, ['closed'], t).to({}, { duration: 0.12 })
      talking = tl
      gsap.to(parts.head, { rotation: '+=2.5', duration: 0.2, yoyo: true, repeat: Math.min(5, Math.floor(t / 0.4)) * 2 + 1, ease: 'sine.inOut', delay })
      return t + delay
    }

    // breathing, and the hair bouncing a beat behind
    const breath = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 1.6, ease: 'sine.inOut' } })
      .to(parts.torso, { scaleY: 1.018 }, 0).to(parts.head, { y: -1.6 }, 0).to([parts.armN, parts.armF], { y: -1.2 }, 0)
      .to(parts.hair, { y: -0.8, scaleY: 1.012 }, 0.25)
    if (reduced) breath.pause()

    // blinking, every few seconds (sometimes twice)
    let blinkCall
    const blink = () => {
      gsap.to(parts.eyes, { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: Math.random() < 0.2 ? 3 : 1, ease: 'power1.in' })
      blinkCall = gsap.delayedCall(gsap.utils.random(2.2, 5.5), blink)
    }
    if (!reduced) blinkCall = gsap.delayedCall(1.5, blink)

    // look at a point on the page (pupils, brows and a little head turn)
    const px = gsap.quickTo(parts.pupils, 'x', { duration: 0.35, ease: 'power3' })
    const py = gsap.quickTo(parts.pupils, 'y', { duration: 0.35, ease: 'power3' })
    const hr = gsap.quickTo(parts.head, 'rotation', { duration: 0.6, ease: 'power3' })
    const look = (dx, dy) => { // dx, dy roughly -1..1
      px(gsap.utils.clamp(-1, 1, dx) * 3.6); py(gsap.utils.clamp(-1, 1, dy) * 2.8); hr(gsap.utils.clamp(-1, 1, dx) * 4 + gsap.utils.clamp(-1, 1, dy) * 2)
    }

    // Walking is worked out every frame (not a looping timeline), so he eases in and out of a stride from any pose:
    // phase runs round the cycle, amp fades 0..1 as he starts and stops.
    const set = (el, prop, unit) => gsap.quickSetter(el, prop, unit)
    const S = {
      thN: set(parts.thighN, 'rotation', 'deg'), shN: set(parts.shinN, 'rotation', 'deg'), thF: set(parts.thighF, 'rotation', 'deg'), shF: set(parts.shinF, 'rotation', 'deg'),
      arN: set(parts.armN, 'rotation', 'deg'), feN: set(parts.foreN, 'rotation', 'deg'), arF: set(parts.armF, 'rotation', 'deg'), feF: set(parts.foreF, 'rotation', 'deg'),
      by: set(parts.body, 'y', 'px'), hy: set(parts.hair, 'y', 'px'), tr: set(parts.torso, 'rotation', 'deg'),
    }
    const gait = { phase: 0, amp: 0, target: 0, speed: 1, ticking: false }
    const STRIDE = 0.86 // seconds per full cycle at speed 1
    const step = (time, dt) => {
      gait.amp += (gait.target - gait.amp) * Math.min(1, dt / 1000 * 7)
      gait.phase += (dt / 1000) * (Math.PI * 2 / STRIDE) * gait.speed * (0.35 + 0.65 * gait.amp)
      const a = gait.amp, p = gait.phase
      const leg = (th, sh, ph) => { th(-26 * a * Math.sin(ph)); sh(40 * a * Math.max(0, Math.cos(ph)) ** 1.3) }
      leg(S.thN, S.shN, p); leg(S.thF, S.shF, p + Math.PI)
      if (!busy) { S.arN(22 * a * Math.sin(p)); S.feN(-14 * a - 8 * a * Math.abs(Math.sin(p))) }
      if (!busy || !armFBusy) { S.arF(-22 * a * Math.sin(p)); S.feF(-14 * a - 8 * a * Math.abs(Math.sin(p))) }
      S.by(-4.5 * a * Math.abs(Math.cos(p)))
      S.hy(2.2 * a * Math.abs(Math.cos(p - 0.7))) // the hair lands a moment after the body
      S.tr(2.2 * a)
      if (gait.target === 0 && a < 0.004) {
        gait.amp = 0; leg(S.thN, S.shN, 0); leg(S.thF, S.shF, 0); S.by(0); S.hy(0); S.tr(0)
        if (!busy) { S.arN(0); S.feN(0) } if (!armFBusy) { S.arF(0); S.feF(0) }
        gsap.ticker.remove(step); gait.ticking = false
      }
    }
    const startTicking = () => { if (!gait.ticking) { gait.ticking = true; gsap.ticker.add(step) } }

    let busy = null, loop = null, holding = null, armFBusy = false
    // every move starts from his plain self: put back anything the last one swapped (hands, props, face)
    const HIDE = [parts.palm, parts.point, parts.pen, parts.cup, parts.bag, parts.box, parts.tube, parts.shoe, parts.shades, parts.bulb, parts.pad, parts.sweat, ...parts.sparks, ...parts.pops, ...parts.hearts, ...parts.calm, ...parts.fizz]
    const reset = () => {
      loop?.kill(); loop = null; holding = null; armFBusy = false
      gsap.set(HIDE, { autoAlpha: 0 }); gsap.set(parts.fist, { autoAlpha: 1 })
      gsap.set(parts.eyes, { scaleY: 1 })
      if (faceNow !== 'calm') face('calm')
    }
    const act = (tl) => { busy?.kill(); reset(); busy = tl; return tl }
    const done = () => { busy = null; if (mugOn && gsap.getProperty(parts.cup, 'autoAlpha') < 1) showMug() }
    const hand = (n, at = 0) => tl => tl.set([parts.fist, parts.palm, parts.point], { autoAlpha: 0 }, at).set(parts[n], { autoAlpha: 1 }, at)
    const rest = (tl, at = '+=0.02', d = 0.5) => tl
      .to([parts.armN, parts.foreN, parts.wrist, parts.armF, parts.foreF, parts.head, parts.torso], { rotation: 0, duration: d, ease: 'power2.inOut' }, at)

    const wave = () => mugOn ? waveFar() : waveNear()
    const waveNear = () => {
      const tl = gsap.timeline({ onComplete: done })
        .to(parts.armN, { rotation: -128, duration: 0.42, ease: 'back.out(1.5)' })
        .to(parts.foreN, { rotation: -38, duration: 0.42, ease: 'power2.out' }, 0)
        .call(() => face('happy'), null, 0.1)
      hand('palm', 0.16)(tl)
      tl.to(parts.foreN, { rotation: -6, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0.42)
        .to(parts.head, { rotation: -5, duration: 0.4, ease: 'sine.inOut' }, 0.25)
        .to(parts.torso, { rotation: -2, duration: 0.4, ease: 'sine.inOut' }, 0.25)
      rest(tl)
      tl.set(parts.palm, { autoAlpha: 0 }, '<0.18').set(parts.fist, { autoAlpha: 1 }, '<').call(() => face('calm'), null, '<0.1')
      return act(tl)
    }
    // coffee: lift the cup to the chest, eyes closed, steam rising
    // the mug (on the first screen): he holds it in his near hand, and steam curls off it now and then. Moves that
    // need that hand put it away for a moment (it comes back when they finish); he waves with the other hand.
    let mugOn = false, steamCall
    const steam = () => {
      steamCall = gsap.delayedCall(gsap.utils.random(3.5, 6), steam)
      if (!mugOn || busy || reduced) return
      gsap.fromTo(parts.steam, { autoAlpha: 0, y: 6, strokeDashoffset: 1 }, { autoAlpha: 0.8, y: -8, strokeDashoffset: 0, autoRound: false, duration: 1.1, stagger: 0.3, ease: 'sine.out', overwrite: 'auto' })
      gsap.to(parts.steam, { autoAlpha: 0, y: -20, duration: 0.7, stagger: 0.3, ease: 'sine.in', delay: 1.2 })
    }
    const showMug = () => { gsap.set(parts.wrist, { rotation: 0 }); gsap.fromTo(parts.cup, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: reduced ? 0 : 0.35, ease: 'back.out(2)' }) }
    const mug = on => {
      if (on === mugOn) return
      mugOn = on; steamCall?.kill()
      if (on) { if (!busy) showMug(); steamCall = gsap.delayedCall(1, steam) }
      else { gsap.to(parts.cup, { autoAlpha: 0, duration: reduced ? 0 : 0.2 }); gsap.set(parts.steam, { autoAlpha: 0 }) }
    }
    // waving with the far hand (the near one has the mug)
    const waveFar = () => act(gsap.timeline({ onComplete: () => { armFBusy = false; done() } })
      .call(() => { armFBusy = true; gsap.set(parts.cup, { autoAlpha: 1 }) }, null, 0)
      .to(parts.armF, { rotation: 128, duration: 0.42, ease: 'back.out(1.5)' }, 0)
      .to(parts.foreF, { rotation: 38, duration: 0.42, ease: 'power2.out' }, 0)
      .call(() => face('happy'), null, 0.1)
      .to(parts.foreF, { rotation: 26, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0.42)
      .to(parts.head, { rotation: 5, duration: 0.4, ease: 'sine.inOut' }, 0.25)
      .to([parts.armF, parts.foreF, parts.head], { rotation: 0, duration: 0.5, ease: 'power2.inOut' })
      .call(() => face('calm'), null, '<0.1'))
    const sip = () => act(gsap.timeline({ onComplete: done })
      .set(parts.cup, { autoAlpha: 1 }).set(parts.wrist, { rotation: 0 })
      // (the three turns add up to a small tilt, so the mug stays nearly upright on the way to his mouth)
      .to(parts.armN, { rotation: 20, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(parts.foreN, { rotation: 140, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(parts.wrist, { rotation: -205, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(parts.head, { rotation: 4, duration: 0.5, ease: 'power2.inOut' }, 0.2)
      .call(() => face('happy'), null, 0.5).call(() => mouth('closed'), null, 0.55)
      .fromTo(parts.steam, { autoAlpha: 0, y: 6, strokeDashoffset: 1 }, { autoAlpha: 0.85, y: -10, strokeDashoffset: 0, autoRound: false, duration: 1, stagger: 0.22, ease: 'sine.out' }, 0.45)
      .to(parts.steam, { autoAlpha: 0, y: -22, duration: 0.6, stagger: 0.22, ease: 'sine.in' }, 1.25)
      .call(() => face('calm'), null, 2.1)
      .to([parts.armN, parts.foreN, parts.wrist, parts.head], { rotation: 0, duration: 0.55, ease: 'power2.inOut' }, 2.1)
      .call(() => gsap.set(parts.cup, { autoAlpha: mugOn ? 1 : 0 })))
    // a little jump for joy, with squash before and after
    const hop = () => act(gsap.timeline({ onComplete: done })
      .call(() => { face('happy'); if (mugOn) gsap.set(parts.cup, { autoAlpha: 1 }) })
      .to(parts.body, { scaleY: 0.92, scaleX: 1.05, duration: 0.1, ease: 'power2.out' })
      .to(parts.body, { y: -30, scaleY: 1.06, scaleX: 0.97, duration: 0.22, ease: 'power2.out' })
      .to([parts.armN, parts.armF], { rotation: (i) => (i ? 40 : -40), duration: 0.2 }, '<')
      .to(parts.hair, { y: 5, duration: 0.18, ease: 'power2.out' }, '<0.05')
      .to(parts.body, { y: 0, scaleY: 1, scaleX: 1, duration: 0.28, ease: 'bounce.out' })
      .to(parts.hair, { y: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' }, '<')
      .to([parts.armN, parts.armF], { rotation: 0, duration: 0.3 }, '<')
      .call(() => face('calm'), null, '+=0.3'))
    // looks at his watch: "is it that time already?"
    const watch = () => act(gsap.timeline({ onComplete: done })
      .to(parts.armN, { rotation: -32, duration: 0.45, ease: 'power2.inOut' })
      .to(parts.foreN, { rotation: -105, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(parts.head, { rotation: 10, duration: 0.45, ease: 'power2.inOut' }, 0.05)
      .to(parts.pupils, { x: 3, y: 3, duration: 0.3 }, 0.1)
      .call(() => face('wow'), null, 0.9)
      .to(parts.head, { rotation: 4, duration: 0.2, ease: 'power2.out' }, 1.1)
      .to(parts.pupils, { x: 0, y: 0, duration: 0.3 }, 1.4)
      .call(() => face('calm'), null, 1.6)
      .to([parts.armN, parts.foreN, parts.head], { rotation: 0, duration: 0.5, ease: 'power2.inOut' }, 1.6))
    // scratches his head, thinking
    const scratch = () => act(gsap.timeline({ onComplete: done })
      .call(() => face('think'))
      .to(parts.armN, { rotation: -150, duration: 0.5, ease: 'power2.inOut' })
      .to(parts.foreN, { rotation: -95, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(parts.head, { rotation: 6, duration: 0.4 }, 0.1)
      .to(parts.foreN, { rotation: -82, duration: 0.11, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0.5)
      .to(parts.hair, { y: -1.5, duration: 0.11, repeat: 7, yoyo: true }, 0.5)
      .call(() => face('calm'), null, 1.5)
      .to([parts.armN, parts.foreN, parts.head], { rotation: 0, duration: 0.5, ease: 'power2.inOut' }, 1.4))
    // a big stretch, arms up
    const stretch = () => act(gsap.timeline({ onComplete: done })
      .call(() => face('happy'))
      .to([parts.armN, parts.armF], { rotation: (i) => (i ? 160 : -160), duration: 0.6, ease: 'power2.inOut' })
      .to([parts.foreN, parts.foreF], { rotation: (i) => (i ? 20 : -20), duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(parts.body, { scaleY: 1.04, duration: 0.6, ease: 'power2.inOut' }, 0)
      .call(() => mouth('o'), null, 0.4)
      .to(parts.body, { scaleY: 1, duration: 0.5, ease: 'power2.inOut' }, 1.3)
      .call(() => face('calm'), null, 1.4)
      .to([parts.armN, parts.armF, parts.foreN, parts.foreF], { rotation: 0, duration: 0.55, ease: 'power2.inOut' }, 1.3))

    // mid-air pose for a jump (knees up, arms up, mouth open); air(false) lands, with a squash
    const air = (on) => {
      if (on) { gait.target = 0; gait.amp = 0; if (gait.ticking) { gsap.ticker.remove(step); gait.ticking = false } }
      const d = on ? 0.2 : 0.32, ease = on ? 'power2.out' : 'back.out(1.6)'
      const tl = gsap.timeline({ onComplete: done })
        .to(parts.thighN, { rotation: on ? -38 : 0, duration: d, ease }, 0).to(parts.shinN, { rotation: on ? 62 : 0, duration: d, ease }, 0)
        .to(parts.thighF, { rotation: on ? 16 : 0, duration: d, ease }, 0).to(parts.shinF, { rotation: on ? 46 : 0, duration: d, ease }, 0)
        .to(parts.armN, { rotation: on ? -146 : 0, duration: d, ease }, 0).to(parts.foreN, { rotation: on ? -24 : 0, duration: d, ease }, 0)
        .to(parts.armF, { rotation: on ? 140 : 0, duration: d, ease }, 0).to(parts.foreF, { rotation: on ? 24 : 0, duration: d, ease }, 0)
        .to(parts.body, { y: 0, duration: d }, 0)
        .to(parts.hair, { y: on ? 6 : 0, duration: on ? 0.25 : 0.6, ease: on ? 'power2.out' : 'elastic.out(1.1, 0.35)' }, 0)
      if (on) tl.call(() => face('wow'), null, 0)
      else tl.to(parts.body, { scaleY: 0.9, scaleX: 1.06, duration: 0.08, ease: 'power2.out' }, 0)
        .to(parts.body, { scaleY: 1, scaleX: 1, duration: 0.35, ease: 'elastic.out(1, 0.45)' }, 0.08)
        .call(() => face('calm'), null, d * 0.5)
      return act(tl)
    }

    // poses for the "what I do" scenes: point | think | present | draw | null
    const pose = (name) => {
      const tl = gsap.timeline({ onComplete: done })
      if (name === 'point') {
        hand('point')(tl)
        tl.to(parts.armN, { rotation: -112, duration: 0.45, ease: 'back.out(1.4)' }, 0).to(parts.foreN, { rotation: -14, duration: 0.45, ease: 'power2.out' }, 0)
          .to(parts.head, { rotation: -6, duration: 0.4, ease: 'power2.out' }, 0.05).call(() => face('sure'), null, 0.1)
      } else if (name === 'think') {
        tl.to(parts.armN, { rotation: 36, duration: 0.5, ease: 'power2.inOut' }, 0).to(parts.foreN, { rotation: -206, duration: 0.5, ease: 'power2.inOut' }, 0)
          .to(parts.armF, { rotation: -28, duration: 0.5, ease: 'power2.inOut' }, 0).to(parts.foreF, { rotation: -70, duration: 0.5, ease: 'power2.inOut' }, 0)
          .to(parts.head, { rotation: 8, duration: 0.5, ease: 'power2.inOut' }, 0).to(parts.pupils, { x: 2, y: -3, duration: 0.4 }, 0.1)
          .call(() => face('think'), null, 0.1)
        armFBusy = true
      } else if (name === 'present') {
        hand('palm')(tl)
        tl.to(parts.armN, { rotation: -70, duration: 0.5, ease: 'back.out(1.6)' }, 0).to(parts.foreN, { rotation: -30, duration: 0.5, ease: 'power2.out' }, 0)
          .to(parts.armF, { rotation: 58, duration: 0.5, ease: 'back.out(1.6)' }, 0).to(parts.foreF, { rotation: 20, duration: 0.5, ease: 'power2.out' }, 0)
          .call(() => face('happy'), null, 0.15)
        armFBusy = true
      } else if (name === 'draw') {
        tl.set(parts.pen, { autoAlpha: 1 }, 0).set(parts.wrist, { rotation: 0 }, 0)
          .to(parts.armN, { rotation: -62, duration: 0.45, ease: 'power2.inOut' }, 0).to(parts.foreN, { rotation: -42, duration: 0.45, ease: 'power2.inOut' }, 0)
          .to(parts.head, { rotation: 6, duration: 0.4 }, 0).call(() => face('sure'), null, 0.1)
      } else {
        rest(tl, 0, 0.45)
        tl.to(parts.pupils, { x: 0, y: 0, duration: 0.3 }, 0)
      }
      act(tl)
      if (name === 'draw' && !reduced) tl.add(() => {
        loop = gsap.timeline({ repeat: -1 })
          .to(parts.foreN, { rotation: -54, duration: 0.16, ease: 'sine.inOut' }).to(parts.foreN, { rotation: -36, duration: 0.2, ease: 'sine.inOut' })
          .to(parts.armN, { rotation: -56, duration: 0.18, ease: 'sine.inOut' }, 0).to(parts.armN, { rotation: -66, duration: 0.18, ease: 'sine.inOut' }, 0.18)
      }, 0.45)
      if (name === 'point' && !reduced) tl.add(() => { loop = gsap.to(parts.foreN, { rotation: -22, duration: 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }) }, 0.45)
      if (name === 'think' && !reduced) tl.add(() => { loop = gsap.to(parts.foreN, { rotation: -200, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }) }, 0.5)
      return tl
    }

    // holding a project prop: the arm comes up to the chest (the wrist turns back so the prop stays upright)
    const hold = (tl) => tl.set(parts.wrist, { rotation: 0 }, 0)
      .to(parts.armN, { rotation: 15, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(parts.foreN, { rotation: -153, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(parts.wrist, { rotation: 138, duration: 0.5, ease: 'power2.inOut' }, 0)
    const loops = {
      popcorn: () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
        parts.pops.forEach((k, i) => tl
          .fromTo(k, { x: 0, y: 8, rotation: 0, autoAlpha: 1 }, { x: [-13, 2, 14][i], y: [-30, -42, -27][i], rotation: [-150, 130, 210][i], duration: 0.42, ease: 'power2.out' }, i * 0.22)
          .to(k, { x: `+=${[-5, 1, 6][i]}`, y: [-12, -24, -8][i], autoAlpha: 0, duration: 0.34, ease: 'power1.in' }, i * 0.22 + 0.42))
        return tl
      },
      shades: () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.2 })
        parts.sparks.forEach((p, i) => tl
          .fromTo(p, { scale: 0, rotation: -40, autoAlpha: 1 }, { scale: 1, rotation: 20, duration: 0.42, ease: 'back.out(3)' }, i * 0.32)
          .to(p, { scale: 0, rotation: 80, duration: 0.34, ease: 'power2.in' }, i * 0.32 + 0.8))
        return tl
      },
      bulb: () => gsap.timeline({ repeat: -1, yoyo: true }).fromTo(parts.rays, { scale: 0.75, autoAlpha: 0.35 }, { scale: 1.12, autoAlpha: 1, duration: 0.6, ease: 'sine.inOut' }),
      pad: () => gsap.timeline({ repeat: -1, repeatDelay: 1.6 }).fromTo(parts.ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.5, stagger: 0.35, ease: 'none' }),
      box: () => {
        const tl = gsap.timeline({ repeat: -1 })
        parts.hearts.forEach((h, i) => tl
          .fromTo(h, { y: 6, scale: 0.4, autoAlpha: 0 }, { y: -16, scale: 1, autoAlpha: 1, duration: 0.55, ease: 'sine.out' }, i * 0.5)
          .to(h, { y: -42, x: [-6, 3, 7][i], autoAlpha: 0, duration: 0.8, ease: 'sine.in' }, i * 0.5 + 0.55))
        return tl
      },
      // refresh: fizz bubbles rise off the Pepsi sneaker, like off a cold drink
      shoe: () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.2 })
        parts.fizz.forEach((b, i) => tl
          .fromTo(b, { y: 6, scale: 0.4, autoAlpha: 0 }, { y: -14, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'sine.out' }, i * 0.3)
          .to(b, { y: -36, x: [-4, 3, 5][i], scale: 0.7, autoAlpha: 0, duration: 0.7, ease: 'sine.in' }, i * 0.3 + 0.5))
        return tl
      },
      // calm, not loud: three soft stars drift up from the tube, one after another
      tube: () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 })
        parts.calm.forEach((s, i) => tl
          .fromTo(s, { y: 8, scale: 0.3, rotation: -35, autoAlpha: 0 }, { y: -8, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, ease: 'sine.out' }, i * 0.6)
          .to(s, { y: -30, rotation: 30, autoAlpha: 0, duration: 1, ease: 'sine.in' }, i * 0.6 + 0.7))
        return tl
      },
    }
    // show a prop ('popcorn' | 'tube' | 'box' | 'shoe' | 'shades' | 'bulb' | 'pad'), or put it away (null)
    const prop = (name) => {
      const tl = gsap.timeline({ onComplete: done })
        .to([parts.thighN, parts.shinN, parts.thighF, parts.shinF, parts.armF, parts.foreF], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
        .to(parts.body, { y: 0, duration: 0.3, ease: 'power2.out' }, 0)
      if (name === 'popcorn' || name === 'box' || name === 'pad' || name === 'tube' || name === 'shoe') {
        tl.set(parts[{ popcorn: 'bag', box: 'box', pad: 'pad', tube: 'tube', shoe: 'shoe' }[name]], { autoAlpha: 1 }, 0)
        hold(tl).to(parts.head, { rotation: 4, duration: 0.45, ease: 'power2.inOut' }, 0.15)
        tl.call(() => face(name === 'pad' ? 'sure' : 'happy'), null, 0.3)
      } else if (name === 'bulb') {
        tl.fromTo(parts.bulb, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.5, ease: 'back.out(2.4)' }, 0.1)
          .to(parts.head, { rotation: -5, duration: 0.4, ease: 'power2.out' }, 0.1).to(parts.head, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 0.8)
          .to([parts.armN, parts.foreN, parts.wrist], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
          .call(() => face('wow'), null, 0.1).call(() => face('happy'), null, 0.9)
      } else if (name === 'shades') {
        tl.fromTo(parts.shades, { y: -28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'bounce.out' }, 0.05)
          .to(parts.head, { rotation: -7, duration: 0.3, ease: 'power2.out' }, 0.5).to(parts.head, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 1)
          .to([parts.armN, parts.foreN, parts.wrist], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
          .call(() => mouth('smirk'), null, 0.6)
      } else {
        tl.to([parts.armN, parts.foreN, parts.wrist, parts.head], { rotation: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
      }
      act(tl)
      if (loops[name] && !reduced) { holding = name; tl.add(() => { if (holding === name) loop = loops[name]() }, 0.45) }
      else if (loops[name]) { holding = name; gsap.set(name === 'shades' ? parts.sparks : [], { autoAlpha: 1, scale: 1 }) }
      return tl
    }
    // a tap while he holds a prop: a happy hop and the prop's little show again
    const burst = () => {
      if (!holding || reduced) return false
      loop?.restart()
      face('happy', 0.9)
      gsap.timeline().to(parts.body, { y: -10, duration: 0.16, ease: 'power2.out' }).to(parts.body, { y: 0, duration: 0.3, ease: 'bounce.out' })
        .to(parts.hair, { y: 4, duration: 0.14 }, 0).to(parts.hair, { y: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' }, 0.16)
      return true
    }

    // small gestures that keep whatever he is holding: a nod, and pen scribbles on the notepad
    const nod = () => { if (!reduced) gsap.timeline().to(parts.head, { rotation: 6, duration: 0.14, ease: 'power2.out' }).to(parts.head, { rotation: -2, duration: 0.16 }).to(parts.head, { rotation: 0, duration: 0.2 }) }
    const scribble = () => {
      if (reduced || holding !== 'pad') return
      gsap.fromTo(parts.ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.35, stagger: 0.12, ease: 'none', overwrite: true })
      gsap.timeline().to(parts.head, { rotation: 7, duration: 0.15 }).to(parts.head, { rotation: 5, duration: 0.1, repeat: 3, yoyo: true }).to(parts.head, { rotation: 0, duration: 0.3 })
    }

    // fidgets when he has been standing about with nothing to do
    let idleOn = false, idleCall, fidgets = 0
    const FIDGETS = [sip, watch, scratch, stretch, sip]
    const idleTick = () => {
      if (idleOn && !busy && !holding && gait.target === 0 && !talking) FIDGETS[fidgets++ % FIDGETS.length]()
      idleCall = gsap.delayedCall(gsap.utils.random(7, 12), idleTick)
    }
    const idle = on => {
      idleOn = on && !reduced
      if (idleOn && !idleCall) idleCall = gsap.delayedCall(gsap.utils.random(5, 8), idleTick)
      if (!idleOn) { idleCall?.kill(); idleCall = null }
    }

    mouth('smile')
    Object.assign(api.current, {
      look, wave, sip, mug, hop, watch, scratch, stretch, air, prop, burst, nod, scribble, pose, face, talk, mouth, idle,
      walk: (speed = 1) => { if (reduced) return; gait.target = 1; gait.speed = gsap.utils.clamp(0.4, 2.6, speed); startTicking() },
      stop: () => { gait.target = 0 },
      walking: () => gait.target > 0,
      busy: () => !!busy,
      parts,
    })
    return () => { steamCall?.kill(); blinkCall?.kill(); busy?.kill(); loop?.kill(); talking?.kill(); faceCall?.kill(); idleCall?.kill(); gsap.ticker.remove(step) }
  }, { scope: root })

  const u = s => `p8-${s}-${id}`
  const ol = { stroke: C.line, strokeWidth: 4.2, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg ref={root} className={className} viewBox="-124 -352 248 362" role="img" aria-label={title} overflow="visible">
      <defs>
        <g id={u('hb')}>{HAIR_BACK.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <g id={u('pile')}>{PILE.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <linearGradient id={u('tee')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.tee2} /><stop offset=".22" stopColor={C.tee} /><stop offset="1" stopColor={C.tee} /></linearGradient>
      </defs>
      <ellipse cx="0" cy="2" rx="60" ry="7" fill="#17161A" opacity=".16" />
      <g className="c-body">
        {/* far leg (his right, on the left of the picture) */}
        <g className="c-thigh-f">
          <rect x="-33" y="-100" width="33" height="56" rx="8" fill={C.pant2} {...ol} />
          <path d="M-26 -90 V-52" stroke={C.pantHi} strokeWidth="3.6" strokeLinecap="round" />
          <g className="c-shin-f">
            <rect x="-32" y="-64" width="31" height="50" rx="8" fill={C.pant2} {...ol} />
            <rect x="-29.7" y="-70" width="26.4" height="9" fill={C.pant2} />
            <path d="M-25 -60 V-24" stroke={C.pantHi} strokeWidth="3.6" strokeLinecap="round" />
            <Shoe x={-19} shade />
          </g>
        </g>
        {/* far arm (on the left of the picture) */}
        <g className="c-arm-f">
          <g className="c-fore-f">
            <rect x="-63" y="-160" width="20" height="52" rx="10" fill={C.skin2} {...ol} />
            <circle cx="-53" cy="-105" r="13" fill={C.skin2} {...ol} />
          </g>
          <rect x="-64" y="-216" width="31" height="66" rx="15.5" fill={C.tee2} {...ol} transform="rotate(12 -48.5 -183)" />
        </g>
        {/* near leg */}
        <g className="c-thigh-n">
          <rect x="0" y="-100" width="33" height="56" rx="8" fill={C.pant} {...ol} />
          <path d="M8 -90 V-52" stroke={C.pantHi} strokeWidth="3.6" strokeLinecap="round" />
          <g className="c-shin-n">
            <rect x="1" y="-64" width="31" height="50" rx="8" fill={C.pant} {...ol} />
            <rect x="3.3" y="-70" width="26.4" height="9" fill={C.pant} />
            <path d="M9 -60 V-24" stroke={C.pantHi} strokeWidth="3.6" strokeLinecap="round" />
            <Shoe x={19} />
          </g>
        </g>
        {/* torso: a boxy tee, darker down the left, with the triangle badge */}
        <g className="c-torso">
          <path d="M-41 -218 C-18 -224 18 -224 41 -218 L47 -101 Q47 -91 37 -90 L-37 -90 Q-47 -91 -47 -101 Z" fill={`url(#${u('tee')})`} {...ol} />
          <path d="M-37 -95 C-41 -130 -41 -175 -36 -214" fill="none" stroke={C.tee2} strokeWidth="6" opacity=".55" strokeLinecap="round" />
          <path d="M-3 -189 H25 L11 -165 Z" fill="#F6F3EE" {...ol} />
          <path d="M4.6 -184.5 H17.4 L11 -173.5 Z" fill={C.line} strokeLinejoin="round" stroke={C.line} strokeWidth="1" />
        </g>
        {/* head */}
        <g className="c-head">
          <rect x="-12" y="-236" width="24" height="16" rx="6" fill={C.skin2} {...ol} />
          {/* the head is drawn at full size and scaled down from the top of the hair */}
          <g transform="translate(0 -337) scale(.89) translate(0 337)">
          <g className="c-hair">
            <use href={`#${u('hb')}`} fill={C.hair} stroke={C.line} strokeWidth="9" />
            <use href={`#${u('hb')}`} fill={C.hair} />
            <path d="M-18 -310 q8 -9 18 -5" fill="none" stroke={C.hairHi} strokeWidth="4.2" strokeLinecap="round" />
          </g>
          {/* ears */}
          <ellipse cx="-55" cy="-247" rx="8" ry="11" fill={C.skin2} {...ol} />
          <ellipse cx="55" cy="-247" rx="8" ry="11" fill={C.skin} {...ol} />
          <path d="M-54 -266 C-54 -297 54 -297 54 -266 L53 -248 C51 -219 32 -202 0 -202 C-32 -202 -51 -219 -53 -248 Z" fill={C.skin} {...ol} />
          <path d="M-53 -262 C-53 -240 -46 -221 -33 -209 C-42 -228 -44 -246 -42 -268 Z" fill={C.skin2} opacity=".55" />
          <ellipse cx="-33" cy="-232" rx="10.5" ry="5.6" fill={C.blush} opacity=".75" />
          <ellipse cx="33" cy="-232" rx="10.5" ry="5.6" fill={C.blush} opacity=".75" />
          {/* mouths (one shows at a time) */}
          <g data-m="smile"><path d="M-11 -227 Q0 -216 11 -227" fill="none" stroke={C.line} strokeWidth="4" strokeLinecap="round" /></g>
          <g data-m="grin"><path d="M-12 -228 Q0 -208 12 -228 Q0 -224.5 -12 -228 Z" fill={C.lip} stroke={C.line} strokeWidth="2.6" strokeLinejoin="round" /><path d="M-5 -215 Q0 -219.5 5 -215 Q0 -211.6 -5 -215 Z" fill={C.tongue} /></g>
          <g data-m="open"><path d="M-8 -229 Q0 -206 8 -229 Q0 -226 -8 -229 Z" fill={C.lip} stroke={C.line} strokeWidth="2.6" strokeLinejoin="round" /><path d="M-4.5 -213 Q0 -217.5 4.5 -213 Q0 -209.6 -4.5 -213 Z" fill={C.tongue} /></g>
          <g data-m="mid"><path d="M-8 -227 Q0 -213 8 -227 Q0 -224.5 -8 -227 Z" fill={C.lip} stroke={C.line} strokeWidth="2.6" strokeLinejoin="round" /></g>
          <g data-m="o"><ellipse cx="0" cy="-220" rx="4.8" ry="6.2" fill={C.lip} stroke={C.line} strokeWidth="2.6" /><ellipse cx="0" cy="-217.2" rx="2.6" ry="1.8" fill={C.tongue} /></g>
          <g data-m="e"><path d="M-11 -227 Q0 -215 11 -227 Q0 -224 -11 -227 Z" fill={C.lip} stroke={C.line} strokeWidth="2.6" strokeLinejoin="round" /><path d="M-8 -226 Q0 -224 8 -226 L7 -223.6 Q0 -221.4 -7 -223.6 Z" fill="#fff" /></g>
          <g data-m="closed"><path d="M-8 -223 Q0 -219.5 8 -223" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round" /></g>
          <g data-m="flat"><path d="M-8 -222 Q0 -221.4 8 -223" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round" /></g>
          <g data-m="smirk"><path d="M-10 -222 Q2 -218 10 -227" fill="none" stroke={C.line} strokeWidth="4" strokeLinecap="round" /></g>
          {/* nose */}
          <path d="M-1 -246 Q6 -241 0 -236" fill="none" stroke={C.skin3} strokeWidth="3.6" strokeLinecap="round" />
          {/* eyes: open (with pupils that follow the cursor), happy arcs, a wink */}
          <g className="c-pupils">
            <g className="c-eye c-eye-f"><ellipse cx="-18" cy="-253" rx="6.4" ry="7.4" fill={C.line} /><circle cx="-15.8" cy="-256.4" r="2.5" fill="#fff" /></g>
            <g className="c-eye c-eye-n"><ellipse cx="18" cy="-253" rx="6.4" ry="7.4" fill={C.line} /><circle cx="20.2" cy="-256.4" r="2.5" fill="#fff" /></g>
          </g>
          <g className="c-happy" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round"><path d="M-24 -251 Q-18 -259 -12 -251" /><path d="M12 -251 Q18 -259 24 -251" /></g>
          <path className="c-wink" d="M-24 -252 Q-18 -248 -12 -252" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round" />
          <g className="c-brow-f"><path d="M-27 -272 Q-18 -275 -10 -273" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round" /></g>
          <g className="c-brow-n"><path d="M10 -273 Q18 -275 27 -272" fill="none" stroke={C.line} strokeWidth="3.8" strokeLinecap="round" /></g>
          <g className="c-shades" stroke="#F71470" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M-31 -262 H-6 V-252 Q-6 -244 -14 -244 H-23 Q-31 -244 -31 -252 Z" fill="#1E1638" />
            <path d="M6 -262 H31 V-252 Q31 -244 23 -244 H14 Q6 -244 6 -252 Z" fill="#1E1638" />
            <path d="M-6 -258 Q0 -261 6 -258 M31 -260 L50 -262 M-31 -260 L-50 -262" fill="none" />
            <path d="M-26 -253 L-20 -259 M11 -253 L17 -259" fill="none" stroke="#fff" strokeWidth="2" opacity=".75" />
          </g>
          <g className="c-hair">
            {HAIR_FRONT.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={C.hair} stroke={C.line} strokeWidth="3.4" />)}
          </g>
          <path className="c-sweat" d="M56 -292 q5 8 0 11 q-5 -3 0 -11 Z" fill="#8FD3FF" stroke={C.line} strokeWidth="1.6" />
          </g>
          <g className="c-bulb">
            <g className="c-rays" fill="none" stroke="#FFB21E" strokeWidth="3.4" strokeLinecap="round">
              <path d="M14 -424 V-432 M36 -415 L42 -421 M45 -394 H53 M-8 -415 L-14 -421 M-17 -394 H-25" />
            </g>
            <path d="M14 -414 C27 -414 33 -404 32 -395 C31 -387 25 -383 23 -377 H5 C3 -383 -3 -387 -4 -395 C-5 -404 1 -414 14 -414 Z" fill="#FFD43B" stroke={C.line} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M8 -396 Q11 -390 14 -396 Q17 -390 20 -396" fill="none" stroke="#E08A00" strokeWidth="2" strokeLinecap="round" />
            <rect x="5" y="-377" width="18" height="9" rx="2.5" fill="#C9C1B3" stroke={C.line} strokeWidth="2.4" />
            <path d="M6 -395 Q5 -405 13 -408" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
          </g>
        </g>
        {/* near arm (his left) */}
        <g className="c-arm-n">
          <g className="c-fore-n">
            <rect x="43" y="-160" width="20" height="52" rx="10" fill={C.skin} {...ol} />
            <g transform="translate(10 0)">
            <g className="c-wrist">
              <g className="c-cup">
                <g className="c-steam" fill="none" stroke="#B9B2A6" strokeWidth="3.2" strokeLinecap="round">
                  <path pathLength="1" strokeDasharray="1" d="M62 -136 q-5 -8 0 -15 q5 -7 0 -14" />
                  <path pathLength="1" strokeDasharray="1" d="M74 -138 q-5 -8 0 -15 q5 -7 0 -14" />
                </g>
                <path d="M54 -119 C38 -121 38 -95 54 -97" fill="none" stroke={C.line} strokeWidth="11" strokeLinecap="round" />
                <path d="M54 -119 C38 -121 38 -95 54 -97" fill="none" stroke="#FBF8F2" strokeWidth="3.4" strokeLinecap="round" />
                <path d="M52 -126 H84 V-97 Q84 -88 75 -88 H61 Q52 -88 52 -97 Z" fill="#FBF8F2" {...ol} />
                {/* the triangle mark from his tee */}
                <path d="M59.5 -117 H76.5 L68 -102.5 Z" fill={C.tee} stroke={C.line} strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M64.2 -114 H71.8 L68 -107.6 Z" fill="#FBF8F2" />
                <ellipse cx="68" cy="-126" rx="16" ry="4.2" fill="#6B3E26" {...ol} strokeWidth="3.4" />
              </g>
              <g className="c-bag">
                <g className="c-pops" fill="#FFF4D6" stroke={C.line} strokeWidth="2">
                  {POPS.map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="4.2" /><circle cx={x + 3.4} cy={y - 2.4} r="3.4" /><circle cx={x - 2.8} cy={y - 2.6} r="3.2" /></g>)}
                </g>
                <use href={`#${u('pile')}`} fill="#FFF4D6" stroke={C.line} strokeWidth="4.4" />
                <use href={`#${u('pile')}`} fill="#FFF4D6" />
                <path d="M26 -137 L61 -137 L57.5 -92 Q57 -89 54 -89 L33 -89 Q30 -89 29.5 -92 Z" fill="#E8402F" />
                <path d="M34 -137 H40 L39.2 -89 H34.6 Z M47 -137 H53 L51.8 -89 H47.6 Z" fill="#FFC83D" />
                <path d="M26 -137 L61 -137 L57.5 -92 Q57 -89 54 -89 L33 -89 Q30 -89 29.5 -92 Z" fill="none" {...ol} strokeWidth="2.4" />
              </g>
              <g className="c-box">
                <g className="c-hearts" fill="#E2306A" stroke={C.line} strokeWidth="1.8" strokeLinejoin="round">
                  {[[33, -140], [45, -146], [56, -139]].map(([x, y]) => <path key={x} d={heart(x, y, 5.2)} />)}
                </g>
                <rect x="20" y="-131" width="47" height="35" rx="3.5" fill="#A30445" {...ol} strokeWidth="2.4" />
                <path d="M21.5 -122.5 H65.5" stroke="#7E0335" strokeWidth="3" />
                <path d="M28.5 -129.6 V-97.4" stroke="#5D2F77" strokeWidth="4.5" />
                <path d={heart(46, -111.5, 9.5)} fill="#5A3221" stroke="#FFF3D1" strokeWidth="2.2" strokeLinejoin="round" />
                <g fill="#8A5636"><circle cx="42.6" cy="-112.5" r="2" /><circle cx="49.4" cy="-112.5" r="2" /><circle cx="46" cy="-107.6" r="2" /></g>
              </g>
              <g className="c-tube">
                <g className="c-calm" fill="#C98150" stroke={C.line} strokeWidth="1.6" strokeLinejoin="round">
                  {CALM.map(([x, y, r]) => <path key={x} d={calm(x, y, r)} />)}
                </g>
                {/* the night cream tube, upright: crimped top, white body with the logo and name, green flip cap */}
                <path d="M33 -100 H54 V-90 Q54 -86 50 -86 H37 Q33 -86 33 -90 Z" fill="#204B42" {...ol} strokeWidth="2.4" />
                <path d="M34 -94.6 H53" stroke="#163A33" strokeWidth="1.4" />
                <path d="M29.6 -143 H57.4 Q56.6 -121 54 -99.5 H33 Q30.4 -121 29.6 -143 Z" fill="#FBF8F2" {...ol} strokeWidth="2.4" />
                <path d="M38.5 -136 H48.5" stroke="#204B42" strokeWidth="3" strokeLinecap="round" />
                <path d="M39.5 -131.2 H47.5" stroke="#204B42" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M37.5 -124.6 H49.5" stroke="#26302D" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M39 -120.6 H48 M40 -117.6 H47" stroke="#9AA59F" strokeWidth="1" strokeLinecap="round" />
                <rect x="29" y="-150" width="29" height="7.5" rx="1.4" fill="#EDE8DF" {...ol} strokeWidth="2.2" />
                <path d="M32.5 -148.4 V-144.6 M36 -148.4 V-144.6 M39.5 -148.4 V-144.6 M43 -148.4 V-144.6 M46.5 -148.4 V-144.6 M50 -148.4 V-144.6 M53.5 -148.4 V-144.6" stroke="#B9B1A4" strokeWidth="1.1" strokeLinecap="round" />
              </g>
              {/* the Pepsi sneaker (his concept), held up by the heel so the side shows: white, navy heel, red wave, blue stripe, toe out */}
              <g className="c-shoe">
                <g className="c-fizz" fill="#FFFFFF" stroke="#0F0E96" strokeWidth="1.8">
                  {[[74, -146, 3.8], [90, -154, 3.2], [106, -147, 3.6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
                </g>
                <g transform="translate(43 -105) rotate(-14) scale(1.45) translate(-17 110)">
                  <path d="M16 -101 L17.5 -121 Q18.5 -126.5 24 -125.5 L33 -123.5 Q37 -114 47 -112 L61 -108.5 Q70 -106 70.5 -101 Z" fill="#FBF8F2" {...ol} strokeWidth="2" />
                  <path d="M18 -103 L19 -120.5 Q19.8 -124.3 24 -123.6 L28.5 -122.8 L27.5 -103 Z" fill="#081E57" />
                  <path d="M30 -103 Q40 -119 59 -108 Q52 -103.5 30 -103 Z" fill="#FF1400" />
                  <path d="M29 -108 Q40 -121.5 51 -111" fill="none" stroke="#0F0E96" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M35.5 -119.5 L39 -116.6 M38.6 -121.4 L42.2 -118.4 M41.8 -116.6 L45.2 -114.4" stroke={C.line} strokeWidth="1.3" strokeLinecap="round" />
                  {/* a little red, white and blue globe on the side */}
                  <circle cx="44" cy="-106.5" r="3.4" fill="#0F0E96" stroke="#FBF8F2" strokeWidth="1" />
                  <path d="M40.6 -106.5 A3.4 3.4 0 0 1 47.4 -106.5 Q44 -105 40.6 -106.5 Z" fill="#FF1400" />
                  <path d="M14.5 -101.5 H66.5 Q71.5 -101.5 71.5 -96.5 Q71.5 -92 66.5 -92 H18.5 Q14.5 -92 14.5 -96.5 Z" fill="#FBF8F2" {...ol} strokeWidth="2" />
                  <path d="M17 -96.8 H69" stroke="#0F0E96" strokeWidth="1.5" strokeLinecap="round" />
                </g>
              </g>
              <g className="c-pad">
                <rect x="25" y="-140" width="36" height="46" rx="3" fill="#FFFDF7" {...ol} strokeWidth="2.4" />
                <path d="M30 -124 H56 M30 -116 H56 M30 -108 H56" stroke="#B9C6E8" strokeWidth="1.6" />
                <g className="c-ink" fill="none" stroke={C.tee} strokeWidth="2.2" strokeLinecap="round">
                  <path pathLength="1" strokeDasharray="1" d="M31 -127 q3 -4 6 0 t6 0 t6 0 t5 0" />
                  <path pathLength="1" strokeDasharray="1" d="M31 -119 q3 -4 6 0 t6 0 t6 0" />
                  <path pathLength="1" strokeDasharray="1" d="M31 -111 q3 -4 6 0 t6 0" />
                </g>
                <g fill="#6B6772">{[30, 37, 44, 51, 57].map(x => <circle key={x} cx={x} cy="-140" r="2" />)}</g>
              </g>
            </g>
            {/* the pen, held point-down for drawing */}
            <g className="c-pen">
              <rect x="40.5" y="-104" width="6" height="30" rx="2.4" fill="#2F55C8" {...ol} strokeWidth="2" />
              <path d="M40.8 -76 L43.5 -66 L46.2 -76 Z" fill="#F7F4EE" {...ol} strokeWidth="1.8" />
            </g>
            <g className="c-fist">
              <circle cx="43" cy="-105" r="13" fill={C.skin} {...ol} />
              <path d="M39 -97 Q43 -95 47 -97" fill="none" stroke={C.skin3} strokeWidth="2" strokeLinecap="round" />
            </g>
            <g className="c-point">
              <rect x="40.4" y="-100" width="6.4" height="22" rx="3.2" fill={C.skin} {...ol} strokeWidth="2.4" />
              <circle cx="43.5" cy="-103" r="10" fill={C.skin} {...ol} />
              <path d="M37 -99 Q41 -96 45 -98" fill="none" stroke={C.skin3} strokeWidth="2" strokeLinecap="round" />
            </g>
            <g className="c-palm">
              {[-20, -7, 6, 19].map((r, i) => <rect key={r} x={40.3} y={-100} width="6.4" height={i === 0 || i === 3 ? 17 : 20} rx="3.2" fill={C.skin} {...ol} strokeWidth="2.4" transform={`rotate(${r} 43.5 -104)`} />)}
              <rect x="40.3" y="-106" width="6.4" height="15" rx="3.2" fill={C.skin} {...ol} strokeWidth="2.4" transform="rotate(66 43.5 -104)" />
              <circle cx="43.5" cy="-104" r="11" fill={C.skin} {...ol} />
            </g>
            </g>
          </g>
          <rect x="33" y="-216" width="31" height="66" rx="15.5" fill={C.tee} {...ol} transform="rotate(-12 48.5 -183)" />
          
        </g>
        <g className="c-sparks" stroke={C.line} strokeWidth="2" strokeLinejoin="round">
          {SPARKS.map(([x, y, r, c]) => <path key={x} d={star(x, y, r)} fill={c} />)}
        </g>
      </g>
    </svg>
  )
})

function Shoe({ x, shade }) {
  const ol = { stroke: C.line, strokeWidth: 4.2, strokeLinejoin: 'round' }
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-21 -13 C-21 -37 21 -37 21 -13 L21 -7 Q21 0 14 0 L-14 0 Q-21 0 -21 -7 Z" fill={shade ? '#0F0E0E' : C.shoe} {...ol} />
      <path d="M-18 -5.5 Q0 -1 18 -5.5" fill="none" stroke={C.sole} strokeWidth="7" strokeLinecap="round" />
      <path d="M-12 -17 Q0 -10 12 -18" fill="none" stroke={C.tee} strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}
