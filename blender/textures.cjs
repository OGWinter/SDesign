// Renders every texture in textures.html to blender/tex/<id>.png (run with node, needs puppeteer-core + Chrome)
const path = require('path'), fs = require('fs')
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core')
;(async () => {
  const dims = fs.readFileSync(path.join(__dirname, 'dims.json'), 'utf8')
  const html = fs.readFileSync(path.join(__dirname, 'textures.html'), 'utf8').replace('DIMS', dims)
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const pg = await b.newPage(); await pg.setViewport({ width: 4000, height: 2000 })
  await pg.setContent(html, { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready)
  for (const el of await pg.$$('.tex')) {
    const id = await el.evaluate(e => e.id)
    await el.screenshot({ path: path.join(__dirname, 'tex', id + '.png'), omitBackground: true }); console.log('tex', id)
  }
  await b.close()
})()
