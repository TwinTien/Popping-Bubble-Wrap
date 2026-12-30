// Independent, offline review page. Never overwrite either playable build.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { endingImages } from '../public/ending.js'
import { backgroundMusic, duckSound, toySounds, popSound, popSlot } from '../public/audio.js'
const here = name => new URL(name, import.meta.url)
const read = name => readFileSync(here(name), 'utf8')
const game = name => read('../public/' + name)
const cfg = JSON.parse(game('tuning.json'))
const images = ['memory-toys.png', ...endingImages]
const media = file => {
  const ext = file.split('.').pop()
  const type = ext === 'wav' ? 'audio/wav' : ext === 'mp3' ? 'audio/mpeg' : 'image/' + ext
  return 'data:' + type + ';base64,' + readFileSync(here(file)).toString('base64')
}
// Reuse the game's compact WebP only when it matches the current source art.
const copies = JSON.parse(game('assets/packed/manifest.json'))
function assetFile(name) {
  const copy = copies[name]
  if(copy) {
    const source = readFileSync(here('../public/assets/' + name))
    if(createHash('sha256').update(source).digest('hex') === copy.source)
      return media('../public/assets/' + copy.file)
  }
  return media('../public/assets/' + name)
}
// Keep the same module order and import conventions as the game packer.
const bundle = names => names
  .map(name => game(name + '.js').replace(/^import .* from ['"].*['"];?\s*$/gm, '').replace(/^export /gm, ''))
  .join('\n')
const filmModules = ['language', 'game', 'campaign50','clear-five','cascade', 'toys', 'intro-art', 'ending-set', 'ending']
const levelAssets = ['board.webp','memory-toys.png',
  popSound,duckSound,...toySounds,backgroundMusic]
const level = {
  config: {...cfg, freePlay:true, tutorialParcels:false, gameplayOnly:true, quickStart:true},
  assets: Object.fromEntries(levelAssets.map(name => [name, assetFile(name)]))
}
// Use the actual game in an opaque-origin frame with no access to player saves.
const play = bundle(['language','toy-audio','audio','opening','game','campaign50','clear-five','cascade','miniatures','toys',
  'pockets','rewards','membrane','toy-phone','camera','render','intro-art','intro','playroom','ending-set','ending','main'])
const levelCSS = game('game.css').replace('assets/gift.svg',
  () => 'data:image/svg+xml,' + encodeURIComponent(game('assets/gift.svg')))
const levelPage = game('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => '<style>'+levelCSS+'</style>')
  .replace('<script type="module" src="main.js"></script>', () =>
    '<script type="module">window.packed='+JSON.stringify(level)+';\n'+play+`
      const loading=document.getElementById('loading')
      const observer=new MutationObserver(()=>{
        if(loading.hidden) {
          observer.disconnect()
          parent.postMessage('board-ready','*')
        } else if(loading.textContent.includes('Không tải')) parent.postMessage('board-error','*')
      })
      observer.observe(loading,{attributes:true,childList:true})
      document.addEventListener('pointerdown',()=>parent.postMessage('board-used','*'),{once:true})
    </script>`)
const data = {
  dream: cfg.dream, timing: cfg.ending, images: images.map(assetFile),
  pops: level.assets[popSound], popSlot, levelPage
}
const html = read('ending.html')
  .replace('/* GAME */', () => bundle(filmModules))
  .replace('/* DATA */', () => JSON.stringify(data).replaceAll('<','\\u003c'))
const output = here('../../baodevtoolbox/output/')
mkdirSync(output, { recursive: true })
const file = new URL('Ending.html', output)
writeFileSync(file, html)
console.log(fileURLToPath(file))
