import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useGSAP } from '@gsap/react'
import { TOOLS } from './data'

gsap.registerPlugin(MotionPathPlugin)

// What he makes things with. A small stack of app windows sits on the desk, each with one of his real projects open
// and doing what that tool is for: the pencil circles the Age Essential logo on a page of tries (sketch-age.webp,
// drawn in his pen style by the Age Essential source scripts in project files), Illustrator flips the Happy Hand
// logo from outline view to preview, Photoshop paints the light back into the Nutri Pop key visual, InDesign pages
// through the Lumina brand book, and Figma lays out the Nutri Pop posts. While the section is on screen the tools take
// turns (paused while you point at them); the list on the left, or a tap, picks one.
const N = TOOLS.length, DUR = 6.5
const W = './p5/work/', T = './p8/tools/'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// where each window sits in the stack: 0 is in front, the rest peek out behind it, up and to the right
const SLOT = [
  { xPercent: 0, yPercent: 0, z: 0, rotationY: 0, scale: 1, autoAlpha: 1, '--dim': 0 },
  { xPercent: 6, yPercent: -9, z: -60, rotationY: -4, scale: 0.955, autoAlpha: 1, '--dim': 0.12 },
  { xPercent: 12, yPercent: -18, z: -120, rotationY: -7, scale: 0.91, autoAlpha: 1, '--dim': 0.22 },
  { xPercent: 18, yPercent: -27, z: -180, rotationY: -9, scale: 0.865, autoAlpha: 0, '--dim': 0.3 },
]
// anchor points along the Happy Hand outline, in % of the artboard (picked from the logo's edges, see hh-outline.webp)
const ANCHORS = [[24.22, 35.28], [72.11, 50.56], [45.7, 67.92], [52.42, 31.94], [38.75, 43.61], [60.86, 68.33], [65.08, 32.08], [33.52, 65], [34.45, 24.86], [57.81, 49.31], [28.12, 50.97], [47.03, 51.53], [43.83, 31.11], [53.44, 61.81], [64.61, 55.69], [72.27, 36.81], [38.83, 56.39], [31.95, 40.14], [27.42, 24.31], [66.41, 44.03], [59.38, 38.19], [51.8, 44.03]]
const BB = [24.22, 24.17, 72.27, 69.17]

// builds a window's little demo once, then plays it from the start each time the window comes to the front
function useDemo(on, run, build) {
  const scope = useRef(null), tl = useRef(null)
  useGSAP(() => { tl.current = build(gsap.utils.selector(scope)).pause(0) }, { scope })
  useEffect(() => {
    const t = tl.current
    if (!t) return
    if (!on) t.pause()
    else if (reduced()) t.progress(1).pause()
    else t.restart(true)
  }, [on, run])
  return scope
}

