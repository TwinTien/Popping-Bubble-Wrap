import { createServer } from 'node:http'
import { readFile, watch } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const lan = process.argv.includes('--lan')
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
const port = Number(process.env.PORT || (lan ? 5174 : 5173))
const clientSet = new Set()
const token = '/' + randomBytes(12).toString('hex') + '/'
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  png: 'image/png',
  webp: 'image/webp',
  wav: 'audio/wav',
  mp4: 'video/mp4',
}
const allow = new Set([
  'index.html',
  'game.css',
  'main.js',
  'game.js',
  'cascade.js',
  'toys.js',
  'rewards.js',
  'pockets.js',
  'render.js',
  'audio.js',
  'membrane.js',
  'tuning.json',
  'assets/parcel.png',
  'assets/intro.mp4',
  'assets/cover.webp',
  'assets/board.webp',
  'assets/duck.png',
  'assets/domes.webp',
  'assets/wrap.png',
  'assets/blue.wav',
  'assets/red.wav',
  'assets/red2.wav',
])
if (lan) await import('./build.mjs')
const server = createServer((req, res) => {
  function reject() {
    res.writeHead(404)
    res.end()
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return reject()
  const path = req.url.split('?')[0]
  if (!lan && path === '/reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
    res.write(': connected\n\n')
    clientSet.add(res)
    res.on('close', () => clientSet.delete(res))
    return
  }
  const name = path === '/' ? 'index.html' : path.slice(1)
  if (lan ? path !== token : !allow.has(name)) return reject()
  const file = lan ? new URL('Bup-Bup.html', output) : new URL(name, root)
  readFile(file, (err, data) => {
    if (err) return reject()
    const mime = types[lan ? 'html' : name.split('.').pop()]
    if (mime === 'video/mp4' && req.headers.range) {
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
      const start = range ? Number(range[1]) : data.length
      const end = Math.min(Number(range?.[2] || data.length - 1), data.length - 1)
      if (start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + data.length })
        return res.end()
      }
      res.writeHead(206, { 'Content-Type': mime, 'Accept-Ranges': 'bytes',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length,
        'Content-Length': end - start + 1 })
      return res.end(data.subarray(start, end + 1))
    }
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    })
    if (!lan && name === 'index.html') {
      data = data
        .toString()
        .replace(
          '</body>',
          "<script>new EventSource('/reload').onmessage=()=>location.reload()</script></body>",
        )
    }
    res.end(data)
  })
})
server.on('error', (err) => {
  console.error(err.message)
  process.exit(1)
})
server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', async () => {
  if (!lan) {
    console.log('Dev: http://127.0.0.1:' + port + '/')
    let timer
    watch(root, { recursive: true }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => clientSet.forEach((c) => c.write('data: changed\n\n')), 160)
    })
    return
  }
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((n) => n.family === 'IPv4' && !n.internal)
  for (const [i, n] of ips.entries()) {
    const url = 'http://' + n.address + ':' + port + token
    console.log('LAN: ' + url)
    try {
      const qr = createRequire(new URL('unboxing-web-tools/package.json', output))('qrcode')
      const file = fileURLToPath(new URL('Bup-Bup-QR' + (i || '') + '.png', output))
      await qr.toFile(file, url, { width: 440, margin: 3 })
      console.log('QR: ' + file)
      console.log(await qr.toString(url, { type: 'terminal', small: true }))
    } catch {
      console.log('Use the LAN link directly.')
    }
  }
  console.log('Press Ctrl+C to stop sharing.')
})

if (lan && process.argv.includes('--temporary')) {
  setTimeout(() => server.close(), 2 * 60 * 60 * 1000).unref()
}
