const { createCanvas, loadImage } = require('../../popspell-animatic/node_modules/@napi-rs/canvas'),
  fs = require('fs')
const c = createCanvas(5 * 252, 448 * 2),
  g = c.getContext('2d')
async function run() {
  let i = 0
  for (let n of [1.4, 2.35, 3.95, 4.86, 6.72, 8.49, 10.1, 11.57, 13.76, 15.6]) {
    g.drawImage(await loadImage('qa/' + n + '.jpg'), (i % 5) * 252, Math.floor(i / 5) * 448, 252, 448)
    i++
  }
  fs.writeFileSync('qa/frames.jpg', c.toBuffer('image/jpeg', 93))
}
run()
