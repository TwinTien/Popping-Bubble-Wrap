import { tr, practiceCluster, languageGrid, squeezeDepth, springStep, bulgeDirection, huskImages, huskCount, airPixels, FallingSheet } from '../public/language.js'
import { toyNames, toySets, chapterPrizes } from '../public/cascade.js'
import { toyLines } from '../public/toys.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Game, cells } from '../public/game.js'
import { CartonCamera } from '../public/camera.js'
import { sampleHeight, surfacePose, pocketPose } from '../public/membrane.js'
import { miniatureSound, makeToyBuffers } from '../public/toy-audio.js'
import { createHaptics, duckCue, Sound, popSound, popSlots, popSlot } from '../public/audio.js'
import { cartonMotion, sheetMotion, magnifierPose } from '../public/render.js'
const tuning = JSON.parse(readFileSync(new URL('../public/tuning.json', import.meta.url)))
const cfg = { ...tuning, freePlay: false }

test('the language sheet staggers its rows and seats three large domes without overlap', () => {
  for (const [w,h] of [[320,568],[390,844],[844,390],[600,600],[1200,900],[1920,1080]]) {
    const {size,radius,large,choices,cells,covered} = languageGrid(w,h)
    for (const {x,y} of choices)
      assert.ok(Math.abs(x)+large <= w/2 && Math.abs(y)+large <= h/2)
    const domes = [...choices.map(c=>({...c,r:large})),...cells.map(c=>({...c,r:radius}))]
    domes.forEach((a,i)=>domes.slice(i+1).forEach(b=>
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r > size*.15)))
    // Rows alternate, except that the word restarts the stagger to stay centered.
    const wordRow = cells.find(c=>c.slot>=0).row
    for (const c of cells) {
      const phase = Math.abs(c.x/size)%1, odd = (c.row&1) !== Number(c.row <= wordRow)
      assert.ok(Math.abs(phase-(odd ? .5 : 0)) < 1e-6 || Math.abs(phase-1) < 1e-6)
    }
    // Seven pockets share one row for Loading and PopPop!, fully on screen and clear of the choices.
    const word = cells.filter(c=>c.slot>=0)
    assert.deepEqual(word.map(c=>c.slot), [0,1,2,3,4,5,6])
    assert.equal(new Set(word.map(c=>c.y)).size, 1)
    for (const {x,y} of word) assert.ok(Math.abs(x)+radius <= w/2 && Math.abs(y)+radius <= h/2)
    // The choices stay upright in every window.
    assert.ok(choices.every(c=>c.x === 0))
    // The gap from the word to the first choice matches the gap between choices.
    assert.ok(Math.abs((choices[0].y-large-word[0].y-radius)-(choices[1].y-choices[0].y-2*large)) < size*.05)
    // One full row of clear pockets sits above the word.
    assert.ok(word[0].y-size*Math.sqrt(3)/2-radius >= -h/2)
    // While loading, clear pockets hold the places of the three languages.
    assert.deepEqual([0,1,2].map(i=>covered.filter(c=>c.choice===i).length), [7,7,7])
    // No bare patches: every point is close to some dome.
    for (let x=-w/2;x<=w/2;x+=w/17) for (let y=-h/2;y<=h/2;y+=h/17)
      assert.ok(domes.some(d=>Math.hypot(x-d.x,y-d.y)-d.r < size*.62))
  }
})

test('clear bubbles give, resist, then tear, and kicked neighbors settle', () => {
  let last = 0
  for (let i=1;i<=100;i++) {
    const depth = squeezeDepth(i/100)
    assert.ok(depth >= last && depth <= 1)
    last = depth
  }
  assert.equal(last, 1)
  assert.ok(squeezeDepth(.2)-squeezeDepth(0) > 3*(squeezeDepth(.6)-squeezeDepth(.4)))
  for (const dt of [1/240,1/120,.016]) {
    const body = {x:0,y:0,vx:300,vy:-300}
    let peak = 0, steps = 0
    while (springStep(body,0,0,dt,tuning.language.clear)) {
      peak = Math.max(peak,body.x)
      assert.ok(++steps*dt < 1.2, 'spring settles')
    }
    assert.ok(peak > 3 && peak < 15)
  }
})

test('every recorded pop starts at once and ends in silence', () => {
  const wav = readFileSync(new URL('../public/assets/'+popSound, import.meta.url))
  const rate = wav.readUInt32LE(24), slot = Math.round(popSlot*rate)
  const at = i => wav.readInt16LE(44+i*2)/32768
  assert.equal((wav.length-44)/2, slot*popSlots)
  for (let k=0;k<popSlots;k++) {
    const peak = (from,to) => {
      let top = 0
      for (let i=Math.round(from*rate);i<Math.round(to*rate);i++) top = Math.max(top,Math.abs(at(k*slot+i)))
      return top
    }
    assert.ok(peak(0,.016) > .6, 'pop '+k+' is immediate')
    assert.ok(peak(.126,popSlot) < .01, 'pop '+k+' does not click off')
  }
})

test('every packed picture still matches its PNG original', () => {
  const assets = new URL('../public/assets/', import.meta.url)
  const copies = JSON.parse(readFileSync(new URL('packed/manifest.json', assets)))
  for (const name of ['wrap.png', 'memory-toys.png', ...introImages, ...tuning.dream.family, ...huskImages]) {
    const source = createHash('sha256').update(readFileSync(new URL(name, assets))).digest('hex')
    assert.equal(copies[name]?.source, source, name+': run npm run pack-images')
    assert.equal(readFileSync(new URL(copies[name].file, assets)).toString('latin1',8,12), 'WEBP')
  }
})

test('escaping air fades before its edge and every burst dome has its picture', () => {
  const size = 96, ring = (data,r) => {
    let sum = 0
    for (let a=0;a<360;a++) {
      const x = Math.floor(size/2*(1+r*Math.cos(a/57.3))), y = Math.floor(size/2*(1+r*Math.sin(a/57.3)))
      sum += data[(Math.min(size-1,y)*size+Math.min(size-1,x))*4+3]
    }
    return sum/360
  }
  for (const seed of [3,8]) {
    const air = airPixels(size,seed)
    assert.ok(ring(air,.99) < 3)
    assert.ok(ring(air,.3) > ring(air,.6) && ring(air,.6) > ring(air,.85))
  }
  assert.equal(huskImages.length, huskCount+3)
  for (const name of huskImages) {
    const png = readFileSync(new URL('../public/assets/'+name, import.meta.url))
    assert.equal(png.toString('latin1',1,4), 'PNG')
    assert.equal(png.readUInt32BE(16), png.readUInt32BE(20))
  }
})

test('a dome bulges on the side opposite the finger', () => {
  for (const [px,py] of [[30,50],[70,50],[50,30],[50,70],[66,64],[34,38]]) {
    const [x,y] = bulgeDirection(px,py)
    assert.ok(x*(50-px)+y*(50-py) > 0)
    assert.ok(Math.abs(Math.hypot(x,y)-1) < 1e-9)
  }
  const [x,y] = bulgeDirection(50,50)
  assert.ok(x > 0 && y > 0)
})

test('the picker locales cover the desk, collection, toy replies and move counter', () => {
  for (const source of ['Ngủ', 'Tiếp', 'Thùng đồ chơi', 'Bơm lại', ...toyNames, ...toyLines]) {
    assert.equal(tr(source, 'vi'), source)
    assert.notEqual(tr(source, 'en'), source)
    assert.match(tr(source, 'zh-Hans'), /[\u4e00-\u9fff]/u)
  }
  assert.equal(tr('1 lượt','en'), '1 move')
  assert.equal(tr(' lượt','zh-Hans'), ' 步')
})

test('music loops once through the master gain without restarting on mute or resume', () => {
  const sound = new Sound(tuning)
  const buffer = {}, sources = []
  sound.out = {gain: {value: tuning.volume}}
  sound.ctx = {
    currentTime: 0,
    resume: async () => {},
    createGain: () => ({
      gain: {
        setValueAtTime() {},
        linearRampToValueAtTime(v) { assert.equal(v, tuning.musicVolume) },
      },
      connect(target) { assert.equal(target, sound.out) },
    }),
    createBufferSource: () => ({
      connect(target) { return target },
      start(...args) {
        assert.equal(args.length, 0)
        sources.push(this)
      },
    }),
  }
  sound.musicBuffer = buffer
  sound.mute()
  sound.unlock()
  assert.equal(sources.length, 0)
  sound.mute()
  sound.unlock()
  sound.mute()
  assert.equal(sound.out.gain.value, 0)
  sound.unlock()
  sound.mute()
  sound.startMusic(buffer)
  assert.equal(sound.out.gain.value, tuning.volume)
  assert.equal(sources.length, 1)
  assert.equal(sources[0].buffer, buffer)
  assert.equal(sources[0].loop, true)
})

test('duck recording skips silence before short hints and preserves both channels', () => {
  const data = [new Float32Array(500), new Float32Array(500)]
  data[0][300] = .5
  data[1][301] = -.25
  const cue = duckCue({createBuffer(ch, n) {
    const channels = Array.from({length:ch}, () => new Float32Array(n))
    return {getChannelData:i=>channels[i]}
  }}, {numberOfChannels:2, length:500, sampleRate:1000, getChannelData:i=>data[i]})
  assert.equal(cue.getChannelData(0)[5], .5)
  assert.equal(cue.getChannelData(1)[6], -.25)
})

test('seven toy effects have audible attacks, bounded peaks and clean ends', () => {
  const toys = makeToyBuffers({ createBuffer(channels, length, rate) {
    const pcm = new Float32Array(length)
    return {duration:length/rate, getChannelData:()=>pcm}
  }})
  assert.equal(toys.length,7)
  assert.ok(toys[1].duration <= .6, 'a single phone ring')
  assert.ok(toys[4].duration <= .35, 'mechanical shutter without film feed')
  for(const toy of toys){
    const data = toy.getChannelData(0)
    assert.ok(toy.duration < 1.4)
    assert.ok(data.slice(0,1200).some(x => Math.abs(x) > .05))
    assert.ok(data.every(x => Math.abs(x) < .79))
    assert.ok(data[0] === 0 && data.at(-1) === 0)
  }
})

test('recorded toys skip synthesis and missing clips share one fallback bank', async t => {
  const sound = new Sound(tuning)
  let allocated=0
  const clip={numberOfChannels:1, length:8, sampleRate:24000, getChannelData:()=>new Float32Array(8).fill(.1)}
  sound.ctx={
    createBuffer(c,n,rate){
      allocated++
      const data=new Float32Array(n)
      return {duration:n/rate,getChannelData:()=>data}
    },
    async decodeAudioData(){return clip}
  }
  const missing=new Set()
  t.mock.method(sound,'open',()=>{})
  t.mock.method(globalThis,'fetch',async name=>({ok:!missing.has(name),arrayBuffer:async()=>new ArrayBuffer(0)}))
  t.mock.method(console,'warn',()=>{})
  await sound.prepare(name=>name,{effectsOnly:true})
  assert.equal(allocated,1,'only the trimmed duck cue')
  assert.equal(sound.toys[7],clip)
  allocated=0
  missing.add('toy2.wav')
  missing.add('toy7.wav')
  await sound.prepare(name=>name,{effectsOnly:true})
  assert.equal(allocated,8)
  assert.equal(sound.toys[1],clip)
  assert.ok(sound.toys[2].duration>0 && sound.toys[7].duration>0)
})

test('one shadow tap plays a full cue for each toy, even after a nearby hint', () => {
  const sound = new Sound(tuning), lengths = []
  sound.toys = makeToyBuffers({createBuffer(c,n,rate){
    const pcm=new Float32Array(n)
    return {duration:n/rate,getChannelData:()=>pcm}
  }})
  sound.ctx = {
    currentTime:0,
    createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}},connect(){}}),
    createBufferSource:()=>({connect(node){return node},stop(){},start(t,at,len){lengths.push(len)}})
  }
  sound.toys.forEach((buf,i)=>{
    sound.play('toyNear',i)
    sound.play('toy',i)
    sound.play('toyHit',i)
    assert.deepEqual(lengths.splice(0),[.16,buf.duration])
  })
})

test('SFX boost stays linear for a soft hit and leaves room for music on stacked pops', () => {
  const sound = new Sound(tuning)
  sound.out = {}
  const peak = {connect(target) { assert.equal(target, sound.out) }}
  sound.ctx = {
    createWaveShaper: () => peak,
    createGain: () => ({gain:{}, connect(target) { assert.equal(target, peak); return target }}),
  }
  sound.connectEffects()
  const curve = peak.curve
  const slope = curve[(curve.length-1)*9/16] * 8 * sound.sfx.gain.value
  assert.ok(Math.abs(slope - tuning.sfxVolume) < .001)
  assert.ok(slope > 1 && tuning.musicVolume < .28)
  assert.ok(curve.every(x => (Math.abs(x)+tuning.musicVolume)*tuning.volume < 1))
})

test('scene and UI cues use prepared film samples and respect mute', () => {
  const sound = new Sound(tuning)
  sound.ctx = {}
  sound.buffers = {0: {}, 1: {}, 5: {}}
  const played = []
  sound.sample = (buffer, gain) => {
    assert.ok(buffer && gain > 0 && gain <= 1)
    played.push(buffer)
  }
  for (const cue of ['frameSlide', 'shelfOpen', 'postcard', 'parcelLand', 'emptySheet']) {
    played.length = 0
    sound.play(cue)
    assert.ok(played.length > 0, cue)
    const count = played.length
    sound.mute()
    sound.play(cue)
    assert.equal(played.length, count)
    sound.mute()
  }
})

test('free play opens fully inflated, never runs the memory sequence and stays playable after 30 pops', () => {
  const events = []
  const g = new Game({ ...tuning, freePlay: true }, event => events.push(event))
  assert.equal(g.mode, 'free')
  assert.equal(g.waveAt, -Infinity)
  assert.deepEqual(g.seq, [])
  assert.ok(cells.every(c => g.frame(c.i, 0) === 0))
  let t = 0
  for (const c of [...cells].reverse()) t = hold(g, t, c.i)
  g.update((t += 10000))
  assert.equal(g.count, 30)
  assert.equal(g.next, 0)
  assert.equal(g.mode, 'free')
  assert.equal(g.wrong, null)
  tap(g, t, 7)
  assert.equal(events.at(-1), 'crumple')
  assert.equal(events.filter(e => e === 'squeezePop').length, 30)
  assert.ok(!events.some(e => ['start', 'voice', 'turn', 'pop', 'clear', 'win', 'retry'].includes(e)))
  g.start(++t)
  assert.equal(g.waveAt, t)
  assert.equal(g.count, 0)
  assert.equal(g.chain, 0)
  assert.equal(g.preview(t), null)
  hold(g, t, 0)
  assert.equal(g.count, 1)
  g.review(t + 500)
  g.update(t + 30000)
  assert.equal(g.mode, 'free')
  assert.equal(g.count, 0)
  assert.equal(g.guide, -1)
})

function setup() {
  const events = []
  const game = new Game(cfg, (...args) => events.push(args))
  game.start(0)
  const order = game.seq.map((s) => s.cell)
  assert.equal(new Set(order).size, 5)
  for (let i = 0; i < 5; i++) {
    game.update(game.advanceAt)
    assert.equal(game.guide, i)
    tap(game, game.shownAt + 10, order[i])
    assert.equal(game.next, 0)
  }
  game.update(game.advanceAt)
  assert.equal(game.mode, 'play')
  assert.equal(game.count, 0)
  assert.deepEqual(
    events.filter((e) => e[0] === 'voice').map((e) => e[1]),
    [0, 1, 2, 3, 4],
  )
  return { game, order, events }
}
function tap(g, t, id) {
  const { x, y } = cells[id]
  g.down(t, x, y, 1)
  g.up(t + 1, 1)
}
function hold(g, t, cell, id = 1) {
  const { x, y } = cells[cell]
  g.down(t, x, y, id)
  g.up(t + cfg.pressMs, id)
  return t + cfg.pressMs
}
test('film yields early, resists near rupture and preserves its shape across a fresh grip', () => {
  const { game: g, order, events } = setup()
  const { x, y, i } = cells[order[2]]
  const t = g.advanceAt
  g.down(t, x - 24, y, 3)
  const press = g.preview(t)
  const depth = (p) => g.deformation(press, t + cfg.pressMs * p).depth
  assert.ok(depth(0.25) > 0.5)
  assert.ok(depth(0.75) - depth(0.5) < 0.15)
  const release = t + 0.75 * cfg.pressMs
  g.up(release, 3)
  const again = release + 30
  const before = g.deformation(press, again)
  assert.ok(before.depth > 0 && before.depth < depth(0.75))
  g.down(again, x + 12, y, 3)
  const fresh = g.preview(again)
  assert.deepEqual(g.deformation(fresh, again), before)
  assert.equal(g.pressure(fresh, again), 0)
  assert.equal(g.deformation(fresh, again + cfg.membrane.regripMs).dx, 12)
  g.up(again + cfg.pressMs - 1, 3)
  g.update(again + cfg.pressMs + cfg.recoverMs)
  assert.equal(g.frame(i, again + cfg.pressMs + cfg.recoverMs), 0)
  assert.equal(g.mode, 'play')
  assert.ok(!events.some(([e]) => e === 'snap' || e === 'retry'))
})
test('free play dent keeps the seal round, follows touch and folds only under late pressure', () => {
  const pose = (dx,p) => pocketPose({dx,dy:0,depth:p,tension:p},cfg.membrane,cfg.squeeze,0)
  const full = pose(0,1)
  assert.ok(Math.abs(.6 / Math.sqrt(full.width) - .45) < 1e-6)
  assert.ok(Math.abs(full.aspect - 1.08/.75) < 1e-6)
  assert.equal(pose(0,.65).strain,0)
  assert.equal(full.strain,1)
  const right = pose(70,1)
  assert.ok(right.x > 0 && right.x + cfg.squeeze.contact <= 1)
  assert.equal(sampleHeight(right,1,0,0,0),0)
  assert.ok(sampleHeight(right,right.x,0,.8,0) < sampleHeight(right,-right.x,0,.8,0))
  assert.equal(sampleHeight(pose(0,0),0,0,1,0),1)
})