const G = {
  select: <path d="M3.5 2 L12.5 8.4 L8.4 9.2 L10.6 13.6 L9 14.4 L6.8 10 L3.6 12.7 Z" fill="currentColor" stroke="none" />,
  direct: <path d="M3.5 2 L12.5 8.4 L8.4 9.2 L10.6 13.6 L9 14.4 L6.8 10 L3.6 12.7 Z" />,
  pen: <path d="M8 1.6 L12.4 7 L10 13 H6 L3.6 7 Z M8 1.6 V7.6 M8 7.6 A1 1 0 1 0 8.01 7.6" />,
  type: <path d="M3 3.2 H13 M8 3.2 V13.4 M6 13.4 H10" />,
  rect: <path d="M3 4 H13 V12 H3 Z" />,
  frame: <path d="M3 3 H13 V13 H3 Z M3 3 L13 13 M13 3 L3 13" />,
  brush: <path d="M13.6 2.4 L7.6 8.4 M7.6 8.4 C5 8.4 4.6 10.6 3.8 12.8 C6.2 12.4 8.2 11.6 7.6 8.4" />,
  lasso: <path d="M8 3 C12.6 3 14 5.6 12 7.6 C10 9.6 4 9.4 3 7 C2.2 4.6 5 3 8 3 Z M4.6 8.6 C3.6 10.6 5.6 11.6 6 13.6" />,
  move: <path d="M8 1.6 V14.4 M1.6 8 H14.4 M6.2 3.4 L8 1.6 L9.8 3.4 M6.2 12.6 L8 14.4 L9.8 12.6 M3.4 6.2 L1.6 8 L3.4 9.8 M12.6 6.2 L14.4 8 L12.6 9.8" />,
  crop: <path d="M4.4 1.6 V11.6 H14.4 M1.6 4.4 H11.6 V14.4" />,
  drop: <path d="M11 2.6 L13.4 5 L6.8 11.6 L3.8 12.2 L4.4 9.2 Z M9.6 4 L12 6.4" />,
  eraser: <path d="M3 10.6 L8.8 4.8 L13 9 L9.6 12.4 H4.8 Z M6.6 12.4 H14" />,
  hand: <path d="M5.2 9 V4.4 A1 1 0 0 1 7.2 4.4 V7.4 V3.4 A1 1 0 0 1 9.2 3.4 V7.4 V4 A1 1 0 0 1 11.2 4 V8.4 V6 A1 1 0 0 1 13.2 6 V10 C13.2 12.8 11.4 14.4 8.8 14.4 C6.4 14.4 5.2 13 3.6 10.6 C3 9.6 4.2 8.4 5.2 9.6" />,
  zoom: <path d="M11.4 7 A4.4 4.4 0 1 1 2.6 7 A4.4 4.4 0 1 1 11.4 7 Z M10.2 10.2 L14 14" />,
}
const Glyph = ({ g }) => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{G[g]}</svg>

export const FigmaMark = () => (
  <svg viewBox="0 0 38 57" aria-hidden="true">
    <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
    <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
    <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
    <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
    <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
  </svg>
)
const PencilMark = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <g transform="rotate(-45 20 20)"><path d="M6 20 L12 16.5 V23.5 Z" fill="#F1D3A2" /><path d="M6 20 L8.4 18.6 V21.4 Z" fill="#2B2B30" />
      <rect x="12" y="16.5" width="16" height="7" fill="#F7C548" /><rect x="12" y="16.5" width="16" height="2.3" fill="#FFD866" />
      <rect x="28" y="16.2" width="3" height="7.6" fill="#BDBDBD" /><rect x="31" y="16.5" width="4" height="7" rx="1.6" fill="#F59AA8" /></g>
  </svg>
)
// the key in the list: the app's own colours, or the Figma mark, or a pencil
export function ToolKey({ t }) {
  if (t.id === 'figma') return <span className="tl-key tl-key-fg"><FigmaMark /></span>
  if (t.id === 'pencil') return <span className="tl-key tl-key-pc"><PencilMark /></span>
  return <span className="tl-key" style={{ '--kbg': t.bg, '--kfg': t.fg }}>{t.short}</span>
}

// a dark Adobe window: tab with the file name, tools down the left, a panel on the right, the canvas in the middle
function Adobe({ t, scope, tab, tools, tool, panel, on, label, children }) {
  return (
    <div className={`tw tw-adobe tw-${t.id}`} ref={scope} style={{ '--acc': t.fg, '--abg': t.bg }} role="img" aria-label={label} aria-hidden={!on}>
      <div className="tw-bar">
        <span className="tw-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="tw-badge">{t.short}</span>
        <span className="tw-tab">{tab}</span>
      </div>
      <div className="tw-body">
        <div className="tw-tools">{tools.map((g, k) => <span key={g} className={k === tool ? 'on' : ''}><Glyph g={g} /></span>)}</div>
        <div className="tw-canvas">{children}</div>
        <div className="tw-panel">{panel}</div>
      </div>
    </div>
  )
}
const Rows = ({ tabs, rows }) => (
  <>
    <div className="tw-pt">{tabs.map((n, k) => <span key={n} className={k ? '' : 'on'}>{n}</span>)}</div>
    {rows.map(r => (
      <div key={r.n} className={'tw-row' + (r.on ? ' on' : '') + (r.sub ? ' sub' : '')}>
        <i className="tw-eye" /><i className="tw-th" style={{ background: r.c }}>{r.m && <b className="ps-mthumb"><i /></b>}</i><span>{r.n}</span>
      </div>
    ))}
  </>
)

