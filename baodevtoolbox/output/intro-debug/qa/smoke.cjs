const { chromium } = require('../../unboxing-web-tools/node_modules/playwright-core')
const { pathToFileURL } = require('node:url'),
  path = require('node:path')
const assert = require('node:assert/strict')
async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const errors = [],
      requests = []
    for (const file of ['index.html', 'Bup-Bup-Intro-Debug.html']) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        offline: true,
      })
      page.setDefaultTimeout(5000)
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('request', (r) => {
        if (/^https?:/.test(r.url())) requests.push(r.url())
      })
      await page.goto(pathToFileURL(path.resolve(file)).href)
      await page.waitForSelector('#sleep:enabled')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.screenshot({ path: 'qa/phone.jpg' })
      assert(await page.evaluate(() => document.querySelector('audio').paused))
      const area = await page.locator('#view').boundingBox()
      await page.touchscreen.tap(area.x + area.width / 2, area.y + area.height * 0.28)
      await page.waitForFunction(() => toneContext?.state === 'running' && roomLevel?.gain.value > 0.85)
      const drift = await page.evaluate(async () => {
        const samples = []
        for (let i = 0; i < 24; i++) {
          await new Promise(requestAnimationFrame)
          samples.push(Math.abs(clock - toneContext.currentTime - loopOffset))
        }
        return samples.sort((a, b) => a - b)[12]
      })
      console.log('Median audio clock drift (ms)', Math.round(drift * 1000))
      assert(drift < 0.05)
      await page.tap('#speaker')
      await page.waitForFunction(() => roomLevel.gain.value < 0.02)
      assert(await page.evaluate(() => document.querySelector('audio').muted))
      await page.tap('#mute')
      await page.waitForFunction(() => roomLevel.gain.value > 0.8)
      await page.tap('#sleep')
      await page.waitForFunction(() => document.querySelector('audio').currentTime > 0.24)
      await page.waitForFunction(() => roomLevel.gain.value < 0.03)
      await page.tap('#play')
      assert(await page.evaluate(() => document.querySelector('audio').paused))
      await page.tap('#compact')
      await page.locator('#chapters button').nth(2).tap()
      assert.equal(await page.locator('canvas').getAttribute('data-phase'), '2')
      await page.tap('#reset')
      await page.selectOption('#speed', '2')
      await page.evaluate(() => {
        window.readyCount = 0
        document.addEventListener('intro:ready', () => window.readyCount++)
      })
      await page.tap('#sleep')
      await page.waitForFunction(() => window.readyCount === 1, null, { timeout: 15000 })
      await page.waitForTimeout(150)
      const rect = await page.locator('#view').boundingBox()
      await page.touchscreen.tap(rect.x + rect.width * 0.5, rect.y + rect.height * 0.46)
      assert.equal(await page.evaluate(() => popped.size), 1)
      await page.touchscreen.tap(rect.x + rect.width * 0.5, rect.y + rect.height * 0.945)
      assert.equal(await page.evaluate(() => popped.size), 0)
      for (let [u, v] of [
        [150, 423],
        [416, 731],
        [416, 423],
        [150, 731],
      ]) {
        await page.touchscreen.tap(rect.x + (rect.width * u) / 566, rect.y + (rect.height * v) / 1006)
      }
      assert.equal(await page.evaluate(() => popped.size), 4)
      await page.tap('#play')
      await page.waitForFunction(() => !document.querySelector('audio').paused)
      assert.equal(await page.evaluate(() => popped.size), 0)
      await page.tap('#reset')
      await page.tap('#gear')
      await page.tap('#clean')
      await page.tap('#show')
      assert(await page.locator('#sleep').isVisible())
      console.log(
        file,
        'ok',
        await page.evaluate(() => [
          document.querySelector('audio').duration,
          document.body.scrollHeight,
          innerHeight,
        ]),
      )
      await page.close()
    }
    assert.deepEqual(requests, [])
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