test('the indentation follows the finger, displaces the opposite wall and preserves the seal', () => {
  const pose = (dx) => surfacePose({ dx, dy: 0, depth: 0.9, tension: 0.8 }, cfg.membrane, 300)
  const z = (dx, x) => sampleHeight(pose(dx), x, 0, Math.sqrt(1 - x*x), 0)
  assert.ok(z(-36, -0.5) < 0.3)
  assert.ok(z(-36, 0.5) > Math.sqrt(0.75))
  assert.equal(z(-36, 0.5), z(36, -0.5))
  assert.ok(z(0, 0.8) > 0.6)
  assert.equal(z(-36, 1), 0)
  assert.equal(z(36, -1), 0)
})
test('stretch and rubbing stop on release, preview reveal, review and rupture', () => {
  const events = []
  const g = new Game(cfg, (...args) => events.push(args))
  const { x, y } = cells[2]
  g.down(0, x, y, 0)
  g.update(50)
  g.move(70, x + 23, y, 0)
  g.move(71, x - 23, y, 0)
  g.up(95, 0)
  assert.equal(events.filter(([e]) => e === 'rub').length, 1)
  assert.equal(events.at(-1)[0], 'release')
  assert.ok(events.at(-1)[2] > 0)
  g.start(200)
  const target = cells[g.seq[0].cell]
  g.down(g.advanceAt - 50, target.x, target.y, 1)
  g.update(g.advanceAt)
  assert.deepEqual(events.at(-2), ['release', target.i, 0])
  const free = cells.find(c => c.i !== target.i)
  g.down(g.shownAt + 1, free.x, free.y, 3)
  g.review(g.shownAt + 80)
  assert.deepEqual(events.at(-2), ['release', free.i, 0])
  hold(g, g.advanceAt - cfg.pressMs - 1, free.i)
  assert.deepEqual(events.at(-2), ['snap', free.i])
  assert.equal(events.at(-1)[0], 'squeezePop')
})
test('fast pops chain across silver and colored cells without extra hits or input delays', () => {
  const { game: g, events, order } = setup()
  const silver = cells.filter(c => !order.includes(c.i))
  let t = g.advanceAt
  for (let i = 0; i < 8; i++) t = hold(g, t, silver[i].i)
  assert.equal(g.chain, 8)
  assert.equal(g.next, 0)
  t = hold(g, t, order[0])
  assert.equal(g.next, 1)
  assert.deepEqual(events.at(-1), ['pop', order[0], true, 9, 'blue'])
  t = hold(g, t + cfg.combo.windowMs, order[1])
  assert.deepEqual(events.at(-1), ['pop', order[1], true, 1, 'red'])
  assert.equal(g.next, 2)
  g.review(t)
  assert.equal(g.chain, 0)
  assert.equal(g.waveAt, t)
  assert.equal(g.next, 0)
  assert.ok(9 * cfg.motion.waveStepMs + cfg.motion.inflateMs <= cfg.introMs)
})
test('sheet impulses pull adjacent pockets inward, reverse and settle without wrapping rows', () => {
  const g = new Game(cfg)
  const t = hold(g, 0, 4)
  const before = g.popAt.slice()
  assert.equal(sheetMotion(g, t).kick, cfg.motion.kickPx)
  const first = t + cfg.motion.neighborDelayMs + cfg.motion.neighborMs * 0.25
  const { offsets } = sheetMotion(g, first)
  assert.ok(offsets.get(3).x > 0 && offsets.get(9).y < 0)
  assert.ok(!offsets.has(5))
  assert.ok(sheetMotion(g, first + cfg.motion.neighborMs * 0.5).offsets.get(3).x < 0)
  assert.equal(sheetMotion(g, first, true).offsets.size, 0)
  assert.equal(sheetMotion(g, t, true).kick, 0)
  assert.equal(sheetMotion(g, first + cfg.motion.neighborMs).offsets.size, 0)
  assert.deepEqual(g.popAt, before)
})
test('touch, hold and snap pulses fire once per phase, only completed holds reach snap', () => {
  const output = []
  const h = createHaptics(cfg.haptics, (pattern) => output.push(pattern))
  const g = new Game(cfg, h)
  const { x, y } = cells[2]
  g.down(0, x, y, 0)
  g.up(32, 0)
  g.update(500)
  assert.deepEqual(output, [cfg.haptics.touchMs])
  output.length = 0
  g.down(500, x, y, 0)
  for (let ms = 0; ms <= cfg.pressMs + 50; ms += 8) g.update(500 + ms)
  assert.deepEqual(output, [cfg.haptics.touchMs, ...cfg.haptics.holdMs, cfg.haptics.popMs])
})
test('a torn silver or solved pocket can crinkle without a second pop or a new combo', () => {
  const { game: g, order, events } = setup()
  const silver = cells.find(c => !order.includes(c.i))
  let t = g.advanceAt
  for (const { i, x, y } of [silver, cells[order[0]]]) {
    t = hold(g, t, i)
    const state = [g.popAt[i], g.next, g.count, g.chain, g.lastSnap]
    t += cfg.profileHoldMs + 1
    const mark = events.length
    g.down(t, x - 30, y, 2)
    g.down(t, x, y, 3)
    g.move(t + 80, x + 22, y, 2)
    g.move(t + 81, x - 12, y, 2)
    g.update((t += 530))
    assert.equal(g.preview(t).flat, true)
    assert.equal(g.preview(t).dx, -12)
    assert.equal(g.frame(i, t), 17)
    g.up(t, 2)
    assert.ok(g.crumple(i, t) > 0)
    g.update((t += cfg.crumple.liftMs))
    assert.equal(g.crumple(i, t), 0)
    assert.equal(g.preview(t), null)
    assert.deepEqual(events.slice(mark).map(e => e[0]), ['crumple', 'rub'])
    assert.deepEqual([g.popAt[i], g.next, g.count, g.chain, g.lastSnap], state)
    assert.equal(g.mode, 'play')
  }
})
test('reset and guide reveal clear a crumple, leaving the next color playable', () => {
  const g = new Game(cfg)
  g.down(0, cells[0].x, cells[0].y, 0)
  assert.equal(g.preview(0).flat, true)
  assert.equal(g.count, 0)
  g.start(100)
  assert.equal(g.rubs.size, 0)
  const { x, y, i } = cells[g.seq[0].cell]
  const t = hold(g, 120, i)
  g.down(t + 5, x, y, 4)
  assert.equal(g.rubs.get(i).id, 4)
  g.update(g.advanceAt)
  assert.equal(g.rubs.size, 0)
  assert.equal(g.isFlat(i), false)
  assert.equal(g.frame(i, g.shownAt), 0)
  while (g.mode === 'guide') g.update(g.advanceAt)
  hold(g, g.advanceAt, i)
  assert.equal(g.next, 1)
})
test('recall never expires before or between holds', () => {
  const { game, order, events } = setup()
  let t = game.advanceAt
  for (const cell of order) {
    game.update((t += 3600000))
    assert.equal(game.mode, 'play')
    t = hold(game, t, cell)
  }
  assert.equal(game.mode, 'clear')
  assert.equal(events.filter((e) => e[0] === 'retry').length, 0)
})
test('overlapping holds resolve in order and repeated cells only pop once', () => {
  const { game, order, events } = setup()
  let t = game.advanceAt
  for (const cell of order) {
    const { x, y } = cells[cell]
    game.down((t += 5), x, y, cell)
    game.down(t + 2, x, y, cell + 30)
    assert.ok(game.frame(cell, t + 3) > 0 && game.frame(cell, t + 3) < 12)
  }
  assert.equal(game.next, 0)
  assert.equal(game.count, 0)
  game.update(t + cfg.pressMs)
  assert.equal(game.next, 5)
  assert.equal(game.count, 5)
  assert.equal(game.mode, 'clear')
  assert.equal(events.filter((e) => e[0] === 'pop').length, 5)
})
test('wrong order and manual review reset progress and preserve the layout', () => {
  const { game, order, events } = setup()
  let t = game.advanceAt
  t = hold(game, t, order[0])
  const { x, y } = cells[order[3]]
  game.down(t, x, y, 2)
  game.update(t + cfg.pressMs - 1)
  assert.equal(game.mode, 'play')
  assert.equal(game.next, 1)
  assert.equal(events.some(([e]) => e === 'retry'), false)
  game.update((t += cfg.pressMs))
  assert.equal(game.mode, 'wrong')
  assert.equal(game.frame(order[3], t), 12)
  assert.equal(game.preview(t).cell, order[3])
  assert.equal(events.filter(([e]) => e === 'retry').length, 1)
  game.up(t, 2)
  assert.equal(game.count, 1)
  game.update(t + cfg.retryMs - 1)
  assert.equal(game.mode, 'wrong')
  game.update(t + cfg.retryMs)
  assert.equal(game.mode, 'guide')
  assert.equal(game.next, 0)
  assert.equal(game.count, 0)
  assert.deepEqual(
    game.seq.map((s) => s.cell),
    order,
  )
  while (game.mode === 'guide') game.update(game.advanceAt)
  hold(game, game.advanceAt, order[0])
  game.review(game.advanceAt + 850)
  assert.equal(game.mode, 'guide')
  assert.equal(game.next, 0)
  assert.deepEqual(
    game.seq.map((s) => s.cell),
    order,
  )
})
test('a wrong rupture cancels concurrent holds and keeps the water visible until retry', () => {
  const { game, order, events } = setup()
  const t = game.advanceAt
  const wrong = cells[order[1]], right = cells[order[0]]
  const silver = cells.find((s) => !order.includes(s.i))
  game.down(t, wrong.x, wrong.y, 1)
  game.down(t + 10, right.x, right.y, 2)
  game.down(t + 20, silver.x, silver.y, 3)
  game.update(t + cfg.pressMs + 30)
  const after = t + cfg.pressMs + cfg.retryMs
  game.update(after)
  assert.equal(game.mode, 'wrong')
  assert.equal(game.preview(after).cell, wrong.i)
  assert.equal(game.next, 0)
  assert.equal(game.frame(right.i, after), 0)
  assert.equal(game.frame(silver.i, after), 0)
  assert.ok(!events.some(([e]) => ['pop', 'squeezePop'].includes(e)))
})
test('swipe after recall pops exactly 25 more, reveals a single reward and resets', () => {
  const { game: g, order, events } = setup()
  let t = g.advanceAt
  for (const cell of order) t = hold(g, t, cell)
  g.update((t += 200))
  g.down(t, 400, 1400, 2)
  g.move(t, 400, 1100, 2)
  for (let j = 0; j < 20; j++) g.update((t += 20))
  g.up(t, 2, true)
  assert.ok(g.count > 5 && g.count < 30)
  g.down(t, 400, 1350, 3)
  g.move(t, 400, 710, 3)
  g.up(t + 1, 3)
  for (let j = 0; j < 70; j++) g.update((t += 20))
  assert.equal(g.mode, 'won')
  assert.equal(g.count, 30)
  assert.equal(events.filter((e) => e[0] === 'pop').length, 30)
  assert.equal(events.filter((e) => e[0] === 'win').length, 1)
  g.start(t)
  assert.equal(g.count, 0)
  assert.equal(g.mode, 'guide')
  assert.equal(g.scroll, 0)
})

test('early release restores silver, expected and wrong cells without committing a choice', () => {
  const { game: g, order, events } = setup()
  const silver = cells.find((s) => !order.includes(s.i))
  let t = g.advanceAt
  for (const i of [silver.i, order[0], order[2]]) {
    const { x, y } = cells[i]
    tap(g, t, i)
    g.down((t += 5), x - 34, y + 20, 5)
    assert.equal(g.preview(t).dx, -34)
    g.move(t + 30, x + 33, y - 23, 5)
    assert.equal(g.preview(t).dx, 33)
    assert.equal(g.preview(t).dy, -23)
    g.up((t += cfg.pressMs - 1), 5)
    assert.equal(g.frame(i, t), 11)
    assert.ok(g.frame(i, t + cfg.recoverMs / 2) < 11)
    g.update((t += cfg.recoverMs))
    assert.equal(g.frame(i, t), 0)
    assert.equal(g.preview(t), null)
    assert.equal(g.mode, 'play')
    assert.equal(g.next, 0)
    assert.equal(g.count, 0)
  }
  assert.ok(!events.some(([e]) => ['pop', 'squeezePop', 'retry'].includes(e)))
})
test('silver pops while still held, leaving the cell or cancelling disarms a hold', () => {
  const { game: g, order, events } = setup()
  const a = cells.find((s) => !order.includes(s.i))
  let t = g.advanceAt
  g.down(t, a.x, a.y, 5)
  g.update(t + cfg.pressMs - 1)
  assert.equal(g.frame(a.i, t + cfg.pressMs - 1), 11)
  g.update((t += cfg.pressMs))
  assert.equal(g.frame(a.i, t), 12)
  g.up((t += 200), 5)
  hold(g, t, a.i)
  assert.equal(events.filter(([e]) => e === 'squeezePop').length, 1)
  assert.equal(g.count, 0)
  const { x, y } = cells[order[0]]
  g.down((t += cfg.pressMs), x, y, 0)
  g.move(t + 50, x + 90, y, 0)
  g.update((t += cfg.pressMs))
  assert.equal(g.frame(order[0], t), 0)
  g.down(t, x, y, 1)
  g.up(t + 20, 1, true)
  g.update((t += cfg.pressMs))
  assert.equal(g.next, 0)
  assert.equal(g.mode, 'play')
  hold(g, t, order[0])
  assert.equal(g.next, 1)
})
test('every silver cell may pop without a win, and the roller never pops one twice', () => {
  const { game: g, order, events } = setup()
  let t = g.advanceAt
  for (const { i } of cells) if (!order.includes(i)) t = hold(g, t, i)
  g.update((t += 200))
  assert.equal(g.next, 0)
  assert.equal(g.count, 0)
  assert.equal(g.mode, 'play')
  for (const i of order) t = hold(g, t, i)
  g.update((t += 200))
  assert.equal(g.count, 5)
  assert.equal(g.mode, 'clear')
  g.down(t, 470, 1390, 4)
  g.move((t += 15), 470, 510, 4)
  g.up(t, 4)
  for (let i = 0; i < 80; i++) g.update((t += 20))
  assert.equal(g.mode, 'won')
  assert.equal(g.count, 30)
  assert.equal(events.filter((e) => e[0] === 'pop').length, 5)
  assert.equal(events.filter((e) => e[0] === 'squeezePop').length, 25)
  assert.equal(events.filter((e) => e[0] === 'win').length, 1)
})
test('cover and preview squeezes cannot consume an upcoming target', () => {
  const g = new Game(cfg)
  let t = hold(g, 0, 2)
  assert.equal(g.frame(2, t + 100), 17)
  g.start((t += 150))
  assert.equal(g.frame(2, t), 0)
  const id = g.seq[0].cell
  t = hold(g, t, id)
  assert.equal(g.frame(id, t + 100), 17)
  g.update(g.advanceAt)
  assert.equal(g.guide, 0)
  assert.equal(g.frame(id, g.shownAt), 0)
  assert.equal(g.preview(g.shownAt), null)
  while (g.mode === 'guide') g.update(g.advanceAt)
  hold(g, g.advanceAt, id)
  assert.equal(g.next, 1)
  assert.equal(g.count, 1)
})

import { Cascade, filmArea, parcels, stampRank } from '../public/cascade.js'
import { ParcelSequence, bindTape, FilmReel, introImages, deskImages } from '../public/intro.js'

test('archived intro settings retain the family reel in playback order', () => {
  assert.equal(tuning.gameplayOnly, false)
  assert.deepEqual(tuning.dream.family, [
    'intro/family-box.png', 'intro/family-wrap.png',
    'intro/family-secret.png',
  ])
  for (const name of tuning.dream.family) {
    const image = readFileSync(new URL('../public/assets/' + name, import.meta.url))
    assert.equal(image.toString('ascii', 1, 4), 'PNG')
  }
})

test('the falling sheet leads straight to the stream and the film, without the desk', () => {
  const {desk, sheet} = tuning.dream
  assert.equal(desk, false)
  assert.ok(sheet.settleMs >= 340, 'the burst dome finishes collapsing first')
  for (const [w,h] of [[390,844],[320,568],[1200,800]]) {
    const film = new FallingSheet(w,h,1,sheet)
    // At rest every pocket stays exactly where the screen drew it.
    film.place(w*.3,-h*.2).forEach((v,i) => assert.ok(Math.abs(v-[1,0,0,1,0,0][i]) < 1e-9))
    film.kick(0,0,3.2)
    let steps = 0
    while (!film.gone(h) && steps < 480) { film.step(1/120); steps++ }
    assert.ok(film.now.every(Number.isFinite))
    assert.ok(steps/120 > .8 && steps/120*1000 < sheet.streamMs, 'falls in '+steps/120+' s')
  }
  assert.ok(!introImages.some(name => deskImages.includes(name)))
  assert.ok(introImages.includes('intro/memory-mist.png') && introImages.includes('intro/closed-ref.png'))
})

