// Renders the project scenes to images: node scripts/bake.cjs (needs `npm run dev` running and puppeteer-core)
const p = require(process.env.PUPPETEER || 'puppeteer-core')
const { execFileSync } = require('child_process')
const jobs = process.argv.slice(2).length ? process.argv.slice(2) : ['shakti:0', 'aranya:0', 'aranya:1', 'kalam:0', 'kalam:1', 'veda:0', 'veda:1', 'nila:0', 'nila:1']
;(async () => {
  for (const j of jobs) {
    const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
    const [id, shot] = j.split(':')
    const pg = await b.newPage(); await pg.setViewport({ width: 1600, height: 1200 })
    pg.on('pageerror', e => console.log('ERR', e.message))
    await pg.goto(`http://localhost:5173/?render=${id}&shot=${shot}`, { waitUntil: 'load' })
    await pg.waitForFunction('window.__ready === true', { timeout: 240000, polling: 500 })
    const png = `/tmp/bake-${id}-${shot}.png`
    await pg.screenshot({ path: png })
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '86', `public/img/work/${id}-${shot}.webp`])
    console.log('baked', id, shot); await b.close()
  }
})()