function Pencil({ t, on, run }) {
  const scope = useDemo(on, run, q => {
    const loop = q('.twp-loop')[0], pen = q('.twp-pen')
    gsap.set(pen, { x: 726.1, y: 207.9 })
    return gsap.timeline({ delay: 0.5 })
      .fromTo(loop, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 2, ease: 'power1.inOut' }, 0.2)
      .to(pen, { motionPath: { path: loop }, duration: 2, ease: 'power1.inOut' }, 0.2)
      .from(q('.twp-note'), { autoAlpha: 0, y: 14, duration: 0.45, ease: 'back.out(2)' }, 2.3)
      .to(pen, { x: 948, y: 640, rotation: 10, duration: 0.7, ease: 'power2.inOut' }, 2.4)
  })
  return (
    <div className="tw tw-paper" ref={scope} role="img" aria-label="Pencil and paper: a page of Age Essential logo sketches, and a pencil circling the one to take further" aria-hidden={!on}>
      <svg viewBox="0 0 1100 756" preserveAspectRatio="xMidYMid slice">
        <defs><pattern id="p8-twdots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="1.8" fill="#DCD3C2" /></pattern></defs>
        <rect width="1100" height="756" fill="#FFFDF8" /><rect width="1100" height="756" fill="url(#p8-twdots)" />
        <g fill="none" stroke="#2A2A2E" strokeWidth="5" strokeLinecap="round">
          {Array.from({ length: 21 }, (_, i) => 40 + i * 51).map(x => <g key={x}><circle cx={x} cy="30" r="7" fill="#E4DACA" stroke="none" /><path d={`M${x} 30 C ${x - 3} 18, ${x + 6} 4, ${x + 12} -6`} /></g>)}
        </g>
        <image href={T + 'sketch-age.webp'} x="68" y="52" width="965" height="690" />
        <text className="twp-label" x="1046" y="740" textAnchor="end">p. 14</text>
        <path className="twp-loop" pathLength="1" d="M726.1 207.9 C 726.1 72.4, 989.3 74.5, 986.7 216.2 C 986.7 353.7, 722.2 349.6, 730 228.7 C 723.5 177.6, 762.6 118.2, 823.8 107.8" fill="none" stroke="#38383E" strokeWidth="5" strokeLinecap="round" strokeDasharray="1" />
        <text className="twp-note" x="776" y="388">this one!</text>
        <g className="twp-pen"><g transform="rotate(-52) scale(.72)">
          <path d="M0 0 L46 -15 L46 15 Z" fill="#F1D3A2" /><path d="M0 0 L15 -4.9 L15 4.9 Z" fill="#2B2B30" />
          <rect x="46" y="-15" width="254" height="30" fill="#F7C548" /><rect x="46" y="-15" width="254" height="10" fill="#FFD866" /><rect x="46" y="5" width="254" height="10" fill="#E2AA2E" />
          <rect x="300" y="-16" width="30" height="32" fill="#C4C4C4" /><rect x="330" y="-15" width="40" height="30" rx="7" fill="#F59AA8" />
        </g></g>
      </svg>
    </div>
  )
}