test('one black frame arrives before the six pictures dissolve in order', () => {
  const reel = new FilmReel(tuning.dream)
  assert.equal(reel.pose, -1)
  reel.time = reel.arrive
  assert.equal(reel.pose, -1)
  for (const [i, stop] of reel.stops.entries()) {
    reel.time = stop - (i === 0 ? .14 : .07)
    assert.ok(Math.abs(reel.pose - (i-.5)) < .001)
    reel.time = stop + .4
    assert.equal(reel.pose,i)
  }
})

test('six film frames overlap the arriving parcel without a blank interval', () => {
  const reel = new FilmReel(tuning.dream)
  const seen = new Set()
  for (let i=0; i<240 && !reel.done; i++) {
    reel.advance(i === 24 ? 8 : 1/15)
    for (const stop of reel.stops) {
      if (reel.time >= stop && reel.time < stop + .2) seen.add(stop)
    }
  }
  assert.equal(seen.size, 6)
  assert.ok(reel.stops.at(-1) < reel.parcelAt && reel.parcelAt < reel.leave)
  const overlap = new FilmReel(tuning.dream)
  let travel = 0
  while (overlap.time < overlap.leave) travel += overlap.advance(1/60)
  assert.ok(travel > .4 && !overlap.done)
  assert.ok(reel.done)
  assert.equal(reel.time, reel.duration)
})
test('the box reaches the overhead pose one second after the last photo dissolves', () => {
  const reel = new FilmReel(tuning.dream)
  assert.ok(tuning.dream.filmExit.zoom > 1)
  assert.ok(reel.parcelAt < reel.leave && reel.leave < reel.duration)
  const atFadeEnd = reel.parcelStart + reel.duration - reel.parcelAt
  assert.ok(Math.abs(tuning.dream.overheadAtMs / 1000 - atFadeEnd - 1) < 1e-6)
  for (const fps of [15, 30, 60]) {
    const playback = new FilmReel(tuning.dream)
    let clock = playback.insertAt
    while (!playback.done) clock += playback.advance(1/fps)
    assert.ok(Math.abs(clock-atFadeEnd) <= 1/fps + 1e-6)
  }
})
import { deskWrapPose, parcelPose } from '../public/intro-art.js'

test('the opening starts centered and ends on the live carton for both hand modes',()=>{
  for(const thumb of [null,{scale:.88,x:0},{scale:.88,x:.12}]){
    assert.deepEqual(parcelPose(thumb,0),{x:0,y:0,scale:1})
    const pose=parcelPose(thumb,1)
    const mid=parcelPose(thumb,.5)
    for(const [u,v] of [[0,0],[.5,.5],[1,1]]){
      const x=(thumb?.x??0)+(thumb?.scale??1)*u
      const y=.5+(thumb?.scale??1)*(v-.5)
      assert.ok(Math.abs(pose.x/720+pose.scale*u-x)<1e-6)
      assert.ok(Math.abs(pose.y/1280+pose.scale*v-y)<1e-6)
      assert.ok(Math.abs(mid.x/720+mid.scale*u-(u+x)/2)<1e-6)
      assert.ok(Math.abs(mid.y/1280+mid.scale*v-(v+y)/2)<1e-6)
    }
  }
})

test('idle desk presses one new bubble each beat and lifts before moving', () => {
  const cfg = tuning.dream.deskWrap
  const at = beat => deskWrapPose(beat*cfg.beatMs/1000,cfg)
  assert.equal(new Set(cfg.route).size,cfg.route.length)
  for(let i=0;i<cfg.route.length;i++){
    const hold = at(i+.4), burst = at(i+.51), lifted = at(i+.82)
    assert.ok(hold.cell>=0 && hold.cell<cfg.columns*cfg.rows)
    assert.equal(hold.lift,0)
    assert.ok(hold.sincePop<0 && burst.sincePop>=0)
    assert.equal(burst.pressure,1)
    assert.ok(lifted.lift>0 && lifted.travel>0)
    assert.equal(lifted.next,at(i+1.01).cell)
  }
})
test('first and Endless parcels arrive without a postcard and require a full cut', () => {
  const cfg = tuning.dream
  const scene = new ParcelSequence(cfg, 100, 'incoming')
  const cut = 100 + cfg.nextParcelMs
  assert.equal(scene.ready(cut), false)
  assert.equal(scene.canCut(cut - 1), false)
  assert.equal(scene.canCut(cut), true)
  scene.slice(cut, .5)
  assert.equal(scene.done(cut + cfg.durationMs), false)
  scene.slice(cut + cfg.durationMs, 1)
  assert.equal(scene.done(cut + 2 * cfg.durationMs - cfg.openAtMs), true)
})


test('a memory waits for Next, then waits for a complete cut before the next board', () => {
  const cfg = tuning.dream
  const scene = new ParcelSequence(cfg, 9200)
  const ready = 9200 + cfg.memoryReadyMs
  assert.equal(scene.next(ready - 1), false)
  assert.equal(scene.ready(ready), true)
  const next = ready + 65000
  assert.equal(scene.next(next), true)
  assert.equal(scene.next(next + 10), false)
  const cut = next + cfg.nextParcelMs
  scene.slice(cut - 1, 1)
  assert.equal(scene.cut, 0)
  assert.equal(scene.canCut(cut), true)
  scene.slice(cut, .42)
  const opened = cut + 90000
  assert.equal(scene.done(opened), false)
  assert.equal(scene.cut, .42)
  scene.slice(opened, 1)
  assert.equal(scene.canCut(opened), false)
  assert.equal(scene.done(opened + cfg.durationMs - cfg.openAtMs - 1), false)
  assert.equal(scene.done(opened + cfg.durationMs - cfg.openAtMs), true)
})

test('a partial swipe survives pause, ignores other fingers and resets for another box', () => {
  const blade = Object.assign(new EventTarget(), { ownerDocument: new EventTarget(), setPointerCapture() {} })
  const view = { getBoundingClientRect: () => ({ left: 0, width: 566 }) }
  let paused = false
  const cuts = []
  const tape = bindTape(blade, view, {}, () => paused, p => cuts.push(p))
  function drag(type, x, id = 1) {
    blade.dispatchEvent(Object.assign(new Event('pointer'+type), {button:0, pointerId:id, clientX:x}))
  }
  drag('down', 90)
  drag('move', 476, 2)
  drag('move', 283)
  paused = true
  tape.cancel()
  drag('up', 476)
  assert.deepEqual(cuts, [.5])
  paused = false
  drag('down', 283)
  drag('up', 476)
  assert.deepEqual(cuts, [.5, 1])
  assert.equal(blade.hidden, true)
  tape.reset()
  blade.hidden = false
  blade.ownerDocument.dispatchEvent(Object.assign(new Event('keydown'), {key:'ArrowRight'}))
  assert.equal(cuts.at(-1), .125)
  tape.reset()
  drag('down',283)
  drag('move',260)
  assert.equal(cuts.at(-1),.125)
  drag('up',476)
  assert.equal(cuts.at(-1),1)
})

test('each new parcel is fully inflated and the seventh cycles back to the duck', () => {
  const game = trial(0)
  for (let k = 0; k < parcels.length; k++) {
    assert.equal(game.level, k)
    for (const p of game.prizes)
      for (const i of p.cover) if (!game.isFlat(i)) game.pop(i, 1000)
    assert.ok(Number.isFinite(game.arrival))
    if(game.moreLayers){
      game.sheet(game.arrival+1100)
      for(const p of game.prizes) for(const i of p.cover) game.pop(i,8000)
      if(game.giant){
        game.update(8001)
        game.down(8800,game.giant.x,game.giant.y,1)
        game.update(9400)
        assert.ok(Number.isFinite(game.arrival))
      }
    }
    game.sheet(game.arrival + 5000)
    assert.equal(game.waveAt, -Infinity)
    assert.equal(game.moves, 0)
    assert.equal(game.progressCount, 0)
  }
  assert.equal(game.level, 0)
  assert.equal(game.toy, 0)
  assert.equal(game.found.size, 7)
})

test('the centered film maps every displayed pocket to its touch center across all seven levels', () => {
  const { x, y, w, h } = filmArea
  assert.equal(x + w / 2, 1530 / 2)
  assert.equal(y + h / 2, 2720 / 2)
  for (const level of parcels.keys()) {
    const game = trial(level)
    for (const cell of game.cells) {
      const [u, v] = game.point(
        (x + (cell.col + 0.5) * w / game.cols) / 1530,
        (y + (cell.row + 0.5) * h / game.rows) / 2720,
      )
      assert.ok(Math.hypot(u - cell.x, v - cell.y) < 0.001)
    }
  }
})

test('a settled tear lets the sheet rest while charged pockets still animate', () => {
  const game = trial()
  const [a,b] = game.cells
  assert.equal(game.canReuseSheet(500),true)
  game.down(500,a.x,a.y,1)
  assert.equal(game.hasSheetMotion(520),true)
  const pop = 500 + tuning.pressMs
  game.update(pop)
  game.up(pop+1,1)
  assert.ok(game.isFlat(a.i))
  assert.equal(game.hasSheetMotion(pop+100),true)
  const end = pop+3000
  game.update(end)
  assert.equal(game.hasSheetMotion(end),false)
  assert.equal(game.canReuseSheet(end),true)
  game.charge[b.i]=3
  assert.equal(game.canReuseSheet(end),false)
})

test('magnifier follows the last hold, closes on release and lingers after a pop', () => {
  const game = trial()
  const lens = t => magnifierPose(game, game.preview(t), t, false)
  const [a,b] = game.cells
  game.down(500,a.x,a.y,1)
  game.down(520,b.x,b.y,2)
  const right = lens(610)
  game.up(620,2)
  assert.ok(lens(630).x < right.x)
  game.up(640,1)
  game.update(800)
  assert.equal(lens(800),null)
  game.down(900,a.x,a.y,3)
  const pop = 900 + tuning.pressMs
  game.update(pop)
  assert.equal(lens(pop + tuning.magnifier.holdMs).opacity,1)
  assert.equal(lens(pop + tuning.magnifier.holdMs + tuning.magnifier.closeMs),null)
})

// Isolate the classic air rules still used by the side modes.
const classicTuning={...tuning,directional:{enabled:false}}
function trial(level=0, sound) {
  const game = new Cascade(classicTuning,sound)
  game.level=level
  game.sheet(0,true)
  game.update(410)
  return game
}

test('parcel stamps count paid presses and keep the best run',()=>{
  assert.deepEqual([undefined,0,5,6,8,9].map(n=>stampRank(0,n)),[0,0,3,2,2,1])
  const sounds=[]
  const g=trial(0,id=>sounds.push(id))
  g.moves=5
  g.claim(1000)
  g.update(g.revealAt+539)
  assert.equal(sounds.includes('stamp'),false)
  for(const dt of [540,590]) g.update(g.revealAt+dt)
  assert.equal(sounds.filter(id=>id==='stamp').length,1)
  g.sheet(6000,true)
  g.moves=9
  g.claim(8000)
  assert.equal(g.stamp,1)
  assert.equal(g.best[0],5)
})

test('only completed story parcels award stamps across both layers',()=>{
  for(const level of [5,6]){
    const g=trial(level)
    g.moves=4
    g.claim(1000)
    assert.equal(g.stamp,0)
    g.sheet(6000,false,true)
    g.moves+=5
    g.claim(8000)
    assert.equal(g.stamp,3)
    assert.equal(g.best[level],9)
  }
  const g=trial()
  g.awake=true
  g.playMode('mystery',1000)
  g.moves=3
  g.claim(2000)
  assert.equal(g.stamp,0)
})

test('explicit reset clears only the campaign save and starts with the first duck',()=>{
  const key='boc-boc.collection.v1.campaign50'
  const data=new Map([[key,JSON.stringify({level:5,found:[0,1],best:{30:2}})],['other','keep']])
  const store={getItem:k=>data.get(k),removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)}
  const game=new Cascade(tuning,undefined,store,true)
  assert.equal(data.has(key),false)
  assert.equal(data.get('other'),'keep')
  game.sheet(0,true)
  assert.deepEqual([game.level,game.toy,game.moves,game.found.size,game.cells.length],[0,0,0,0,30])
  assert.deepEqual(game.best,{})
})

function squeeze(g,i,t){
  const c=g.cells[i]
  g.down(t,c.x,c.y,1)
  g.update(t+tuning.pressMs)
  g.up(t+tuning.pressMs+10,1)
}

test('running out locks the sheet, even for simultaneous presses, and retry keeps the level',()=>{
  for(const [level,limit] of [12,11,10,16,15,9].entries()){
    const g=trial(level)
    assert.equal(g.remaining,limit)
    g.moves=limit-1
    const [a,b]=g.cells.filter(c=>!g.isFlat(c.i) && !g.cover.includes(c.i))
    g.down(500,a.x,a.y,10)
    g.down(500,b.x,b.y,11)
    g.update(500+tuning.pressMs)
    assert.equal(g.count,g.preFlat.size+1)
    assert.equal(g.remaining,0)
    assert.ok(g.exhausted && Number.isFinite(g.retryAt))
    squeeze(g,b.i,1200)
    assert.equal(g.count,g.preFlat.size+1)
    const toy=g.toy
    g.sheet(2000)
    assert.deepEqual([g.level,g.toy,g.remaining,g.count],[level,toy,limit,g.preFlat.size])
    assert.equal(g.retryAt,Infinity)
  }
})

test('a first-hit Mega Pop on the last turn can win before the retry screen',()=>{
  const g=trial(), j=g.center-g.cols
  g.moves=g.limit-4
  for(const [k,i] of [j-1,j,j+1,g.center].entries()) squeeze(g,i,500+400*k)
  assert.equal(g.remaining,0)
  assert.equal(g.mega.power,4)
  assert.equal(g.pending.size,7)
  assert.equal(g.retryAt,Infinity)
  g.update(2700)
  assert.equal(g.openedCover,9)
  assert.equal(g.exhausted,false)
  assert.equal(g.retryAt,Infinity)
  assert.equal(g.found.size,1)
})

function fixedSheet(events=[]){
  const g=trial(0,e=>events.push(e))
  g.center=17
  g.cover=[17,...g.neighbors(17)]
  g.spot=16
  return g
}

test('tapping popped cover cells replays the toy without another move or pop',()=>{
  const events=[], g=fixedSheet(events)
  squeeze(g,g.center,500)
  g.pop(0,1000)
  events.length=0
  const before=[g.moves,g.count,g.progressCount,g.chain]
  for(const [t,i] of [[1200,g.center],[1400,g.center],[1600,0]]){
    const {x,y}=g.cells[i]
    g.down(t,x,y,1)
    g.up(t+20,1)
  }
  assert.deepEqual(events.filter(e=>e==='toy'),['toy','toy'])
  assert.equal(g.noteCell,g.center)
  assert.equal(g.noteAt,1400)
  assert.deepEqual([g.moves,g.count,g.progressCount,g.chain],before)
})

test('Hard replays only the revealed toy under each finger, including visible pre-flats',()=>{
  const heard=[]
  const g=trial(3,(event,id)=>{if(event==='toy') heard.push(id)})
  const tap=(p,t)=>{
    const {x,y}=g.cells[p.cover.find(i=>g.preFlat.has(i))]
    g.down(t,x,y,1)
    g.up(t+10,1)
  }
  tap(g,500)
  assert.deepEqual(heard,[])
  g.pop(g.center,700)
  heard.length=0
  tap(g.second,800)
  tap(g,900)
  assert.deepEqual(heard,[3])
  g.pop(g.second.center,1100)
  heard.length=0
  tap(g.second,1200)
  tap(g,1300)
  assert.deepEqual(heard,[0,3])
  assert.equal(g.moves,0)
})

test('nearby pops hint without showing the toy, first direct hit doubles air once',()=>{
  const events=[], g=fixedSheet(events)
  squeeze(g,0,500)
  assert.equal(events.includes('toyNear'),false)
  squeeze(g,9,900)
  assert.ok(events.includes('toyNear'))
  assert.equal(g.openedCover,0)
  assert.equal(g.reactAt,-Infinity)
  squeeze(g,11,1300)
  assert.ok(events.includes('toyHit'))
  assert.equal(g.openedCover,1)
  assert.equal(g.charge[17],2)
  assert.ok(Number.isFinite(g.reactAt))
  squeeze(g,12,1700)
  assert.equal(g.charge[13],2) // 9 and 12
  assert.equal(g.charge[18],1)
  assert.ok(g.isGold(17))
  assert.equal(g.charge[6],4) // 0, first hit on 11 (+2), then 12
})

test('wave discovery reveals a shadow without transferring air or saving a bonus',()=>{
  const events=[],g=fixedSheet(events)
  g.pop(11,500)
  assert.ok(events.includes('toyHit'))
  assert.equal(g.openedCover,1)
  assert.ok(g.charge.every(n=>n===0))
  squeeze(g,12,950)
  assert.equal(g.charge[17],1)
  assert.equal(g.bonusAt,-Infinity)
})

test('three manual neighbors away from the gift create stationary gold',()=>{
  const g=fixedSheet()
  g.update(9000)
  assert.ok(g.charge.every(n=>n===0))
  for(let i=0;i<3;i++){
    squeeze(g,i,9100+i*400)
    assert.equal(g.charge[6],i+1)
  }
  assert.equal(g.isGold(6),true)
  assert.equal(g.charge[29],0)
  g.update(30000)
  assert.equal(g.isGold(6),true)
})

test('a local wave is free, plays the note spot, and never fuels another wave',()=>{
  const events=[]
  const g=fixedSheet(events)
  g.spot=12
  for(const [k,i] of [0,1,2,6].entries()) squeeze(g,i,500+400*k)
  assert.equal(g.pending.size,5)
  const target=g.cells[12]
  g.down(1980,target.x,target.y,9)
  assert.ok(!g.presses.has(12))
  g.update(2600)
  assert.equal(g.count,9)
  assert.equal(g.moves,4)
  assert.equal(g.charge[18],0)
  assert.equal(g.pending.size,0)
  assert.ok(events.includes('toyHit') || events.includes('toy'))
  assert.ok(Number.isFinite(g.noteAt))
  assert.equal(events.filter(e=>e==='cascade').length,1)
})

