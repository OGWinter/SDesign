import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TOOLS } from './data'
import { HH } from './toolsArt'
import { AE_LOGO } from './aeLogo'

// What he makes things with, as a set of pencils. The orange one is his real pencil; the other four are stamped with
// the apps he opens after it. A pencil picked from the set flies onto the drawing pad and draws what that tool is
// for, on one of his real projects: the pencil fills a page of Age Essential logo tries and circles the keeper,
// Illustrator traces the Happy Hand logo in clean outlines and flips to preview, Photoshop paints the colour back
// into the Nutri Pop key visual, InDesign lays out an Age Essential colour page on its grid, and Figma frames the
// Nutri Pop posts. Then the pencil goes back to the set and that sheet is torn off for the next one. While the pad is
// on screen the pencils take turns (the next one waits while you point at the pad); a tap on a pencil picks it.
const N = TOOLS.length
const W = './p5/work/', T = './p8/tools/'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// on the pad a pencil leans like it would in a right hand: tip on the paper, the end down and to the right
const TILT = 48, HOLD = 2.4

// body colour in three faces of the hexagon (lit top, middle, shaded bottom), the stamp ink and the lead
const PEN = {
  pencil: { hi: '#FF8B57', body: '#FF6421', lo: '#CF4415', ink: '#1C1B1F', lead: '#3B3B41' },
  ai: { hi: '#4E1712', body: '#330000', lo: '#1C0000', ink: '#FF9A00', lead: '#FF9A00' },
  ps: { hi: '#0E3659', body: '#001E36', lo: '#001120', ink: '#31A8FF', lead: '#31A8FF' },
  id: { hi: '#661334', body: '#49021F', lo: '#2A0011', ink: '#FF3366', lead: '#FF3366' },
  figma: { hi: '#3B3B3B', body: '#1E1E1E', lo: '#101010', ink: '#FFFFFF', lead: '#A259FF' },
}
const FIG = ['#F24E1E', '#FF7262', '#A259FF', '#1ABCFE', '#0ACF83']

// A pencil lying with its tip to the left, in 600 x 48 units (a fat one, so the stamp can be read)
function PencilArt({ t }) {
  const c = PEN[t.id], hb = t.id === 'pencil', fg = t.id === 'figma', end = hb ? 538 : 582
  return (
    <svg className="pn-art" viewBox="0 0 600 48" aria-hidden="true">
      <g className="pn-sh"><path d="M0 24 L128 1 H600 V47 H128 Z" /></g>
      <path d="M1 24 L31 17.2 V30.8 Z" fill={fg ? 'url(#p8-pn-fg)' : c.lead} />
      <path d="M1 24 L31 17.2 V20.6 Z" fill="#FFF" opacity=".25" />
      <path d="M30 17.4 L128 0 V48 L30 30.6 Z" fill="url(#p8-pn-wood)" />
      <path d="M31 22.6 L128 13 M31 25.4 L128 35 M31 24 L128 24.5" stroke="#A97A46" strokeOpacity=".3" strokeWidth=".9" fill="none" />
      <path d={`M128 0 Q113 6 128 12 H${end} V0 Z`} fill={c.hi} />
      <path d={`M128 12 Q93 24 128 36 H${end} V12 Z`} fill={c.body} />
      <path d={`M128 36 Q113 42 128 48 H${end} V36 Z`} fill={c.lo} />
      <path d={`M131 3 H${end - 3}`} stroke="#FFF" strokeOpacity=".3" strokeWidth="1.3" />
      <path d={`M126 12 H${end} M126 36 H${end}`} stroke="#000" strokeOpacity=".14" strokeWidth=".8" />
      {hb ? <>
        <rect x="538" y="-.6" width="38" height="49.2" fill="url(#p8-pn-metal)" />
        <path d="M545 -.6 V48.6 M549.5 -.6 V48.6 M564.5 -.6 V48.6 M569 -.6 V48.6" stroke="#6E6E6E" strokeOpacity=".5" strokeWidth="1.2" />
        <path d="M576 1 H591 Q599.5 1 599.5 9.5 V38.5 Q599.5 47 591 47 H576 Z" fill="url(#p8-pn-rub)" />
      </> : fg ? FIG.map((f, k) => <rect key={f} x={582 + k * 3.6} y="0" width="3.8" height="48" fill={f} />) : <>
        <path d="M582 0 H597 Q600 0 600 3 V45 Q600 48 597 48 H582 Z" fill={c.ink} />
        <path d="M582 0 H597 Q600 0 600 3 V12 H582 Z" fill="#FFF" opacity=".28" />
        <path d="M582 36 H600 V45 Q600 48 597 48 H582 Z" fill="#000" opacity=".28" />
      </>}
      {hb ? (
        <text className="pn-stamp" x="152" y="29.2" fill={c.ink}>
          <tspan className="pn-name">SHAKTI</tspan><tspan className="pn-dia" dx="10">◆</tspan><tspan className="pn-use" dx="10">PENCIL &amp; PAPER</tspan>
        </text>
      ) : <>
        {fg
          ? <g transform="translate(150 15.5) scale(.32)"><FigmaShapes /></g>
          : <><rect x="150" y="15" width="27" height="18" rx="3.5" fill={c.ink} /><text className="pn-badge" x="163.5" y="28.4" textAnchor="middle" fill={c.body}>{t.short}</text></>}
        <text className="pn-stamp" x={fg ? 170 : 188} y="29.2" fill={c.ink}>
          <tspan className="pn-name">{t.name.toUpperCase()}</tspan><tspan className="pn-dia" dx="10">◆</tspan><tspan className="pn-use" dx="10">{t.stamp}</tspan>
        </text>
      </>}
      {hb && <text className="pn-stamp pn-grade" x="520" y="29.2" textAnchor="end" fill={c.ink}>HB</text>}
    </svg>
  )
}
const FigmaShapes = () => <>
  <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
  <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
  <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
  <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
  <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