function Illustrator({ t, on, run }) {
  const scope = useDemo(on, run, q => gsap.timeline({ delay: 0.5 })
    .fromTo(q('.ai-bb'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.6, ease: 'none' }, 0.3)
    .from(q('.ai-h'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: 0.18, stagger: 0.03 }, 0.8)
    .from(q('.ai-a'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: 0.18, stagger: 0.035, ease: 'back.out(3)' }, 1)
    .from(q('.ai-dir'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: 0.4, ease: 'back.out(2)' }, 1.9)
    .from(q('.ai-key'), { y: 12, autoAlpha: 0, duration: 0.3, ease: 'back.out(2)' }, 2.7)
    .fromTo(q('.ai-ol'), { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.85, ease: 'power2.inOut' }, 3)
    .to(q('.ai-tab-o'), { autoAlpha: 0, duration: 0.15 }, 3).fromTo(q('.ai-tab-p'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 3.15)
    .to(q('.ai-key'), { autoAlpha: 0, duration: 0.3 }, 4.3))
  const k = 0.5625
  return (
    <Adobe t={t} scope={scope} on={on} tool={2} label="Illustrator: the Happy Hand logo artboard, its paths selected, switching from outline view to preview"
      tab={<><span className="ai-tab-o">happy-hand-logo.ai @ 50% (RGB/Outline)</span><span className="ai-tab-p">happy-hand-logo.ai @ 50% (RGB/Preview)</span></>}
      tools={['select', 'direct', 'pen', 'type', 'rect', 'brush', 'hand', 'zoom']}
      panel={<Rows tabs={['Layers', 'Artboards']} rows={[{ n: 'Logo', c: '#A30445' }, { n: 'Happy', c: '#F7E4CF', sub: 1, on: 1 }, { n: 'hand', c: '#F7E4CF', sub: 1 }, { n: 'Smile (H)', c: '#F7E4CF', sub: 1 }, { n: 'Background', c: '#A30445' }]} />}>
      <div className="ai-board">
        <img src={W + 'hh-1.webp'} alt="" loading="lazy" decoding="async" />
        <div className="ai-ol"><img src={T + 'hh-outline.webp'} alt="" loading="lazy" decoding="async" /></div>
        <svg className="ai-sel" viewBox="0 0 100 56.25" aria-hidden="true">
          <rect className="ai-bb" x={BB[0]} y={BB[1] * k} width={BB[2] - BB[0]} height={(BB[3] - BB[1]) * k} pathLength="1" strokeDasharray="1" />
          {[[BB[0], BB[1]], [(BB[0] + BB[2]) / 2, BB[1]], [BB[2], BB[1]], [BB[2], (BB[1] + BB[3]) / 2], [BB[2], BB[3]], [(BB[0] + BB[2]) / 2, BB[3]], [BB[0], BB[3]], [BB[0], (BB[1] + BB[3]) / 2]].map(([x, y]) => (
            <rect key={`${x}-${y}`} className="ai-h" x={x - 0.6} y={y * k - 0.6} width="1.2" height="1.2" />
          ))}
          {ANCHORS.map(([x, y]) => <rect key={`${x}-${y}`} className="ai-a" x={x - 0.45} y={y * k - 0.45} width="0.9" height="0.9" />)}
          <g className="ai-dir"><path d="M45.6 17.5 H59.2" /><circle cx="45.6" cy="17.5" r=".55" /><circle cx="59.2" cy="17.5" r=".55" /><rect className="ai-a2" x="52" y="17.05" width="0.9" height="0.9" /></g>
        </svg>
        <span className="ai-key" aria-hidden="true"><kbd>⌘</kbd><kbd>Y</kbd></span>
      </div>
    </Adobe>
  )
}

function Photoshop({ t, on, run }) {
  const scope = useDemo(on, run, q => {
    const path = q('.ps-path')[0], cur = q('.ps-cur')
    gsap.set(cur, { x: 120, y: 250 })
    return gsap.timeline({ delay: 0.5 })
      .fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 3, ease: 'none' }, 0.5)
      .from(cur, { autoAlpha: 0, duration: 0.25 }, 0.3)
      .to(cur, { motionPath: { path }, duration: 3, ease: 'none' }, 0.5)
      .fromTo(q('.ps-mthumb i'), { scaleY: 0 }, { scaleY: 1, duration: 3, ease: 'none' }, 0.5)
      .to(cur, { autoAlpha: 0, duration: 0.3 }, 3.6)
  })
  return (
    <Adobe t={t} scope={scope} on={on} tool={4} label="Photoshop: the Nutri Pop key visual, with a brush painting the warm sunset light back into the photo"
      tab="nutripop-key-visual.psd @ 33.3% (Sunset grade, RGB/8)"
      tools={['move', 'lasso', 'crop', 'drop', 'brush', 'eraser', 'type', 'hand']}
      panel={<Rows tabs={['Layers', 'Channels']} rows={[{ n: 'Headline', c: '#E8392B' }, { n: 'Nutri Pop bag', c: '#F2B33D' }, { n: 'Crate', c: '#6B4B33' }, { n: 'Sunset grade', c: '#FFB15C', on: 1, m: 1 }, { n: 'Corn field', c: '#5E7A3A' }]} />}>
      <div className="ps-doc">
        <svg viewBox="0 0 1200 1500" aria-hidden="true">
          <defs>
            <filter id="p8-psflat"><feColorMatrix type="saturate" values=".16" /><feComponentTransfer><feFuncR type="linear" slope=".74" /><feFuncG type="linear" slope=".76" /><feFuncB type="linear" slope=".84" /></feComponentTransfer></filter>
            <mask id="p8-psmask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="1500">
              <path className="ps-path" pathLength="1" strokeDasharray="1" d="M120 250 L1080 400 L130 640 L1070 790 L140 1030 L1060 1170 L220 1370" fill="none" stroke="#fff" strokeWidth="330" strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          </defs>
          <image href={W + 'np-1.webp'} width="1200" height="1500" filter="url(#p8-psflat)" />
          <image href={W + 'np-1.webp'} width="1200" height="1500" mask="url(#p8-psmask)" />
          <g className="ps-cur"><circle r="165" fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="9" /><circle r="165" fill="none" stroke="#fff" strokeWidth="4" /><path d="M-16 0 H16 M0 -16 V16" stroke="#fff" strokeWidth="4" /></g>
        </svg>
      </div>
    </Adobe>
  )
}

