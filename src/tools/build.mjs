import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { introImages, deskImages, introFoley } from '../public/intro.js'
import { huskImages } from '../public/language.js'
import { backgroundMusic, duckSound, toySounds, popSound } from '../public/audio.js'
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
const read = (name) => readFileSync(new URL(name, root), 'utf8')
const packed = { config: JSON.parse(read('tuning.json')), assets: {} }
const preview = process.argv.includes('--sunlit')
const modeAssets = packed.config.freePlay
  ? ['board.webp', 'memory-toys.png', duckSound, ...toySounds, popSound, ...(packed.config.gameplayOnly ? [] : [...introImages, ...(packed.config.dream.desk ? deskImages : []), introFoley, ...huskImages]), backgroundMusic]
  : ['parcel.png', 'duck.png', 'blue.wav', 'red.wav', 'red2.wav']
if (packed.config.freePlay && !packed.config.gameplayOnly) modeAssets.push(...(packed.config.dream.family ?? []))
// Embed the WebP copy of a picture while it still matches its PNG. See pack-images.mjs.
const copies = JSON.parse(read('assets/packed/manifest.json'))
function assetFile(name) {
  const copy = copies[name]
  if (!copy) return name
  if (createHash('sha256').update(readFileSync(new URL('assets/' + name, root))).digest('hex') === copy.source) return copy.file
  console.warn(name + ' changed. Run: node tools/pack-images.mjs')
  return name
}
for (const name of ['domes.webp', 'wrap.png', ...modeAssets]) {
  const file = assetFile(name), ext = file.split('.').pop()
  const mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : 'image/' + ext
  packed.assets[name] =
    'data:' + mime + ';base64,' + readFileSync(new URL('assets/' + file, root)).toString('base64')
}
// Bundle relative ES modules in dependency order for file:// play.
const bundle = names => names
  .map((name) =>
    read(name + '.js')
      .replace(/^import .* from ['"].*['"];?\s*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
// The language sheet comes first in the file with only its own assets, so it can be played while the
// rest downloads. It is a classic script: a module would wait for the end of the page. Its top-level
// names stay visible to the module that follows.
const first = bundle(['language', 'toy-audio', 'audio', 'opening'])
const js = bundle(['game', 'cascade', 'toys', 'pockets', 'rewards', 'membrane', 'toy-phone', 'render', 'intro-art', 'intro', 'main'])
const template = read('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + read('game.css') + '</style>')
const version = JSON.parse(read('../package.json')).version
const buildId = createHash('sha256').update(template).update(first).update(js).update(JSON.stringify(packed)).digest('hex').slice(0,6)
packed.version = 'v' + version + '-' + buildId
const early = {}, late = {}
for (const [name, url] of Object.entries(packed.assets))
  (name === popSound || huskImages.includes(name) ? early : late)[name] = url
const html = template
  .replace(
    '<script type="module" src="main.js"></script>',
    () => '<script>window.packed=' + JSON.stringify({...packed, assets:early}) + ';\n' + first + '</script>\n' +
      '<script type="module">Object.assign(window.packed.assets,' + JSON.stringify(late) + ');\n' + js + '</script>',
  )
mkdirSync(output, { recursive: true })
const file = new URL(preview ? 'Sunlit.html' : 'Bup-Bup.html', output)
writeFileSync(file, html)
console.log(fileURLToPath(file))

if (!preview && packed.config.freePlay) {
  const page = read('../tools/toy-sounds.html')
    .replace('/* GAME */', () => bundle(['game', 'cascade', 'toys', 'toy-audio', 'audio']))
    .replace('/* CONFIG */', () => JSON.stringify(packed.config))
    .replace('/* SAMPLES */', () => JSON.stringify(Object.fromEntries(toySounds.map(file=>[file,packed.assets[file]]))))
    .replace('DUCK_URL', () => packed.assets[duckSound])
    .replace('ATLAS_URL', () => packed.assets['memory-toys.png'])
  const demo = new URL('Toy-Sounds.html', output)
  writeFileSync(demo, page)
  console.log(fileURLToPath(demo))
}
