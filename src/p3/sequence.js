// Draws a pre-rendered Blender frame sequence onto a canvas, cover-fitted, loading frames progressively.
import { FRAMES, frame } from './data'

const pick = () => (innerWidth / innerHeight < 0.85 ? 'port' : 'land')
// Load a coarse pass first (every 16th, 8th, 4th...) so scrubbing always has a nearby frame to show.
const ORDER = (() => {
  const seen = new Set([0, FRAMES - 1]), out = [0, FRAMES - 1]
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!seen.has(i)) { seen.add(i); out.push(i) }
  return out
})()

export function createSequence(canvas, { onProgress } = {}) {
  const ctx = canvas.getContext('2d')
  let aspect = '', imgs = [], loaded = [], count = 0, current = 0, gen = 0, dead = false

  function load(a) {
    const g = ++gen
    aspect = a; imgs = new Array(FRAMES); loaded = new Array(FRAMES).fill(false); count = 0
    let k = 0, inflight = 0
    const next = () => {
      while (!dead && g === gen && inflight < 6 && k < ORDER.length) {
        const i = ORDER[k++], im = new Image()
        inflight++; im.decoding = 'async'
        im.onload = () => {
          inflight--; if (dead || g !== gen) return
          imgs[i] = im; loaded[i] = true; count++
          onProgress?.(count / FRAMES)
          if (Math.abs(i - current) < 20) draw(current)
          next()
        }
        im.onerror = () => { inflight--; next() }
        im.src = frame(a, i)
      }
    }
    next()
  }

  function nearest(i) {
    if (loaded[i]) return i
    for (let d = 1; d < FRAMES; d++) { if (loaded[i - d]) return i - d; if (loaded[i + d]) return i + d }
    return -1
  }

  function draw(i) {
    current = Math.max(0, Math.min(FRAMES - 1, i))
    const j = nearest(current); if (j < 0) return
    const im = imgs[j], cw = canvas.width, ch = canvas.height
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight)
    const w = im.naturalWidth * s, h = im.naturalHeight * s
    // keep the box in view when the screen is narrower than the render: crop more from the left on landscape
    const fx = aspect === 'land' ? 0.62 : 0.5, fy = aspect === 'land' ? 0.5 : 0.62
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(im, (cw - w) * fx, (ch - h) * fy, w, h)
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr)
    const a = pick(); if (a !== aspect) load(a)
    draw(current)
  }

  resize()
  return { draw, resize, destroy: () => { dead = true }, get loaded() { return count } }
}
