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
function hold(g, t, cell, id = 1) {
  const { x, y } = cells[cell]
  g.down(t, x, y, id)
  g.up(t + cfg.pressMs, id)
  return t + cfg.pressMs
}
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
