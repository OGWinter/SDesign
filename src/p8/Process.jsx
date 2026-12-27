import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PROCESS } from './data'
import { AE_LOGO } from './aeLogo'

// What he really does, built out of his own sketchbook. The section pins and, step by step, a real page of his
// (cut out of the photo, dot grid removed) sits on the left of the board, and a sheet of tracing paper slides over
// the right where the finished design draws itself on top: the Dart notes become the brief, the Mizora pencil page
// becomes the circle-built wordmark, the Age Essential wordmark sketch is traced and filled in its mineral green with
// the kit around it, and the Happy Hand drawing becomes the Manmatha Madhuram bar: the pack is inked on the tracing
// paper, then folds onto the box and the chocolate slides up out of it. onStep(i) tells the guide which step is showing.
const P = { ink: '#17161A', mute: '#8A857C', orange: '#FF6421', sel: '#3D7CFF', hl: '#FFD54A' }
const K = '#121212', MI = '#1F2A22'
const sparkle = (cx, cy, r, k = 0.22) => `M${cx} ${cy - r}C${cx + r * k} ${cy - r * k} ${cx + r * k} ${cy - r * k} ${cx + r} ${cy}C${cx + r * k} ${cy + r * k} ${cx + r * k} ${cy + r * k} ${cx} ${cy + r}C${cx - r * k} ${cy + r * k} ${cx - r * k} ${cy + r * k} ${cx - r} ${cy}C${cx - r * k} ${cy - r * k} ${cx - r * k} ${cy - r * k} ${cx} ${cy - r}Z`
const draw = { pathLength: 1, className: 'pr-draw' }
const pen = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }

function Trace({ children, tag }) {
  return (
    <g className="pr-trace">
      <g transform="rotate(1.2 591 292)">
        <rect x="410" y="70" width="362" height="444" rx="3" fill="#fff" opacity=".62" stroke="#E4DED3" />
        <rect x="546" y="57" width="92" height="26" fill="#E9DFC9" opacity=".85" transform="rotate(-3 592 70)" />
        <text x="438" y="112" fontSize="12.5" letterSpacing="2" fill={P.mute} className="pr-sans pr-fade">{tag}</text>
        {children}
      </g>
    </g>
  )
}

// The Age Essential wordmark (aeLogo.js). outline: just its lines, for tracing.
function AeLogo({ outline, fill = AE.green }) {
  return <g>{AE_LOGO.ds.map((d, i) => (outline
    ? <path key={i} d={d} {...draw} fill="none" stroke={fill} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    : <path key={i} d={d} fill={fill} />))}</g>
}
// its calm star: a square with a quarter circle (r = 0.477 of the side) taken out of each corner, in a 100 box
const CALM_STAR = 'M47.7 0H52.3A47.7 47.7 0 0 0 100 47.7V52.3A47.7 47.7 0 0 0 52.3 100H47.7A47.7 47.7 0 0 0 0 52.3V47.7A47.7 47.7 0 0 0 47.7 0Z'
const AE = { green: '#204B42', clay: '#C98150', cream: '#F5F1EA', peach: '#FFEADE' }

