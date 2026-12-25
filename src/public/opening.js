import { chooseLanguage } from './language.js'
import { Sound } from './audio.js'

// The language sheet opens on its own small set of files. Everything the game needs afterwards
// loads behind it. The offline build puts this part ahead of the large pictures and music.
export const asset = name => window.packed?.assets[name] || 'assets/' + name

async function openSheet() {
  const cfg = window.packed?.config || (await (await fetch('tuning.json')).json())
  if(cfg.freePlay && new URLSearchParams(location.search).get('quick')==='1'){
    cfg.gameplayOnly=true
    cfg.quickStart=true
  }
  const opened = {cfg, sound:new Sound(cfg), fps:null, picked:null, showStream() {}}
  if (cfg.freePlay && !cfg.gameplayOnly) {
    try {
      opened.sound.open()
      opened.sound.loadPops(asset)
    } catch (err) {
      console.warn('Audio unavailable', err)
    }
    const stream = new Promise(done => { opened.showStream = done })
    opened.picked = chooseLanguage(opened.sound, cfg, stream, phase => opened.fps?.(phase), asset)
  }
  return opened
}
export const opening = openSheet()
// main.js awaits the same promise and reports the failure.
opening.catch(() => {})