</>

// ---------- the five drawings, each on its own sheet of the pad (1000 x 700 units) ----------
// Each one builds a paused timeline that moves the pencil with the api below (from, draw, trace, hop, tap).
// lines start hidden: one dash as long as the line, pushed just past its start (in real lengths, because Chrome
// doesn't scale dashes by pathLength inside a <mask>)
const hide = paths => [].concat(paths).forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: `${L} ${L * 2}`, strokeDashoffset: L * 1.01 }) })

// 1. Pencil: the page of logo tries appears row by row behind the tip, then the keeper gets circled
const ROWS = (() => {
  const ys = [66, 168, 270, 372, 474, 576, 662], l = 34, r = 966
  let d = ''
  ys.forEach((y, k) => {
    const dir = k % 2 ? -1 : 1, x0 = dir > 0 ? l : r, x1 = dir > 0 ? r : l
    d += k ? ` Q${x0 - dir * 46} ${(ys[k - 1] + y) / 2} ${x0} ${y}` : `M${x0} ${y}`
    for (let s = 1; s <= 24; s++) d += ` L${(x0 + (x1 - x0) * s / 24).toFixed(1)} ${(y + Math.sin(s * 1.3 + k * 2) * 8).toFixed(1)}`
  })
  return d
})()
const LOOP = 'M667.4 172.6 C667.4 43.4 918.4 45.5 915.9 180.5 C915.9 311.6 663.7 307.7 671.2 192.5 C664.9 143.7 702.2 87.1 760.6 77.2'
const HbArt = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true">
    <defs>
      <mask id="p8-pd-hb" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700">
        <path className="hb-rows" d={ROWS} fill="none" stroke="#FFF" strokeWidth="126" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
      <clipPath id="p8-pd-hbn"><rect className="hb-nclip" x="684" y="312" width="190" height="64" /></clipPath>
    </defs>
    <image href={T + 'sketch-age.webp'} x="40" y="24" width="920" height="658" mask="url(#p8-pd-hb)" />
    <path className="hb-loop" d={LOOP} fill="none" stroke="#38383E" strokeWidth="4.6" strokeLinecap="round" />
    <text className="pd-hand hb-note" x="694" y="356" clipPath="url(#p8-pd-hbn)">this one!</text>
    <path className="hb-under" d="M692 360 C 736 352, 790 364, 846 354" fill="none" />
  </svg>
)
function hbBuild(q, api) {
  const rows = q('.hb-rows')[0], loop = q('.hb-loop')[0]
  hide([rows, loop]); gsap.set(q('.hb-nclip'), { attr: { width: 0 } })
  api.from(rows)
  return gsap.timeline({ paused: true })
    .add(api.draw(rows, 4.4))
    .add(api.hop(loop, 0.45))
    .add(api.draw(loop, 1.4, 'power1.inOut'))
    .add(api.hop(q('.hb-under')[0], 0.35))
    .add(api.trace(q('.hb-under')[0], 0.7))
    .to(q('.hb-nclip'), { attr: { width: 190 }, duration: 0.7, ease: 'none' }, '<')
}