function Board() {
  return (
    <svg className="pr-board" viewBox="0 0 800 560" role="img" aria-label="A page from his sketchbook, with tracing paper on top where the finished design draws itself">
      <defs>
        <pattern id="pr-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.3" fill="#DED5C4" /></pattern>
        <clipPath id="pr-lidclip"><rect className="pr-lidwipe" x="-10" y="-10" width="520" height="0" /></clipPath>
      </defs>
      <rect x="0" y="0" width="800" height="560" rx="14" fill="#FFFDF8" />
      <rect x="0" y="0" width="800" height="560" rx="14" fill="url(#pr-dots)" />
      {/* the spiral binding, like his sketchbook */}
      <g fill="none" stroke="#2A2A2E" strokeWidth="3.4" strokeLinecap="round">
        {Array.from({ length: 15 }, (_, i) => 44 + i * 33).map(y => (
          <g key={y}><circle cx="14" cy={y} r="4.6" fill="#E4DACA" stroke="none" /><path d="M14 0 C 4 -2, -8 -6, -10 -12" transform={`translate(0 ${y})`} /></g>
        ))}
      </g>

      {/* 1 strategy: his Dart notes, the bits that matter highlighted, become the brief */}
      <g className="pr-step pr-s1">
        <text className="pr-hand pr-fade" x="40" y="52" fontSize="22" fill={P.mute}>my sketchbook: Dart</text>
        <g className="pr-hls" style={{ mixBlendMode: 'multiply' }} fill={P.hl} opacity=".75">
          <rect className="pr-hl" x="280" y="100" width="102" height="19" rx="4" />
          <rect className="pr-hl" x="55" y="134" width="50" height="19" rx="4" />
          <rect className="pr-hl" x="322" y="428" width="40" height="22" rx="4" />
          <rect className="pr-hl" x="86" y="477" width="30" height="20" rx="4" />
        </g>
        <image className="pr-sk" href="./p8/sk/s-dart-notes.webp" x="40" y="72" width="360" height="323" />
        <image className="pr-sk" href="./p8/sk/s-pingvin.webp" x="40" y="404" width="360" height="125" />
        <path {...draw} {...pen} d="M246 508 C 238 490, 300 480, 326 494 C 340 506, 300 526, 262 520 C 240 516, 236 500, 252 492" stroke={P.orange} strokeWidth="3" />
        <Trace tag="THE BRIEF · DART">
          <g className="pr-lines">
            <text x="438" y="160" fontSize="24" fill={P.ink} className="pr-hand">A dart: small, sharp, fast.</text>
            <text x="438" y="192" fontSize="18" fill={P.mute} className="pr-hand">→ the brand should feel quick + fun</text>
            <text x="438" y="256" fontSize="24" fill={P.ink} className="pr-hand">A penguin can’t fly…</text>
            <text x="438" y="288" fontSize="24" fill={P.ink} className="pr-hand">but it still “flies”.</text>
            <text x="438" y="360" fontSize="18" fill={P.mute} className="pr-hand">→ so the mascot is a penguin called</text>
          </g>
          <text className="pr-hand pr-pop" x="592" y="448" fontSize="62" fontWeight="700" fill={P.orange} textAnchor="middle">Pendaro.</text>
          <path {...draw} {...pen} d="M474 418 C 500 386, 690 384, 712 420 C 730 456, 520 476, 476 446 C 458 432, 470 414, 490 404" stroke={P.orange} strokeWidth="3" />
        </Trace>
        <g {...pen} stroke={P.orange} strokeWidth="2.2" strokeDasharray="0" opacity=".9">
          <path {...draw} d="M384 110 C 404 114, 414 138, 432 152" />
          <path {...draw} d="M364 432 C 394 400, 402 300, 432 266" />
          <path {...draw} d="M330 500 C 366 506, 410 484, 446 452" />
        </g>
      </g>

      {/* 2 logo: his Mizora page, two tries crossed out, one circled, then traced as the circle-built wordmark */}
      <g className="pr-step pr-s2">
        <text className="pr-hand pr-fade" x="40" y="52" fontSize="22" fill={P.mute}>my sketchbook: Mizora</text>
        <image className="pr-sk" href="./p8/sk/s-mizora.webp" x="40" y="80" width="350" height="311" />
        <g {...pen} stroke="#D9352B" strokeWidth="3.4">
          <path {...draw} d="M186 172 L230 224 M230 172 L186 224" />
          <path {...draw} d="M60 282 L184 314 M184 282 L60 314" />
        </g>
        <path {...draw} {...pen} d="M300 102 C 220 98, 210 160, 296 162 C 380 164, 376 102, 286 108" stroke={P.orange} strokeWidth="3.4" />
        <text className="pr-hand pr-fade" x="270" y="426" fontSize="22" fill={P.ink} textAnchor="middle">this one: clean, round</text>
        <path {...draw} {...pen} d="M372 126 C 396 116, 416 136, 428 162" stroke={P.ink} strokeWidth="2.6" />
        <Trace tag="TRACED · MIZORA">
          <g transform="translate(432 200) scale(.64)">
            <g className="pr-guide" stroke={P.sel} strokeWidth="2" opacity=".55"><path d="M-20 39 H 500 M-20 100 H 500" /></g>
            <g {...pen} stroke={P.sel} strokeWidth="2.4" opacity=".8">
              <circle {...draw} cx="39" cy="50" r="28" /><circle {...draw} cx="95" cy="50" r="28" /><circle {...draw} cx="154" cy="8" r="13" />
              <circle {...draw} cx="293" cy="69.5" r="39" /><circle {...draw} cx="393" cy="72" r="33" /><circle {...draw} cx="450" cy="69.5" r="30.5" />
            </g>
            <g className="pr-ink" {...pen} stroke={MI} strokeWidth="22">
              <path {...draw} d="M11 100 V39 M11 50 A28 28 0 0 1 67 50 V100 M67 50 A28 28 0 0 1 123 50 V100" />
              <path {...draw} d="M154 100 V39" />
              <path {...draw} d="M184 39 H236 L184 100 H236" />
              <path {...draw} d="M360 100 V39 M360 72 A33 33 0 0 1 393 39 H400" />
              <circle {...draw} cx="450" cy="69.5" r="30.5" /><path {...draw} d="M481 39 V100" />
            </g>
            <g className="pr-fruit">
              <g><circle cx="293" cy="69.5" r="39" fill="#F7A928" /><circle cx="293" cy="69.5" r="25" fill="none" stroke="#FBF6EC" strokeWidth="3" opacity=".8" /><ellipse cx="293" cy="69.5" rx="11" ry="16" fill="#E07B12" transform="rotate(-25 293 69.5)" /></g>
              <circle cx="154" cy="8" r="13" fill="#D8283E" />
              <path d="M160 -2 C158 -18 170 -26 186 -26 C186 -10 176 -2 160 -2 Z" fill="#2F8F4E" />
            </g>
          </g>
          <g className="pr-anchors" fill="#fff" stroke={P.sel} strokeWidth="1.6">
            {[[439, 264], [475, 264], [511, 264], [457, 214], [493, 214]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 4.5} y={y - 4.5} width="9" height="9" />)}
          </g>
          <image className="pr-badge" href="./p8/sk/mizora-mark.webp" x="452" y="318" width="96" height="105" />
          <g className="pr-fade2">
            <text x="566" y="360" fontSize="22" fill={P.ink} className="pr-hand">and the badge,</text>
            <text x="566" y="388" fontSize="22" fill={P.ink} className="pr-hand">for the cap.</text>
            <rect x="452" y="452" width="96" height="28" rx="6" fill={P.sel} />
            <text x="500" y="471" fontSize="14" fontWeight="600" fill="#fff" textAnchor="middle" className="pr-sans">Pen tool</text>
          </g>
        </Trace>
      </g>

      {/* 3 identity: the Age Essential wordmark sketch, traced and filled in mineral green, and the kit that grows out of it */}
      <g className="pr-step pr-s3">
        <text className="pr-hand pr-fade" x="40" y="52" fontSize="22" fill={P.mute}>my sketchbook: Age Essential</text>
        <image className="pr-sk" href="./p8/sk/s-age.webp" x="40" y="70" width="340" height="229.5" />
        <g className="pr-fade2">
          <text x="44" y="324" fontSize="19" fill={P.ink} className="pr-hand">keep: no bar on the A, the loop,</text>
          <text x="44" y="350" fontSize="19" fill={P.ink} className="pr-hand">and a calm star for the dot.</text>
        </g>
        <path {...draw} {...pen} d="M262 84 C 270 66, 300 76, 296 98 C 292 118, 258 116, 256 98 C 254 86, 262 78, 276 78" stroke={P.orange} strokeWidth="3" />
        <g className="pr-kit">
          {[AE.green, AE.clay, AE.cream, AE.peach].map((c, i) => (
            <g key={c} className="pr-sw" transform={`translate(${44 + i * 62} 368)`}>
              <rect width="52" height="52" rx="10" fill={c} stroke={i > 1 ? '#D6CBB5' : 'none'} />
              <text x="0" y="68" fontSize="9.5" fill={P.mute} className="pr-mono">{c}</text>
            </g>
          ))}
          <g className="pr-sw" transform="translate(44 454)"><rect width="72" height="72" rx="14" fill={AE.green} /><g transform="translate(7.5 15.5) scale(.122) translate(-250 -96)"><AeLogo fill={AE.cream} /></g></g>
          <g className="pr-sw" transform="translate(128 454)"><rect width="72" height="72" rx="14" fill={AE.peach} /><g transform="translate(7.5 15.5) scale(.122) translate(-250 -96)"><AeLogo /></g></g>
          <g className="pr-sw" transform="translate(212 454)"><rect width="72" height="72" rx="14" fill={AE.cream} stroke="#D6CBB5" /><path d={CALM_STAR} fill={AE.clay} transform="translate(14 14) scale(.44)" /></g>
        </g>
        <Trace tag="TRACED · AGE ESSENTIAL">
          <g transform="translate(322.3 76) scale(.554)">
            <g className="pr-fill"><AeLogo /></g>
            <g className="pr-outline"><AeLogo outline /></g>
          </g>
          <g className="pr-card" transform="rotate(-5 590 412)"><image href="./p8/sk/ae-card.webp" x="490" y="354" width="200" height="117" /></g>
        </Trace>
      </g>

      {/* 4 packaging: his Happy Hand drawing became the Manmatha Madhuram bar: the pack is inked on tracing paper, then
          folded onto the box, and the chocolate slides up out of it */}
      <g className="pr-step pr-s4">
        <text className="pr-hand pr-fade" x="40" y="52" fontSize="22" fill={P.mute}>my sketchbook: Happy Hand</text>
        <image className="pr-sk" href="./p8/sk/s-happy.webp" x="50" y="80" width="300" height="320" />
        <text className="pr-hand pr-fade" x="200" y="436" fontSize="21" fill={P.ink} textAnchor="middle">1. pencil, then pen</text>
        <Trace tag="TRACED · HAPPY HAND">
          <text className="pr-hand pr-fade" x="591" y="446" fontSize="21" fill={P.ink} textAnchor="middle">2. cleaned up for print</text>
        </Trace>
        <ellipse className="pr-shadow" cx="600" cy="452" rx="112" ry="17" fill={P.ink} opacity=".13" />
        <g className="pr-box">
          <path className="pr-side" d="M648 215.6 L672 207 L672 447 L648 455.6 Z" fill="#6E0B2C" />
          <path className="pr-top" d="M524 180 L548 171.4 L672 207 L648 215.6 Z" fill="#3A0716" />
          <path className="pr-edges" d="M524 180 L548 171.4 L672 207 L672 447 L648 455.6 L524 420 Z M672 207 L648 215.6 L648 455.6" fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
          <g className="pr-choc">
            <path d="M636 157.8 L648 153.5 L648 239.7 L636 244 Z" fill="#2E140B" />
            <path d="M532 128 L544 123.7 L648 153.5 L636 157.8 Z" fill="#6B3A26" />
            <path d="M532 128 L636 157.8 L636 244 L532 214 Z" fill="#4A2416" />
            <g fill="none" strokeLinecap="round">
              <path d="M584 142.9 V230 M532 160 L636 189.8" stroke="#2B120A" strokeWidth="3" />
              <path d="M537 136 L579 148 M589 150.9 L631 163 M537 168 L579 180 M589 182.9 L631 195" stroke="#7A4630" strokeWidth="1.6" />
            </g>
            <path d="M532 128 L544 123.7 L648 153.5 L648 239.7 L636 244 L532 214 Z M532 128 L636 157.8 L648 153.5 M636 157.8 V244" fill="none" stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
          </g>
          <path className="pr-foil" d="M524 180 L530 172 L538 177 L547 170 L556 178 L566 173 L578 181 L590 176 L602 186 L614 181 L626 191 L638 186 L648 196 L648 215.6 Z" fill="#D8B36A" stroke={P.ink} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        <g className="pr-lid" transform="translate(515 128) scale(.302)">
          <image href="./p8/sk/hh-pack.webp" width="500" height="968" preserveAspectRatio="none" clipPath="url(#pr-lidclip)" />
          <g className="pr-nib"><path d="M512 0 L530 -22 L612 -130 L634 -112 L552 -6 Z" fill={P.orange} /><path d="M512 0 L530 -22 L552 -6 Z" fill={P.ink} /></g>
        </g>
        <path className="pr-rim" d="M524 180 L648 215.6 L648 455.6 L524 420 Z" fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
        <text className="pr-hand pr-end" x="598" y="502" fontSize="21" fill={P.ink} textAnchor="middle">3. folded into the box</text>
        <g className="pr-shine" fill={P.orange}>
          <path d={sparkle(470, 200, 15)} /><path d={sparkle(712, 168, 12)} fill="#A30445" /><path d={sparkle(718, 320, 9)} />
        </g>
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
    gsap.set(q('.pr-hl'), { scaleX: 0, transformOrigin: '0% 50%', transformBox: 'fill-box' })
    gsap.set(q('.pr-sw, .pr-card, .pr-badge, .pr-fruit > *, .pr-anchors > *, .pr-shine path'), { transformOrigin: '50% 50%', transformBox: 'fill-box' })
    // a draw path with round caps shows a dot before it starts: keep each one hidden until its draw begins
    const ink = (n, sel, at, dur, stagger = 0) => {
      const els = sq(n, sel)
      tl.from(els, { autoAlpha: 0, duration: 0.001, stagger }, at).to(els, { strokeDashoffset: 0, duration: dur, stagger, ease: 'none' }, at)
    }
    const trace = n => sq(n, '.pr-trace')

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
    // 1
    tl.set(s(1), { autoAlpha: 1 }, 0)
      .from(sq(1, '.pr-fade'), { autoAlpha: 0, duration: 0.06 }, 0)
      .from(sq(1, '.pr-sk'), { autoAlpha: 0, y: 18, duration: 0.12, stagger: 0.06 }, 0.01)
      .to(sq(1, '.pr-hl'), { scaleX: 1, duration: 0.06, stagger: 0.04, ease: 'none' }, 0.16)
      .from(trace(1), { autoAlpha: 0, x: 60, duration: 0.12 }, 0.3)
      .from(sq(1, '.pr-lines text'), { autoAlpha: 0, x: -10, duration: 0.06, stagger: 0.05 }, 0.42)
    ink(1, ':scope > g > .pr-draw', 0.44, 0.07, 0.06)
    tl.from(sq(1, '.pr-pop'), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.1, ease: 'back.out(2)' }, 0.66)
    ink(1, '.pr-trace .pr-draw', 0.74, 0.1)
    ink(1, ':scope > .pr-draw', 0.76, 0.08)
    tl.to(s(1), { autoAlpha: 0, duration: 0.06 }, 0.94)
    // 2
    tl.set(s(2), { autoAlpha: 1 }, 1)
      .from(sq(2, '.pr-fade'), { autoAlpha: 0, duration: 0.06 }, 1)
      .from(sq(2, '.pr-sk'), { autoAlpha: 0, y: 18, duration: 0.12 }, 1.01)
    ink(2, ':scope > g > .pr-draw', 1.14, 0.04, 0.03)
    ink(2, ':scope > .pr-draw', 1.22, 0.08, 0.06)
    tl.from(trace(2), { autoAlpha: 0, x: 60, duration: 0.1 }, 1.3)
      .from(sq(2, '.pr-guide'), { autoAlpha: 0, duration: 0.04 }, 1.38)
    ink(2, '.pr-trace g[stroke="#3D7CFF"] .pr-draw', 1.4, 0.06, 0.02)
    ink(2, '.pr-ink .pr-draw', 1.5, 0.05, 0.03)
    tl.to(sq(2, '.pr-trace g[stroke="#3D7CFF"]'), { opacity: 0.22, duration: 0.06 }, 1.66)
      .to(sq(2, '.pr-guide'), { opacity: 0.2, duration: 0.06 }, 1.66)
    tl.from(sq(2, '.pr-fruit > *'), { scale: 0, duration: 0.06, stagger: 0.03, ease: 'back.out(2.4)' }, 1.68)
      .from(sq(2, '.pr-anchors > *'), { autoAlpha: 0, scale: 0, duration: 0.04, stagger: 0.01 }, 1.7)
      .from(sq(2, '.pr-badge'), { autoAlpha: 0, scale: 0.4, rotation: -30, duration: 0.1, ease: 'back.out(1.8)' }, 1.76)
      .from(sq(2, '.pr-fade2'), { autoAlpha: 0, duration: 0.06 }, 1.82)
      .to(s(2), { autoAlpha: 0, duration: 0.06 }, 1.94)
    // 3
    tl.set(s(3), { autoAlpha: 1 }, 2)
      .from(sq(3, '.pr-fade'), { autoAlpha: 0, duration: 0.06 }, 2)
      .from(sq(3, '.pr-sk'), { autoAlpha: 0, y: 18, duration: 0.12 }, 2.01)
    ink(3, ':scope > .pr-draw', 2.12, 0.08)
    tl.from(sq(3, '.pr-fade2'), { autoAlpha: 0, duration: 0.06 }, 2.16)
      .from(trace(3), { autoAlpha: 0, x: 60, duration: 0.1 }, 2.22)
    ink(3, '.pr-outline .pr-draw', 2.32, 0.1, 0.012)
    tl.from(sq(3, '.pr-fill'), { autoAlpha: 0, duration: 0.08 }, 2.56)
      .to(sq(3, '.pr-outline'), { autoAlpha: 0, duration: 0.06 }, 2.6)
      .from(sq(3, '.pr-sw'), { autoAlpha: 0, y: 30, scale: 0.8, duration: 0.08, stagger: 0.035, ease: 'back.out(1.6)' }, 2.62)
      .from(sq(3, '.pr-card'), { autoAlpha: 0, y: 50, rotation: 14, duration: 0.12, ease: 'back.out(1.4)' }, 2.76)
      .to(s(3), { autoAlpha: 0, duration: 0.06 }, 2.94)
    // 4: the pack is inked down the tracing paper, then the paper lifts, the pack folds onto the front of the box and
    // the bar slides up out of it
    const lid = sq(4, '.pr-lid')[0], m = { p: 0 }
    const lidAt = p => lid.setAttribute('transform', `translate(${515 + 9 * p} ${128 + 52 * p}) skewY(${16 * p}) scale(${0.302 - 0.054 * p})`)
    tl.set(s(4), { autoAlpha: 1 }, 3)
      .from(sq(4, '.pr-fade'), { autoAlpha: 0, duration: 0.06 }, 3)
      .from(sq(4, '.pr-sk'), { autoAlpha: 0, y: 18, duration: 0.12 }, 3.01)
      .from(trace(4), { autoAlpha: 0, x: 60, duration: 0.1 }, 3.1)
      .from(sq(4, '.pr-nib'), { autoAlpha: 0, duration: 0.02 }, 3.18)
      .to(q('.pr-lidwipe'), { attr: { height: 990 }, duration: 0.24, ease: 'none' }, 3.18)
      .to(sq(4, '.pr-nib'), { y: 968, duration: 0.24, ease: 'none' }, 3.18)
      .to(sq(4, '.pr-nib'), { autoAlpha: 0, duration: 0.02 }, 3.42)
      .to(trace(4), { autoAlpha: 0, y: -20, duration: 0.06 }, 3.46)
      .to(m, { p: 1, duration: 0.16, ease: 'power2.inOut', onUpdate: () => lidAt(m.p) }, 3.5)
      .from(sq(4, '.pr-shadow'), { autoAlpha: 0, duration: 0.08 }, 3.56)
      .from(sq(4, '.pr-side'), { autoAlpha: 0, x: -30, duration: 0.08 }, 3.6)
      .from(sq(4, '.pr-top'), { autoAlpha: 0, y: 30, duration: 0.08 }, 3.62)
      .from(sq(4, '.pr-edges, .pr-rim'), { autoAlpha: 0, duration: 0.06 }, 3.66)
      .from(sq(4, '.pr-foil'), { autoAlpha: 0, duration: 0.04 }, 3.68)
      .from(sq(4, '.pr-choc'), { autoAlpha: 0, y: 70, duration: 0.1, ease: 'power3.out' }, 3.7)
      .from(sq(4, '.pr-end'), { autoAlpha: 0, y: 10, duration: 0.06 }, 3.74)
      .from(sq(4, '.pr-shine path'), { scale: 0, rotation: -90, duration: 0.08, stagger: 0.04, ease: 'back.out(3)' }, 3.76)
      .to({}, { duration: 0.12 }, 3.88)
    lidAt(0)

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
