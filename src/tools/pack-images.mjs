// Makes the WebP copies that build.mjs embeds. The PNG originals stay the source and the dev server keeps using them.
// Run after changing a PNG: node tools/pack-images.mjs. It borrows the encoder of an installed Edge or Chrome.
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { introImages } from '../public/intro.js'
import { endingImages } from '../public/ending.js'
import { huskImages } from '../public/language.js'

const assets = new URL('../public/assets/', import.meta.url)
const { dream } = JSON.parse(readFileSync(new URL('../public/tuning.json', import.meta.url), 'utf8'))
const endingOnly = process.argv.includes('--ending-only')
const names = [...new Set(['wrap.png', 'memory-toys.png', ...introImages, ...dream.family, ...huskImages, ...endingImages])].filter(name => name.endsWith('.png') && (!endingOnly || name.startsWith('ending/')))
// 1 is lossless in Chromium. Toys and small husks are shown at full size on transparent edges.
const quality = name => {
  if (name === 'memory-toys.png' || /husk\d/.test(name)) return 1
  return endingImages.includes(name) && !introImages.includes(name) ? .62 : .98
}
const browser = [process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(path => path && existsSync(path))
if (!browser) throw new Error('Install Edge or Chrome, or set BROWSER_PATH')

const profile = mkdtempSync(join(tmpdir(), 'pack-images-'))
const manifest = endingOnly ? JSON.parse(readFileSync(new URL('packed/manifest.json', assets), 'utf8')) : {}
let child
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'), name = names[url.searchParams.get('i')]
  if (url.pathname === '/image') return res.end(readFileSync(new URL(name, assets)))
  if (req.method !== 'POST') {
    res.setHeader('Content-Type', 'text/html')
    return res.end(`<script>(async () => {
      const quality = ${JSON.stringify(names.map(quality))}
      for (let i=0;i<quality.length;i++) {
        const image = new Image()
        image.src = '/image?i='+i
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        canvas.getContext('2d').drawImage(image,0,0)
        await fetch('/save?i='+i,{method:'POST',body:await new Promise(done => canvas.toBlob(done,'image/webp',quality[i]))})
      }
      await fetch('/done',{method:'POST'})
    })().catch(err => fetch('/fail',{method:'POST',body:String(err)}))</script>`)
  }
  const chunks = []
  req.on('data', chunk => chunks.push(chunk)).on('end', () => {
    res.end()
    const body = Buffer.concat(chunks)
    if (url.pathname === '/save') {
      if (body.toString('latin1', 8, 12) !== 'WEBP') return finish('No WebP encoder in ' + browser)
      const file = 'packed/' + name.replace(/\.png$/, '.webp'), source = readFileSync(new URL(name, assets))
      mkdirSync(new URL('.', new URL(file, assets)), { recursive: true })
      writeFileSync(new URL(file, assets), body)
      manifest[name] = { file, source: createHash('sha256').update(source).digest('hex') }
      console.log(name.padEnd(28), (source.length / 1024 | 0) + ' KB ->', (body.length / 1024 | 0) + ' KB')
    } else finish(url.pathname === '/fail' ? body.toString() : null)
  })
})
const timer = setTimeout(() => finish('Timed out'), 60000)
function finish(error) {
  clearTimeout(timer)
  if (error) {
    console.error(error)
    process.exitCode = 1
  } else writeFileSync(new URL('packed/manifest.json', assets), JSON.stringify(manifest, null, 2) + '\n')
  child.once('exit', () => {
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch { /* The temp folder can wait. */ }
    server.close()
    server.closeAllConnections()
  })
  child.kill()
}
server.listen(0, '127.0.0.1', () => {
  child = spawn(browser, ['--headless=new', '--no-first-run', '--user-data-dir=' + profile, 'http://127.0.0.1:' + server.address().port + '/'], { stdio: 'ignore' })
})