test('spreading out costs one move per pocket, with no random full clear',()=>{
  const g=fixedSheet()
  for(const [k,i] of [0,4,25,29].entries()) squeeze(g,i,500+400*k)
  g.update(10000)
  assert.equal(g.count,4)
  assert.ok(g.charge.every(n=>n<=1))
  assert.equal(g.moves,4)
})

test('the first six story boxes collect all seven toys with separate scores',()=>{
  let data
  const store={getItem:()=>data,setItem:(_,s)=>{data=s}}
  const g=new Cascade(tuning,undefined,store)
  const order=[[0],[1],[2],[3],[4,1],[5,6]]
  for(let k=0;k<6;k++){
    g.sheet(0)
    assert.equal(g.level,k)
    assert.deepEqual(g.prizes.map(p=>p.toy),order[k])
    assert.equal(g.cells.length,[30,42,42,42,42,56][k])
    assert.equal(g.preFlat.size,[0,0,0,0,0,0][k])
    assert.equal(g.progressCount,0)
    let time=1000
    for(const p of g.prizes){
      assert.ok(!g.isFlat(p.spot))
      assert.ok(p.cover.filter(i=>g.preFlat.has(i)).length<=2)
      for(const i of p.cover){
        if(!g.isFlat(i)) squeeze(g,i,time)
        for(let j=0;j<8;j++) g.update(time+=600)
      }
    }
    assert.equal(g.progressCount,g.total)
    assert.ok(g.moves<=g.limit)
    assert.equal(g.best[k],g.totalMoves)
    assert.equal(g.found.size,[1,2,3,4,5,7][k])
  }
  const saved=new Cascade(tuning,undefined,store)
  assert.equal(saved.found.size,7)
  assert.deepEqual(saved.best,g.best)
  g.sheet(0)
  assert.equal(g.level,6)
})

test('early release, rubbing and extra taps cost nothing after the ninth cover opens',()=>{
  for(const level of [0,1,2]){
    const events=[]
    const g=trial(level,(e,n)=>{if(e==='prize') events.push(n)})
    assert.equal(g.chestLabel(410),'')
    const c=g.cells[g.center]
    g.down(450,c.x,c.y,1)
    g.up(480,1)
    g.update(800)
    assert.equal(g.moves,0)
    const press=(i,t)=>{
      const a=g.cells[i]
      g.down(t,a.x,a.y,1)
      g.update(t+tuning.pressMs)
      g.up(t+tuning.pressMs+10,1)
    }
    press(g.center,900)
    press(g.center,1300)
    assert.equal(g.moves,1)
    for(const i of g.preFlat) g.popAt[i]=Infinity
    g.preFlat.clear()
    g.cover.slice(1).forEach((i,k)=>{g.charge.fill(0);press(i,1800+400*k)})
    assert.equal(g.moves,9)
    assert.equal(g.best[g.level],9)
    assert.equal(g.chestLabel(g.arrival-1),'')
    assert.equal(g.chestLabel(g.arrival),'1/7')
    press(g.cells.find(a=>!g.isFlat(a.i)).i,g.arrival+10)
    assert.equal(g.moves,9)
    assert.deepEqual(events,[level])
    assert.equal(g.complete,false)
    g.sheet(g.arrival+500)
    assert.equal(g.level,level+1)
    assert.equal(g.moves,0)
  }
})

test('only a pop inside the gift reveals its shadow, and refill hides it again',()=>{
  for(const level of [0,1,2]){
    const g=trial(level)
    assert.equal(g.openedCover,0)
    const c=g.cells[g.center]
    g.down(500,c.x,c.y,2)
    g.up(530,2)
    g.update(800)
    g.pop(g.cells.find(cell=>!g.cover.includes(cell.i)).i,850)
    assert.equal(g.openedCover,0)
    g.pending.set(g.center,910)
    g.update(909)
    assert.equal(g.openedCover,0)
    g.update(910)
    assert.equal(g.openedCover,1+g.cover.filter(i=>g.preFlat.has(i)).length)
    assert.equal(g.claimAt,-Infinity)
    g.sheet(1000)
    assert.equal(g.openedCover,0)
  }
})

test('the last cover plays only the prize sound when it is also the note spot',()=>{
  const events=[]
  const g=trial(0,event=>events.push(event))
  g.spot=g.cover[8]
  for(const i of g.cover.slice(0,8)) g.pop(i,500)
  assert.equal(g.claimAt,-Infinity)
  assert.ok(!events.includes('prize'))
  events.length=0
  g.pop(g.spot,800)
  assert.equal(g.claimAt,800)
  g.update(g.revealAt-1)
  assert.ok(!events.includes('prize'))
  g.update(g.revealAt)
  g.update(g.liftAt)
  assert.deepEqual(events.filter(e=>e==='prize'||e==='toy'||e==='toyHit'),['prize'])
})

test('refill inflates whole rows from the bottom without spawning gold',()=>{
  for (const level of [0,1,2]){
    const g=trial(level)
    g.sheet(1000)
    assert.equal(g.refillDelay(g.rows-1),0)
    for(let row=1;row<g.rows;row++)
      assert.equal(g.refillDelay(row-1)-g.refillDelay(row),80)
    const end=1000+g.refillDelay(0)+tuning.motion.inflateMs
    g.update(end-1)
    assert.ok(g.charge.every(n=>n===0))
    g.update(end)
    assert.ok(g.charge.every(n=>n===0))
    assert.equal(g.moves,0)
  }
})

test('the sheet rolls away before takeoff and cannot be pressed again until refill',()=>{
  for(const level of [0,1,2]){
    const g=trial(level)
    for(const i of g.cover) g.pop(i,500)
    assert.equal(g.rollProgress(g.claimAt),0)
    assert.equal(g.rollProgress((g.rollAt+g.revealAt)/2),.5)
    assert.equal(g.rollProgress(g.revealAt),1)
    assert.ok(g.liftAt>g.revealAt)
    assert.equal(g.rollProgress(g.liftAt-1),1)
    assert.ok(g.arrival>g.liftAt)
    const other=g.cells.find(c=>!g.isFlat(c.i))
    squeeze(g,other.i,g.rollAt+20)
    squeeze(g,other.i,g.arrival+10)
    assert.equal(g.progressCount,9)
    g.sheet(g.arrival+500)
    assert.equal(g.rollProgress(g.startAt+1000),0)
    squeeze(g,g.center,g.startAt+1000)
    assert.equal(g.count,g.preFlat.size+1)
  }
})

test('last pocket takes one extra beat and refill cancels queued wave',()=>{
  const g=fixedSheet(), c=g.cells[6]
  for(let i=0;i<3;i++) g.pop(i,420,{silver:true})
  g.down(500,c.x,c.y,1)
  g.update(500+tuning.pressMs)
  assert.equal(g.pending.size,5)
  g.sheet(525+tuning.pressMs)
  assert.equal(g.streams.length,0)
  assert.ok(g.charge.every(n=>n===0))
  g.update(1400)
  assert.equal(g.count,0)
  const last=g.cells[g.center]
  for(const cell of g.cells) if(cell!==last) g.pop(cell.i,1450)
  g.down(1500,last.x,last.y,2)
  g.update(1500+tuning.pressMs)
  assert.equal(g.count,29)
  g.update(1700+tuning.pressMs)
  assert.equal(g.count,30)
})

test('the roller pops only intact pockets once in row order, preserving score',()=>{
  for(const level of [0,1,2]){
    const pops=[]
    const g=trial(level,(event,i,delay)=>{if(event==='rollPop') pops.push([i,delay])})
    g.pop(g.cells.find(c=>!g.cover.includes(c.i) && !g.isFlat(c.i)).i,450)
    for(const i of g.cover) g.pop(i,500)
    const intact=g.cells.filter(c=>!g.isFlat(c.i))
    g.update(g.rollAt)
    assert.equal(pops.length,0)
    for(let t=g.rollAt;t<g.revealAt;t+=16) g.update(t)
    g.update(g.arrival)
    assert.deepEqual(pops.map(([i])=>i).sort((a,b)=>a-b),intact.map(c=>c.i))
    assert.deepEqual(pops.map(([i])=>g.cells[i].row),intact.map(c=>c.row))
    assert.ok([...g.crushedAt.values()].every(t=>t<g.revealAt))
    assert.equal(g.count,g.cells.length-intact.length)
    assert.equal(g.moves,0)
    g.sheet(g.arrival+20)
    assert.equal(g.crushedAt.size,0)
  }
})

function parcelGame(d,sound){
  const g=new Cascade(classicTuning,sound)
  g.level=[0,1,3][d]
  g.sheet(0,true)
  g.popAt.fill(Infinity); g.preFlat.clear()
  return g
}

test('Normal caps air at five and expands into a second ring',()=>{
  for(const [power,expected] of [[3,5],[4,7],[5,8]]){
    const g=parcelGame(1)
    assert.equal(g.limit,11)
    assert.equal(g.cells.length,42)
    const i=14
    g.transfer(7,100,power===5 ? 7 : power)
    assert.equal(g.charge[i],power)
    g.charge.fill(0)
    g.charge[i]=power
    if(power>3) for(const j of [7,8,9,13]) g.popAt[j]=150
    squeeze(g,i,500)
    assert.equal(g.pending.size,expected)
    g.update(1600)
    assert.equal(g.moves,1)
    assert.equal(g.pending.size,0)
  }
})

test('a charged neighbor relays a free wave on the last turn',()=>{
  const g=parcelGame(1)
  g.moves=10
  g.charge[14]=3
  g.charge[15]=4
  squeeze(g,14,500)
  g.update(500+tuning.pressMs+80)
  assert.ok(Number.isFinite(g.relayAt))
  assert.equal(g.retryAt,Infinity)
  g.update(2000)
  assert.equal(g.moves,11)
  assert.equal(g.count,13)
  assert.equal(g.pending.size,0)
})

test('Hard keeps both toys hidden through pre-flats and gives separate prize sounds',()=>{
  const events=[]
  const g=trial(3,(e,i)=>{if(e==='prize')events.push(i)})
  assert.equal(new Set([...g.cover,...g.second.cover]).size,18)
  const flat=g.cells[[...g.preFlat][0]]
  squeeze(g,flat.i,500)
  assert.equal(g.moves,0)
  assert.equal(g.progressCount,0)
  assert.deepEqual(g.prizeSlots.map(p=>g.cells[p.center].col),[1,5])
  assert.deepEqual(g.prizeSlots.map(p=>g.opened(p)),[0,0])
  g.pop(g.center,900,{silver:true})
  assert.deepEqual(g.prizeSlots.map(p=>g.opened(p)),g.cells[g.center].col===1?[3,0]:[0,3])
  assert.equal(g.openedCover,3)
  assert.ok(g.charge.some(v=>v===2))
  assert.equal(g.opened(g.second),0)
  for(const i of g.cover) g.pop(i,1200)
  assert.equal(g.claimAt,-Infinity)
  for(const i of g.second.cover) g.pop(i,1500)
  assert.equal(g.progressCount,18)
  g.update(g.revealAt)
  assert.deepEqual(events,[3])
  g.update(g.arrival)
  assert.deepEqual(events,[3,0])
})

test('orange and red cannot jump a closed wall but can cross an intact bridge',()=>{
  for(const power of [4,5]) for(const bridge of [false,true]){
    const g=parcelGame(1)
    for(const c of g.cells) if(c.col===3 && !(bridge && c.row===2)) g.popAt[c.i]=-200
    g.charge[14]=power
    g.charge[16]=3
    squeeze(g,14,500)
    assert.equal(g.pending.has(16),bridge)
    if(!bridge) assert.ok([...g.pending.keys()].every(i=>g.cells[i].col<3))
  }
})

test('each Hard layout starts with exactly one usable bridge',()=>{
  for(const level of [3,4,5]) for(let n=0;n<30;n++){
    const g=trial(level)
    const path=g.cells.filter(c=>c.col===3 && !g.isFlat(c.i))
    assert.equal(path.length,1)
    assert.ok(!g.isFlat(path[0].i-1) && !g.isFlat(path[0].i+1))
    assert.equal(g.progressCount,0)
    assert.equal(g.preFlat.size,[11,12,14][level-3])
  }
})

import { filmPose } from '../public/pockets.js'
test('squeeze draws in the film and letting go recovers without a move',()=>{
  const g=trial(), c=g.cells[6]
  g.down(500,c.x+18,c.y,1)
  const mid=filmPose(g,6,680,false)
  assert.ok(mid.depth>.7 && mid.dx>0)
  assert.ok(sheetMotion(g,680).offsets.get(5).x>0)
  assert.equal(sheetMotion(g,680,true).offsets.size,0)
  g.up(680,1)
  assert.ok(filmPose(g,6,752,false).rebound>0)
  g.update(850)
  assert.equal(filmPose(g,6,850,false).depth,0)
  assert.equal(g.moves,0)
  assert.equal(g.isFlat(6),false)
})
test('pressure drops sharply, recoils once and leaves a flat seal',()=>{
  const g=trial(), c=g.cells[1]
  g.down(500,c.x,c.y,2)
  const snap=500+tuning.pressMs
  g.update(snap)
  const pose=dt=>filmPose(g,1,snap+dt,false)
  assert.equal(pose(0).collapse,0)
  assert.ok(pose(25).collapse>.84)
  assert.ok(pose(82).collapse<pose(46).collapse)
  assert.equal(pose(135).collapse,1)
  assert.equal(filmPose(g,1,snap,true).collapse,1)
  assert.equal(g.moves,1)
})

test('the first six parcels advance once after the last delivery, keeping prizes and blocking touches during spread',()=>{
  for(let level=0;level<6;level++){
    const g=trial(level)
    for(const p of g.prizes) for(const i of p.cover) g.pop(i,500)
    if(level===5){
      assert.equal(g.advanceIfReady(g.arrival+1100),true)
      assert.equal(g.level,5)
      for(const i of g.cover) g.pop(i,9000)
    }
    const end=g.arrival, won=g.prizes.map(p=>p.toy)
    assert.ok(Number.isFinite(end))
    g.update(end)
    assert.equal(g.advanceIfReady(end+1099),false)
    const start=end+1100
    assert.equal(g.advanceIfReady(start),true)
    assert.equal(g.level,level+1)
    assert.equal(g.advanceIfReady(start+1),false)
    assert.ok(won.every(toy=>g.found.has(toy)))
    assert.equal(g.moves,0)
    assert.equal(g.progressCount,0)
    assert.equal(g.spreadProgress(start+410),.5)
    assert.equal(g.readyShine(start+819),null)
    const c=g.cells.find(c=>!g.isFlat(c.i))
    g.down(start+819,c.x,c.y,1)
    assert.equal(g.presses.size,0)
    g.down(start+820,c.x,c.y,2)
    assert.equal(g.presses.size,1)
    assert.equal(g.readyShine(start+820),0)
  }
})
test('no automatic level change on a retry, reduced motion skips the incoming roll',()=>{
  const g=trial()
  g.sheet(600)
  assert.equal(g.advanceIfReady(9000),false)
  assert.equal(g.level,0)
  for(const i of g.cover) g.pop(i,9200)
  const t=g.arrival+1100
  g.update(t)
  assert.equal(g.advanceIfReady(t,true),true)
  assert.equal(g.spreadProgress(t),1)
  assert.equal(g.readyShine(t),0)
  assert.equal(g.level,1)
})

test('endless shines once when the uncovered sheet accepts touches, independent of idle frames',()=>{
  const g=trial(6)
  g.awake=true
  g.playMode('relax',1000)
  for(const i of g.cover) g.pop(i,1400)
  const start=g.arrival+220, duration=tuning.motion.readyShineMs
  assert.equal(g.readyShine(g.revealAt),null)
  assert.equal(g.advanceIfReady(start-1),false)
  assert.equal(g.readyShine(start-1),null)
  assert.equal(g.advanceIfReady(start),true)
  assert.equal(g.readyShine(start),0)
  const midway=start+duration/2
  assert.equal(g.readyShine(midway),.5)
  // Repainting at the frozen game time must not advance the sweep.
  g.update(midway)
  assert.equal(g.hasSheetMotion(midway),true)
  assert.equal(g.readyShine(midway),.5)
  assert.equal(g.readyShine(start+duration),null)
  assert.equal(g.hasSheetMotion(start+duration),false)
  assert.equal(g.readyShine(start+duration*3),null)
  g.sheet(start+duration*4)
  assert.equal(g.readyShine(g.startAt),null)
})

test('the first press can pop a bubble during the ready shine',()=>{
  const g=trial(6)
  g.awake=true
  g.playMode('relax',1000)
  for(const i of g.cover) g.pop(i,1400)
  const start=g.arrival+220
  g.advanceIfReady(start)
  const i=g.center
  squeeze(g,i,start)
  assert.ok(g.isFlat(i))
  assert.ok(g.readyShine(start+tuning.pressMs)>0)
  assert.equal(g.totalMoves,0)
})

test('Easy can reach Mega Pop by charging a real pocket and spending only one move on the wave',()=>{
  const events=[], g=fixedSheet(events)
  for(const [k,i] of [0,9,11,12].entries()) squeeze(g,i,500+400*k)
  const c=g.cells[6]
  g.down(2200,c.x,c.y,2)
  g.update(2200+tuning.pressMs-60)
  assert.equal(g.deformation(g.presses.get(6),2200+tuning.pressMs-60).depth,1)
  assert.equal(g.mega,null)
  g.update(2200+tuning.pressMs)
  assert.equal(g.mega.power,4)
  assert.equal(events.filter(x=>x==='mega').length,1)
  g.update(4000)
  assert.equal(g.moves,5)
  g.sheet(4100)
  assert.equal(g.mega,null)
})

