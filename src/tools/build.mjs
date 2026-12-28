import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { introImages, deskImages, introFoley } from '../public/intro.js'
import { endingImages } from '../public/ending.js'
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
const legacySheets = packed.config.freePlay ? [] : ['domes.webp', 'wrap.png']
for (const name of new Set([...legacySheets, ...modeAssets, ...(packed.config.freePlay ? endingImages : [])])) {
  const file = assetFile(name), ext = file.split('.').pop()
  const mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : 'image/' + ext
  packed.assets[name] =
    'data:' + mime + ';base64,' + readFileSync(new URL('assets/' + file, root)).toString('base64')
}
// Bundle relative ES modules in dependency order for file:// play.
const bundle = names => names
  .map((name) =>
    read(name + '.js')
      .replace(/^[ \t]+/gm, '')
      .replace(/^[ \t]*\/\/[^\n]*$/gm, '')
      .replace(/^import .* from ['"].*['"];?\s*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
// The language sheet comes first in the file with only its own assets, so it can be played while the
// rest downloads. It is a classic script: a module would wait for the end of the page. Its top-level
// names stay visible to the module that follows.
const first = bundle(['game', 'cascade', 'pockets', 'language', 'toy-audio', 'audio', 'opening'])
const js = bundle(['miniatures', 'toys', 'rewards', 'membrane', 'toy-phone', 'render', 'intro-art', 'intro', 'playroom', 'ending-set', 'ending', 'main'])
const template = read('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + read('game.css')
    .replace(/assets\/[\w-]+\.svg/g, name => 'data:image/svg+xml,' + encodeURIComponent(read(name).trim().replace(/>\s+</g,'><')))
    .replace(/^[ \t]+/gm,'').replace(/;\s*}/g,'}').replace(/;[ \t]+/g,';').replace(/([{:;])\s+/g,'$1') + '</style>')
const version = JSON.parse(read('../package.json')).version
const buildId = createHash('sha256').update(template).update(first).update(js).update(JSON.stringify(packed)).digest('hex').slice(0,6)
packed.version = 'v' + version + '-' + buildId
const early = {}, late = {}
for (const [name, url] of Object.entries(packed.assets))
  (name === popSound || huskImages.includes(name) ? early : late)[name] = url
function offlinePage(config, initial, rest) {
return template
  .replace(
    '<script type="module" src="main.js"></script>',
    () => '<script>window.packed=' + JSON.stringify({...packed, config, assets:initial}) + ';\n' + first + '</script>\n' +
      '<script type="module">Object.assign(window.packed.assets,' + JSON.stringify(rest) + ');\n' + js + '</script>',
  )
}
const html = offlinePage(packed.config, early, late)
mkdirSync(output, { recursive: true })
const file = new URL(preview ? 'Sunlit.html' : 'Bup-Bup.html', output)
writeFileSync(file, html)
console.log(fileURLToPath(file))

if (!preview && packed.config.freePlay) {
  // A self-contained, gameplay-only entry point for slower browsers.
  const quick = new URL('Bup-Bup-Quick.html', output)
  const assets = Object.fromEntries(['board.webp','memory-toys.png',...endingImages,duckSound,...toySounds,popSound,backgroundMusic].map(name=>[name,packed.assets[name]]))
  writeFileSync(quick,offlinePage({...packed.config,gameplayOnly:true,quickStart:true},{},assets))
  console.log(fileURLToPath(quick))
  // Isolated, unsaved preview for testing the toy interactions.
  const shelves = new URL('Toy-Shelves.html', output)
  writeFileSync(shelves,offlinePage({...packed.config,gameplayOnly:true,quickStart:true,previewShelves:true},{},assets))
  console.log(fileURLToPath(shelves))
  const page = read('../tools/toy-sounds.html')
    .replace('/* GAME */', () => bundle(['game', 'cascade', 'pockets', 'miniatures', 'toys', 'toy-audio', 'audio']))
    .replace('/* CONFIG */', () => JSON.stringify(packed.config))
    .replace('/* SAMPLES */', () => JSON.stringify(Object.fromEntries(toySounds.map(file=>[file,packed.assets[file]]))))
    .replace('DUCK_URL', () => packed.assets[duckSound])
    .replace('ATLAS_URL', () => packed.assets['memory-toys.png'])
  const demo = new URL('Toy-Sounds.html', output)
  writeFileSync(demo, page)
  console.log(fileURLToPath(demo))
}
