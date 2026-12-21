import { forwardRef, useId, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// Gnana, the site's little guide: a flat cartoon of the designer (big curly hair, full beard, orange tee, blue jeans,
// a pen in the pocket, a watch and a coffee). Drawn as an SVG rig: every limb is its own group that turns about its
// joint, so GSAP can make him breathe, blink, look at the cursor, talk (the mouth follows the words), pull faces,
// point, think, wave, sip coffee, walk and jump.
// Coordinates: the origin is on the ground between his feet; he is about 340 units tall and faces right (3/4 view).

const C = {
  line: '#2A1E1A', hair: '#2B1F1A', hair2: '#3B2A22', hairHi: '#6E4C3B', skin: '#E7AB82', skin2: '#CC8C64', skin3: '#B57552',
  tee: '#FF6421', tee2: '#E2501A', tee3: '#FF8A4F', denim: '#3D5DAA', denim2: '#2F4A8C', shoe: '#F7F4EE', sole: '#DDD5C9',
  blush: '#F2847C', lip: '#7A2A22', tongue: '#E4685E', beard: '#3E2C22',
}
// curls: [x, y, r]. The back mass is drawn twice (thick outline, then fill) so it reads as one shape with a clean edge.
const HAIR_BACK = [[6, -284, 52], [-44, -274, 27], [-44, -302, 25], [-24, -322, 25], [6, -332, 26], [36, -324, 24], [58, -302, 22], [66, -276, 17], [-56, -250, 20], [-50, -228, 15], [58, -254, 13], [-30, -336, 14], [52, -330, 12]]
const HAIR_FRONT = [[-30, -290, 14], [-12, -299, 14.5], [7, -303, 14.5], [25, -300, 13.5], [41, -292, 12], [-37, -268, 11], [-39, -250, 8.5], [53, -280, 8]]
// little curl marks on the hair (spirals drawn as two arcs)
const CURLS = [[-22, -320], [8, -330], [36, -318], [-46, -300], [-8, -300], [22, -302], [-50, -262], [54, -300]]

// props for the project scenes: popcorn (Nutri Pop), sunglasses and sparkles (Lumina), a chocolate box with hearts (Happy Hand)
const PILE = [[29.5, -138, 4.6], [35.5, -143.5, 5.4], [42.5, -140.5, 5], [49, -145.5, 5.4], [55.5, -140.5, 5], [59, -136.5, 3.6], [40, -148, 4.4], [26.5, -135.5, 3.4]]
const POPS = [[35, -139], [44, -141], [53, -139]]
const heart = (x, y, s) => `M${x} ${y + s * 0.9}C${x - s * 1.35} ${y + s * 0.05} ${x - s * 0.95} ${y - s * 1.05} ${x} ${y - s * 0.32}C${x + s * 0.95} ${y - s * 1.05} ${x + s * 1.35} ${y + s * 0.05} ${x} ${y + s * 0.9}Z`
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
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
      bag: $('.c-bag'), pops: q('.c-pops > g'), box: $('.c-box'), hearts: q('.c-hearts path'), shades: $('.c-shades'), sparks: q('.c-sparks path'),
      bulb: $('.c-bulb'), rays: q('.c-rays path'), pad: $('.c-pad'), ink: q('.c-ink path'), sweat: $('.c-sweat'),
    }
    // joints (in the drawing's own coordinates)
    const J = { neck: '8 -206', hipN: '14 -104', kneeN: '14 -60', hipF: '-14 -104', kneeF: '-14 -60', shN: '38 -184', elN: '44 -140', shF: '-38 -184', elF: '-42 -142' }
    gsap.set(parts.head, { svgOrigin: J.neck }); gsap.set(parts.torso, { svgOrigin: '0 -100' }); gsap.set(parts.body, { svgOrigin: '0 0' })
    gsap.set(parts.hair, { svgOrigin: '8 -250' })
    gsap.set(parts.thighN, { svgOrigin: J.hipN }); gsap.set(parts.shinN, { svgOrigin: J.kneeN })
    gsap.set(parts.thighF, { svgOrigin: J.hipF }); gsap.set(parts.shinF, { svgOrigin: J.kneeF })
    gsap.set(parts.armN, { svgOrigin: J.shN }); gsap.set(parts.foreN, { svgOrigin: J.elN })
    gsap.set(parts.armF, { svgOrigin: J.shF }); gsap.set(parts.foreF, { svgOrigin: J.elF })
    gsap.set(parts.eyes, { transformOrigin: '50% 50%' }); gsap.set(parts.wrist, { svgOrigin: '43.5 -102' })
    gsap.set(parts.browF, { svgOrigin: '3 -266' }); gsap.set(parts.browN, { svgOrigin: '31 -266' })
    gsap.set([parts.cup, parts.palm, parts.point, parts.pen, parts.happy, parts.winkL, parts.bag, parts.box, parts.shades, parts.bulb, parts.pad, parts.sweat, ...parts.sparks, ...parts.pops, ...parts.hearts], { autoAlpha: 0 })
    gsap.set(parts.bulb, { svgOrigin: '14 -372' }); gsap.set(parts.rays, { svgOrigin: '14 -394' })
    gsap.set([...parts.sparks, ...parts.pops, ...parts.hearts], { transformOrigin: '50% 50%' })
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
    const HIDE = [parts.palm, parts.point, parts.pen, parts.cup, parts.bag, parts.box, parts.shades, parts.bulb, parts.pad, parts.sweat, ...parts.sparks, ...parts.pops, ...parts.hearts]
    const reset = () => {
      loop?.kill(); loop = null; holding = null; armFBusy = false
      gsap.set(HIDE, { autoAlpha: 0 }); gsap.set(parts.fist, { autoAlpha: 1 })
      gsap.set(parts.eyes, { scaleY: 1 })
      if (faceNow !== 'calm') face('calm')
    }
    const act = (tl) => { busy?.kill(); reset(); busy = tl; return tl }
    const done = () => { busy = null }
    const hand = (n, at = 0) => tl => tl.set([parts.fist, parts.palm, parts.point], { autoAlpha: 0 }, at).set(parts[n], { autoAlpha: 1 }, at)
    const rest = (tl, at = '+=0.02', d = 0.5) => tl
      .to([parts.armN, parts.foreN, parts.wrist, parts.armF, parts.foreF, parts.head, parts.torso], { rotation: 0, duration: d, ease: 'power2.inOut' }, at)

    const wave = () => {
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
    const sip = () => act(gsap.timeline({ onComplete: done })
      .set(parts.cup, { autoAlpha: 1 }).set(parts.wrist, { rotation: 0 })
      .to(parts.armN, { rotation: 15, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.foreN, { rotation: -153, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.wrist, { rotation: 138, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.head, { rotation: 5, duration: 0.5, ease: 'power2.inOut' }, 0.2)
      .call(() => face('happy'), null, 0.5).call(() => mouth('closed'), null, 0.55)
      .fromTo(parts.steam, { autoAlpha: 0, y: 6, strokeDashoffset: 1 }, { autoAlpha: 0.85, y: -10, strokeDashoffset: 0, duration: 1, stagger: 0.22, ease: 'sine.out' }, 0.45)
      .to(parts.steam, { autoAlpha: 0, y: -22, duration: 0.6, stagger: 0.22, ease: 'sine.in' }, 1.25)
      .call(() => face('calm'), null, 2.1)
      .to([parts.armN, parts.foreN, parts.wrist, parts.head], { rotation: 0, duration: 0.55, ease: 'power2.inOut' }, 2.1)
      .set(parts.cup, { autoAlpha: 0 }))
    // a little jump for joy, with squash before and after
    const hop = () => act(gsap.timeline({ onComplete: done })
      .call(() => face('happy'))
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
      pad: () => gsap.timeline({ repeat: -1, repeatDelay: 1.6 }).fromTo(parts.ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.35, ease: 'none' }),
      box: () => {
        const tl = gsap.timeline({ repeat: -1 })
        parts.hearts.forEach((h, i) => tl
          .fromTo(h, { y: 6, scale: 0.4, autoAlpha: 0 }, { y: -16, scale: 1, autoAlpha: 1, duration: 0.55, ease: 'sine.out' }, i * 0.5)
          .to(h, { y: -42, x: [-6, 3, 7][i], autoAlpha: 0, duration: 0.8, ease: 'sine.in' }, i * 0.5 + 0.55))
        return tl
      },
    }
    // show a prop ('popcorn' | 'shades' | 'box' | 'bulb' | 'pad'), or put it away (null)
    const prop = (name) => {
      const tl = gsap.timeline({ onComplete: done })
        .to([parts.thighN, parts.shinN, parts.thighF, parts.shinF, parts.armF, parts.foreF], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
        .to(parts.body, { y: 0, duration: 0.3, ease: 'power2.out' }, 0)
      if (name === 'popcorn' || name === 'box' || name === 'pad') {
        tl.set(parts[{ popcorn: 'bag', box: 'box', pad: 'pad' }[name]], { autoAlpha: 1 }, 0)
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
      gsap.fromTo(parts.ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, stagger: 0.12, ease: 'none', overwrite: true })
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
      look, wave, sip, hop, watch, scratch, stretch, air, prop, burst, nod, scribble, pose, face, talk, mouth, idle,
      walk: (speed = 1) => { if (reduced) return; gait.target = 1; gait.speed = gsap.utils.clamp(0.4, 2.6, speed); startTicking() },
      stop: () => { gait.target = 0 },
      walking: () => gait.target > 0,
      busy: () => !!busy,
      parts,
    })
    return () => { blinkCall?.kill(); busy?.kill(); loop?.kill(); talking?.kill(); faceCall?.kill(); idleCall?.kill(); gsap.ticker.remove(step) }
  }, { scope: root })

  const u = s => `p6-${s}-${id}`
  const ol = { stroke: C.line, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg ref={root} className={className} viewBox="-124 -352 248 362" role="img" aria-label={title} overflow="visible">
      <defs>
        <g id={u('hb')}>{HAIR_BACK.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <g id={u('hf')}>{HAIR_FRONT.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <g id={u('pile')}>{PILE.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <linearGradient id={u('tee')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.tee2} /><stop offset=".35" stopColor={C.tee} /><stop offset="1" stopColor={C.tee} /></linearGradient>
      </defs>
      <ellipse cx="6" cy="2" rx="62" ry="7" fill="#17161A" opacity=".12" />
      <g className="c-body">
        {/* far leg (his right) */}
        <g className="c-thigh-f">
          <rect x="-29" y="-114" width="30" height="62" rx="14" fill={C.denim2} {...ol} />
          <g className="c-shin-f">
            <rect x="-27" y="-68" width="26" height="56" rx="12" fill={C.denim2} {...ol} />
            <Shoe x={-14} shade />
          </g>
        </g>
        {/* far arm, mostly behind the tee */}
        <g className="c-arm-f">
          <path d="M-50 -190 Q-60 -170 -56 -150 L-32 -150 L-30 -186 Z" fill={C.tee2} {...ol} />
          <g className="c-fore-f">
            <rect x="-51" y="-154" width="17" height="44" rx="8.5" fill={C.skin2} {...ol} />
            <circle cx="-42.5" cy="-108" r="9.5" fill={C.skin2} {...ol} />
          </g>
        </g>
        {/* near leg (his left) */}
        <g className="c-thigh-n">
          <rect x="-1" y="-114" width="30" height="62" rx="14" fill={C.denim} {...ol} />
          <path d="M14 -108 L14 -70" stroke={C.denim2} strokeWidth="2" opacity=".6" />
          <path d="M20 -110 Q24 -100 27 -98" fill="none" stroke={C.denim2} strokeWidth="2" opacity=".6" strokeLinecap="round" />
          <g className="c-shin-n">
            <rect x="1" y="-68" width="26" height="56" rx="12" fill={C.denim} {...ol} />
            <path d="M5 -50 Q8 -46 7 -40" fill="none" stroke="#5B7BC4" strokeWidth="2" strokeLinecap="round" opacity=".8" />
            <rect x="0" y="-24" width="28" height="9" rx="4" fill={C.denim2} />
            <Shoe x={14} />
          </g>
        </g>
        {/* torso */}
        <g className="c-torso">
          <path d="M-40 -190 C-18 -199 18 -199 40 -190 L47 -114 Q48 -99 34 -99 L-35 -99 Q-49 -99 -48 -114 Z" fill={`url(#${u('tee')})`} {...ol} />
          <path d="M-24 -190 C-28 -160 -30 -130 -28 -101 L-35 -100 C-38 -130 -38 -160 -33 -188 Z" fill={C.tee2} opacity=".55" />
          <path d="M36 -186 C40 -160 42 -130 41 -104" fill="none" stroke={C.tee3} strokeWidth="3" strokeLinecap="round" opacity=".7" />
          <path d="M-8 -196 Q8 -183 24 -196" fill={C.skin2} {...ol} />
          <path d="M-12 -194 Q8 -178 28 -194" fill="none" stroke={C.tee2} strokeWidth="3" />
          <path d="M-46 -108 Q0 -104 46 -108" fill="none" stroke={C.tee2} strokeWidth="2.4" opacity=".8" />
          <path d="M14 -124 Q22 -119 30 -123" fill="none" stroke={C.tee2} strokeWidth="2.2" strokeLinecap="round" opacity=".6" />
          {/* pocket with the pen */}
          <rect x="27" y="-182" width="4.6" height="18" rx="2" fill="#2F55C8" {...ol} strokeWidth="2" />
          <rect x="28.2" y="-185" width="2.2" height="9" rx="1" fill="#F7F4EE" />
          <path d="M14 -170 H36 V-156 Q36 -152 32 -152 H18 Q14 -152 14 -156 Z" fill={C.tee2} {...ol} strokeWidth="2.4" />
        </g>
        {/* head */}
        <g className="c-head">
          <rect x="-9" y="-212" width="26" height="22" rx="6" fill={C.skin2} {...ol} />
          <g className="c-hair">
            <use href={`#${u('hb')}`} fill={C.hair} stroke={C.line} strokeWidth="6" />
            <use href={`#${u('hb')}`} fill={C.hair} />
            <g fill="none" stroke={C.hair2} strokeWidth="7" strokeLinecap="round" opacity=".9">
              <path d="M-60 -262 q4 -14 16 -16" /><path d="M-48 -312 q8 -12 22 -12" /><path d="M40 -332 q12 2 18 12" /><path d="M64 -290 q6 10 2 20" />
            </g>
          </g>
          {/* ear */}
          <ellipse cx="-36" cy="-246" rx="8" ry="11" fill={C.skin2} {...ol} />
          <path d="M-38 -251 q4 3 2 9" fill="none" stroke={C.skin3} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-36 -270 C-38 -298 50 -300 51 -268 C52 -244 46 -222 31 -210 C19 -201 0 -201 -12 -209 C-30 -221 -36 -244 -36 -270 Z" fill={C.skin} {...ol} />
          <path d="M-36 -270 C-36 -252 -33 -240 -28 -232 C-30 -246 -28 -262 -22 -280 Z" fill={C.skin2} />
          {/* full beard, with the moustache over the mouth */}
          <path d="M-35 -262 C-30 -248 -22 -238 -6 -233 C4 -236 12 -238 18 -237 C26 -238 34 -236 40 -234 C46 -238 50 -244 52 -252 C55 -232 50 -208 36 -199 C24 -190 0 -189 -12 -197 C-28 -206 -38 -234 -35 -262 Z" fill={C.beard} {...ol} strokeWidth="2.6" />
          <g fill="none" stroke={C.hairHi} strokeWidth="2" strokeLinecap="round" opacity=".55">
            <path d="M-26 -226 q3 6 0 10" /><path d="M-16 -214 q4 4 3 9" /><path d="M44 -222 q-2 6 -6 9" /><path d="M0 -203 q5 3 10 2" />
          </g>
          <ellipse cx="-6" cy="-238" rx="7" ry="3.6" fill={C.blush} opacity=".45" />
          <ellipse cx="44" cy="-242" rx="5" ry="3.2" fill={C.blush} opacity=".45" />
          {/* mouths (one shows at a time) */}
          <g data-m="smile"><path d="M7 -223 Q18 -210 29 -223 Q18 -217.5 7 -223 Z" fill={C.lip} /><path d="M10 -221.6 Q18 -218.8 26 -221.6 L25 -220 Q18 -217.6 11 -220 Z" fill="#fff" /></g>
          <g data-m="grin"><path d="M4 -225 Q18 -201 32 -225 Q18 -220 4 -225 Z" fill={C.lip} /><path d="M7 -223.6 Q18 -219.6 29 -223.6 L28 -220.6 Q18 -217 8 -220.6 Z" fill="#fff" /><path d="M12 -210 Q18 -215 24 -210 Q18 -206.5 12 -210 Z" fill={C.tongue} /></g>
          <g data-m="open"><path d="M8 -224 Q18 -200 28 -224 Q18 -221 8 -224 Z" fill={C.lip} /><path d="M10 -223 Q18 -220.6 26 -223 L25 -221 Q18 -219 11 -221 Z" fill="#fff" /><path d="M12.5 -209.5 Q18 -214.5 23.5 -209.5 Q18 -205.8 12.5 -209.5 Z" fill={C.tongue} /></g>
          <g data-m="mid"><path d="M9 -223 Q18 -208 27 -223 Q18 -220 9 -223 Z" fill={C.lip} /><path d="M11 -222.4 Q18 -220.2 25 -222.4 L24.4 -220.8 Q18 -218.8 11.6 -220.8 Z" fill="#fff" /></g>
          <g data-m="o"><ellipse cx="18" cy="-216" rx="5.4" ry="7" fill={C.lip} /><ellipse cx="18" cy="-212.5" rx="3.4" ry="2.4" fill={C.tongue} /></g>
          <g data-m="e"><path d="M6 -223 Q18 -212 30 -223 Q18 -219.5 6 -223 Z" fill={C.lip} /><path d="M8 -222.4 Q18 -219.4 28 -222.4 L27 -219.4 Q18 -215.6 9 -219.4 Z" fill="#fff" /></g>
          <g data-m="closed"><path d="M9 -219.5 Q18 -215.5 27 -219.5" fill="none" stroke={C.lip} strokeWidth="3" strokeLinecap="round" /></g>
          <g data-m="flat"><path d="M10 -219 Q18 -218 26 -220.5" fill="none" stroke={C.lip} strokeWidth="3" strokeLinecap="round" /></g>
          <g data-m="smirk"><path d="M8 -219 Q20 -215 29 -223" fill="none" stroke={C.lip} strokeWidth="3.2" strokeLinecap="round" /></g>
          <path d="M2 -224 C5 -234 31 -234 34 -224 C29 -226.5 23 -229 18 -226 C13 -229 7 -226.5 2 -224 Z" fill={C.hair} stroke={C.line} strokeWidth="1.6" strokeLinejoin="round" />
          {/* nose */}
          <path d="M19 -246 Q25 -237 17 -233.5" fill="none" stroke={C.skin3} strokeWidth="2.8" strokeLinecap="round" />
          {/* eyes: open (with pupils that follow the cursor), happy arcs, a wink */}
          <g className="c-pupils">
            <g className="c-eye c-eye-f"><ellipse cx="3" cy="-252" rx="5.4" ry="6.8" fill="#1B1311" /><circle cx="5.2" cy="-255" r="2" fill="#fff" /><circle cx="1.4" cy="-249" r=".9" fill="#fff" /></g>
            <g className="c-eye c-eye-n"><ellipse cx="31" cy="-252" rx="5.2" ry="6.6" fill="#1B1311" /><circle cx="33.2" cy="-255" r="2" fill="#fff" /><circle cx="29.4" cy="-249" r=".9" fill="#fff" /></g>
          </g>
          <g className="c-happy" fill="none" stroke="#1B1311" strokeWidth="3.4" strokeLinecap="round"><path d="M-3 -250 Q3 -258 9 -250" /><path d="M25 -250 Q31 -258 37 -250" /></g>
          <path className="c-wink" d="M-3 -251 Q3 -247 9 -251" fill="none" stroke="#1B1311" strokeWidth="3.4" strokeLinecap="round" />
          <g className="c-brow-f"><path d="M-6 -266 Q2 -273 11 -267.5" fill="none" stroke={C.hair} strokeWidth="4.4" strokeLinecap="round" /></g>
          <g className="c-brow-n"><path d="M23 -267.5 Q31 -273 40 -266.5" fill="none" stroke={C.hair} strokeWidth="4.4" strokeLinecap="round" /></g>
          <g className="c-shades" stroke="#F71470" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M-10 -261 H15 V-251 Q15 -243 7 -243 H-2 Q-10 -243 -10 -251 Z" fill="#1E1638" />
            <path d="M19 -261 H44 V-251 Q44 -243 36 -243 H27 Q19 -243 19 -251 Z" fill="#1E1638" />
            <path d="M15 -257 Q17 -259.5 19 -257 M44 -259 L51 -262" fill="none" />
            <path d="M-5 -252 L1 -258 M24 -252 L30 -258" fill="none" stroke="#fff" strokeWidth="2" opacity=".75" />
          </g>
          <g className="c-hair">
            <use href={`#${u('hf')}`} fill={C.hair} stroke={C.line} strokeWidth="5" />
            <use href={`#${u('hf')}`} fill={C.hair} />
            <g fill="none" stroke={C.hairHi} strokeWidth="2.8" strokeLinecap="round" opacity=".9">
              {CURLS.map(([x, y]) => <path key={`${x}${y}`} d={`M${x - 6} ${y + 1} q6 -8 12 -1 q-3 4 -7 1`} />)}
            </g>
          </g>
          <path className="c-sweat" d="M54 -292 q5 8 0 11 q-5 -3 0 -11 Z" fill="#8FD3FF" stroke={C.line} strokeWidth="1.6" />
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
        {/* near arm (his left), with the watch */}
        <g className="c-arm-n">
          <rect x="35" y="-160" width="17" height="30" rx="8.5" fill={C.skin} {...ol} />
          <path d="M30 -193 Q54 -196 59 -168 L60 -150 Q46 -143 32 -150 Z" fill={C.tee} {...ol} />
          <path d="M46 -192 Q57 -184 59 -168 L60 -152 Q56 -150 52 -149 Q54 -172 46 -192 Z" fill={C.tee2} opacity=".7" />
          <g className="c-fore-n">
            <rect x="35" y="-146" width="17" height="42" rx="8.5" fill={C.skin} {...ol} />
            <rect x="34" y="-124" width="19" height="8" rx="2.5" fill="#1D1D22" {...ol} strokeWidth="2" />
            <rect x="41" y="-123" width="5" height="6" rx="1" fill="#5EC2FF" opacity=".85" />
            <g className="c-wrist">
              <g className="c-cup">
                <g className="c-steam" fill="none" stroke="#B9B2A6" strokeWidth="3" strokeLinecap="round">
                  <path pathLength="1" strokeDasharray="1" d="M38 -140 q-5 -8 0 -15 q5 -7 0 -14" />
                  <path pathLength="1" strokeDasharray="1" d="M46 -142 q-5 -8 0 -15 q5 -7 0 -14" />
                  <path pathLength="1" strokeDasharray="1" d="M54 -140 q-5 -8 0 -15 q5 -7 0 -14" />
                </g>
                <path d="M33 -128 L57 -128 L54 -96 Q53 -93 50 -93 L40 -93 Q37 -93 36 -96 Z" fill="#FBF8F2" {...ol} strokeWidth="2.6" />
                <path d="M34.3 -118 L55.7 -118 L55 -110 L35 -110 Z" fill={C.tee} />
                <rect x="31" y="-133" width="28" height="6" rx="2.5" fill="#E8E1D5" {...ol} strokeWidth="2.4" />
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
              <circle cx="43.5" cy="-102" r="10" fill={C.skin} {...ol} />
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
        <g className="c-sparks" stroke={C.line} strokeWidth="2" strokeLinejoin="round">
          {SPARKS.map(([x, y, r, c]) => <path key={x} d={star(x, y, r)} fill={c} />)}
        </g>
      </g>
    </svg>
  )
})

function Shoe({ x, shade }) {
  const ol = { stroke: C.line, strokeWidth: 3, strokeLinejoin: 'round' }
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-18 -18 C-18 -24 4 -27 10 -22 C22 -19 34 -14 36 -6 L36 -3 Q36 0 33 0 L-18 0 Q-22 0 -22 -4 L-22 -12 Q-22 -18 -18 -18 Z" fill={shade ? '#E9E4DB' : C.shoe} {...ol} />
      <path d="M-21 -5 L35.5 -5" stroke={C.sole} strokeWidth="4.5" />
      <path d="M-10 -11 Q8 -5 24 -13" fill="none" stroke={C.tee} strokeWidth="3.4" strokeLinecap="round" />
    </g>
  )
}
