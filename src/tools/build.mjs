import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { introImages } from '../public/intro.js'
import { huskImages } from '../public/language.js'
import { backgroundMusic, duckSound, toySounds, popSound } from '../public/audio.js'
const root = new URL('../public/', import.meta.url)
const output = new URL('../../baodevtoolbox/output/', import.meta.url)
const read = (name) => readFileSync(new URL(name, root), 'utf8')
const packed = { config: JSON.parse(read('tuning.json')), assets: {} }
const clearModeBuild = process.argv.includes('--clear')
const preview = process.argv.includes('--sunlit')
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
const first = bundle(['game', 'campaign50', 'clear-five', 'cascade', 'pockets', 'language', 'toy-audio', 'audio', 'opening'])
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
mkdirSync(output, { recursive: true })
function publish(name,config,initial=early,rest=late){
  const file=new URL(name,output)
  writeFileSync(file,offlinePage(config,initial,rest))
  console.log(fileURLToPath(file))
}
console.log(packed.version)
const quickConfig={...packed.config,gameplayOnly:true,quickStart:true}
if(clearModeBuild){
  publish('PopPop-Clear-5.html',{...quickConfig,clearFive:true})
}else if(preview){
  publish('Sunlit.html',packed.config)
}else{
  // Preserve both the dev/LAN filenames and previously shared campaign links.
  for(const name of ['Bup-Bup','PopPop-50']){
    publish(name+'.html',packed.config)
    if(packed.config.freePlay)publish(name+'-Quick.html',quickConfig)
  }
}

if (!clearModeBuild && !preview && packed.config.freePlay) {
  // Isolated, unsaved preview for testing the toy interactions.
  const assets = Object.fromEntries(['board.webp','memory-toys.png',duckSound,...toySounds,popSound,backgroundMusic].map(name=>[name,packed.assets[name]]))
  publish('Toy-Shelves.html',{...quickConfig,previewShelves:true,tutorialParcels:false},{},assets)
  const page = read('../tools/toy-sounds.html')
    .replace('/* GAME */', () => bundle(['game', 'campaign50', 'clear-five', 'cascade', 'pockets', 'miniatures', 'toys', 'toy-audio', 'audio']))
    .replace('/* CONFIG */', () => JSON.stringify(packed.config))
    .replace('/* SAMPLES */', () => JSON.stringify(Object.fromEntries(toySounds.map(file=>[file,packed.assets[file]]))))
    .replace('DUCK_URL', () => packed.assets[duckSound])
    .replace('ATLAS_URL', () => packed.assets['memory-toys.png'])
  const demo = new URL('Toy-Sounds.html', output)
  writeFileSync(demo, page)
  console.log(fileURLToPath(demo))
}