test('stickers only animate for new finds, including a mixed pair on Hard',()=>{
  const g=trial(3)
  const [a,b]=g.prizes.map(p=>p.toy)
  g.found.add(a)
  g.sheet(500,true)
  assert.deepEqual(g.newStickers,[])
  for(const p of g.prizes) for(const i of p.cover) g.pop(i,1000)
  assert.deepEqual(g.newStickers,[b])
  assert.equal(g.chestLabel(g.arrival-1),'1/7')
  assert.equal(g.chestLabel(g.arrival),'2/7')
  g.sheet(g.arrival+1100,false,true)
  assert.deepEqual(g.newStickers,[])
  assert.ok(g.found.has(a) && g.found.has(b))
  for(const p of g.prizes) g.found.add(p.toy)
  for(const p of g.prizes) for(const i of p.cover) g.pop(i,9000)
  assert.deepEqual(g.newStickers,[])
})

test('special parcel hides the second toy until a new hit and retries both layers on failure',()=>{
  const g=trial(5)
  assert.equal(g.layer,1)
  assert.equal(g.second,null)
  assert.equal(g.total,9)
  g.moves=9
  for(const i of g.cover) g.pop(i,500)
  assert.deepEqual([...g.found],[5])
  assert.equal(g.best[5],undefined)
  const t=g.arrival+1100
  const layout=g.underlay
  assert.equal(layout.primary.toy,6)
  assert.ok(g.advanceIfReady(t))
  assert.equal(g.layer,2)
  assert.equal(g.center,layout.primary.center)
  assert.equal(g.preFlat,layout.flat)
  assert.equal(g.spreadProgress(t),1)
  assert.equal(g.totalMoves,9)
  assert.equal(g.remaining,7)
  assert.equal(g.underlay,null)
  assert.equal(g.progressCount,0)
  assert.ok(!g.exhausted)
  g.moves=6
  const miss=g.cells.find(c=>!g.isFlat(c.i) && !g.cover.includes(c.i))
  squeeze(g,miss.i,t+100)
  assert.ok(g.exhausted && Number.isFinite(g.retryAt))
  g.sheet(t+2000)
  assert.equal(g.layer,1)
  assert.equal(g.remaining,9)
  assert.equal(g.toy,5)
})

test('mobile browser bars do not shift the guided cluster to another row',()=>{
  for(const w of [320,360,375,390,412,430]){
    const layout=h=>practiceCluster(languageGrid(w,h),w,h).map(c=>[c.col,c.row])
    const tall=layout(w*2.16)
    assert.equal(tall.length,7)
    for(const ratio of [1.55,1.67,1.69,1.7,1.78,2]) assert.deepEqual(layout(w*ratio),tall)
  }
})
test('practice cluster fits the viewport and never takes a letter or a language button',()=>{
  for(const [w,h] of [[320,568],[450,800],[390,844],[844,390],[842,900],[768,1024]]){
    const grid=languageGrid(w,h)
    const cluster=practiceCluster(grid,w,h)
    assert.ok(cluster.length>=5)
    for(const c of cluster){
      assert.ok(c.slot<0 && grid.cells.includes(c))
      assert.ok(Math.abs(c.x)+grid.radius<w/2 && Math.abs(c.y)+grid.radius<h/2)
    }
  }
})
test('maze guards both prizes with adjacent pre-flats without blocking the crossing',()=>{
  for(let n=0;n<50;n++){
    const g=trial(4)
    for(const p of g.prizes){
      const wall=p.cover.filter(i=>g.preFlat.has(i))
      assert.equal(wall.length,2)
      assert.ok(wall.every(i=>[2,4].includes(i%7)))
    }
  }
})

test('opening an eight-level save keeps toys and only the matching score',()=>{
  const store={getItem:()=>JSON.stringify({rules:3,level:7,found:[0,2],best:{0:5,4:7}})}
  const g=new Cascade(tuning,undefined,store)
  assert.equal(g.level,0)
  assert.deepEqual([...g.found],[0,2])
  assert.deepEqual(g.best,{0:5})
})

test('carton impulses favour nearby flaps, settle and respect reduced motion',()=>{
  const g=trial(0)
  const still=cartonMotion(g,0)
  g.pop(0,100)
  const hit=cartonMotion(g,140)
  assert.ok(hit.top>hit.bottom && hit.left>hit.right)
  assert.deepEqual(cartonMotion(g,140,true),still)
  assert.deepEqual(cartonMotion(g,550),still)
  g.rings[0].power=5
  assert.ok(cartonMotion(g,140).top>hit.top)
  g.rings=Array(60).fill({i:29,t:100,power:5})
  const bottom=cartonMotion(g,140)
  assert.ok(bottom.bottom>bottom.top && bottom.right>bottom.left)
  assert.ok(bottom.x<0 && hit.x>0)
  for(let t=100;t<=550;t++){
    const m=cartonMotion(g,t)
    assert.ok(Math.abs(m.x)<=12 && Math.abs(m.y)<=14 && m.bottom>=-.035)
  }
})

import { giftPose } from '../public/playroom.js'
import { giftRoute, toyResponse, sheetCaption, regionOutlines } from '../public/rewards.js'
test('only a hit moves its own toy, even with both shadows visible',()=>{
  const g=trial(3)
  const rest={x:0,y:0,turn:0,squash:0}
  const miss=g.cells.find(c=>!g.isFlat(c.i)&&g.prizes.every(p=>!p.cover.includes(c.i)))
  g.pop(miss.i,100,{silver:true})
  assert.deepEqual(toyResponse(g,g,155),rest)
  g.pop(g.second.center,300)
  assert.notDeepEqual(toyResponse(g,g.second,360),rest)
  assert.deepEqual(toyResponse(g,g,360),rest)
  g.pop(g.center,900,{silver:true})
  assert.notDeepEqual(toyResponse(g,g,965),rest)
  assert.deepEqual(toyResponse(g,g.second,965),rest)
  assert.deepEqual(toyResponse(g,g,965,true),rest)
  assert.deepEqual(toyResponse(g,g,1350),rest)
})
test('toy moves away from the impact and chain hits are softer',()=>{
  const g=trial(0)
  g.pop(g.center-1,100,{silver:true})
  const pushed=toyResponse(g,g,160)
  assert.ok(pushed.x>0)
  g.rings[0].manual=false
  assert.ok(toyResponse(g,g,160).x<pushed.x)
  g.pop(g.center+1,650)
  assert.ok(toyResponse(g,g,710).x<0)
})

import { tapSticker, lidTurns } from '../public/toy-phone.js'

test('lid counts paid presses, refunds, layer handoff and unlimited play',()=>{
  const g=trial()
  assert.equal(lidTurns(g,500),12)
  g.moves=10
  assert.equal(lidTurns(g,510),2)
  g.extraTurns=1
  assert.equal(lidTurns(g,520),3)
  g.claim(600)
  assert.equal(lidTurns(g,610),null)
  const two=trial(5)
  two.claim(600)
  assert.equal(lidTurns(two,two.revealAt),7)
  two.extraMode='relax'
  assert.equal(lidTurns(two,700),Infinity)
})
import { megaAge } from '../public/render.js'

test('only collected flap stickers replay a toy without spending a turn',()=>{
  const events=[],g=trial(0,(...args)=>events.push(args))
  assert.equal(tapSticker(g,500,300,473),false)
  g.found.add(0)
  assert.ok(tapSticker(g,500,300,473))
  assert.equal(tapSticker(g,505,765,1360),false)
  assert.deepEqual(events.filter(e=>e[0]==='listen'),[['listen',0]])
  assert.ok(g.hasSheetMotion(600))
  assert.equal(g.moves,0)
  assert.equal(g.count,0)
  assert.equal(g.presses.size,0)
})

test('full charge draws neighbours inward and the cinematic beat leaves chain timing intact',()=>{
  const events=[],g=trial(0,(...args)=>events.push(args))
  g.charge[12]=5
  g.chargedAt[12]=100
  const m=sheetMotion(g,500).offsets
  assert.ok(m.get(11).x>0 && m.get(13).x<0)
  assert.equal(sheetMotion(g,500,true).offsets.size,0)
  g.pop(12,500,{silver:true})
  assert.ok(megaAge(95)<40)
  assert.equal(g.pending.size,8)
  g.update(595)
  assert.equal(g.pending.size,7)
  g.update(690)
  assert.deepEqual(events.filter(e=>e[0]==='pop').map(e=>e[3]),[2,3])
  assert.equal(g.moves,1)
  assert.equal(events.filter(e=>e[0]==='carton').length,1)
  g.update(1400)
  assert.deepEqual(events.filter(e=>e[0]==='pop').map(e=>e[3]),[2,3,4,5,6,7,8,9])
})

test('giant shares one reservoir, ignores early holds, refunds one move for a chain of eight',()=>{
  const g=trial(6)
  const {x,y,rim,tiles}=g.giant
  g.down(500,x,y,1)
  g.update(1200)
  assert.equal(g.moves,0)
  const sources=rim.filter(i=>!g.isFlat(i)).slice(0,3)
  for(const i of sources) g.transfer(i,1300)
  assert.equal(g.giant.air,3)
  g.down(1400,x-70,y+70,1)
  g.up(1470,1)
  g.update(1900)
  assert.equal(g.moves,0)
  g.down(2000,x+75,y+75,2)
  g.move(2100,x+73,y+70,2)
  g.update(2450)
  assert.ok(tiles.every(i=>g.isFlat(i)))
  assert.equal(g.moves,1)
  for(let t=2500;t<5000;t+=100)g.update(t)
  assert.equal(g.extraTurns,1)
  assert.equal(g.remaining,24)
})
test('Expert shares moves, never hides a toy under the giant, and requires a free last hold',()=>{
  for(let k=0;k<30;k++){
    const g=trial(6)
    assert.equal(g.prizes.length,1)
    for(const i of g.cover)if(!g.isFlat(i)) g.pop(i,600)
    assert.ok(Number.isFinite(g.arrival))
    g.moves=10
    assert.ok(g.advanceIfReady(g.arrival+1100,true))
    assert.equal(g.prizes.length,2)
    assert.equal(g.remaining,14)
    const time=g.startAt+1000
    for(const p of g.prizes)for(const i of p.cover){
      assert.ok(!g.giant.tiles.includes(i))
      g.charge[i]=0 // Exercise the zero-budget case without free waves.
      if(!g.isFlat(i))g.pop(i,time,{silver:true})
    }
    g.update(time+1)
    assert.equal(g.remaining,0)
    assert.equal(g.exhausted,false)
    assert.ok(g.finishing)
    assert.equal(g.arrival,Infinity)
    assert.equal(g.best[6],undefined)
    g.down(time+720,g.giant.x,g.giant.y,2)
    g.update(time+1300)
    assert.equal(g.best[6],24)
    assert.equal(g.found.size,3)
    assert.ok(Number.isFinite(g.arrival))
    g.advanceIfReady(g.arrival+1100)
    assert.equal(g.level,0)
    assert.equal(g.remaining,12)
  }
})

test('contact starts shallow and follows the finger before recovering without a pop',()=>{
  const g=trial(), c=g.cells[12]
  g.down(500,c.x-34,c.y,1)
  const touch=filmPose(g,12,500,false)
  assert.ok(touch.depth>0 && touch.depth<.12 && touch.dx<0)
  g.move(570,c.x+36,c.y+19,1)
  const held=filmPose(g,12,640,false)
  assert.ok(held.dx>0 && held.dy>0 && held.depth>touch.depth)
  g.up(640,1)
  assert.equal(filmPose(g,12,640,false).depth,held.depth)
  g.update(900)
  assert.equal(g.moves,0)
  assert.equal(filmPose(g,12,900,false).depth,0)
})

test('a full wave clears the lens and lands one accent, with no extra moves',()=>{
  const events=[],g=trial(0,(...args)=>events.push(args))
  g.charge[12]=5
  squeeze(g,12,500)
  const snap=500+tuning.pressMs
  assert.equal(magnifierPose(g,g.preview(snap+120),snap+120,false),null)
  for(let t=snap;t<=snap+1000;t+=10) g.update(t)
  assert.equal(g.moves,1)
  assert.equal(g.aftershock.hits,9)
  assert.equal(g.waves.size,0)
  assert.deepEqual(events.filter(e=>e[0]==='waveEnd'),[['waveEnd',9]])
  const snaps=events.filter(e=>e[0]==='filmSnap')
  assert.equal(snaps.length,9)
  assert.ok(snaps.some(e=>e[3]<0) && snaps.some(e=>e[3]>0))
  g.sheet(2000,true)
  assert.equal(g.aftershock,null)
})

test('film gathers under the pad, tightens at the rim and recoils once after a pop',()=>{
  const g=trial(),c=g.cells[12]
  g.down(500,c.x+30,c.y,1)
  const pose=ms=>filmPose(g,12,500+ms,false)
  const mid=pose(165),peak=pose(330)
  assert.ok(mid.folds>pose(0).folds && mid.folds>peak.folds)
  assert.ok(peak.bulge>mid.bulge && peak.taut>mid.taut)
  g.update(500+tuning.pressMs)
  assert.ok(pose(tuning.pressMs+25).bulge<.2)
  assert.ok(pose(tuning.pressMs).settle>0 && pose(tuning.pressMs+55).settle<0)
  assert.equal(pose(tuning.pressMs+135).flat,true)
  assert.equal(g.moves,1)
})

test('compact lens eases in and out and keeps a fixed size with reduced motion',()=>{
  const g=trial(),c=g.cells[12],cfg=tuning.magnifier
  g.down(500,c.x,c.y,1)
  const lens=(dt,reduced=false)=>magnifierPose(g,g.presses.get(12),500+dt,reduced)
  assert.equal(lens(cfg.openMs).radius,178)
  assert.equal(lens(cfg.openMs/2).opacity,.5)
  assert.ok(lens(cfg.openMs/4).opacity<.25)
  assert.equal(lens(cfg.openMs/4,true).radius,cfg.radius)
  g.up(650,1)
  assert.equal(lens(150+cfg.closeMs/2).opacity,.5)
  assert.equal(lens(150+cfg.closeMs),null)
})

test('toy takes the spotlight before a shorter flight, preserving the delivery deadline',()=>{
  for(const level of [0,3,5]){
    const g=trial(level)
    g.claim(1500)
    assert.equal(g.liftAt-g.revealAt,760)
    assert.equal(g.arrival-g.revealAt,level===3?2110:1460)
  }
})

test('only the second layer of the last story parcel can unlock Endless',()=>{
  for(let i=0;i<parcels.length;i++){
    const g=trial(i)
    assert.equal(g.lastStorySheet,false)
    if(!g.moreLayers) continue
    g.claim(500)
    g.advanceIfReady(g.arrival+1100,true)
    assert.equal(g.lastStorySheet,i===parcels.length-1)
  }
})

test('the gold reveal keeps the last parcel, collection and best score when entering endless play',()=>{
  const g=trial(parcels.length-1)
  let saved
  g.storage={setItem:(_,value)=>{saved=JSON.parse(value)}}
  g.claim(500)
  g.advanceIfReady(g.arrival+1100,true)
  g.moves=17
  g.claim(g.startAt+1000)
  const found=[...g.found]
  assert.equal(found.length,3)
  g.awake=true
  g.save()
  g.playMode('relax',g.arrival+1100)
  assert.equal(g.lastStorySheet,false)
  assert.equal(g.extraMode,'relax')
  assert.equal(g.remaining,Infinity)
  assert.equal(saved.awake,true)
  assert.equal(saved.level,parcels.length-1)
  assert.deepEqual(saved.found,found)
  assert.equal(saved.best[saved.level],17)
  g.playMode('mystery',g.startAt+800)
  assert.equal(g.extraMode,'mystery')
  assert.equal(g.lastStorySheet,false)
})

test('endless unlocks after the last story parcel and allows chains without charging a move',()=>{
  const g=trial(3)
  g.playMode('relax',1000)
  assert.equal(g.extraMode,'')
  g.awake=true
  g.playMode('relax',1100)
  assert.equal(g.remaining,Infinity)
  assert.equal(g.toy,0)
  assert.equal(g.total,9)
  g.charge[12]=5
  squeeze(g,12,1600)
  for(let t=2000;t<3000;t+=10)g.update(t)
  assert.ok(g.count>=8)
  assert.equal(g.moves,0)
  assert.equal(g.exhausted,false)
  assert.equal(g.extraMode,'relax')
})

test('endless rolls after just the duck silhouette, even with an already full collection',()=>{
  const heard=[]
  const g=trial(6,(event,id)=>{if(event==='prize') heard.push(id)})
  g.found=new Set(toyNames.keys())
  g.awake=true
  g.playMode('relax',1000)
  for(const i of g.cover.slice(0,8)) g.pop(i,1400)
  assert.equal(g.openedCover,8)
  assert.equal(g.underlay,null)
  assert.match(sheetCaption(g,1500),/8\/9/)
  squeeze(g,g.cover[8],1600)
  assert.equal(g.count,9)
  assert.equal(g.newStickers.length,0)
  assert.equal(g.underlay.primary.toy,1)
  assert.equal(g.underlay.grid.cols,6)
  g.update(g.revealAt-1)
  assert.deepEqual(heard,[])
  g.update(g.revealAt)
  assert.deepEqual(heard,[0])
  assert.ok(sheetCaption(g,g.revealAt).includes(toyNames[0]))
  assert.ok(!g.advanceIfReady(g.arrival-1))
  assert.ok(g.advanceIfReady(g.arrival+220))
  assert.equal(g.level,1)
  assert.equal(g.found.size,7)
})