// 2. Illustrator: the Happy Hand outlines, one path after another, anchors on, then View > Preview
const AiArt = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true">
    <g className="ai-tog">
      <rect x="70" y="62" width="200" height="40" rx="20" fill="#EFEBE4" />
      <rect className="ai-knob" x="74" y="66" width="94" height="32" rx="16" fill="#FFF" />
      <text x="121" y="88" textAnchor="middle">Outline</text><text x="219" y="88" textAnchor="middle">Preview</text>
    </g>
    <rect className="ai-card" x="170" y="150" width="660" height="400" rx="22" fill="#A30545" />
    <path className="ai-fill" d={HH.paths.join(' ')} fillRule="evenodd" fill="#FEEFCD" />
    <g fill="none" stroke="#FF9A00" strokeWidth="2.2" strokeLinejoin="round">
      {HH.paths.map((d, k) => <path key={k} className="ai-p" d={d} />)}
    </g>
    <g fill="#FFF" stroke="#FF9A00" strokeWidth="1.4">{HH.anchors.map(([x, y], k) => <rect key={k} className="ai-a" x={x - 3.5} y={y - 3.5} width="7" height="7" />)}</g>
  </svg>
)
function aiBuild(q, api) {
  const ps = q('.ai-p'), L = ps.map(p => p.getTotalLength()), sum = L.reduce((a, b) => a + b, 0)
  hide(ps); gsap.set(ps, { autoAlpha: 1 }); gsap.set(q('.ai-a'), { scale: 0, autoAlpha: 1, transformOrigin: '50% 50%' })
  gsap.set([q('.ai-card'), q('.ai-fill')], { autoAlpha: 0 }); gsap.set(q('.ai-knob'), { x: 0 })
  api.from(ps[0])
  const tl = gsap.timeline({ paused: true })
  ps.forEach((p, k) => { if (k) tl.add(api.hop(p, 0.16)); tl.add(api.draw(p, Math.max(0.16, 4 * L[k] / sum))) })
  return tl
    .to(q('.ai-a'), { scale: 1, duration: 0.18, stagger: { amount: 0.5, from: 'random' }, ease: 'back.out(3)' }, '-=.1')
    .add(api.hop([219, 82], 0.55), '+=.15')
    .add(api.tap())
    .to(q('.ai-knob'), { x: 98, duration: 0.35, ease: 'power2.inOut' }, '<')
    .to([q('.ai-card'), q('.ai-fill')], { autoAlpha: 1, duration: 0.45 }, '<+.1')
    .to([...ps, ...q('.ai-a')], { autoAlpha: 0, duration: 0.35 }, '<')
}

