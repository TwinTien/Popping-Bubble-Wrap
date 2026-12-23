const { chromium } = require('../../unboxing-web-tools/node_modules/playwright-core')
const { pathToFileURL } = require('node:url'),
  path = require('node:path'),
  fs = require('node:fs')
async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 444, height: 886 }, offline: true })
    page.on('pageerror', (e) => console.error(e.message))
    await page.goto(pathToFileURL(path.resolve('Bup-Bup-Intro-Debug.html')).href)
    await page.waitForSelector('#sleep:enabled')
    const data = await page.evaluate(() => {
      const m = createCanvas(1332, 1578),
        ctx = m.getContext('2d')
      const zoom = createCanvas(1400, 870),
        z = zoom.getContext('2d')
      for (let [i, s] of [0.21, 2.61, 3.83, 7.1, 8.14, 10.81].entries()) {
        frame(0, s)
        let x = i % 3,
          y = Math.floor(i / 3)
        ctx.drawImage(master, x * 444, y * 789, 444, 789)
        z.drawImage(master, 360, 869, 219, 166, (i % 4) * 350, 0, 350, 265)
        if (i === 2 || i === 4 || i === 5)
          z.drawImage(master, 506, 526, 394, 359, { 2: 0, 4: 1, 5: 2 }[i] * 467, 273, 467, 425)
      }
      for (let i = 0; i < 4; i++) {
        frame(0, 1.41 + i * 0.3)
        z.drawImage(master, 144, 472, 339, 205, 350 * i, 695, 350, 175)
      }
      return [m, zoom].map((c) => c.toDataURL('image/jpeg', 0.97).split(',')[1])
    })
    for (let i = 0; i < 2; i++)
      fs.writeFileSync(['qa/beats.jpg', 'qa/detail.jpg'][i], Buffer.from(data[i], 'base64'))
    if (process.argv.includes('--timing')) {
      const stats = await page.evaluate(async () => {
        const times = [],
          draw = [],
          s = performance.now()
        let a = s
        while (performance.now() - s < 4800) {
          const b = await new Promise((resolve) => requestAnimationFrame(resolve))
          if (b - a > 0) times.push(b - a)
          a = b
        }
        for (let i = 0; i < 40; i++) {
          const b = performance.now()
          frame(0, i * 0.31)
          draw.push(performance.now() - b)
        }
        return {
          fps: (times.length * 1000) / (a - s),
          p95: times.sort((x, y) => x - y)[Math.floor(times.length * 0.95)],
          draw: draw.reduce((a, b) => a + b) / draw.length,
        }
      })
      console.log(stats)
    }
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