test('endless plays two full loops with every underlay, giant hold and toy sound intact',()=>{
  const heard=[]
  const g=trial(4,(event,id)=>{if(event==='prize') heard.push(id)})
  let saved
  g.storage={setItem:(_,value)=>{saved=JSON.parse(value)}}
  g.awake=true
  g.best={4:8}
  g.playMode('relax',1000)
  const route=[[0,1,[0]],[1,1,[1]],[2,1,[2]],[3,1,[3,0]],[4,1,[4,1]],
    [5,1,[5]],[5,2,[6]],[6,1,[2]],[6,2,[0,1]]]
  for(const [level,layer,ids] of [...route,...route]){
    assert.equal(g.level,level)
    assert.equal(g.layer,layer)
    assert.equal(g.lastStorySheet,false)
    assert.equal(g.remaining,Infinity)
    assert.deepEqual(g.prizes.map(p=>p.toy),ids)
    const start=g.startAt+900, cells=g.cells
    heard.length=0
    for(const p of g.prizes) for(const i of p.cover){
      g.charge[i]=0
      if(!g.isFlat(i))g.pop(i,start,{silver:true})
    }
    g.update(start+1)
    if(level===6 && layer===2){
      assert.equal(g.finishing,true)
      assert.equal(sheetCaption(g,start+720),'Giữ bóng lớn để mở quà!')
      g.down(start+720,g.giant.x,g.giant.y,4)
      g.update(start+1300)
    }
    assert.ok(Number.isFinite(g.arrival))
    assert.equal(g.totalMoves,0)
    assert.equal(g.extraTurns,0)
    assert.equal(g.cells,cells)
    const next=g.underlay
    assert.ok(next)
    assert.equal(next.grid.level,g.nextLevel)
    assert.doesNotMatch(sheetCaption(g,g.revealAt),/lượt|Kỷ lục/)
    g.update(g.revealAt)
    g.update(g.arrival)
    assert.deepEqual(heard,ids)
    assert.ok(g.advanceIfReady(g.arrival+220))
    assert.equal(g.cells,next.grid.cells)
    assert.equal(g.giant,next.grid.giant)
    assert.equal(g.center,next.primary.center)
    assert.equal(g.preFlat,next.flat)
    assert.equal(g.spreadProgress(g.startAt),1)
    assert.equal(g.progressCount,0)
    assert.equal(saved.level,4)
    assert.deepEqual(saved.best,{4:8})
  }
  assert.equal(g.found.size,7)
  assert.equal(g.level,0)
  assert.equal(g.toy,0)
  assert.ok(g.endless)
  g.playMode('',g.startAt+250,0)
  assert.equal(g.remaining,12)
  assert.equal(g.endless,false)
})
test('bonus sheets keep their distinct palettes through a roll and restore story colors',()=>{
  const g=trial(0)
  const story=g.material
  g.awake=true
  g.playMode('relax',500)
  const sea=g.material
  g.claim(2000)
  assert.equal(g.underlay.grid.material,sea)
  assert.ok(g.advanceIfReady(g.arrival+1100))
  assert.equal(g.material,sea)
  g.playMode('mystery',10000)
  const night=g.material
  assert.equal(new Set([story,sea,night]).size,3)
  for(const chapter of chapters)assert.ok(![sea,night].includes(chapter[4]))
  for(let level=0;level<7;level++)assert.ok(![sea,night].includes(trial(level).material))
  g.claim(11500)
  assert.ok(g.advanceIfReady(g.arrival+1100))
  assert.equal(g.material,night)
  g.playMode('',20000,0)
  assert.equal(g.material,story)
})
test('mystery shuffles the next parcel without replacing campaign scores or saved level',()=>{
  const g=trial(6)
  g.awake=true
  let json
  g.storage={setItem:(_,value)=>{json=value}}
  g.playMode('mystery',500)
  for(let k=0;k<16;k++){
    const level=g.level
    assert.ok(level>=1 && level<=4)
    assert.ok(g.preFlat.size>0)
    assert.equal(new Set(g.prizes.map(p=>p.toy)).size,g.prizes.length)
    g.moves=g.limit
    g.claim(1000+k*5000)
    assert.equal(g.clutch,true)
    assert.ok(g.advanceIfReady(g.arrival+1100))
    assert.notEqual(level,g.level)
    assert.equal(g.extraMode,'mystery')
    assert.equal(JSON.parse(json).level,6)
    assert.deepEqual(g.best,{})
  }
  g.playMode('',90000,0)
  assert.equal(g.limit,12)
  assert.equal(g.toy,0)
  assert.equal(g.clutch,false)
})

test('only an idle gift may show a collected toy, even with two incoming prizes',()=>{
  for(const level of [2,3]){
    const g=trial(level)
    g.found=new Set([0,1,4,5])
    g.sheet(0,true)
    assert.equal(giftPose(g,6050,false),'peek')
    g.lastTouch=6070
    assert.equal(giftPose(g,6080,false),'closed')
    g.claim(6500)
    for(let t=g.claimAt;t<g.arrival;t+=17){
      assert.equal(giftPose(g,t,false),t<g.liftAt?'closed':'receiving')
      assert.equal(giftPose(g,t,true),'closed')
      assert.equal(g.chestLabel(t),'4/7')
    }
    assert.equal(giftPose(g,g.arrival,false),'closed')
    assert.equal(g.chestLabel(g.arrival),'5/7')
  }
})

test('flight clears the level selector before climbing and enters above the gift counter',()=>{
  for(let i=0;i<=100;i++){
    const {approach,rise,slide}=giftRoute(i/100)
    if(rise>.91)assert.equal(approach,1)
    if(slide>0)assert.ok(1380-1268*rise+20*slide<170)
  }
})

test('refill stays locked from the last paid pop until the retry sheet starts',()=>{
  const g=trial()
  g.moves=g.limit-1
  assert.ok(g.canRefill(500))
  g.pop(g.cells.find(c=>!g.cover.includes(c.i)).i,500,{silver:true})
  assert.equal(g.canRefill(500),false)
  assert.equal(g.canRetry(g.retryAt-1),false)
  assert.ok(g.canRetry(g.retryAt))
  assert.equal(g.canRefill(g.retryAt+1000),false)
  g.sheet(g.retryAt+1000,false)
  assert.equal(g.moves,0)
  assert.ok(g.canRefill(g.startAt))
  assert.equal(g.canRetry(g.startAt),false)
})

test('a free wave on the last move keeps retry and refill locked while resolving',()=>{
  const g=trial()
  g.moves=g.limit-1
  g.charge[g.center]=5
  g.pop(g.center,500,{silver:true})
  assert.ok(g.pending.size)
  assert.equal(g.canRetry(3000),false)
  assert.equal(g.canRefill(3000),false)
  for(let t=510;t<=3000;t+=10)g.update(t)
  assert.ok(Number.isFinite(g.claimAt))
  assert.equal(g.canRetry(g.arrival),false)
  assert.equal(g.canRefill(g.revealAt),false)
  assert.equal(g.canRefill(g.arrival),false)
  g.advanceIfReady(g.arrival+1100)
  assert.equal(g.canRefill(g.startAt),false)
  assert.ok(g.canRefill(g.startAt+g.spreadMs))
})

test('play hints return after a toy hit and a rapid second hit does not restart the notice',()=>{
  const g=trial()
  assert.match(sheetCaption(g,1000),/Nhấn giữ/)
  squeeze(g,g.cover[0],1200)
  const first=g.hitNoticeAt
  assert.ok(Number.isFinite(first))
  assert.match(sheetCaption(g,first+100),/Trúng/)
  squeeze(g,g.cover[1],first+300)
  assert.equal(g.hitNoticeAt,first)
  assert.match(sheetCaption(g,first+1600),/Bóp/)
  assert.doesNotMatch(sheetCaption(g,first+1600),/Đã mở/)
})

test('each corner of a hidden toy emits a note at the hit cell, nearby pops do not',()=>{
  for(const i of [11,13,21,23]){
    const events=[],g=fixedSheet(events)
    squeeze(g,9,500)
    assert.equal(g.noteAt,-Infinity)
    squeeze(g,i,1100)
    assert.equal(g.noteCell,i)
    assert.ok(Number.isFinite(g.noteAt))
    assert.equal(events.filter(e=>e==='toyHit').length,1)
  }
})

import { parcelDay, dailyIndex, chapters } from '../public/cascade.js'

function finishParcel(index,day=''){
  const g=trial()
  let t=1100
  g.startChallenge(index,t,day)
  for(let layer=1;layer<=2;layer++){
    for(let z=0;z<40&&!Number.isFinite(g.claimAt);z++){
      t+=1900
      g.update(t)
      if(Number.isFinite(g.claimAt))break
      assert.ok(!g.exhausted,'out of moves '+index+' layer '+layer)
      const hit=[...g.prizes.flatMap(p=>p.cover),...g.cells.filter(c=>c.mark==='stamp').map(c=>c.i)].filter(i=>!g.isFlat(i))
      const rank=i=>(g.isGold(i)?100:0)+g.neighbors(i).filter(k=>hit.includes(k)).length+g.charge[i]*.4
      const pt=g.finishing?g.giant:g.cells[hit.sort((a,b)=>rank(b)-rank(a))[0]]
      assert.ok(pt,'target '+index)
      g.down(t,pt.x,pt.y,3)
      g.update(t+560)
      g.up(t+570,3)
      for(let m=600;m<1800;m+=100)g.update(t+m)
    }
    assert.ok(Number.isFinite(g.claimAt),'claim '+index)
    t=g.arrival+1400
    g.update(t)
    if(!g.moreLayers)break
    assert.ok(g.advanceIfReady(t,false))
  }
  assert.equal(g.challengeBest,g.totalMoves)
  assert.equal(g.advanceIfReady(t,false),false)
  assert.deepEqual(g.best,{})
  return g
}

for(let i=0;i<chapters.length*7;i++) test('extra parcel '+(i+1)+' can be cleared with normal presses',()=>{
  const g=finishParcel(i)
  if(g.challenge.chapter===1) assert.equal(g.extraTurns,2)
})

test('daily parcel rolls at midnight in Vietnam and keeps records separate',()=>{
  const day=parcelDay(Date.parse('2026-12-20T17:00:00Z'))
  assert.equal(day,'2026-12-21')
  assert.equal(parcelDay(Date.parse('2026-12-20T16:59:59Z')),'2026-12-20')
  const index=dailyIndex(day)
  const g=finishParcel(index,day)
  assert.deepEqual(g.album.scores,{})
  assert.ok(g.album.days[day]>0)
  const layout=()=>JSON.stringify([g.cover,g.toy,g.cells.map(c=>[c.firm,g.isFlat(c.i)])])
  g.startChallenge(index,100,day)
  const before=layout()
  g.sheet(300,true)
  assert.equal(layout(),before)
  const storage=new Map()
  g.storage={getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v)}
  g.album.order.reverse()
  g.saveAlbum()
  assert.deepEqual(new Cascade(classicTuning,()=>{},g.storage).album,g.album)
  g.playMode('',400,0)
  assert.equal(g.challenge,null)
})

test('nearby fingertips pull the film together without shortening the pop timer',()=>{
  const g=trial(),a=g.cells[12],b=g.cells[13]
  g.down(500,a.x,a.y,1)
  const single=filmPose(g,12,650,false)
  g.down(505,b.x,b.y,2)
  const pair=filmPose(g,12,650,false)
  assert.ok(pair.dx>single.dx && pair.tension>single.tension)
  assert.equal(filmPose(g,12,650,true).dx,single.dx)
  g.update(849)
  assert.equal(g.moves,0)
  g.update(860)
  assert.equal(g.moves,2)
})

test('striped pockets take a longer press and charge neighbors twice',()=>{
  const g=trial()
  g.startChallenge(0,500)
  const a=g.cells.find(c=>c.firm)
  g.down(1300,a.x,a.y,1)
  g.update(1700)
  assert.equal(g.moves,0)
  g.update(1800)
  assert.equal(g.moves,1)
  assert.ok(g.charge.includes(2))
})

test('warehouse air never crosses a diagonal',()=>{
  const g=trial()
  g.startChallenge(14,500)
  g.transfer(8,900)
  assert.ok(g.charge.some(Boolean))
  for(const [i,n] of g.charge.entries()) if(n)assert.ok([1,7,9,15].includes(i))
})

test('post office requires all stamps even when both toys have been found',()=>{
  const g=trial()
  g.startChallenge(1,0,'2026-12-22')
  for(const i of g.prizes.flatMap(p=>p.cover))if(!g.isFlat(i))g.pop(i,500)
  assert.equal(g.progressCount,18)
  assert.ok(!Number.isFinite(g.claimAt))
  for(const c of g.cells)if(c.mark==='stamp'&&!g.isFlat(c.i))g.pop(c.i,900,{silver:true})
  assert.equal(g.mailCount,3)
  assert.ok(Number.isFinite(g.claimAt))
})

test('a stamp in a chain rescues the last paid move exactly once',()=>{
  const g=trial()
  g.startChallenge(1,0,'2026-12-22')
  const stamp=g.cells.find(c=>c.mark==='stamp')
  const origin=g.neighbors(stamp.i).find(i=>!g.isFlat(i))
  g.moves=g.limit-1
  g.charge[origin]=5
  g.pop(origin,1000,{silver:true})
  assert.ok(g.pending.has(stamp.i))
  g.update(2000)
  assert.ok(!g.exhausted)
  assert.equal(g.remaining,g.mailCount)
  const before=g.remaining
  g.pop(stamp.i,2100)
  assert.equal(before,g.remaining)
})

test('birthday hearts pop in pairs and warehouse arrows stop at flat cells',()=>{
  const g=trial()
  g.startChallenge(7,0)
  const heart=g.cells.find(c=>c.mark==='heart')
  g.pop(heart.i,1000,{silver:true})
  g.update(1300)
  assert.ok(g.isFlat(heart.partner))
  assert.equal(g.moves,1)
  g.startChallenge(14,1500)
  const arrow=g.cells.find(c=>c.mark==='cross')
  g.pop(arrow.i,2200,{silver:true})
  assert.ok(g.pending.has(arrow.i-1)&&g.pending.has(arrow.i+1))
  assert.ok([...g.pending.keys()].every(i=>g.cells[i].row===arrow.row))
})

test('moon charge crosses layers but not a restart',()=>{
  const g=trial()
  g.startChallenge(21,0)
  const moon=g.cells.find(c=>c.mark==='moon')
  g.pop(moon.i,800,{silver:true})
  g.claim(900)
  g.advanceIfReady(g.arrival+2000)
  assert.equal(g.giant.air,2)
  g.sheet(10000,true)
  assert.equal(g.moonAir,0)
  assert.equal(g.giant.air,0)
})

test('daily post has three intact stamps and a playable route over a full year',()=>{
  for(let i=0;i<365;i++){
    const day=parcelDay(Date.UTC(2027,0,1+i))
    const g=finishParcel(dailyIndex(day),day)
    assert.equal(g.mailCount,3)
    assert.equal(g.cells.filter(c=>c.mark==='stamp').length,3)
    assert.equal(g.prizes.length,2)
  }
})

test('adjacent chapter parcels have distinct toys and every chapter uses the whole collection',()=>{
  let previous=[]
  const g=trial()
  for(let ch=0;ch<chapters.length;ch++){
    const seen=new Set()
    for(let k=0;k<7;k++){
      g.startChallenge(ch*7+k,1000)
      const ids=g.prizes.map(p=>p.toy)
      if(g.giant){
        const {primary,second}=g.makeLayout(g.level,true)
        ids.push(primary.toy,second.toy)
      }
      assert.equal(new Set(ids).size,ids.length)
      for(const id of ids){
        assert.ok(Number.isInteger(id)&&id>=0&&id<7)
        assert.ok(!previous.includes(id))
        seen.add(id)
      }
      previous=ids
    }
    assert.equal(seen.size,7)
  }
})

test('pop forecast includes the held bubble, respects gaps and leaves the board untouched',()=>{
  const sounds=[]
  const g=trial(0,event=>sounds.push(event))
  g.charge[7]=3
  sounds.length=0
  assert.equal(g.forecast(7),6)
  assert.equal(g.forecast(8),0)
  assert.equal(g.moves,0)
  assert.equal(g.count,0)
  assert.equal(g.pending.size,0)
  assert.equal(g.charge[7],3)
  assert.deepEqual(sounds,[])
  g.pop(6,1000,{silver:true})
  assert.equal(g.forecasts[7],0)
  const corner=trial()
  corner.charge[0]=3
  corner.popAt[1]=0
  assert.equal(corner.forecast(0),3)
})
test('forecast follows relay and special parcel waves without spending a turn',()=>{
  for(const task of [0,7,14,21,27]){
    const g=trial()
    g.startChallenge(task,0)
    const i=g.giant?24:g.cells.find(c=>c.mark)?.i??g.cells.find(c=>g.available(c.i)).i
    for(const c of g.cells) if(g.available(c.i))g.charge[c.i]=c.i%2?3:4
    if(g.giant)g.giant.air=4
    const start=g.count
    const expected=g.forecast(i)
    assert.equal(g.moves,0)
    assert.equal(g.count,start)
    assert.equal(g.claimAt,-Infinity)
    assert.ok(g.prizes.every(p=>p.reactAt===-Infinity))
    g.pop(i,1000,{silver:true})
    while(g.pending.size)g.update(Math.min(...g.pending.values()))
    assert.equal(expected,g.count-start-(g.giant?3:0),'parcel '+task)
  }
})

