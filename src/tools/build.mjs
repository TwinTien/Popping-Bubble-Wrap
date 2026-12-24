import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { introImages, introFoley } from '../public/intro.js'
import { backgroundMusic } from '../public/audio.js'
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
const read = (name) => readFileSync(new URL(name, root), 'utf8')
const packed = { config: JSON.parse(read('tuning.json')), assets: {} }
const preview = process.argv.includes('--sunlit')
if (preview) packed.config.dream.family = [
  'intro/family-box.png', 'intro/family-wrap.png', 'intro/family-curiosity.png',
  'intro/family-secret.png',
]
const modeAssets = packed.config.freePlay
  ? ['board.webp', ...(packed.config.gameplayOnly ? [] : [...introImages, introFoley]), backgroundMusic]
  : ['parcel.png', 'duck.png', 'blue.wav', 'red.wav', 'red2.wav']
if (preview) modeAssets.push(...packed.config.dream.family)
for (const name of ['domes.webp', 'wrap.png', ...modeAssets]) {
  const ext = name.split('.').pop()
  const mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : 'image/' + ext
  packed.assets[name] =
    'data:' + mime + ';base64,' + readFileSync(new URL('assets/' + name, root)).toString('base64')
}
// Bundle relative ES modules in dependency order for file:// play.
const js = ['game', 'cascade', 'toys', 'pockets', 'rewards', 'audio', 'membrane', 'render', 'intro-art', 'intro', 'main']
  .map((name) =>
    read(name + '.js')
      .replace(/^import .* from ['"].*['"];?\s*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
const template = read('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + read('game.css') + '</style>')
const version = JSON.parse(read('../package.json')).version
const buildId = createHash('sha256').update(template).update(js).update(JSON.stringify(packed)).digest('hex').slice(0,6)
packed.version = 'v' + version + '-' + buildId
const html = template
  .replace(
    '<script type="module" src="main.js"></script>',
    () => '<script type="module">window.packed=' + JSON.stringify(packed) + ';\n' + js + '</script>',
  )
mkdirSync(output, { recursive: true })
const file = new URL(preview ? 'Sunlit.html' : 'Bup-Bup.html', output)
writeFileSync(file, html)
console.log(fileURLToPath(file))
