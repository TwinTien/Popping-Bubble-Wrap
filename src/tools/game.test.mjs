import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Game, cells } from '../public/game.js'
import { sampleHeight, surfacePose } from '../public/membrane.js'
import { createHaptics } from '../public/audio.js'
import { sheetMotion } from '../public/render.js'
const tuning = JSON.parse(readFileSync(new URL('../public/tuning.json', import.meta.url)))
const cfg = { ...tuning, freePlay: false }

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

import { Cascade } from '../public/cascade.js'

function trial(level=0, sound) {
  const game = new Cascade(tuning,sound)
  game.level=level
  game.sheet(0,true)
  game.update(410)
  return game
}

test('reload clears only the game save and starts with the first duck',()=>{
  const key='boc-boc.collection.v1'
  const data=new Map([[key,JSON.stringify({level:5,found:[0,1],best:{30:2}})],['other','keep']])
  const store={getItem:k=>data.get(k),removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)}
  const game=new Cascade(tuning,undefined,store,true)
  assert.equal(data.has(key),false)
  assert.equal(data.get('other'),'keep')
  game.sheet(0,true)
  assert.deepEqual([game.level,game.toy,game.moves,game.found.size,game.cells.length],[0,0,0,0,30])
  assert.deepEqual(game.best,{})
})

test('amber moves after 3–4s but never during a hold',()=>{
  const g=trial(), first=g.star
  assert.ok(g.moveAt >=3410 && g.moveAt<=4410)
  g.update(g.moveAt)
  assert.notEqual(g.star,first)
  const c=g.cells[g.star],due=g.moveAt
  g.down(due-100,c.x,c.y,1)
  g.update(due+10)
  assert.equal(g.star,c.i)
  g.up(due+11,1)
  g.update(due+20)
  assert.notEqual(g.star,c.i)
})

test('wave pops 2–3 neighbors, skips secret and plays the sound spot',()=>{
  const events=[]
  const g=trial(0,e=>events.push(e))
  const i=g.star, c=g.cells[i], secret=g.secret
  g.down(500,c.x,c.y,1)
  g.update(750)
  assert.ok([2,3].includes(g.pending.size))
  for(const j of g.pending.keys()) assert.ok(g.neighbors(i).includes(j))
  assert.ok(!g.pending.has(secret))
  g.spot=[...g.pending.keys()][0]
  g.update(1150)
  assert.ok(events.includes('toy'))
  assert.equal(g.moves,1)
  assert.ok(!g.isFlat(secret))
  assert.ok([3,4].includes(g.count))
})

test('secret is removed at 6, 8 and 11 left, including on a wave',()=>{
  for(const [level,left] of [6,8,11].entries()) {
    const g=trial(level)
    for(const c of g.cells) {
      if(g.cells.length-g.count===left) break
      if(c.i!==g.secret && c.i!==g.star) g.pop(c.i,500)
    }
    assert.equal(g.secret,-1)
    g.update(6000)
    assert.equal(g.secret,-1)
  }
})

test('manual secret clears once, unlocks all seven toys, saves across sessions, cycles materials',()=>{
  let data
  const store={getItem:()=>data,setItem:(_,s)=>{data=s}}
  const g=new Cascade(tuning,undefined,store)
  for(let k=0;k<7;k++){
    g.sheet(0)
    g.update(900)
    assert.equal(g.cells.length,[30,42,56][k%3])
    assert.equal(g.material,Math.floor(k/3))
    const c=g.cells[g.secret]
    g.down(910,c.x,c.y,1)
    g.update(1150)
    g.update(2500)
    assert.ok(g.complete)
    assert.equal(g.moves,1)
    assert.equal(g.best[g.cells.length],1)
    assert.equal(g.count,g.cells.length)
    assert.equal(g.found.size,k+1)
  }
  assert.equal(new Cascade(tuning,undefined,store).found.size,7)
  assert.deepEqual(new Cascade(tuning,undefined,store).best,{30:1,42:1,56:1})
})

test('early release, rubbing and extra taps cost nothing after the ninth cover opens',()=>{
  for(const level of [0,1,2]){
    const events=[]
    const g=trial(level,(e,n)=>{if(e==='prize') events.push(n)})
    assert.ok(g.cover.includes(g.star))
    assert.equal(g.chestLabel(410),'')
    g.star=g.secret=-1
    g.moveAt=Infinity
    const c=g.cells[g.center]
    g.down(450,c.x,c.y,1)
    g.up(480,1)
    g.update(800)
    assert.equal(g.moves,0)
    const press=(i,t)=>{
      const a=g.cells[i]
      g.down(t,a.x,a.y,1)
      g.update(t+250)
      g.up(t+260,1)
    }
    press(g.center,900)
    press(g.center,1300)
    assert.equal(g.moves,1)
    g.cover.slice(1).forEach((i,k)=>press(i,1800+400*k))
    assert.equal(g.moves,9)
    assert.equal(g.best[g.cells.length],9)
    assert.equal(g.chestLabel(g.arrival-1),'')
    assert.equal(g.chestLabel(g.arrival),'1/7')
    press(g.cells.find(a=>!g.isFlat(a.i)).i,g.arrival+10)
    assert.equal(g.moves,9)
    assert.deepEqual(events,[0])
    assert.equal(g.complete,false)
    g.sheet(g.arrival+500)
    assert.equal(g.level,level+1)
    assert.equal(g.moves,0)
  }
})

test('only a pop inside the gift reveals its shadow, and refill hides it again',()=>{
  for(const level of [0,1,2]){
    const g=trial(level)
    g.star=g.secret=-1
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
    assert.equal(g.openedCover,1)
    assert.equal(g.claimAt,-Infinity)
    g.sheet(1000)
    assert.equal(g.openedCover,0)
  }
})

test('the last cover plays only the prize sound when it is also the note spot',()=>{
  const events=[]
  const g=trial(0,event=>events.push(event))
  g.star=g.secret=-1
  g.spot=g.cover[8]
  for(const i of g.cover.slice(0,8)) g.pop(i,500)
  assert.equal(g.claimAt,-Infinity)
  assert.ok(!events.includes('prize'))
  g.pop(g.spot,800)
  assert.equal(g.claimAt,800)
  assert.deepEqual(events.filter(e=>e==='prize'||e==='toy'),['prize'])
})

test('refill inflates whole rows from the bottom before gold appears',()=>{
  for (const level of [0,1,2]){
    const g=trial(level)
    g.sheet(1000)
    assert.equal(g.refillDelay(g.rows-1),0)
    for(let row=1;row<g.rows;row++)
      assert.equal(g.refillDelay(row-1)-g.refillDelay(row),80)
    const end=1000+g.refillDelay(0)+tuning.motion.inflateMs
    g.update(end-1)
    assert.equal(g.star,-1)
    g.update(end)
    assert.ok(g.star>=0)
    assert.equal(g.moves,0)
  }
})

test('last pocket takes one extra beat and refill cancels queued wave',()=>{
  const g=trial(), c=g.cells[g.star]
  g.down(500,c.x,c.y,1)
  g.update(800)
  g.sheet(825)
  g.update(1400)
  assert.equal(g.count,0)
  for(let i=0;i<29;i++) g.pop(i,1450)
  const last=g.cells[29]
  g.down(1500,last.x,last.y,2)
  g.update(1500+tuning.pressMs)
  assert.equal(g.count,29)
  g.update(1700+tuning.pressMs)
  assert.equal(g.count,30)
})