test('five shelves, 35 distinct toys and localized names',()=>{
  assert.equal(toySets.length,5)
  assert.equal(new Set(toySets.flatMap(page=>page.slice(1))).size,35)
  for(const set of toySets){
    assert.equal(set.length,8)
    for(const name of set)for(const lang of ['en','zh-Hans']) assert.notEqual(tr(name,lang),name)
  }
})
test('matching slots are independent, old wins restore the themed rewards and order',()=>{
  const data=new Map()
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const g=trial()
  g.storage=storage
  g.found.add(5)
  g.startChallenge(0,0)
  g.moves=4
  g.claim(1300)
  assert.deepEqual([...g.found],[0])
  assert.deepEqual([...g.collections[0]],[5])
  g.startChallenge(7,1600)
  assert.equal(g.found.size,0)
  g.album.orders[1].reverse()
  g.saveAlbum()
  const saved=new Cascade(classicTuning,()=>{},storage)
  assert.deepEqual([...saved.found],[5])
  assert.deepEqual([...saved.collections[1]],[0])
  assert.equal(saved.album.orders[1][0],6)
  assert.equal(saved.album.order[0],0)
  storage.setItem('pop.extra.v1',JSON.stringify({mailVersion:1,scores:{7:9,21:14}}))
  const upgraded=new Cascade(classicTuning,()=>{},storage)
  assert.deepEqual([...upgraded.collections[2]],chapterPrizes(1,0))
  assert.deepEqual([...upgraded.collections[4]],chapterPrizes(3,0))
  assert.deepEqual([...upgraded.found],[5])
})
test('all chapter effects generate finite, distinct, non-silent samples',()=>{
  const signatures=new Set()
  for(let id=7;id<35;id++){
    const data=new Float32Array(24000)
    miniatureSound({createBuffer:()=>({getChannelData:()=>data})},id)
    assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<=1))
    assert.ok(data.some(x=>Math.abs(x)>.04))
    signatures.add(data.slice(50,100).join())
  }
  assert.equal(signatures.size,28)
})

function guidedBoard(storage){
  const g=new Cascade(tuning,()=>{},storage)
  g.enableTutorial()
  g.sheet(0,true)
  return g
}
function cameraFixture(thumb){
  const g=guidedBoard()
  g.thumb=thumb
  const cam=new CartonCamera(g)
  cam.measure({left:7,top:55,width:390,height:390*16/9})
  const at=(i=g.guideTarget)=>{
    const {left,top,w,h}=cam.rect
    const {col,row}=g.cells[i]
    const [u,v]=cam.project((col+.5)/g.cols,(row+.5)/g.rows)
    return {x:left+w*u,y:top+h*v}
  }
  return {g,cam,at,p:at()}
}
test('thumb motion under 16 CSS pixels stays a tap at normal and enlarged scale',()=>{
  for(const zoomed of [false,true]){
    const {g,cam,at}=cameraFixture()
    if(zoomed)cam.toggle(0,true)
    const p=at(), initial=cam.view
    cam.down(100,1,p)
    for(const [dx,dy] of [[12,0],[-9,12],[0,-15],[15,0]]){
      cam.move(140,1,{x:p.x+dx,y:p.y+dy})
      assert.equal(cam.mode,'press')
      assert.equal(cam.view,initial)
    }
    cam.up(180,1,{...p,x:p.x+15})
    assert.equal(g.moves,1)
  }
})
test('a drag never spends a turn, even on return or when only the release crosses the threshold',()=>{
  for(const moves of [[[17,0],[0,0]],[[16,0]],[[12,12]],[[0,55]],[[0,-80],[0,5]]]){
    const {g,cam,p}=cameraFixture()
    cam.down(100,1,p)
    assert.equal(g.presses.get(g.guideTarget).id,1)
    moves.forEach(([dx,dy],i)=>{
      const end={x:p.x+dx,y:p.y+dy}
      if(i===moves.length-1)cam.up(160,1,end)
      else cam.move(130,1,end)
    })
    g.update(1000)
    assert.equal(g.moves,0)
    assert.equal(g.count,0)
  }
})
test('thumb jitter allows a tap, stationary hold commits once and slow outward drift delays the snap',()=>{
  for(const action of ['tap','hold','drift','cancel']){
    const {g,cam,p}=cameraFixture()
    cam.down(100,1,p)
    if(action==='tap')cam.up(160,1,{...p,x:p.x+9})
    if(action==='hold'){
      g.update(450)
      assert.equal(g.moves,1)
      cam.up(500,1,p)
    }
    if(action==='drift'){
      cam.move(420,1,{...p,y:p.y+13})
      g.update(450)
      cam.up(470,1,{...p,y:p.y+17})
    }
    if(action==='cancel')cam.cancel()
    g.update(900)
    assert.equal(g.moves,action==='tap' || action==='hold'?1:0)
  }
})
test('the top row stays in thumb reach after release and projecting back hits the right cell',()=>{
  for(const thumb of [null,{x:0,scale:.88},{x:.12,scale:.88}]){
    const {g,cam,p,at}=cameraFixture(thumb)
    cam.down(100,1,p)
    cam.up(160,1,{...p,y:p.y+500})
    cam.tick(700)
    assert.ok(Math.abs((at(0).y-cam.rect.top)/cam.rect.h-.8)<1e-6)
    cam.down(800,2,at())
    cam.up(840,2,at())
    assert.equal(g.moves,1)
  }
})
test('wide screens keep the original pitch and accept touches on either side of the portrait frame',()=>{
  for(const side of [-1,1]){
    const {g,cam,at}=cameraFixture()
    const pitch=cam.rect.w/g.cols
    cam.measure({left:0,top:0,width:1280,height:720})
    assert.ok(Math.abs(cam.rect.w/g.cols-pitch*405/390)<1e-6)
    const i=side<0?0:g.cols-1
    cam.view=cam.bounds(side*.34,0,1)
    const p=at(i)
    assert.ok((p.x-640)*side>405/2)
    const [x,y]=cam.point(p)
    assert.ok(Math.hypot(x-g.cells[i].x,y-g.cells[i].y)<1e-6)
    assert.equal(cam.point({x:p.x+side*200,y:p.y}),null)
  }
})
test('the camera moves the lid, stickers and wrap together, including in hand mode',()=>{
  for(const thumb of [null,{x:0,scale:.88},{x:.12,scale:.88}]){
    const {cam,p}=cameraFixture(thumb)
    cam.down(100,1,p)
    cam.up(150,1,{x:p.x+42,y:p.y+95})
    for(const factor of [1,1.6]){
      cam.view=cam.zoomFrom(cam.view,[.5,.5],[.5,.5],factor)
      const {dx,dy,scale}=cam.transform
      for(const [x,y] of [[765,473],[476,2200],[filmArea.x,filmArea.y],[765,1360]]){
        const w=390*(thumb?.scale??1), h=w*16/9
        const screen={
          x:7+390*(thumb?.x??0)+(dx+x*scale)*w/1530,
          y:55+390*8/9+((dy+y*scale)/2720-.5)*h,
        }
        const [a,b]=cam.cartonPoint(screen)
        assert.ok(Math.abs(x-a)<1e-6 && Math.abs(y-b)<1e-6)
      }
    }
  }
})
test('a visible bubble beyond the old box edge is tappable, but hidden rows behind controls are not',()=>{
  const {g,cam,at}=cameraFixture()
  cam.view=cam.bounds(-.2,0,1)
  const p=at()
  assert.ok(p.x<cam.rect.left)
  cam.down(100,1,p)
  cam.up(140,1,p)
  assert.equal(g.moves,1)
  cam.view=cam.bounds(0,1,1)
  const bottom=at(g.cells.length-1)
  assert.equal(cam.point(bottom),null)
})
test('pinch keeps the touched cell at the moving midpoint and lifting either finger suppresses taps',()=>{
  for(const first of [1,2]){
    const {g,cam,p,at}=cameraFixture()
    const q={...p,x:p.x+40}, a={...p,x:p.x-10}, b={...p,x:p.x+70}
    cam.down(100,1,p)
    cam.down(160,2,q)
    cam.move(180,1,a)
    cam.move(200,2,b)
    assert.ok(Math.abs(cam.view.scale-2)<1e-6)
    assert.ok(Math.abs(at().x+40-(a.x+b.x)/2)<1e-6)
    cam.up(230,first,first===1?a:b)
    g.update(650)
    cam.up(700,3-first,p)
    assert.equal(g.moves,0)
    assert.equal(cam.contacts.size,0)
  }
})
test('one-thumb zoom supports animated toggle, vertical adjustment, clamping and a zoomed tap',()=>{
  const {g,cam,p,at}=cameraFixture()
  cam.down(100,1,p,true)
  cam.up(110,1,p,false)
  cam.tick(210)
  assert.ok(cam.view.scale>1 && cam.view.scale<1.55)
  cam.tick(310)
  assert.equal(cam.view.scale,1.55)
  cam.toggle(320,true)
  assert.equal(cam.changed,false)
  cam.down(350,1,p,true)
  cam.move(400,1,{...p,y:p.y-600})
  assert.equal(cam.view.scale,2.5)
  cam.up(440,1,{...p,y:p.y-170})
  assert.equal(cam.view.scale,2)
  assert.equal(g.moves,0)
  // The first guided tap is on the far left. Pan it into view at 2x.
  cam.view=cam.bounds(0,cam.view.y,cam.view.scale)
  assert.ok(cam.point(at()))
  cam.down(500,2,at())
  cam.up(550,2,at())
  assert.equal(g.moves,1)
})
function tapGuide(g,i,t,cancelled=false){
  const c=g.cells[i]
  g.down(t,c.x,c.y,1)
  g.up(t+30,1,cancelled)
}
test('the first lesson guides discovery, then allows any of the three remaining rims',()=>{
  const g=guidedBoard()
  assert.equal(g.arrows.filter(Boolean).length,0)
  tapGuide(g,0,100)
  tapGuide(g,g.guideTarget,200,true)
  assert.equal(g.moves,0)
  for(const [k,i] of [10,11,12].entries()){
    assert.equal(g.guideTarget,i)
    tapGuide(g,i,500+k*400)
    assert.equal(g.moves,k+1)
    assert.equal(g.openedCover,k===2?1:0)
  }
  assert.equal(g.guiding,false)
  assert.equal(g.secondHint,true)
  assert.deepEqual(g.goldRims,[13,17,18])
  for(const [k,i] of [18,17,13].entries())tapGuide(g,i,2000+k*400)
  assert.equal(g.moves,6)
  assert.equal(g.secondHint,false)
  assert.ok(g.found.has(0))
  assert.equal(g.result.stars,3)
  g.sheet(g.arrival+1200)
  assert.equal(g.level,1)
  assert.equal(g.arrows.filter(Boolean).length,1)
  assert.equal(g.guiding,true)
})
test('replaying the first lesson restores its layout and saved stars',()=>{
  const data=new Map()
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const g=guidedBoard(storage)
  const cover=g.cover.slice()
  for(const [k,i] of [10,11,12,13,17,18].entries())tapGuide(g,i,500+k*400)
  assert.ok(Number.isFinite(g.claimAt))
  g.playMode('',5000,0)
  for(const board of [g,guidedBoard(storage)]){
    assert.equal(board.guiding,true)
    assert.deepEqual(board.cover,cover)
    assert.equal(board.guideTarget,10)
    assert.equal(board.starRecords[0].stars,3)
    assert.equal(board.starRecords[0].moves,6)
  }
})

test('skip affects only this lesson attempt and keeps opened cells',()=>{
  const g=guidedBoard()
  tapGuide(g,g.guideTarget,100)
  g.dismissTutorial(510)
  assert.equal(g.moves,1)
  assert.ok(g.isFlat(10))
  assert.equal(g.guideTarget,null)
  tapGuide(g,0,600)
  assert.ok(g.isFlat(0))
  g.sheet(1200)
  assert.equal(g.guiding,false)
  g.playMode('',1800,1)
  assert.equal(g.guiding,true)
  g.playMode('',2200,0)
  assert.equal(g.guiding,true)
  assert.equal(g.guideTarget,10)
})

function arrowBoard(){
  // Use an empty 5x6 fixture with directional spawning enabled for geometry tests.
  const g=new Cascade(tuning)
  g.sheet(0,true)
  g.distanceLevel=null
  g.arrows.fill(null)
  g.charge.fill(0)
  return g
}

function assertRegion(board,cover,context){
  const loops=regionOutlines(board,cover)
  for(const {i,x,y} of board.cells){
    let inside=false
    for(const points of loops)points.forEach((a,k)=>{
      const b=points[(k+1)%points.length]
      if((a.y>y)!==(b.y>y) && a.x>x)inside=!inside
    })
    assert.equal(inside,cover.includes(i),`${context}, cell ${i}`)
  }
  return loops.length
}

test('gift outlines contain exactly the prize cells on both layers of all campaign boards',()=>{
  const g=new Cascade(tuning)
  for(let level=0;level<50;level++){
    g.playMode('',0,level)
    for(const lower of boards50[level-3]?.lower?[false,true]:[false]){
      const {grid,primary,second}=g.makeLayout(level,lower)
      for(const prize of [primary,second].filter(Boolean)){
        assert.equal(assertRegion(grid,prize.cover,`level ${level+1}`),1)
      }
    }
  }
})

test('idle blast frames match the held footprint and refresh after a pump on level seven',()=>{
  const g=new Cascade(tuning)
  g.playMode('',0,6)
  for(const [i,cover] of [[18,[18,10,26]],[36,[36,35,37]]]){
    const trace=g.blastTrace(i)
    assert.deepEqual(trace.map(hit=>hit.i),cover)
    assert.equal(trace,g.blastPreview({cell:i,id:1}))
    assert.equal(assertRegion(g,cover,'level 7'),1)
  }
  const original=g.blastTrace(18)
  const plan=g.airPreview({cell:19,id:1},1200)
  assert.equal(g.blastTrace(18),original)
  g.pop(19,1500,{silver:true})
  const upgraded=g.blastTrace(18)
  assert.deepEqual(upgraded,plan.get(18).trace)
  assert.equal(upgraded.length,5)
  assert.equal(assertRegion(g,upgraded.map(hit=>hit.i),'upgraded'),1)
  g.pop(18,2200,{silver:true})
  assert.equal(g.blastTrace(36),null)
  while(g.pending.size)g.update(Math.min(...g.pending.values()))
  assert.equal(g.blastTrace(36).length,3)
})

test('blast outlines separate gaps and preserve holes in a chain',()=>{
  const g=arrowBoard()
  assert.equal(assertRegion(g,[0,1,2,5,7,10,11,12,24],'ring and island'),3)
  assert.equal(assertRegion(g,[0,6,12,16,18,8,4],'two diagonals'),1)
})

test('gift targets follow each discovered toy across story and side modes',()=>{
  const g=new Cascade(tuning)
  g.awake=true
  const starts=[...parcels.map((_,level)=>()=>g.playMode('',0,level)),
    ()=>g.playMode('relax',0),()=>g.playMode('mystery',0),
    ()=>g.startChallenge(0,0),()=>g.startChallenge(0,0,'2026-12-29')]
  for(const start of starts){
    start()
    assert.deepEqual(g.goldRims,[])
    for(const prize of g.prizes.slice().reverse()){
      const i=prize.cover.find(j=>!g.isFlat(j))
      g.pop(i,100)
      const expected=g.prizes.filter(p=>p.cover.some(j=>g.popAt[j]===100))
        .flatMap(p=>p.cover.filter(j=>!g.isFlat(j)))
      assert.deepEqual(g.goldRims,expected)
      assert.ok(g.goldRims.length>0)
    }
    g.sheet(500,true)
    assert.deepEqual(g.goldRims,[])
  }
})

test('level two previews each pump and awards the actual nine-bubble chain',()=>{
  const g=guidedBoard()
  g.playMode('',0,1)
  assert.equal(g.limit,11)
  assert.equal(g.hasColors,true)
  assert.equal(g.preFlat.size,0)
  tapGuide(g,0,50)
  assert.equal(g.moves,0)
  for(const [k,i] of [14,15,26].entries()){
    assert.equal(g.guideTarget,i)
    const t=500+k*600, c=g.cells[i]
    g.down(t,c.x,c.y,1)
    const before=g.bestChain
    const plan=g.airPreview(g.presses.get(i),t+180)
    assert.equal(plan.get(g.center).hits,5+2*k)
    assert.equal(g.bestChain,before)
    assert.equal(g.forecast(g.center),3+2*k)
    g.up(t+210,1)
    assert.equal(g.forecast(g.center),5+2*k)
    assert.equal(g.moves,k+1)
  }
  assert.equal(g.guideTarget,20)
  assert.equal(g.bestChain,1)
  tapGuide(g,20,2500)
  while(g.pending.size)g.update(Math.min(...g.pending.values()))
  assert.equal(g.moves,4)
  assert.equal(g.result.stars,3)
  assert.equal(g.result.chain,9)
  assert.equal(g.chainRecord,9)
  assert.equal(g.guiding,false)
  assert.equal(g.secondHint,false)
  g.sheet(g.arrival+1200)
  assert.equal(g.level,2)
  assert.equal(g.bestChain,0)
  assert.equal(g.arrows.filter(Boolean).length,0)
  assert.equal(g.guiding,true)
  assert.ok(g.upgradeLevel)
})

