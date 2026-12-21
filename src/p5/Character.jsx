import { forwardRef, useId, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// Gnana, the site's little guide: a flat cartoon of the designer (curly hair, beard, orange tee, blue jeans, a pen in
// the pocket, a watch and a coffee). Drawn as an SVG rig: every limb is its own group that turns about its joint, so
// GSAP can make him breathe, blink, look at the cursor, wave, sip coffee and walk.
// Coordinates: the origin is on the ground between his feet; he is about 340 units tall and faces right (3/4 view).

const C = {
  line: '#2A1E1A', hair: '#2B1F1A', hairHi: '#6B4A3A', skin: '#E7AB82', skin2: '#CC8C64', skin3: '#B57552',
  tee: '#FF6421', tee2: '#E2501A', denim: '#3D5DAA', denim2: '#2F4A8C', shoe: '#F7F4EE', sole: '#DDD5C9', blush: '#F2847C',
}
const HAIR_BACK = [[6, -282, 52], [-46, -272, 26], [-42, -300, 25], [-20, -320, 25], [10, -328, 25], [38, -318, 24], [58, -294, 22], [62, -268, 16], [-54, -246, 20], [-48, -224, 15], [54, -248, 12]]
const HAIR_FRONT = [[-30, -288, 14], [-12, -297, 14], [7, -301, 14], [25, -298, 13], [40, -290, 12], [-37, -266, 11], [-39, -247, 8.5]]

// props for the project scenes: popcorn (Nutri Pop), sunglasses and sparkles (Lumina), a chocolate box with hearts (Happy Hand)
const PILE = [[29.5, -138, 4.6], [35.5, -143.5, 5.4], [42.5, -140.5, 5], [49, -145.5, 5.4], [55.5, -140.5, 5], [59, -136.5, 3.6], [40, -148, 4.4], [26.5, -135.5, 3.4]]
const POPS = [[35, -139], [44, -141], [53, -139]]
const heart = (x, y, s) => `M${x} ${y + s * 0.9}C${x - s * 1.35} ${y + s * 0.05} ${x - s * 0.95} ${y - s * 1.05} ${x} ${y - s * 0.32}C${x + s * 0.95} ${y - s * 1.05} ${x + s * 1.35} ${y + s * 0.05} ${x} ${y + s * 0.9}Z`
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
const SPARKS = [[-70, -322, 12, '#F71470'], [82, -306, 9, '#F78D60'], [74, -228, 7, '#F71470'], [-62, -230, 6.5, '#F78D60']]

export const Character = forwardRef(function Character({ className, title = 'Gnana, the designer, as a little cartoon' }, ref) {
  const id = useId().replace(/:/g, '')
  const root = useRef(null)
  const api = useRef({})
  useImperativeHandle(ref, () => api.current, []) // one stable object; its methods are filled in below

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const $ = s => q(s)[0]
    const parts = {
      body: $('.c-body'), head: $('.c-head'), torso: $('.c-torso'),
      thighN: $('.c-thigh-n'), shinN: $('.c-shin-n'), thighF: $('.c-thigh-f'), shinF: $('.c-shin-f'),
      armN: $('.c-arm-n'), foreN: $('.c-fore-n'), armF: $('.c-arm-f'), foreF: $('.c-fore-f'),
      eyes: q('.c-eye'), pupils: $('.c-pupils'), happy: $('.c-happy'), mouth: $('.c-mouth'), mouthO: $('.c-mouth-o'), cup: $('.c-cup'),
      wrist: $('.c-wrist'), fist: $('.c-fist'), palm: $('.c-palm'), steam: q('.c-steam path'),
      bag: $('.c-bag'), pops: q('.c-pops > g'), box: $('.c-box'), hearts: q('.c-hearts path'), shades: $('.c-shades'), sparks: q('.c-sparks path'),
      bulb: $('.c-bulb'), rays: q('.c-rays path'), pad: $('.c-pad'), ink: q('.c-ink path'),
    }
    // joints (in the drawing's own coordinates)
    const J = { neck: '8 -206', hipN: '14 -104', kneeN: '14 -60', hipF: '-14 -104', kneeF: '-14 -60', shN: '38 -184', elN: '44 -140', shF: '-38 -184', elF: '-42 -142' }
    gsap.set(parts.head, { svgOrigin: J.neck }); gsap.set(parts.torso, { svgOrigin: '0 -100' })
    gsap.set(parts.thighN, { svgOrigin: J.hipN }); gsap.set(parts.shinN, { svgOrigin: J.kneeN })
    gsap.set(parts.thighF, { svgOrigin: J.hipF }); gsap.set(parts.shinF, { svgOrigin: J.kneeF })
    gsap.set(parts.armN, { svgOrigin: J.shN }); gsap.set(parts.foreN, { svgOrigin: J.elN })
    gsap.set(parts.armF, { svgOrigin: J.shF }); gsap.set(parts.foreF, { svgOrigin: J.elF })
    gsap.set(parts.eyes, { transformOrigin: '50% 50%' }); gsap.set(parts.wrist, { svgOrigin: '43.5 -102' })
    gsap.set([parts.mouthO, parts.cup, parts.palm, parts.happy, parts.bag, parts.box, parts.shades, parts.bulb, parts.pad, ...parts.sparks, ...parts.pops, ...parts.hearts], { autoAlpha: 0 })
    gsap.set(parts.bulb, { svgOrigin: '14 -372' }); gsap.set(parts.rays, { svgOrigin: '14 -394' })
    gsap.set([...parts.sparks, ...parts.pops, ...parts.hearts], { transformOrigin: '50% 50%' })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    // breathing
    const breath = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 1.6, ease: 'sine.inOut' } })
      .to(parts.torso, { scaleY: 1.018 }, 0).to(parts.head, { y: -1.6 }, 0).to([parts.armN, parts.armF], { y: -1.2 }, 0)
    if (reduced) breath.pause()

    // blinking, every few seconds
    let blinkCall
    const blink = () => {
      gsap.to(parts.eyes, { scaleY: 0.1, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.in' })
      blinkCall = gsap.delayedCall(gsap.utils.random(2.2, 5.5), blink)
    }
    if (!reduced) blinkCall = gsap.delayedCall(1.5, blink)

    // look at a point on the page (pupils and a little head turn)
    const px = gsap.quickTo(parts.pupils, 'x', { duration: 0.35, ease: 'power3' })
    const py = gsap.quickTo(parts.pupils, 'y', { duration: 0.35, ease: 'power3' })
    const hr = gsap.quickTo(parts.head, 'rotation', { duration: 0.6, ease: 'power3' })
    const look = (dx, dy) => { // dx, dy roughly -1..1
      px(gsap.utils.clamp(-1, 1, dx) * 3.4); py(gsap.utils.clamp(-1, 1, dy) * 2.6); hr(gsap.utils.clamp(-1, 1, dx) * 4)
    }

    // Walking is worked out every frame (not a looping timeline), so he eases in and out of a stride from any pose:
    // phase runs round the cycle, amp fades 0..1 as he starts and stops.
    const set = (el, prop, unit) => gsap.quickSetter(el, prop, unit)
    const S = {
      thN: set(parts.thighN, 'rotation', 'deg'), shN: set(parts.shinN, 'rotation', 'deg'), thF: set(parts.thighF, 'rotation', 'deg'), shF: set(parts.shinF, 'rotation', 'deg'),
      arN: set(parts.armN, 'rotation', 'deg'), feN: set(parts.foreN, 'rotation', 'deg'), arF: set(parts.armF, 'rotation', 'deg'), feF: set(parts.foreF, 'rotation', 'deg'),
      by: set(parts.body, 'y', 'px'),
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
      S.arF(-22 * a * Math.sin(p)); S.feF(-14 * a - 8 * a * Math.abs(Math.sin(p)))
      S.by(-4.5 * a * Math.abs(Math.cos(p)))
      if (gait.target === 0 && a < 0.004) { gait.amp = 0; leg(S.thN, S.shN, 0); leg(S.thF, S.shF, 0); S.by(0); if (!busy) { S.arN(0); S.feN(0) } S.arF(0); S.feF(0); gsap.ticker.remove(step); gait.ticking = false }
    }
    const startTicking = () => { if (!gait.ticking) { gait.ticking = true; gsap.ticker.add(step) } }

    let busy = null, loop = null, holding = null
    // every move starts from his plain self: put back anything the last one swapped (hand, mouth, eyes, cup, props)
    const reset = () => {
      loop?.kill(); loop = null; holding = null
      gsap.set([parts.palm, parts.mouthO, parts.happy, parts.cup, parts.bag, parts.box, parts.shades, parts.bulb, parts.pad, ...parts.sparks, ...parts.pops, ...parts.hearts], { autoAlpha: 0 })
      gsap.set([parts.fist, parts.mouth], { autoAlpha: 1 }); gsap.set(parts.eyes, { autoAlpha: 1, scaleY: 1 })
    }
    const act = (tl) => { busy?.kill(); reset(); busy = tl; return tl }
    const wave = () => act(gsap.timeline({ onComplete: () => { busy = null } })
      .to(parts.armN, { rotation: -128, duration: 0.42, ease: 'back.out(1.5)' })
      .to(parts.foreN, { rotation: -38, duration: 0.42, ease: 'power2.out' }, 0)
      .set(parts.fist, { autoAlpha: 0 }, 0.16).set(parts.palm, { autoAlpha: 1 }, 0.16)
      .set(parts.mouth, { autoAlpha: 0 }, 0.12).set(parts.mouthO, { autoAlpha: 1 }, 0.12)
      .to(parts.foreN, { rotation: -6, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0.42)
      .to(parts.head, { rotation: -5, duration: 0.4, ease: 'sine.inOut' }, 0.25)
      .to([parts.armN, parts.foreN, parts.head], { rotation: 0, duration: 0.5, ease: 'power2.inOut' }, '+=0.02')
      .set(parts.palm, { autoAlpha: 0 }, '<0.18').set(parts.fist, { autoAlpha: 1 }, '<')
      .set(parts.mouthO, { autoAlpha: 0 }, '<0.1').set(parts.mouth, { autoAlpha: 1 }, '<'))
    // coffee: lift the cup to the chest, eyes closed, steam rising
    const sip = () => act(gsap.timeline({ onComplete: () => { busy = null } })
      .set(parts.cup, { autoAlpha: 1 }).set(parts.wrist, { rotation: 0 })
      .to(parts.armN, { rotation: 15, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.foreN, { rotation: -153, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.wrist, { rotation: 138, duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(parts.head, { rotation: 5, duration: 0.5, ease: 'power2.inOut' }, 0.2)
      .set(parts.eyes, { autoAlpha: 0 }, 0.5).set(parts.happy, { autoAlpha: 1 }, 0.5)
      .fromTo(parts.steam, { autoAlpha: 0, y: 6, strokeDashoffset: 1 }, { autoAlpha: 0.85, y: -10, strokeDashoffset: 0, duration: 1, stagger: 0.22, ease: 'sine.out' }, 0.45)
      .to(parts.steam, { autoAlpha: 0, y: -22, duration: 0.6, stagger: 0.22, ease: 'sine.in' }, 1.25)
      .set(parts.happy, { autoAlpha: 0 }, 2.1).set(parts.eyes, { autoAlpha: 1 }, 2.1)
      .to([parts.armN, parts.foreN, parts.wrist, parts.head], { rotation: 0, duration: 0.55, ease: 'power2.inOut' }, 2.1)
      .set(parts.cup, { autoAlpha: 0 }))
    const hop = () => act(gsap.timeline({ onComplete: () => { busy = null } })
      .to(parts.body, { y: -26, duration: 0.22, ease: 'power2.out' })
      .to([parts.armN, parts.armF], { rotation: (i) => (i ? 40 : -40), duration: 0.2 }, 0)
      .to(parts.body, { y: 0, duration: 0.26, ease: 'bounce.out' })
      .to([parts.armN, parts.armF], { rotation: 0, duration: 0.3 }, '<'))

    // mid-air pose for a jump (knees up, arms up, mouth open); air(false) lands
    const air = (on) => {
      if (on) { gait.target = 0; gait.amp = 0; if (gait.ticking) { gsap.ticker.remove(step); gait.ticking = false } }
      const d = on ? 0.2 : 0.32, ease = on ? 'power2.out' : 'back.out(1.6)'
      const tl = gsap.timeline({ onComplete: () => { busy = null } })
        .to(parts.thighN, { rotation: on ? -38 : 0, duration: d, ease }, 0).to(parts.shinN, { rotation: on ? 62 : 0, duration: d, ease }, 0)
        .to(parts.thighF, { rotation: on ? 16 : 0, duration: d, ease }, 0).to(parts.shinF, { rotation: on ? 46 : 0, duration: d, ease }, 0)
        .to(parts.armN, { rotation: on ? -146 : 0, duration: d, ease }, 0).to(parts.foreN, { rotation: on ? -24 : 0, duration: d, ease }, 0)
        .to(parts.armF, { rotation: on ? 140 : 0, duration: d, ease }, 0).to(parts.foreF, { rotation: on ? 24 : 0, duration: d, ease }, 0)
        .to(parts.body, { y: 0, duration: d }, 0)
      tl.set(parts.mouth, { autoAlpha: on ? 0 : 1 }, on ? 0 : d * 0.5).set(parts.mouthO, { autoAlpha: on ? 1 : 0 }, on ? 0 : d * 0.5)
      return act(tl)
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
    // show a prop ('popcorn' | 'shades' | 'box'), or put it away (null)
    const prop = (name) => {
      const tl = gsap.timeline({ onComplete: () => { busy = null } })
        .to([parts.thighN, parts.shinN, parts.thighF, parts.shinF, parts.armF, parts.foreF], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
        .to(parts.body, { y: 0, duration: 0.3, ease: 'power2.out' }, 0)
      if (name === 'popcorn' || name === 'box' || name === 'pad') {
        tl.set(parts[{ popcorn: 'bag', box: 'box', pad: 'pad' }[name]], { autoAlpha: 1 }, 0)
        hold(tl).to(parts.head, { rotation: 4, duration: 0.45, ease: 'power2.inOut' }, 0.15)
      } else if (name === 'bulb') {
        tl.fromTo(parts.bulb, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.5, ease: 'back.out(2.4)' }, 0.1)
          .to(parts.head, { rotation: -5, duration: 0.4, ease: 'power2.out' }, 0.1).to(parts.head, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 0.8)
          .to([parts.armN, parts.foreN, parts.wrist], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
      } else if (name === 'shades') {
        tl.fromTo(parts.shades, { y: -28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'bounce.out' }, 0.05)
          .to(parts.head, { rotation: -7, duration: 0.3, ease: 'power2.out' }, 0.5).to(parts.head, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 1)
      } else {
        tl.to([parts.armN, parts.foreN, parts.wrist, parts.head], { rotation: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
      }
      if (name === 'shades') tl.to([parts.armN, parts.foreN, parts.wrist], { rotation: 0, duration: 0.3, ease: 'power2.out' }, 0)
      act(tl)
      if (loops[name] && !reduced) { holding = name; tl.add(() => { if (holding === name) loop = loops[name]() }, 0.45) }
      else if (loops[name]) { holding = name; gsap.set(name === 'shades' ? parts.sparks : [], { autoAlpha: 1, scale: 1 }) }
      return tl
    }
    // a tap while he holds a prop: a happy hop and the prop's little show again
    const burst = () => {
      if (!holding || reduced) return false
      loop?.restart()
      gsap.timeline().to(parts.body, { y: -10, duration: 0.16, ease: 'power2.out' }).to(parts.body, { y: 0, duration: 0.3, ease: 'bounce.out' })
        .set(parts.eyes, { autoAlpha: 0 }, 0).set(parts.happy, { autoAlpha: 1 }, 0).set(parts.happy, { autoAlpha: 0 }, 0.9).set(parts.eyes, { autoAlpha: 1 }, 0.9)
      return true
    }

    // small gestures that keep whatever he is holding: a nod, and pen scribbles on the notepad
    const nod = () => { if (!reduced) gsap.timeline().to(parts.head, { rotation: 6, duration: 0.14, ease: 'power2.out' }).to(parts.head, { rotation: -2, duration: 0.16 }).to(parts.head, { rotation: 0, duration: 0.2 }) }
    const scribble = () => {
      if (reduced || holding !== 'pad') return
      gsap.fromTo(parts.ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, stagger: 0.12, ease: 'none', overwrite: true })
      gsap.timeline().to(parts.head, { rotation: 7, duration: 0.15 }).to(parts.head, { rotation: 5, duration: 0.1, repeat: 3, yoyo: true }).to(parts.head, { rotation: 0, duration: 0.3 })
    }

    Object.assign(api.current, {
      look, wave, sip, hop, air, prop, burst, nod, scribble,
      walk: (speed = 1) => { if (reduced) return; gait.target = 1; gait.speed = gsap.utils.clamp(0.4, 2.6, speed); startTicking() },
      stop: () => { gait.target = 0 },
      walking: () => gait.target > 0,
      parts,
    })
    return () => { blinkCall?.kill(); busy?.kill(); loop?.kill(); gsap.ticker.remove(step) }
  }, { scope: root })

  const u = s => `p5-${s}-${id}`
  const ol = { stroke: C.line, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg ref={root} className={className} viewBox="-124 -352 248 362" role="img" aria-label={title}>
      <defs>
        <g id={u('hb')}>{HAIR_BACK.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <g id={u('hf')}>{HAIR_FRONT.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
        <g id={u('pile')}>{PILE.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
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
          <g className="c-shin-n">
            <rect x="1" y="-68" width="26" height="56" rx="12" fill={C.denim} {...ol} />
            <rect x="0" y="-24" width="28" height="9" rx="4" fill={C.denim2} />
            <Shoe x={14} />
          </g>
        </g>
        {/* torso */}
        <g className="c-torso">
          <path d="M-40 -190 C-18 -199 18 -199 40 -190 L47 -114 Q48 -99 34 -99 L-35 -99 Q-49 -99 -48 -114 Z" fill={C.tee} {...ol} />
          <path d="M-46 -150 C-44 -128 -42 -112 -34 -101 L-37 -100 Q-48 -101 -47 -114 L-43 -176 Q-46 -164 -46 -150 Z" fill={C.tee2} />
          <path d="M-24 -190 C-28 -160 -30 -130 -28 -101 L-35 -100 C-38 -130 -38 -160 -33 -188 Z" fill={C.tee2} opacity=".55" />
          <path d="M-8 -196 Q8 -183 24 -196" fill={C.skin2} {...ol} />
          <path d="M-12 -194 Q8 -178 28 -194" fill="none" stroke={C.tee2} strokeWidth="3" />
          <path d="M-46 -108 Q0 -104 46 -108" fill="none" stroke={C.tee2} strokeWidth="2.4" opacity=".8" />
          {/* pocket with the pen */}
          <rect x="27" y="-182" width="4.6" height="18" rx="2" fill="#2F55C8" {...ol} strokeWidth="2" />
          <rect x="28.2" y="-185" width="2.2" height="9" rx="1" fill="#F7F4EE" />
          <path d="M14 -170 H36 V-156 Q36 -152 32 -152 H18 Q14 -152 14 -156 Z" fill={C.tee2} {...ol} strokeWidth="2.4" />
        </g>
        {/* head */}
        <g className="c-head">
          <rect x="-9" y="-212" width="26" height="22" rx="6" fill={C.skin2} {...ol} />
          <use href={`#${u('hb')}`} fill={C.hair} stroke={C.line} strokeWidth="6" />
          <use href={`#${u('hb')}`} fill={C.hair} />
          <path d="M-36 -270 C-38 -298 50 -300 51 -268 C52 -244 46 -222 31 -210 C19 -201 0 -201 -12 -209 C-30 -221 -36 -244 -36 -270 Z" fill={C.skin} {...ol} />
          <path d="M-36 -270 C-36 -244 -30 -221 -12 -209 C-20 -226 -22 -250 -16 -276 Z" fill={C.skin2} />
          <path d="M-26 -230 C-12 -205 26 -199 41 -224 C36 -212 26 -205 14 -204 C0 -203 -16 -210 -26 -230 Z" fill={C.skin3} opacity=".55" />
          <ellipse cx="-8" cy="-236" rx="7" ry="4" fill={C.blush} opacity=".5" />
          <ellipse cx="41" cy="-237" rx="6" ry="4" fill={C.blush} opacity=".5" />
          <g className="c-pupils">
            <g className="c-eye"><ellipse cx="3" cy="-251" rx="5.4" ry="6.8" fill="#1B1311" /><circle cx="5" cy="-254" r="1.8" fill="#fff" /></g>
            <g className="c-eye"><ellipse cx="31" cy="-251" rx="5.2" ry="6.6" fill="#1B1311" /><circle cx="33" cy="-254" r="1.8" fill="#fff" /></g>
          </g>
          <g className="c-happy" fill="none" stroke="#1B1311" strokeWidth="3.4" strokeLinecap="round"><path d="M-3 -250 Q3 -257 9 -250" /><path d="M25 -250 Q31 -257 37 -250" /></g>
          <g className="c-shades" stroke="#F71470" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M-10 -260 H15 V-250 Q15 -242 7 -242 H-2 Q-10 -242 -10 -250 Z" fill="#1E1638" />
            <path d="M19 -260 H44 V-250 Q44 -242 36 -242 H27 Q19 -242 19 -250 Z" fill="#1E1638" />
            <path d="M15 -256 Q17 -258.5 19 -256 M44 -258 L51 -261" fill="none" />
            <path d="M-5 -251 L1 -257 M24 -251 L30 -257" fill="none" stroke="#fff" strokeWidth="2" opacity=".75" />
          </g>
          <path d="M-5 -266 Q3 -271 11 -266.5" fill="none" stroke={C.hair} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M23 -266.5 Q31 -271 39 -266" fill="none" stroke={C.hair} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M19 -245 Q24 -237 17 -234" fill="none" stroke={C.skin3} strokeWidth="2.6" strokeLinecap="round" />
          <g className="c-mouth">
            <path d="M8 -224 Q17 -213 27 -224 Z" fill="#6E2A22" {...ol} strokeWidth="2" />
            <path d="M10.5 -223 Q17 -220.5 24.5 -223 L23.6 -221.4 Q17 -219 11.4 -221.4 Z" fill="#fff" />
          </g>
          <g className="c-mouth-o">
            <path d="M6 -225 Q17 -205 29 -225 Z" fill="#6E2A22" {...ol} strokeWidth="2" />
            <path d="M9 -224 Q17.5 -221 26 -224 L25 -221.6 Q17.5 -219 10 -221.6 Z" fill="#fff" />
            <path d="M12.5 -212.5 Q17.5 -217 22.5 -212.5 Q17.5 -209.5 12.5 -212.5 Z" fill="#E4685E" />
          </g>
          <path d="M1 -227.5 C7 -236 28 -236 34 -227.5 C26 -224.5 9 -224.5 1 -227.5 Z" fill={C.hair} />
          <path d="M9 -214.5 C10 -205 25 -205 26 -214.5 C21 -210 14 -210 9 -214.5 Z" fill={C.hair} />
          <use href={`#${u('hf')}`} fill={C.hair} stroke={C.line} strokeWidth="5" />
          <use href={`#${u('hf')}`} fill={C.hair} />
          <g fill="none" stroke={C.hairHi} strokeWidth="3" strokeLinecap="round" opacity=".9">
            <path d="M-22 -318 q8 -7 16 0" /><path d="M8 -326 q8 -7 16 0" /><path d="M-44 -296 q7 -7 14 0" /><path d="M34 -310 q7 -6 13 1" /><path d="M-10 -298 q6 -5 12 0" />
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
            <g className="c-fist">
              <circle cx="43.5" cy="-102" r="10" fill={C.skin} {...ol} />
              <path d="M39 -97 Q43 -95 47 -97" fill="none" stroke={C.skin3} strokeWidth="2" strokeLinecap="round" />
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
