// Prototype 3 reuses the shared content (edit ../data.js) and adds its own Blender renders.
export { SITE, SERVICES, WORK, STEPS, TOOLS } from '../data.js'
export const shot = (id, n = 0) => `./p3/work/${id}-${n}.webp`
export const FRAMES = 80
export const frame = (aspect, i) => `./p3/seq/${aspect}/${String(i).padStart(3, '0')}.webp`
export const STORY = [
  { n: '01', name: 'Strategy', line: 'Strategy gives it a structure.' },
  { n: '02', name: 'Identity', line: 'Identity gives it a face.' },
  { n: '03', name: 'Logo', line: 'A mark makes it unmistakable.' },
  { n: '04', name: 'Packaging', line: 'Packaging puts it in people’s hands.' }
]
