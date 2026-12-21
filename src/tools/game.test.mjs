import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Game, cells } from '../public/game.js'
const cfg = JSON.parse(readFileSync(new URL('../public/tuning.json', import.meta.url)))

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
test('recall never expires before or between taps', () => {
  const { game, order, events } = setup()
  let t = game.advanceAt
  for (const cell of order) {
    game.update((t += 3600000))
    assert.equal(game.mode, 'play')
    tap(game, t, cell)
    game.update(t + cfg.pressMs)
  }
  assert.equal(game.mode, 'clear')
  assert.equal(events.filter((e) => e[0] === 'retry').length, 0)
})
test('rapid taps can overlap animations and repeated cells only pop once', () => {
  const { game, order, events } = setup()
  let t = game.advanceAt
  for (const cell of order) {
    tap(game, (t += 5), cell)
    tap(game, t + 2, cell)
    assert.ok(game.frame(cell, t + 3) > 0 && game.frame(cell, t + 3) < 12)
  }
  assert.equal(game.next, 5)
  assert.equal(game.count, 0)
  game.update(t + cfg.pressMs)
  assert.equal(game.count, 5)
  assert.equal(game.mode, 'clear')
  assert.equal(events.filter((e) => e[0] === 'pop').length, 5)
})
test('wrong order and manual review reset progress and preserve the layout', () => {
  const { game, order } = setup()
  let t = game.advanceAt
  tap(game, t, order[0])
  tap(game, (t += 340), order[3])
  assert.equal(game.mode, 'wrong')
  assert.equal(game.count, 1)
  game.update(t + cfg.retryMs)
  assert.equal(game.mode, 'guide')
  assert.equal(game.next, 0)
  assert.equal(game.count, 0)
  assert.deepEqual(
    game.seq.map((s) => s.cell),
    order,
  )
  while (game.mode === 'guide') game.update(game.advanceAt)
  tap(game, game.advanceAt, order[0])
  game.review(game.advanceAt + 850)
  assert.equal(game.mode, 'guide')
  assert.equal(game.next, 0)
  assert.deepEqual(
    game.seq.map((s) => s.cell),
    order,
  )
})
test('swipe after recall pops exactly 25 more, reveals a single reward and resets', () => {
  const { game: g, order, events } = setup()
  let t = g.advanceAt
  for (const cell of order) tap(g, (t += 400), cell)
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

test('free taps, holds and cancellation never change progress or skip a color', () => {
  const { game: g, order, events } = setup()
  const [a, b, c] = cells.filter((s) => !order.includes(s.i))
  let t = g.advanceAt
  g.down(t, a.x, a.y, 5)
  g.update((t += 2300))
  assert.equal(g.frame(a.i, t), 11)
  assert.equal(g.freePreview(t).cell, a.i)
  assert.equal(g.count, 0)
  g.up(t, 5)
  assert.equal(g.frame(a.i, t), 12)
  assert.equal(g.frame(a.i, t + 180), 17)
  tap(g, (t += 200), b.i)
  g.update((t += cfg.pressMs))
  assert.equal(g.frame(b.i, t), 12)
  g.down(t, c.x, c.y, 7)
  g.up((t += 50), 7, true)
  assert.equal(g.frame(c.i, t), 0)
  assert.equal(g.mode, 'play')
  assert.equal(g.next, 0)
  assert.equal(g.count, 0)
  tap(g, (t += 100), order[0])
  g.update((t += cfg.pressMs))
  assert.equal(g.freePreview(t), null)
  assert.equal(g.freePreview(t + cfg.showPopMs + 1), null)
  assert.equal(g.next, 1)
  assert.equal(g.count, 1)
  assert.equal(events.filter((e) => e[0] === 'squeezePop').length, 2)
  tap(g, (t += 200), order[2])
  assert.equal(g.mode, 'wrong')
})
test('every silver cell may pop without a win, and the roller never pops one twice', () => {
  const { game: g, order, events } = setup()
  let t = g.advanceAt
  for (const { i } of cells) if (!order.includes(i)) tap(g, (t += 20), i)
  g.update((t += 200))
  assert.equal(g.next, 0)
  assert.equal(g.count, 0)
  assert.equal(g.mode, 'play')
  for (const i of order) tap(g, (t += 210), i)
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
  tap(g, 0, 2)
  g.update(cfg.pressMs)
  g.update(400)
  assert.equal(g.frame(2, 400), 17)
  g.start(450)
  assert.equal(g.frame(2, 450), 0)
  const id = g.seq[0].cell
  tap(g, 500, id)
  g.update(500 + cfg.pressMs)
  g.update(750)
  assert.equal(g.frame(id, 750), 17)
  g.update(g.advanceAt)
  assert.equal(g.guide, 0)
  assert.equal(g.frame(id, g.shownAt), 0)
  assert.equal(g.freePreview(g.shownAt), null)
  while (g.mode === 'guide') g.update(g.advanceAt)
  tap(g, g.advanceAt, id)
  g.update(g.advanceAt + cfg.pressMs)
  assert.equal(g.next, 1)
  assert.equal(g.count, 1)
})