test('level three creates a nearby arrow, extends its best axis and leaves two gold corners',()=>{
  const g=guidedBoard()
  g.playMode('',0,2)
  assert.equal(g.total,9)
  assert.equal(g.count,0)
  tapGuide(g,g.center,50)
  assert.equal(g.moves,0)
  let last
  for(let n=0;n<3;n++){
    assert.equal(g.arrows.some(Boolean),false)
    assert.equal(g.untilColor,3-n)
    last=g.guideTarget
    tapGuide(g,last,100+n*500)
  }
  assert.ok(g.neighbors(last).includes(g.center))
  assert.deepEqual(g.arrows[g.center],[1,0,0,0])
  tapGuide(g,g.guideTarget,1700)
  assert.deepEqual(g.arrows[g.center],[2,0,0,0])
  assert.equal(g.forecast(g.center),5)
  assert.equal(g.guideTarget,g.center)
  tapGuide(g,g.guideTarget,2200)
  g.update(2550)
  assert.equal(g.guiding,false)
  assert.equal(g.goldRims.length,2)
  for(const i of g.goldRims)tapGuide(g,i,3000+g.moves*400)
  assert.ok(Number.isFinite(g.claimAt))
  g.sheet(g.arrival+1200)
  assert.equal(g.level,3)
  assert.equal(g.guiding,false)
})

test('skipping the merged lesson preserves the color and allows unrestricted taps',()=>{
  const g=guidedBoard()
  g.playMode('',0,2)
  for(let i=0;i<3;i++)tapGuide(g,g.guideTarget,100+i*400)
  g.dismissTutorial(1300)
  assert.deepEqual(g.arrows[g.center],[1,0,0,0])
  assert.equal(g.guideTarget,null)
  tapGuide(g,0,1600)
  assert.ok(g.isFlat(0))
  g.sheet(2300)
  assert.equal(g.guiding,false)
  assert.equal(g.arrows.some(Boolean),false)
})

test('level one stays colorless after Skip, retries and replay',()=>{
  const g=guidedBoard()
  g.playMode('',0,0)
  tapGuide(g,g.guideTarget,100)
  g.dismissTutorial(200)
  const before=g.cover
  for(const i of [0,1,2,3,4,5,6,7,8,9])tapGuide(g,i,300+i*200)
  assert.equal(g.moves,11)
  tapGuide(g,g.center,2400)
  assert.equal(g.openedCover,1)
  assert.equal(g.goldRims.length,3)
  assert.equal(g.arrows.some(Boolean),false)
  g.sheet(3000)
  assert.equal(g.guiding,false)
  assert.deepEqual(g.cover,before)
  assert.equal(g.arrows.some(Boolean),false)
  g.awake=true
  g.playMode('relax',4000)
  g.sheet(4100)
  assert.equal(g.arrows,null)
  assert.equal(g.distanceLevel,null)
})

test('campaign covers, shared turns and unlocks persist through the last parcel',t=>{
  t.mock.method(Math,'random',()=>0)
  const store=new Map()
  const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  const g=new Cascade(tuning,undefined,storage)
  for(const level of [5,6,7,8,9,10,11,40,43,45,47,49]){
    g.playMode('',0,level)
    let time=1500
    assert.equal(g.awake,false)
    assert.equal(g.book,Math.floor(level/10))
    assert.equal(g.moreLayers,level>=40)
    do{
      const targets=g.prizes.flatMap(p=>p.cover)
      assert.equal(new Set(targets).size,g.total)
      assert.ok(targets.every(i=>g.cells[i] && !g.isFlat(i)))
      const lower=g.moreLayers
      while(!Number.isFinite(g.claimAt)){
        assert.ok(!g.exhausted)
        const intact=targets.filter(i=>!g.isFlat(i))
        const i=intact.find(i=>g.arrows[i])??intact[0]
        const c=g.cells[i]
        g.down(time,c.x,c.y,1)
        g.up(time+600,1)
        for(let j=0;j<20;j++)g.update(time+=110)
      }
      assert.equal(g.progressCount,g.total)
      assert.equal(g.awake,level===49 && !lower)
      if(!lower)break
      const moves=g.moves,chain=g.bestChain
      assert.equal(g.result,null)
      time=g.arrival+2000
      assert.ok(g.advanceIfReady(time))
      assert.equal(g.layer,2)
      assert.equal(g.moves,moves)
      assert.equal(g.bestChain,chain)
      time+=1500
    }while(true)
    assert.equal(g.result.level,level+1)
    assert.equal(g.lastStorySheet,level===49)
  }
  const restored=new Cascade(tuning,undefined,storage)
  assert.equal(restored.level,49)
  assert.deepEqual(restored.starRecords[49],g.result)
  assert.equal(restored.chainRecord,g.chainRecord)
  assert.equal(restored.awake,true)
  const restarted=new Cascade(tuning,undefined,{...storage,removeItem:k=>store.delete(k)},true)
  assert.equal(restarted.level,0)
  assert.equal(restarted.awake,true)
  for(const mode of ['relax','mystery']){
    restored.playMode(mode,0)
    assert.equal(restored.extraMode,mode)
    assert.equal(restored.lastStorySheet,false)
  }
})

test('a seven-box save keeps toys but starts the new route at box six',()=>{
  const g=new Cascade(tuning,undefined,{getItem:()=>JSON.stringify({rules:4,awake:true,level:6,best:{4:9,6:19},found:[2,5]})})
  assert.equal(g.level,5)
  assert.equal(g.awake,false)
  assert.deepEqual([...g.found],[2,5])
  assert.equal(g.best[4],9)
  assert.equal(g.best[6],undefined)
})

import {boards50} from '../public/campaign50.js'
test('story lessons control the starting colors and side modes use air',()=>{
  const g=new Cascade(tuning)
  for(let level=0;level<50;level++){
    g.playMode('',0,level)
    const colors=g.cells.filter(c=>g.arrows[c.i])
    assert.equal(colors.length,level<3?[0,1,0][level]:boards50[level-3].colors.length)
    if(level>=3)for(const [row,col,axis] of boards50[level-3].colors)
      assert.equal(g.arrows[row*g.cols+col][axis],1)
    for(const {i} of colors)assert.ok(g.available(i))
  }
  g.awake=true
  for(const mode of ['relax','mystery']){
    g.playMode(mode,0)
    assert.equal(g.arrows,null)
    assert.ok(!g.charge.some(Boolean))
  }
  g.startChallenge(0,0)
  assert.equal(g.arrows,null)
  g.startChallenge(0,0,'2026-12-28')
  assert.equal(g.arrows,null)
})

test('a direct squeeze upgrades all eight colored neighbors without pumping distant colors',()=>{
  const g=arrowBoard()
  for(const i of [6,7,8,11,13,16,17,18,2])g.setArrow(i,[1,0,0,0],0)
  const before=g.arrows.map((r,i)=>r?g.forecast(i):0)
  g.pop(12,500,{silver:true})
  assert.deepEqual(g.streams.map(s=>s.to).sort((a,b)=>a-b),[6,7,8,11,13,16,17,18])
  for(const {to} of g.streams)assert.ok(g.forecast(to)>before[to])
  assert.deepEqual(g.arrows[2],[1,0,0,0])
})

test('a diagonal relay beats the donor axis and the forecast matches the entire chain',()=>{
  const g=arrowBoard()
  g.setArrow(12,[1,0,0,0],0)
  g.setArrow(18,[0,3,0,0],0)
  assert.equal(g.forecast(12),3)
  g.pop(7,500,{silver:true})
  assert.deepEqual(g.arrows[12],[1,0,1,0])
  const expected=g.forecast(12), count=g.count
  assert.equal(expected,9)
  const press={id:1,cell:12}
  const trace=g.blastPreview(press)
  assert.equal(g.blastPreview(press),trace)
  assert.equal(trace.length,expected)
  assert.equal(g.count,count)
  assert.equal(g.pending.size,0)
  g.pop(12,1200,{silver:true})
  while(g.pending.size)g.update(Math.min(...g.pending.values()))
  assert.equal(g.count-count,expected)
  for(const {i,at} of trace)assert.equal(g.popAt[i],1200+at)
})

test('a held green ×5 previews only the vertical and diagonal, independently of the gift frame',()=>{
  const g=arrowBoard()
  g.setArrow(12,[0,1,1,0],0)
  g.popAt[13]=100
  const c=g.cells[12]
  g.down(500,c.x,c.y,1)
  const press=g.preview(650)
  assert.equal(g.forecast(12),5)
  assert.deepEqual(g.blastPreview(press).map(h=>h.i),[12,6,7,17,18])
  assert.equal(magnifierPose(g,press,650,false),null)
  g.up(660,1,true)
  assert.equal(g.blastPreview(press),null)
  assert.equal(g.isFlat(12),false)
})

test('equal blast counts favor the donor axis',()=>{
  const g=arrowBoard()
  g.setArrow(12,[0,1,0,0],0)
  g.pop(7,500,{silver:true})
  assert.deepEqual(g.arrows[12],[0,2,0,0])
})

test('a saturated blast previews MAX and receives no upgrade pulse',()=>{
  const g=arrowBoard()
  g.setArrow(12,[3,3,3,3],0)
  assert.equal(g.airPreview({cell:7,id:1},400).get(12).maxed,true)
  g.pop(7,500,{silver:true})
  assert.equal(g.streams.length,0)
  assert.equal(g.chargedAt[12],0)
})

test('opening pumps on campaign boards increase the count and match or beat every single-axis choice',()=>{
  for(let level=3;level<50;level++){
    const board=new Cascade(tuning)
    board.playMode('',0,level)
    for(const {i,x,y,mark,firm} of board.cells){
      if(mark || firm || board.arrows[i] || board.isFlat(i))continue
      const targets=board.neighbors(i).filter(j=>board.arrows[j] && !board.isFlat(j))
      if(!targets.length)continue
      const g=new Cascade(tuning)
      g.playMode('',0,level)
      g.down(1500,x,y,1)
      const plan=g.airPreview(g.presses.get(i),1510)
      g.up(1530,1)
      for(const j of targets){
        const hits=g.forecast(j), context=`level ${level+1} from ${i} to ${j}`
        assert.equal(plan.get(j).hits,hits,context)
        assert.deepEqual(g.blastTrace(j),plan.get(j).trace,context)
        assertRegion(g,g.blastTrace(j).map(hit=>hit.i),context)
        assert.ok(hits>board.forecast(j),context)
        const sim=g.forecastSnapshot()
        for(let axis=0;axis<4;axis++){
          const ranks=board.arrows[j].slice()
          if(ranks[axis]===3)continue
          ranks[axis]++
          sim.setArrow(j,ranks,0)
          assert.ok(hits>=sim.forecast(j),context)
        }
      }
    }
  }
})

test('second rank reaches two spaces and full rank crosses gaps without wrapping',()=>{
  const g=arrowBoard()
  g.setArrow(11,[2,0,0,0],0)
  g.popAt[10]=400
  assert.equal(g.forecast(11),3)
  g.setArrow(11,[3,0,0,0],800)
  g.popAt[12]=800
  g.pop(11,1200,{silver:true})
  assert.deepEqual([...g.pending.keys()],[13,14])
})

test('ten runs of each tutorial have identical layouts, targets and colors without random draws',t=>{
  t.mock.method(Math,'random',()=>{throw Error('unexpected random draw')})
  for(let level=0;level<3;level++){
    let reference
    for(let run=0;run<10;run++){
      const g=guidedBoard()
      g.playMode('',0,level)
      const trace=[]
      let time=0
      while(!Number.isFinite(g.claimAt)){
        const i=g.guideTarget ?? g.goldRims[0] ?? g.second?.center
        assert.ok(Number.isInteger(i) && g.moves<g.limit)
        trace.push(JSON.stringify([g.prizes.map(p=>[p.cover,p.spot]),[...g.preFlat],i,g.arrows,g.goldRims,g.clues]))
        tapGuide(g,i,time+=600)
        while(g.pending.size)g.update(Math.min(...g.pending.values()))
      }
      reference??=trace
      assert.deepEqual(trace,reference)
    }
  }
})

test('boxes four and five are easy free practice even with tutorials enabled',()=>{
  const g=guidedBoard()
  for(const [level,sizes] of [[3,[6]],[4,[4,4]]]){
    g.playMode('',0,level)
    assert.equal(g.guiding,false)
    assert.equal(g.tutorialBoard,false)
    assert.equal(g.difficulty,0)
    assert.deepEqual(g.prizes.map(p=>p.cover.length),sizes)
    assert.equal(g.arrows.filter(Boolean).length,level===3?1:2)
    tapGuide(g,0,500)
    assert.ok(g.isFlat(0))
  }
})


test('story levels four through seven award nearby colors on the third and sixth paid pops',()=>{
  for(const level of [3,4,5,6]){
    const g=new Cascade(tuning)
    g.playMode('',0,level)
    for(let n=1;n<=6;n++){
      const i=g.cells.find(c=>g.available(c.i)&&!g.arrows[c.i]).i
      const before=g.arrows.map(Boolean)
      g.pop(i,n*500,{silver:true})
      const added=g.cells.filter(c=>!before[c.i] && g.arrows[c.i])
      assert.equal(added.length,n%3===0?1:0)
      assert.equal(g.untilColor,3-n%3)
      if(added.length){
        const dist=c=>(c.row-g.cells[i].row)**2+(c.col-g.cells[i].col)**2
        assert.equal(dist(added[0]),Math.min(...g.cells.filter(c=>g.available(c.i)&&!before[c.i]).map(dist)))
      }
    }
  }
})

test('every fourth manual pop places a color at the nearest available pocket',()=>{
  const g=arrowBoard()
  for(const [n,i] of [0,1,2,3,20,21,22,23].entries())g.pop(i,500*n,{silver:true})
  assert.equal(g.arrows.filter(Boolean).length,2)
  for(const i of [3,23])assert.ok(g.neighbors(i).some(j=>g.arrows[j]))
  const h=arrowBoard()
  h.moves=3
  for(const i of h.neighbors(4))h.popAt[i]=100
  h.presses.set(2,{id:42})
  h.setArrow(14,[0,1,0,0],100)
  h.pop(4,500,{silver:true})
  const added=h.arrows.findIndex((r,i)=>r && i!==14)
  assert.ok([7,13].includes(added))
  assert.equal(h.arrows[2],null)
})

test('a fourth squeeze resolves a crossing chain once before adding one new color',()=>{
  const g=arrowBoard()
  g.moves=3
  g.setArrow(7,[0,1,0,0],0)
  g.setArrow(12,[1,1,0,0],0)
  g.setArrow(13,[1,0,0,0],0)
  g.setArrow(19,[0,1,0,0],0)
  const before=JSON.stringify(g.arrows)
  assert.equal(g.forecast(7),7)
  assert.equal(g.forecast(13),7)
  assert.equal(g.moves,3)
  assert.equal(JSON.stringify(g.arrows),before)
  g.pop(7,500,{silver:true})
  assert.equal(g.arrows.filter(Boolean).length,3)
  for(const t of [605,710,815])g.update(t)
  assert.equal(g.pending.size,0)
  assert.equal(g.count,7)
  assert.equal(g.moves,4)
  assert.equal(g.arrows.filter(Boolean).length,2)
  assert.deepEqual(g.arrows[19],[0,1,0,0])
  assert.ok(g.arrows[6] || g.arrows[8])
  assert.equal(g.streams.length,0)
})

test('the last manual turn can win through a free directional relay',()=>{
  const g=arrowBoard()
  const i=g.center
  for(const j of g.cover)if(j!==i && j!==i+1 && j!==i+g.cols)g.popAt[j]=10
  g.moves=g.limit-1
  g.setArrow(i+g.cols,[0,1,0,0],0)
  g.setArrow(i,[1,0,0,0],0)
  g.pop(i+g.cols,500,{silver:true})
  assert.equal(g.canRetry(2000),false)
  g.update(605)
  g.update(710)
  assert.ok(Number.isFinite(g.claimAt))
  assert.equal(g.moves,g.limit)
  assert.equal(g.arrows.filter(Boolean).length,0)
})

test('story ducks and the level four rectangle start intact',()=>{
  const g=new Cascade(tuning)
  for(const level of [0,6]){
    const layout=g.makeLayout(level,level===6)
    const prizes=[layout.primary,layout.second].filter(Boolean)
    const duck=prizes.find(p=>p.toy===0)
    const i=duck.center,w=layout.grid.cols
    assert.deepEqual(duck.cover,[i,i+1,i+w,i+w+1])
    assert.ok(duck.cover.every(j=>!layout.flat.has(j)&&!layout.grid.giant?.tiles.includes(j)))
    for(const p of prizes)if(p!==duck)assert.equal(p.cover.length,9)
  }
  g.playMode('',0,3)
  assert.equal(g.total,6)
  assert.equal(g.prizes.length,1)
  assert.equal(g.count,0)
  assert.ok(g.prizes.every(p=>p.cover.every(i=>!g.isFlat(i))))
  g.awake=true
  g.playMode('relax',0)
  assert.equal(g.total,9)
})

test('distance follows the nearest still covered tile including diagonals',()=>{
  const g=arrowBoard()
  g.cover=[12,13,17,18]
  assert.equal(g.distanceToPrize(0),2)
  assert.equal(g.distanceToPrize(6),1)
  g.pop(12,500,{silver:true})
  assert.equal(g.distanceToPrize(0),3)
  assert.equal(g.distanceToPrize(6),2)
  for(const i of [13,17,18])g.pop(i,500+i*400,{silver:true})
  assert.equal(g.progressCount,4)
  assert.ok(Number.isFinite(g.claimAt))
})

test('lid counts manual squeezes and resets when a new color arrives',()=>{
  const g=arrowBoard()
  assert.equal(g.untilColor,4)
  const misses=g.cells.filter(c=>!g.cover.includes(c.i))
  for(let k=0;k<4;k++){
    g.pop(misses[k].i,500+k*400,{silver:true})
    assert.equal(g.untilColor,[3,2,1,4][k])
    assert.equal(g.arrows.filter(Boolean).length,k===3?1:0)
  }
})
