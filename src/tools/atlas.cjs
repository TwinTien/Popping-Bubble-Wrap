// One-off export from the approved project's procedural membrane renderer.
const { surface } = require('../../baodevtoolbox/output/unboxing-animatic/domes.cjs')
const { createCanvas } = require('../../baodevtoolbox/output/popspell-animatic/node_modules/@napi-rs/canvas')
const atlas = createCanvas(6 * 240, 15 * 240)
const ctx = atlas.getContext('2d')
ctx.imageSmoothingQuality = 'high'
for (let row = 0; row < 5; row++) {
  for (let frame = 0; frame < 18; frame++) {
    const side = row >= 3
    const { c, R, Y } = surface(frame, side ? row - 2 : row, side)
    const x = (frame % 6) * 240 + 120,
      y = (row * 3 + Math.floor(frame / 6)) * 240 + (side ? 155 : 120)
    const size = 112 / R
    ctx.drawImage(c, x - (R + 5) * size, y - Y * size, c.width * size, c.height * size)
  }
}
require('node:fs').writeFileSync(__dirname + '/../public/assets/domes.webp', atlas.toBuffer('image/webp', 91))
