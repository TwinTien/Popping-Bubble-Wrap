import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
const read = (name) => readFileSync(new URL(name, root), 'utf8')
const packed = { config: JSON.parse(read('tuning.json')), assets: {} }
for (const name of ['parcel.png', 'duck.png', 'domes.webp', 'wrap.png', 'blue.wav', 'red.wav', 'red2.wav', 'intro.mp4', 'cover.webp', 'board.webp']) {
  const ext = name.split('.').pop()
  const mime = ext === 'mp4' ? 'video/mp4' : ext === 'wav' ? 'audio/wav' : 'image/' + ext
  packed.assets[name] =
    'data:' + mime + ';base64,' + readFileSync(new URL('assets/' + name, root)).toString('base64')
}
// Bundle relative ES modules in dependency order for file:// play.
const js = ['game', 'cascade', 'toys', 'pockets', 'rewards', 'audio', 'membrane', 'render', 'main']
  .map((name) =>
    read(name + '.js')
      .replace(/^import .* from ['"].*['"];?\s*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
const html = read('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + read('game.css') + '</style>')
  .replace(
    '<script type="module" src="main.js"></script>',
    () => '<script type="module">window.packed=' + JSON.stringify(packed) + ';\n' + js + '</script>',
  )
mkdirSync(output, { recursive: true })
const file = new URL('Bup-Bup.html', output)
writeFileSync(file, html)
console.log(fileURLToPath(file))
