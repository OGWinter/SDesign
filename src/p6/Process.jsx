import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PROCESS } from './data'

// What he really does, acted out: the section pins, and as you scroll a sketchbook page fills with each step of a
// brand (the questions, the pencil sketches and the vector redraw, the kit, the box on the shelf) while he stands
// beside it in the matching pose. onStep(i) tells the guide which step is showing.
const P = { ink: '#17161A', mute: '#8A857C', orange: '#FF6421', blue: '#251FB3', sel: '#3D7CFF', paper: '#F4EFE6' }
const sparkle = (cx, cy, r, k = 0.22) => `M${cx} ${cy - r}C${cx + r * k} ${cy - r * k} ${cx + r * k} ${cy - r * k} ${cx + r} ${cy}C${cx + r * k} ${cy + r * k} ${cx + r * k} ${cy + r * k} ${cx} ${cy + r}C${cx - r * k} ${cy + r * k} ${cx - r * k} ${cy + r * k} ${cx - r} ${cy}C${cx - r * k} ${cy - r * k} ${cx - r * k} ${cy - r * k} ${cx} ${cy - r}Z`

function Note({ x, y, r, fill, lines }) {
  return (
    <g className="pr-note" transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="0" y="0" width="190" height="150" rx="3" fill={fill} />
      <rect x="0" y="0" width="190" height="22" fill="#000" opacity=".05" />
      <text className="pr-hand" x="18" y="66" fontSize="27" fill={P.ink}>{lines.map((l, i) => <tspan key={l} x="18" dy={i ? 34 : 0}>{l}</tspan>)}</text>
    </g>
  )
}