// 3. Photoshop: the key visual sits flat and grey; broad soft strokes paint its colour back in
const BRUSH = 'M300 96 C 470 70, 640 100, 702 130 L 306 236 L 704 292 L 300 398 L 702 450 L 304 556 L 700 604'
const PsArt = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true">
    <defs>
      <filter id="p8-pd-flat"><feColorMatrix type="saturate" values=".1" /><feComponentTransfer><feFuncR type="linear" slope=".8" /><feFuncG type="linear" slope=".82" /><feFuncB type="linear" slope=".88" /></feComponentTransfer></filter>
      <filter id="p8-pd-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
      <filter id="p8-pd-drop" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      <mask id="p8-pd-ps" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700">
        <path className="ps-brush" d={BRUSH} fill="none" stroke="#FFF" strokeWidth="158" strokeLinecap="round" strokeLinejoin="round" filter="url(#p8-pd-soft)" />
      </mask>
    </defs>
    <rect x="266" y="52" width="476" height="596" fill="#17161A" opacity=".2" filter="url(#p8-pd-drop)" />
    <rect x="262" y="42" width="476" height="596" fill="#FFF" />
    <image href={W + 'np-1.webp'} x="270" y="50" width="460" height="575" filter="url(#p8-pd-flat)" />
    <image href={W + 'np-1.webp'} x="270" y="50" width="460" height="575" mask="url(#p8-pd-ps)" />
    <rect x="300" y="24" width="112" height="34" fill="#EDE3CC" opacity=".82" transform="rotate(-7 356 41)" />
    <rect x="590" y="24" width="112" height="34" fill="#EDE3CC" opacity=".82" transform="rotate(6 646 41)" />
  </svg>
)
function psBuild(q, api) {
  const b = q('.ps-brush')[0]
  hide(b)
  api.from(b)
  return gsap.timeline({ paused: true }).add(api.draw(b, 3.6, 'sine.inOut'))
}

// 4. InDesign: margins and columns first, then each colour gets its frame, then the heading
const COLS = [[340.7, 364.7], [635.3, 659.3]]
const TILES = [['Mineral green', '#204B42', 1], ['Clay', '#C98150', 1], ['Ink', '#111110', 1], ['Cream', '#F5F1EA', 0], ['Peach', '#FFEADE', 0], ['Sage', '#D1D3C8', 0]]
  .map(([n, c, dark], k) => ({ n, c, dark, x: [70, 364.7, 659.3][k % 3], y: k < 3 ? 288 : 462, w: 270.7, h: 150 }))
const IdArt = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true">
    <defs><clipPath id="p8-pd-idh"><rect className="id-hclip" x="64" y="150" width="420" height="100" /></clipPath></defs>
    <path className="id-m" d="M70 60 H930 V640 H70 Z" fill="none" stroke="#FF3366" strokeWidth="1.6" />
    {COLS.flat().map(x => <path key={x} className="id-c" d={`M${x} 60 V640`} fill="none" stroke="#9B5CFF" strokeWidth="1.2" />)}
    <svg className="id-logo" x="70" y="74" width="92" height="73" viewBox="240 86 490 390">{AE_LOGO.ds.map((d, k) => <path key={k} d={d} fill="#204B42" />)}</svg>
    <text className="id-run" x="930" y="96" textAnchor="end">Age Essential · Visual identity</text>
    <text className="id-h" x="68" y="236" clipPath="url(#p8-pd-idh)">Colour</text>
    {TILES.map((t, k) => (
      <g key={t.n} className="id-t">
        <rect className="id-tf" x={t.x} y={t.y} width={t.w} height={t.h} fill={t.c} stroke={t.dark ? 'none' : '#E3DCCD'} />
        <g className="id-tx" fill={t.dark ? '#FFF' : '#204B42'}>
          <text className="id-tn" x={t.x + 16} y={t.y + t.h - 40}>{t.n}</text>
          <text className="id-th" x={t.x + 16} y={t.y + t.h - 18}>{t.c}</text>
        </g>
        {k === 0 && <path className="id-tl" d={`M${t.x} ${t.y} H${t.x + t.w} V${t.y + t.h} H${t.x} Z`} fill="none" />}
      </g>
    ))}
    <path className="id-hl" d="M70 252 C 170 246, 300 256, 440 248" fill="none" />
    <text className="id-pg" x="930" y="672" textAnchor="end">21</text>
  </svg>
)
function idBuild(q, api) {
  const m = q('.id-m')[0], cols = q('.id-c'), fills = q('.id-tf'), txs = q('.id-tx')
  hide([m, ...cols]); gsap.set(fills, { scaleY: 0, transformOrigin: '50% 0%' }); gsap.set(txs, { autoAlpha: 0 })
  gsap.set(q('.id-hclip'), { attr: { width: 0 } }); gsap.set(q('.id-logo, .id-run, .id-pg'), { autoAlpha: 0 })
  api.from(m)
  const tl = gsap.timeline({ paused: true }).add(api.draw(m, 1.3))
  cols.forEach(c => tl.add(api.hop(c, 0.18)).add(api.draw(c, 0.28)))
  TILES.forEach((t, k) => tl.add(api.hop([t.x + t.w * 0.5, t.y + t.h * 0.42], k ? 0.2 : 0.3)).add(api.tap())
    .to(fills[k], { scaleY: 1, duration: 0.32, ease: 'power3.out' }, '<').to(txs[k], { autoAlpha: 1, duration: 0.2 }, '<+.12'))
  return tl.add(api.hop(q('.id-hl')[0], 0.3)).add(api.trace(q('.id-hl')[0], 0.55))
    .to(q('.id-hclip'), { attr: { width: 420 }, duration: 0.55, ease: 'none' }, '<')
    .to(q('.id-logo, .id-run, .id-pg'), { autoAlpha: 1, duration: 0.4, stagger: 0.08 })
}

