import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { introImages } from '../public/intro.js'
import { huskImages } from '../public/language.js'
import { backgroundMusic, duckSound, toySounds, popSound } from '../public/audio.js'
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
import {source50} from './campaign50-engine.mjs'
const clearMode=process.argv.includes('--clear')
const read=clearMode?(await import('./clear-engine.mjs')).sourceClear:source50
const packed = { config: JSON.parse(read('tuning.json')), assets: {} }
packed.config.tutorialParcels = true
const modeAssets = packed.config.freePlay
  ? ['board.webp', 'memory-toys.png', duckSound, ...toySounds, popSound, ...(packed.config.gameplayOnly ? [] : [...introImages, ...huskImages]), backgroundMusic]
  : ['parcel.png', 'duck.png', 'blue.wav', 'red.wav', 'red2.wav']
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
for (const name of new Set([...legacySheets, ...modeAssets])) {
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
const first = bundle(['game','campaign50', 'cascade', 'pockets', 'language', 'toy-audio', 'audio', 'opening'])
const js = bundle(['miniatures', 'toys', 'rewards', 'membrane', 'toy-phone', 'camera', 'render', 'intro-art', 'intro', 'playroom', 'main'])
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
mkdirSync(output,{recursive:true})
if(!clearMode)writeFileSync(new URL('PopPop-50.html',output),offlinePage(packed.config,early,late))
// Quick skips the language sheet. Keep the pop sample and the parcel art for gameplay.
const quickEarly=clearMode?early:Object.fromEntries(Object.entries(early).filter(([name])=>!huskImages.includes(name)))
writeFileSync(new URL(clearMode?'PopPop-Clear-5.html':'PopPop-50-Quick.html',output),offlinePage({...packed.config,quickStart:true,gameplayOnly:true},quickEarly,late))
console.log(packed.version)