function InDesign({ t, on, run }) {
  const scope = useDemo(on, run, q => gsap.timeline({ delay: 0.5 })
    .fromTo(q('.id-mg'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.8, ease: 'none' }, 0.2)
    .from(q('.id-cols path'), { autoAlpha: 0, duration: 0.3, stagger: 0.08 }, 0.7)
    .fromTo(q('.id-p3'), { autoAlpha: 0, xPercent: 6 }, { autoAlpha: 1, xPercent: 0, duration: 0.6, ease: 'power3.out' }, 1.7)
    .to(q('.id-p2'), { autoAlpha: 0, xPercent: -6, duration: 0.6, ease: 'power3.out' }, 1.7)
    .fromTo(q('.id-hl'), { yPercent: 0 }, { yPercent: 100, duration: 0.45, ease: 'power2.inOut' }, 1.7)
    .fromTo(q('.id-num'), { textContent: 2 }, { textContent: 3, duration: 0.01, snap: { textContent: 1 } }, 1.9)
    .from(q('.id-frame'), { autoAlpha: 0, scale: 0.96, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: 0.3 }, 2.6)
    .from(q('.id-tip'), { autoAlpha: 0, y: 8, duration: 0.3, ease: 'back.out(2)' }, 3))
  return (
    <Adobe t={t} scope={scope} on={on} tool={0} label="InDesign: the Lumina brand book with margin and column guides, turning from the logo page to the colour page"
      tab="lumina-brand-book.indd @ 50%"
      tools={['select', 'direct', 'type', 'frame', 'rect', 'drop', 'hand', 'zoom']}
      panel={<>
        <div className="tw-pt"><span className="on">Pages</span><span>Layers</span></div>
        <div className="id-pages">
          <i className="id-hl" />
          {[1, 2, 3, 4, 5].map(n => <span key={n} className="id-th"><img src={`${W}lu-${n}.webp`} alt="" loading="lazy" decoding="async" /><b>{n}</b></span>)}
        </div>
      </>}>
      <div className="id-page">
        <img className="id-p id-p2" src={W + 'lu-2.webp'} alt="" loading="lazy" decoding="async" />
        <img className="id-p id-p3" src={W + 'lu-3.webp'} alt="" loading="lazy" decoding="async" />
        <svg className="id-guides" viewBox="0 0 160 90" aria-hidden="true">
          <rect className="id-mg" x="8" y="6" width="144" height="78" pathLength="1" strokeDasharray="1" />
          <g className="id-cols"><path d="M52.7 6 V84" /><path d="M56.7 6 V84" /><path d="M103.3 6 V84" /><path d="M107.3 6 V84" /></g>
          <g className="id-frame"><rect x="26.4" y="45.2" width="42.6" height="18.6" />
            {[[26.4, 45.2], [47.7, 45.2], [69, 45.2], [69, 54.5], [69, 63.8], [47.7, 63.8], [26.4, 63.8], [26.4, 54.5]].map(([x, y]) => <rect key={`${x}-${y}`} className="id-h" x={x - 0.7} y={y - 0.7} width="1.4" height="1.4" />)}
          </g>
        </svg>
        <span className="id-tip" aria-hidden="true"><i style={{ background: '#F71470' }} /><span><b>Lumina Pink</b>#F71470</span></span>
        <span className="id-num" aria-hidden="true">2</span>
      </div>
    </Adobe>
  )
}