function Board() {
  const draw = { pathLength: 1, className: 'pr-draw' }
  return (
    <svg className="pr-board" viewBox="0 0 800 560" role="img" aria-label="A sketchbook page that fills in with each step">
      <defs>
        <pattern id="pr-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.3" fill="#DED5C4" /></pattern>
      </defs>
      <rect x="0" y="0" width="800" height="560" rx="14" fill="#FFFDF8" />
      <rect x="0" y="0" width="800" height="560" rx="14" fill="url(#pr-dots)" />
      <rect x="44" y="-12" width="110" height="34" fill="#E9DFC9" opacity=".85" transform="rotate(-5 99 5)" />
      <rect x="650" y="-10" width="110" height="34" fill="#E9DFC9" opacity=".85" transform="rotate(4 705 7)" />

      {/* 1 strategy: the questions, and the one word they lead to */}
      <g className="pr-step pr-s1">
        <text className="pr-hand pr-fade" x="56" y="72" fontSize="30" fill={P.mute}>the brief</text>
        <Note x={56} y={104} r={-4} fill="#FFE27A" lines={['Who is it', 'for?']} />
        <Note x={300} y={96} r={3} fill="#FFC2D1" lines={['Why would', 'they care?']} />
        <Note x={546} y={108} r={-2} fill="#C6DAFF" lines={['How should', 'it feel?']} />
        <path {...draw} d="M150 292 C 170 360, 260 390, 330 410" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
        <path {...draw} d="M400 282 C 398 330, 400 360, 402 392" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
        <path {...draw} d="M640 290 C 620 360, 540 392, 476 410" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
        <text className="pr-hand pr-pop" x="400" y="470" fontSize="64" fontWeight="700" fill={P.orange} textAnchor="middle">confident.</text>
        <path {...draw} d="M262 452 C 250 400, 560 392, 548 446 C 540 500, 250 500, 270 440" fill="none" stroke={P.orange} strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* 2 logo: pencil sketches, two crossed out, one circled; then redrawn as a vector with points and handles */}
      <g className="pr-step pr-s2">
        <text className="pr-hand pr-fade" x="56" y="72" fontSize="30" fill={P.mute}>pencil first</text>
        <g className="pr-pencil" fill="none" stroke="#6F6A62" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <circle {...draw} cx="120" cy="170" r="52" />
          <path {...draw} d="M96 196 L120 132 L146 196 M104 176 H138" />
          <path {...draw} d="M222 210 C 210 150, 250 120, 280 150 C 310 180, 260 230, 236 190" />
          <path {...draw} d="M380 120 C 384 160, 392 166, 432 170 C 392 174, 384 180, 380 220 C 376 180, 368 174, 328 170 C 368 166, 376 160, 380 120 Z" />
          <circle {...draw} cx="380" cy="170" r="62" />
        </g>
        <g className="pr-cross" fill="none" stroke="#D9352B" strokeWidth="3.4" strokeLinecap="round">
          <path {...draw} d="M76 120 L166 222 M166 120 L76 222" />
          <path {...draw} d="M206 124 L300 226 M300 124 L206 226" />
        </g>
        <path pathLength="1" className="pr-draw pr-pick" d="M300 172 C 296 92, 470 88, 464 176 C 458 252, 298 258, 306 160" fill="none" stroke={P.orange} strokeWidth="3.5" strokeLinecap="round" />
        <path pathLength="1" className="pr-draw pr-pick" d="M380 262 C 420 330, 470 350, 520 352" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
        <text className="pr-hand pr-fade" x="420" y="318" fontSize="24" fill={P.ink}>this one!</text>
        {/* the vector */}
        <g className="pr-vec">
          <circle cx="640" cy="370" r="118" fill={P.ink} />
          <path d={sparkle(640, 370, 92)} fill={P.orange} />
        </g>
        <g className="pr-anchors" fill="#fff" stroke={P.sel} strokeWidth="2">
          <path d="M640 278 V 300 M640 462 V 440 M548 370 H 570 M732 370 H 710" stroke={P.sel} />
          {[[640, 278], [732, 370], [640, 462], [548, 370]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 6} y={y - 6} width="12" height="12" />)}
          {[[660, 350], [660, 390], [620, 390], [620, 350]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" />)}
          <rect x="516" y="246" width="248" height="248" fill="none" strokeDasharray="6 5" />
        </g>
        <g className="pr-fade">
          <rect x="586" y="512" width="108" height="30" rx="6" fill={P.sel} />
          <text x="640" y="533" fontSize="15" fontWeight="600" fill="#fff" textAnchor="middle" className="pr-sans">Pen tool</text>
        </g>
      </g>

      {/* 3 identity: colour, type and the mark on a card */}
      <g className="pr-step pr-s3">
        <text className="pr-hand pr-fade" x="56" y="72" fontSize="30" fill={P.mute}>the kit</text>
        {[[P.orange, '#FF6421'], [P.blue, '#251FB3'], [P.ink, '#17161A'], ['#EADFCB', '#F4EFE6']].map(([c, hex], i) => (
          <g key={hex} className="pr-sw" transform={`translate(${56 + i * 128} 104)`}>
            <rect width="112" height="140" rx="8" fill={c} stroke={i === 3 ? '#D6CBB5' : 'none'} />
            <text x="0" y="166" fontSize="15" fill={P.mute} className="pr-mono">{hex}</text>
          </g>
        ))}
        <g className="pr-type">
          <text x="54" y="420" fontSize="128" fontWeight="800" letterSpacing="-6" fill={P.ink} className="pr-sans">Aa</text>
          <text x="58" y="456" fontSize="15" fill={P.mute} className="pr-sans">Headlines: bold, tight</text>
          <text x="262" y="420" fontSize="104" fontWeight="700" fill={P.orange} className="pr-hand">Aa</text>
          <text x="266" y="456" fontSize="15" fill={P.mute} className="pr-sans">Notes: by hand</text>
        </g>
        <g className="pr-card" transform="translate(600 360) rotate(-7)">
          <rect x="-130" y="-80" width="260" height="160" rx="10" fill={P.ink} />
          <circle cx="-74" cy="-18" r="34" fill={P.paper} />
          <path d={sparkle(-74, -18, 26)} fill={P.orange} />
          <text x="-26" y="-6" fontSize="34" fontWeight="800" letterSpacing="-1.5" fill={P.paper} className="pr-sans">shakti<tspan fill={P.orange}>.</tspan></text>
          <text x="-104" y="54" fontSize="13" fill="#B9B2A6" className="pr-sans">brand · identity · packaging</text>
        </g>
        <g className="pr-card2" transform="translate(690 196) rotate(8)">
          <rect x="-70" y="-70" width="140" height="140" rx="70" fill={P.orange} />
          <path d={sparkle(0, 0, 44)} fill={P.paper} />
        </g>
      </g>

      {/* 4 packaging: the flat dieline folds up into a box on the shelf */}
      <g className="pr-step pr-s4">
        <text className="pr-hand pr-fade" x="56" y="72" fontSize="30" fill={P.mute}>on the shelf</text>
        <g className="pr-die" fill="none" stroke={P.ink} strokeWidth="2.4" strokeLinejoin="round">
          <path d="M150 110 H 250 V 180 H 330 V 280 H 250 V 350 H 330 V 450 H 250 V 470 H 150 V 450 H 70 V 350 H 150 V 280 H 70 V 180 H 150 Z" fill="#FFF6EA" />
          <path d="M150 180 H 250 M150 280 H 250 M150 350 H 250 M150 450 H 250 M150 180 V 450 M250 180 V 450" strokeDasharray="7 6" stroke={P.mute} />
          <path d={sparkle(200, 315, 26)} fill={P.orange} stroke="none" />
        </g>
        <g className="pr-box">
          <path d="M470 250 L 590 210 L 720 250 L 600 292 Z" fill="#FF9A66" stroke={P.ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M470 250 L 600 292 L 600 466 L 470 424 Z" fill={P.orange} stroke={P.ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M600 292 L 720 250 L 720 424 L 600 466 Z" fill="#D9531A" stroke={P.ink} strokeWidth="3" strokeLinejoin="round" />
          <g transform="matrix(1 .323 0 1 535 330)">
            <circle cx="0" cy="18" r="34" fill={P.paper} />
            <path d={sparkle(0, 18, 26)} fill={P.orange} />
            <text x="0" y="86" fontSize="26" fontWeight="800" letterSpacing="-1" fill={P.ink} textAnchor="middle" className="pr-sans">shakti.</text>
          </g>
        </g>
        <path d="M420 470 H 770" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
        <g className="pr-shine" fill={P.orange}>
          <path d={sparkle(450, 220, 16)} /><path d={sparkle(752, 210, 12)} /><path d={sparkle(748, 330, 9)} />
        </g>
        <path className="pr-draw" pathLength="1" d="M340 290 C 380 250, 410 250, 446 270" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
        <path className="pr-draw" pathLength="1" d="M434 256 L 448 271 L 430 280" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

export function Process({ spotRef, onStep }) {
  const ref = useRef(null), stage = useRef(null)
  const [step, setStep] = useState(0)

  useGSAP(() => {
    const q = gsap.utils.selector(ref)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = n => q(`.pr-s${n}`)[0]
    const sq = (n, sel) => s(n).querySelectorAll(sel)
    gsap.set(q('.pr-draw'), { strokeDasharray: 1, strokeDashoffset: 1 })
    gsap.set(q('.pr-step'), { autoAlpha: 0 })
    gsap.set(q('.pr-note, .pr-sw, .pr-card, .pr-card2'), { transformOrigin: '50% 50%', transformBox: 'fill-box' })

    // one unit of the timeline per step; each step builds up, holds, then clears for the next
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
    // 1
    tl.set(s(1), { autoAlpha: 1 }, 0)
      .from(sq(1, '.pr-fade'), { autoAlpha: 0, duration: 0.08 }, 0)
      .from(sq(1, '.pr-note'), { y: -50, rotation: '-=10', autoAlpha: 0, duration: 0.14, stagger: 0.07, ease: 'back.out(1.6)' }, 0.02)
      .to(sq(1, '.pr-draw'), { strokeDashoffset: 0, duration: 0.12, stagger: 0.05 }, 0.3)
      .from(sq(1, '.pr-pop'), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.12, ease: 'back.out(2)' }, 0.45)
      .to(s(1), { autoAlpha: 0, duration: 0.08 }, 0.92)
    // 2
    tl.set(s(2), { autoAlpha: 1 }, 1)
      .from(sq(2, '.pr-fade'), { autoAlpha: 0, duration: 0.08, stagger: 0.25 }, 1)
      .to(sq(2, '.pr-pencil .pr-draw'), { strokeDashoffset: 0, duration: 0.1, stagger: 0.04 }, 1.02)
      .to(sq(2, '.pr-cross .pr-draw'), { strokeDashoffset: 0, duration: 0.06, stagger: 0.03 }, 1.24)
      .to(sq(2, '.pr-pick'), { strokeDashoffset: 0, duration: 0.1, stagger: 0.06 }, 1.36)
      .from(sq(2, '.pr-vec'), { autoAlpha: 0, scale: 0.7, transformOrigin: '640px 370px', duration: 0.14, ease: 'back.out(1.8)' }, 1.5)
      .from(sq(2, '.pr-anchors > *'), { autoAlpha: 0, scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.06, stagger: 0.012 }, 1.58)
      .to(s(2), { autoAlpha: 0, duration: 0.08 }, 1.92)
    // 3
    tl.set(s(3), { autoAlpha: 1 }, 2)
      .from(sq(3, '.pr-fade'), { autoAlpha: 0, duration: 0.08 }, 2)
      .from(sq(3, '.pr-sw'), { y: 40, autoAlpha: 0, duration: 0.12, stagger: 0.05, ease: 'back.out(1.6)' }, 2.04)
      .from(sq(3, '.pr-type > *'), { autoAlpha: 0, y: 20, duration: 0.1, stagger: 0.04 }, 2.3)
      .from(sq(3, '.pr-card'), { autoAlpha: 0, rotation: 20, y: 60, duration: 0.16, ease: 'back.out(1.4)' }, 2.44)
      .from(sq(3, '.pr-card2'), { autoAlpha: 0, scale: 0.3, rotation: -60, duration: 0.14, ease: 'back.out(2)' }, 2.56)
      .to(s(3), { autoAlpha: 0, duration: 0.08 }, 2.92)
    // 4
    tl.set(s(4), { autoAlpha: 1 }, 3)
      .from(sq(4, '.pr-fade'), { autoAlpha: 0, duration: 0.08 }, 3)
      .from(sq(4, '.pr-die'), { autoAlpha: 0, scale: 0.8, transformOrigin: '200px 290px', duration: 0.12 }, 3.02)
      .to(sq(4, '.pr-draw'), { strokeDashoffset: 0, duration: 0.08, stagger: 0.04 }, 3.2)
      .from(sq(4, '.pr-box'), { scaleY: 0, scaleX: 0.6, autoAlpha: 0, transformOrigin: '595px 466px', duration: 0.2, ease: 'back.out(1.6)' }, 3.3)
      .from(sq(4, '.pr-shine path'), { scale: 0, rotation: -90, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.1, stagger: 0.05, ease: 'back.out(3)' }, 3.5)
      .to({}, { duration: 0.3 }, 3.7)

    const last = { i: -1 }
    const st = ScrollTrigger.create({
      trigger: stage.current, start: 'top top', end: () => `+=${innerHeight * 3.4}`, pin: true, anticipatePin: 1,
      scrub: reduced ? true : 0.6, animation: tl, invalidateOnRefresh: true,
      onUpdate: self => {
        const i = Math.min(3, Math.floor(self.progress * 4.0001))
        if (i !== last.i) { last.i = i; setStep(i); onStep?.(i) }
      },
    })
    return () => st.kill()
  }, { scope: ref })

  return (
    <section className="pr" id="process" ref={ref} aria-labelledby="pr-h">
      <div className="pr-stage" ref={stage}>
        <div className="pr-head">
          <p className="sec-meta">What I do</p>
          <h2 className="pr-title" id="pr-h">From a sketch<br />to the shelf.</h2>
        </div>
        <div className="pr-grid">
          <ol className="pr-steps">
            {PROCESS.map((x, i) => (
              <li key={x.id} className={i === step ? 'on' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined}>
                <span className="pr-n">0{i + 1}</span>
                <div className="pr-body">
                  <h3>{x.name}</h3>
                  <div className="pr-more"><div><p className="pr-lead">{x.title}</p><p className="pr-text">{x.text}</p></div></div>
                </div>
              </li>
            ))}
          </ol>
          <div className="pr-art">
            <div className="pr-frame">
              <Board />
              <span className="pr-spot" ref={spotRef} />
              <div className="pr-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(step + 1) / 4})` }} /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
