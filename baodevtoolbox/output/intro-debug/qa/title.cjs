const { chromium } = require('../../unboxing-web-tools/node_modules/playwright-core')
const { pathToFileURL } = require('node:url'),
  path = require('node:path')
const assert = require('node:assert/strict')
async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    let errors = []
    let page = await browser.newPage({ viewport: { width: 1200, height: 854 }, offline: true })
    page.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 120))
    })
    page.setDefaultTimeout(5500)
    await page.goto(pathToFileURL(path.resolve('Bup-Bup-Intro-Debug.html')).href)
    await page.waitForSelector('#sleep:enabled')
    await page.screenshot({ path: 'qa/start.jpg', quality: 91 })
    for (let n of [0,1.42,2.22,4.49]) {
      await page.locator('#seek').evaluate((el, v) => {
        el.value = v
        el.dispatchEvent(new Event('input'))
      }, n)
      await page.locator('#film').screenshot({ path: 'qa/' + n + '.jpg' })
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