function Figma({ t, on, run }) {
  const scope = useDemo(on, run, q => gsap.timeline({ delay: 0.5 })
    .fromTo(q('.fg-me'), { left: '18%', top: '84%' }, { left: '50%', top: '47%', duration: 1, ease: 'power2.inOut' }, 0.1)
    .from(q('.fg-sel'), { autoAlpha: 0, duration: 0.15 }, 1.15)
    .from(q('.fg-size'), { autoAlpha: 0, y: -4, duration: 0.25 }, 1.2)
    .from(q('.fg-val'), { color: 'rgba(0,0,0,.35)', duration: 0.3 }, 1.2)
    .fromTo(q('.fg-you'), { left: '104%', top: '12%' }, { left: '64.5%', top: '32%', duration: 0.9, ease: 'power2.out' }, 1.5)
    .from(q('.fg-pin'), { scale: 0, transformOrigin: '0% 100%', duration: 0.35, ease: 'back.out(2.4)' }, 2.4)
    .from(q('.fg-cmt'), { autoAlpha: 0, scale: 0.7, transformOrigin: '0% 100%', duration: 0.35, ease: 'back.out(2)' }, 2.6)
    .to(q('.fg-you'), { left: '90%', top: '74%', duration: 0.9, ease: 'power2.inOut' }, 3)
    .to(q('.fg-me'), { left: '80%', top: '25%', duration: 0.8, ease: 'power2.inOut' }, 3.3)
    .from(q('.fg-reply'), { autoAlpha: 0, y: 6, duration: 0.3 }, 4.1))
  return (
    <div className="tw tw-figma" ref={scope} role="img" aria-label="Figma: three Nutri Pop campaign posts laid out side by side, one selected, with a comment asking if it can go first" aria-hidden={!on}>
      <div className="fg-bar">
        <span className="fg-logo"><FigmaMark /></span>
        <span className="fg-file"><span>Nutri Pop</span> / Campaign posts</span>
        <span className="fg-av" aria-hidden="true"><i style={{ background: '#FF6421' }}>G</i><i style={{ background: '#7B61FF' }}>Y</i></span>
        <span className="fg-share">Share</span>
      </div>
      <div className="fg-body">
        <div className="fg-left"><b>Layers</b>{['Post 01', 'Post 02', 'Post 03'].map((n, i) => <span key={n} className={i === 1 ? 'on' : ''}><i>#</i>{n}</span>)}</div>
        <div className="fg-canvas">
          {['np-2', 'np-4', 'np-3'].map((id, i) => (
            <div key={id} className={`fg-frame fg-f${i}`}>
              <span className="fg-lbl">Post 0{i + 1}</span>
              <img src={`${W}${id}.webp`} alt="" loading="lazy" decoding="async" />
              {i === 1 && <><span className="fg-sel"><span className="fg-size">1080 × 1350</span></span>
                <span className="fg-pin">Y</span>
                <span className="fg-cmt"><b>You</b>Can this one go first?<span className="fg-reply"><b>Gnana</b>On it!</span></span></>}
            </div>
          ))}
          <span className="fg-cur fg-me"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1 L14 8 L8.2 9.2 L5.4 14.6 Z" /></svg><b>Gnana</b></span>
          <span className="fg-cur fg-you"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1 L14 8 L8.2 9.2 L5.4 14.6 Z" /></svg><b>You</b></span>
        </div>
        <div className="fg-right"><b>Design</b><span>Frame</span><span className="fg-wh"><span><i>W</i><em className="fg-val">1080</em></span><span><i>H</i><em className="fg-val">1350</em></span></span><span>Fill</span><span className="fg-fill"><i />E8392B</span><span>Export</span></div>
      </div>
    </div>
  )
}

const WINDOWS = { pencil: Pencil, ai: Illustrator, ps: Photoshop, id: InDesign, figma: Figma }

export function Tools({ spotRef }) {
  const ref = useRef(null), desk = useRef(null), tilt = useRef(null), prog = useRef(null)
  const [active, setActive] = useState(0), [turn, setTurn] = useState(0)
  // the turns pause while the desk is mostly off screen, while a mouse is over it, or while a key has keyboard focus
  const state = useRef({ view: false, hover: false, focus: false, first: true }), depth = useRef([]), moves = useRef([])

  // the stack: each window moves to its slot. The one that was in front drops away and turns up again behind,
  // while the next one slides forward
  useGSAP(() => {
    const wins = gsap.utils.toArray('.tw', desk.current), first = state.current.first
    state.current.first = false
    wins.forEach((el, i) => {
      const d = (i - active + N) % N, s = SLOT[Math.min(d, 3)], was = depth.current[i]
      depth.current[i] = d
      moves.current[i]?.kill()
      gsap.set(el, { zIndex: N - d })
      if (first || reduced()) { gsap.set(el, s); return }
      moves.current[i] = was === 0 && d !== 0
        ? gsap.timeline()
          .to(el, { yPercent: 12, z: -40, autoAlpha: 0, duration: 0.4, ease: 'power2.in' })
          .set(el, { ...s, autoAlpha: 0 })
          .to(el, { autoAlpha: s.autoAlpha, duration: 0.5, ease: 'power1.out' })
        : gsap.to(el, { ...s, duration: 0.85, ease: 'power3.inOut' })
    })
  }, { scope: ref, dependencies: [active] })

  // takes turns: a bar fills under the tool in front; when it is full the next one comes up
  useEffect(() => {
    const bars = gsap.utils.toArray('.tl-prog i', ref.current)
    gsap.set(bars, { scaleX: 0 })
    if (reduced()) return
    const s = state.current
    prog.current = gsap.to(bars[active], { scaleX: 1, duration: DUR, ease: 'none', paused: !s.view || s.hover || s.focus, onComplete: () => setActive(a => (a + 1) % N) })
    return () => prog.current?.kill()
  }, [active, turn])
  const run = () => { const s = state.current, p = prog.current; if (p) s.view && !s.hover && !s.focus ? p.resume() : p.pause() }
  const set = (k, v) => { state.current[k] = v; run() }

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => set('view', e.intersectionRatio >= 0.35), { threshold: [0, 0.35] })
    io.observe(desk.current)
    return () => io.disconnect()
  }, [])

  useGSAP(() => {
    if (reduced()) return
    gsap.from('.tl .sec-name', { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: '.tl .sec-title', start: 'top 82%' } })
    gsap.from('.tl-dock li', { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.tl-dock', start: 'top 85%' } })
    gsap.from('.tl-float', { y: 90, rotationX: 16, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: desk.current, start: 'top 82%' } })
    // the stack leans a little toward the pointer
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const rx = gsap.quickTo(tilt.current, 'rotationX', { duration: 0.8, ease: 'power3.out' }), ry = gsap.quickTo(tilt.current, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const move = e => { const r = desk.current.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 7); rx(-((e.clientY - r.top) / r.height - 0.5) * 5) }
    const leave = () => { rx(0); ry(0) }
    desk.current.addEventListener('pointermove', move); desk.current.addEventListener('pointerleave', leave)
    return () => { desk.current?.removeEventListener('pointermove', move); desk.current?.removeEventListener('pointerleave', leave) }
  }, { scope: ref })

  // picking a tool (even the one in front) starts its turn again
  const pick = i => { setActive(i); setTurn(n => n + 1) }
  // arrow keys, Home and End move along the list, as in any set of tabs
  const onKey = e => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const i = k ? (active + k + N) % N : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : -1
    if (i < 0) return
    e.preventDefault(); pick(i)
    ref.current.querySelectorAll('.tl-dock button')[i].focus()
  }
  const cur = TOOLS[active]

  return (
    <section className="tl" id="tools" ref={ref} aria-labelledby="tl-h" onFocus={e => e.target.matches(':focus-visible') && set('focus', true)} onBlur={e => !e.currentTarget.contains(e.relatedTarget) && set('focus', false)}>
      <p className="sec-meta">Tools</p>
      <h2 className="sec-title tl-title" id="tl-h">
        <span className="pj-line"><span className="sec-name">Pencil first.</span></span>
        <span className="pj-line"><span className="sec-name">Then these.</span><span className="pj-spot" ref={spotRef} /></span>
      </h2>
      <div className="tl-grid">
        <ol className="tl-dock" role="tablist" aria-label="Tools I use" onKeyDown={onKey}>
          {TOOLS.map((x, i) => (
            <li key={x.id} className={i === active ? 'on' : ''}>
              <button type="button" role="tab" id={`tt-${x.id}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1} aria-controls="tl-desk" onClick={() => pick(i)}>
                <ToolKey t={x} />
                <span className="tl-txt">
                  <span className="tl-name">{x.name}</span>
                  <span className="tl-more"><span><span className="tl-use">{x.use}</span><span className="tl-prog" aria-hidden="true"><i /></span></span></span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="tl-side">
          <div className="tl-desk" id="tl-desk" ref={desk} role="tabpanel" aria-labelledby={`tt-${cur.id}`} data-cursor="next" data-cursor-label="Next"
            onClick={() => pick((active + 1) % N)} onPointerEnter={e => e.pointerType === 'mouse' && set('hover', true)} onPointerLeave={() => set('hover', false)}>
            <div className="tl-float"><div className="tl-tilt" ref={tilt}>
              {TOOLS.map((x, i) => { const Win = WINDOWS[x.id]; return <Win key={x.id} t={x} on={i === active} run={turn} /> })}
            </div></div>
          </div>
          <p className="tl-cap"><span className="tl-now">{cur.name}.</span> {cur.open}</p>
        </div>
      </div>
    </section>
  )
}