// 5. Figma: three frames drawn side by side, a post drops into each, the middle one gets selected
const FR = [65, 365, 665].map((x, k) => ({ x, y: 150, w: 270, h: 337.5, img: ['np-2', 'np-4', 'np-3'][k] }))
const FgArt = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true">
    <text className="fg-crumb" x="65" y="88"><tspan className="fg-file">Nutri Pop</tspan>  /  Campaign posts</text>
    {FR.map((f, k) => (
      <g key={f.img}>
        <text className="fg-lb" x={f.x} y={f.y - 12}>Post 0{k + 1}</text>
        <image className="fg-im" href={`${W}${f.img}.webp`} x={f.x} y={f.y} width={f.w} height={f.h} preserveAspectRatio="xMidYMid slice" />
        <path className="fg-o" d={`M${f.x} ${f.y} H${f.x + f.w} V${f.y + f.h} H${f.x} Z`} fill="none" stroke="#A259FF" strokeWidth="2" />
      </g>
    ))}
    <g className="fg-sel">
      <rect x="365" y="150" width="270" height="337.5" fill="none" stroke="#0D99FF" strokeWidth="2.4" />
      {[[365, 150], [635, 150], [635, 487.5], [365, 487.5]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 5} y={y - 5} width="10" height="10" fill="#FFF" stroke="#0D99FF" strokeWidth="2" />)}
      <rect x="445" y="501" width="110" height="28" rx="5" fill="#0D99FF" />
      <text className="fg-sz" x="500" y="520" textAnchor="middle">1080 × 1350</text>
    </g>
  </svg>
)
function fgBuild(q, api) {
  const os = q('.fg-o'), ims = q('.fg-im'), lbs = q('.fg-lb')
  hide(os); gsap.set(ims, { autoAlpha: 0, y: -16 }); gsap.set([...lbs, ...q('.fg-sel'), ...q('.fg-crumb')], { autoAlpha: 0 })
  api.from(os[0])
  const tl = gsap.timeline({ paused: true }).to(q('.fg-crumb'), { autoAlpha: 1, duration: 0.3 })
  os.forEach((o, k) => {
    if (k) tl.add(api.hop(o, 0.3))
    tl.add(api.draw(o, 0.7)).to(lbs[k], { autoAlpha: 1, duration: 0.2 }, '<')
      .to(ims[k], { autoAlpha: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' }, '>-.05')
  })
  return tl.add(api.hop([500, 300], 0.4)).add(api.tap()).to(q('.fg-sel'), { autoAlpha: 1, duration: 0.2 }, '<')
}

const PICS = [T + 'sketch-age.webp', W + 'np-1.webp', ...FR.map(f => `${W}${f.img}.webp`)]
const DEMOS = {
  pencil: { Art: HbArt, build: hbBuild, label: 'A pencil fills a page of Age Essential logo tries, then circles the one worth keeping' },
  ai: { Art: AiArt, build: aiBuild, label: 'Illustrator traces the Happy Hand logo in clean outlines with anchor points, then switches to preview' },
  ps: { Art: PsArt, build: psBuild, label: 'Photoshop paints the colour back into the grey Nutri Pop key visual' },
  id: { Art: IdArt, build: idBuild, label: 'InDesign draws margin and column guides, then lays out the Age Essential colour page' },
  figma: { Art: FgArt, build: fgBuild, label: 'Figma frames three Nutri Pop posts side by side and selects the middle one' },
}

// Moves one pencil so that its tip is on a point of a sheet. Points are in the sheet's 1000 x 700 units and are turned
// into screen pixels on every frame through the sheet's own screen matrix, so the pad's tilt, its size and anything
// still moving (the pad and the set sliding in, a resize) come along. The pencil's x and y are measured from where its
// tip rests in the set (the left middle of its button). While a timeline is being built, `at` follows where the tip
// will be, so each step starts where the last one ends.
function penApi(pen, sh, btn, svg, sc) {
  const setX = gsap.quickSetter(pen, 'x', 'px'), setY = gsap.quickSetter(pen, 'y', 'px')
  const P = (x, y) => {
    const m = svg.getScreenCTM(), b = btn.getBoundingClientRect()
    return [m.a * x + m.c * y + m.e - b.left, m.b * x + m.d * y + m.f - b.top - b.height / 2]
  }
  const put = (x, y) => { const p = P(x, y); setX(p[0]); setY(p[1]) }
  const pt = t => { if (Array.isArray(t)) return t; const p = t.getPointAtLength(0); return [p.x, p.y] }
  let at = [500, 350], start = at
  const api = {
    from(t) { at = start = pt(t) },
    // off the set and onto the pad: it grows a little as it lifts, then settles at its size on the pad
    land(dur) {
      const o = { k: 0 }, e = gsap.parseEase('power3.inOut')
      return gsap.timeline()
        .to(o, { k: 1, duration: dur, ease: 'none', onUpdate() { const p = P(...start), k = e(o.k); setX(p[0] * k); setY(p[1] * k) } }, 0)
        .to(pen, { rotation: TILT, duration: dur, ease: 'power3.inOut' }, 0)
        .to(pen, { scale: 1.05, duration: dur * 0.4, ease: 'power2.out' }, 0)
        .to(pen, { scale: sc, duration: dur * 0.6, ease: 'power2.inOut' }, dur * 0.4)
    },
    trace(path, dur, ease = 'none') {
      const L = path.getTotalLength(), o = { t: 0 }, e = path.getPointAtLength(L)
      at = [e.x, e.y]
      return gsap.to(o, { t: 1, duration: dur, ease, onUpdate() { const q = path.getPointAtLength(o.t * L); put(q.x, q.y) } })
    },
    // trace a path and show it being drawn, with the small wobble of a hand
    draw: (path, dur, ease = 'none') => gsap.timeline()
      .add(api.trace(path, dur, ease), 0)
      .to(path, { strokeDashoffset: 0, duration: dur, ease }, 0)
      .to(pen, { rotation: TILT + 2.5, duration: 0.15, yoyo: true, repeat: Math.max(1, Math.round(dur / 0.15)) | 1, ease: 'sine.inOut' }, 0),
    // lift, move to a point (or the start of a path), put the tip down again
    hop(t, dur = 0.4) {
      const a = at, b = pt(t), o = { k: 0 }
      at = b
      return gsap.timeline()
        .to(o, { k: 1, duration: dur, ease: 'power2.inOut', onUpdate() { put(a[0] + (b[0] - a[0]) * o.k, a[1] + (b[1] - a[1]) * o.k) } }, 0)
        .to(pen, { scale: sc * 1.045, duration: dur / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
        .to(sh, { y: 10, opacity: 0.18, duration: dur / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
    },
    tap: () => gsap.timeline().to(pen, { scale: sc * 0.95, duration: 0.09, yoyo: true, repeat: 1, ease: 'power1.inOut' }),
  }
  return api
}

export function Tools({ spotRef }) {
  const ref = useRef(null), pad = useRef(null), ctl = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP((ctx, contextSafe) => {
    const root = ref.current
    const pens = gsap.utils.toArray('.pn-move', root), shs = pens.map(p => p.querySelector('.pn-sh'))
    const btns = gsap.utils.toArray('.pn', root), slots = gsap.utils.toArray('.pn-slot', root), sheets = gsap.utils.toArray('.pd-sheet', root)
    const s = { cur: -1, run: null, demo: [], view: false, hover: false, wait: false }
    ctl.current = s
    gsap.set(shs, { y: 4, opacity: 0.3 })
    gsap.set(sheets, { autoAlpha: 0 })

    // a fresh, blank sheet on top of the pad with its drawing ready to play
    const prepare = i => {
      s.demo[i]?.kill()
      gsap.set(sheets[i], { clearProps: 'transform', zIndex: 2, autoAlpha: 1 })
      // on the pad a pencil is about half the pad's width long, however big the set is drawn
      const sc = Math.min(0.9, 0.56 * sheets[i].offsetWidth / btns[i].offsetWidth)
      const api = penApi(pens[i], shs[i], btns[i], sheets[i].querySelector('svg'), sc)
      const tl = DEMOS[TOOLS[i].id].build(gsap.utils.selector(sheets[i]), api)
      s.demo[i] = tl
      return { api, tl }
    }
    const home = i => gsap.timeline()
      .to(pens[i], { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.85, ease: 'power3.inOut' })
      .to(shs[i], { y: 4, rotation: 0, opacity: 0.3, duration: 0.85, ease: 'power2.inOut' }, 0)
      .call(() => slots[i].classList.remove('out'))
    // the sheet comes off the pad from its top right corner and is gone
    const tear = i => gsap.timeline()
      .set(sheets[i], { zIndex: 3 })
      .to(sheets[i], { rotation: -4, x: -10, y: -22, transformOrigin: '100% 0%', duration: 0.22, ease: 'power1.in' })
      .to(sheets[i], { x: -360, y: -280, rotation: -24, autoAlpha: 0, duration: 0.5, ease: 'power2.in' })

    const next = i => {
      if (s.cur !== i) return
      if (!s.view || s.hover) { s.wait = true; return }
      start((i + 1) % N)
    }
    const draw = contextSafe((i, job) => {
      const tl = gsap.timeline({ onComplete: () => next(i) })
      s.run = tl
      slots[i].classList.add('out')
      tl.to(pens[i], { x: -18, duration: 0.2, ease: 'power2.out' })
        .to(shs[i], { y: 24, opacity: 0.14, duration: 0.3 }, 0)
        .add(job.api.land(0.9))
        .to(shs[i], { y: 3, rotation: 4, svgOrigin: '0 24', opacity: 0.26, duration: 0.25 }, '-=.25')
        .add(job.tl.paused(false))
        .add(home(i), '+=.15')
        .to({}, { duration: HOLD })
      if (!s.view) tl.pause()
    })
    const start = contextSafe(i => {
      s.run?.kill(); s.wait = false
      const prev = s.cur
      s.cur = i
      setActive(i)
      if (reduced()) {
        pens.forEach((p, k) => { gsap.set(p, { x: 0, y: 0, rotation: 0, scale: 1 }); slots[k].classList.remove('out') })
        sheets.forEach((el, k) => k !== i && gsap.set(el, { autoAlpha: 0 }))
        prepare(i).tl.progress(1)
        gsap.set(pens[i], { x: 0, y: 0, rotation: 0, scale: 1 })
        return
      }
      const tl = gsap.timeline()
      s.run = tl
      let job = null
      if (prev >= 0) tl.add(home(prev), 0).add(tear(prev), 0)
      if (prev !== i) {
        sheets.forEach((el, k) => k !== i && k !== prev && gsap.set(el, { autoAlpha: 0 }))
        job = prepare(i)
      }
      // a new pencil sets off while the last one goes back; the same one waits until its sheet is gone
      tl.call(() => draw(i, job || prepare(i)), null, prev < 0 ? 0 : prev === i ? '>' : 0.55)
    })
    s.start = start
    s.next = next

    // the drawings' pictures are fetched and decoded a little before the pad comes up, so the first pencil
    // doesn't draw on a sheet whose picture is still on its way
    let ready = null
    const load = () => (ready ??= Promise.all(PICS.map(src => { const im = new Image(); im.src = src; return im.decode().catch(() => {}) })))
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); near.disconnect() } }, { rootMargin: '0px 0px 120% 0px' })
    near.observe(pad.current)
    // the turns start once the pad is well on screen, and stop while it is not
    const io = new IntersectionObserver(([e]) => {
      s.view = e.intersectionRatio >= 0.35
      if (!s.view) { s.run?.pause(); return }
      if (s.cur < 0) {
        if (s.boot) return
        s.boot = true
        Promise.race([load(), new Promise(r => setTimeout(r, 1500))]).then(() => { if (s.cur < 0) start(0) })
      } else if (s.wait) next(s.cur)
      else s.run?.resume()
    }, { threshold: [0, 0.35] })
    io.observe(pad.current)

    if (!reduced()) {
      gsap.from('.tl .sec-name', { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: '.tl .sec-title', start: 'top 82%' } })
      gsap.from('.pn-slot', { xPercent: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.pn-set', start: 'top 88%' } })
      gsap.from(pad.current, { y: 60, rotation: 3, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: pad.current, start: 'top 88%' } })
    }
    return () => { io.disconnect(); near.disconnect(); s.cur = N; s.run?.kill(); s.demo.forEach(t => t?.kill()) }
  }, { scope: ref })

  const pick = i => ctl.current?.start(i)
  const hover = v => { const s = ctl.current; if (!s) return; s.hover = v; if (!v && s.wait) s.next(s.cur) }
  // arrow keys, Home and End move along the set, as in any set of tabs
  const onKey = e => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const i = k ? (active + k + N) % N : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : -1
    if (i < 0) return
    e.preventDefault(); pick(i)
    ref.current.querySelectorAll('.pn')[i].focus()
  }
  const cur = TOOLS[active]

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h">
      <p className="sec-meta">Tools</p>
      <h2 className="sec-title tl-title" id="tl-h">
        <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
        <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
      </h2>
      <svg className="pn-defs" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="p8-pn-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7DFB9" /><stop offset=".55" stopColor="#E9C390" /><stop offset="1" stopColor="#C3915A" /></linearGradient>
          <linearGradient id="p8-pn-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FDFDFD" /><stop offset=".3" stopColor="#DADADA" /><stop offset=".7" stopColor="#A8A8A8" /><stop offset="1" stopColor="#767676" /></linearGradient>
          <linearGradient id="p8-pn-rub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FAB9C0" /><stop offset=".55" stopColor="#EC8C98" /><stop offset="1" stopColor="#C9616F" /></linearGradient>
          <linearGradient id="p8-pn-fg" x1="0" y1="0" x2="0" y2="1">{FIG.flatMap((c, k) => [<stop key={c + 'a'} offset={k / 5} stopColor={c} />, <stop key={c + 'b'} offset={(k + 1) / 5} stopColor={c} />])}</linearGradient>
          <filter id="p8-pn-blur" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur stdDeviation="2.6" /></filter>
        </defs>
      </svg>
      <div className="tl-desk">
        <div className="pd-col">
          <div className="pd" ref={pad} role="tabpanel" id="tl-pad" aria-label={DEMOS[cur.id].label}
            onPointerEnter={e => e.pointerType === 'mouse' && hover(true)} onPointerLeave={() => hover(false)}>
            {TOOLS.map(x => { const D = DEMOS[x.id]; return <div key={x.id} className={`pd-sheet pd-${x.id}`}><D.Art /></div> })}
          </div>
          <p className="tl-cap"><b>{cur.name}.</b> <span>{cur.use}</span><i>{cur.open}</i></p>
        </div>
        <ol className="pn-set" role="tablist" aria-label="Tools I use" onKeyDown={onKey}>
          {TOOLS.map((x, i) => (
            <li key={x.id} className="pn-slot">
              <span className="pn-ghost" aria-hidden="true" />
              <button type="button" className="pn" role="tab" id={`pn-${x.id}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1}
                aria-controls="tl-pad" aria-label={`${x.name}. ${x.use}`} data-cursor="open" data-cursor-label="Draw" onClick={() => pick(i)}>
                <span className="pn-move"><PencilArt t={x} /></span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
