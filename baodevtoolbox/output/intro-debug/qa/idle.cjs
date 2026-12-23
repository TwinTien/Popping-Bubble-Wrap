// Capture deterministic canvas samples in offline Chrome for motion review.
const { chromium } = require('../../unboxing-web-tools/node_modules/playwright-core')
const { pathToFileURL } = require('node:url'),
  path = require('node:path'),
  fs = require('node:fs')
const { spawn } = require('node:child_process'),
  { once } = require('node:events')
async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    let page = await browser.newPage({ viewport: { width: 390, height: 844 }, offline: true })
    if (process.argv.includes('--video'))
      await page.addInitScript(() => {
        window.requestAnimationFrame = (f) =>
          f.name === 'tick' ? 0 : setTimeout(() => f(performance.now()), 16)
      })
    page.on('pageerror', (e) => console.error(e.message))
    await page.goto(pathToFileURL(path.resolve('Bup-Bup-Intro-Debug.html')).href)
    await page.waitForSelector('#sleep:enabled', { state: 'attached' })
    const frames = await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 1120
      c.height = 720
      let ctx = c.getContext('2d')
      const keyTimes = [0, 0.31, 0.59, 1.6, 2.1, 3.3, 4.45, 4.98]
      for (let [i, clock] of keyTimes.entries()) {
        frame(0, clock)
        let x = (i % 4) * 280,
          y = Math.floor(i / 4) * 360
        ctx.drawImage(master, 334, 874, 252, 180, x, y, 280, 200)
        ctx.drawImage(master, 146, 450, 340, 195, x, y + 200, 280, 160)
      }
      return c.toDataURL('image/jpeg', 0.96)
    })
    fs.writeFileSync('qa/hands.jpg', Buffer.from(frames.split(',')[1], 'base64'))
    const scene = await page.evaluate(() => {
      frame(0, 1.39)
      return master.toDataURL('image/jpeg', 0.96)
    })
    fs.writeFileSync('qa/moon.jpg', Buffer.from(scene.split(',')[1], 'base64'))
    if (process.argv.includes('--video')) {
      const pcm = await page.evaluate(() => {
        const data = new Uint8Array(createRoomTone().buffer)
        let out = ''
        for (let i = 0; i < data.length; i += 8192)
          out += String.fromCharCode(...data.subarray(i, i + 8192))
        return btoa(out)
      })
      const toneFile = 'qa/room-loop.f32'
      fs.writeFileSync(toneFile, Buffer.from(pcm, 'base64'))
      const joined =
        '[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[room];[2:a]aresample=48000,aformat=channel_layouts=stereo[song];[room][song]concat=n=2:v=0:a=1[out]'
      if (process.argv.includes('--audio')) {
        const { execFileSync } = require('node:child_process')
        execFileSync('../popspell-animatic/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe', [
          '-v',
          'error',
          '-n',
          '-i',
          'Intro-v4.mp4',
          '-f',
          'f32le',
          '-ar',
          '24000',
          '-ac',
          '1',
          '-i',
          toneFile,
          '-i',
          'assets/lullaby.mp3',
          '-filter_complex',
          joined,
          '-map',
          '0:v',
          '-map',
          '[out]',
          '-c:v',
          'copy',
          '-c:a',
          'aac',
          '-b:a',
          '160k',
          '-movflags',
          '+faststart',
          'qa/remux-v4.mp4',
        ])
        fs.renameSync('qa/remux-v4.mp4', 'Intro-v4.mp4')
        fs.unlinkSync(toneFile)
        return
      }
      const ff = spawn(
        '../popspell-animatic/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
        [
          '-v',
          'error',
          '-n',
          '-f',
          'image2pipe',
          '-vcodec',
          'mjpeg',
          '-framerate',
          '60',
          '-i',
          '-',
          '-f',
          'f32le',
          '-ar',
          '24000',
          '-ac',
          '1',
          '-i',
          toneFile,
          '-i',
          'assets/lullaby.mp3',
          '-filter_complex',
          joined,
          '-map',
          '0:v',
          '-map',
          '[out]',
          '-vf',
          'scale=720:1280',
          '-c:v',
          'libx264',
          '-pix_fmt',
          'yuv420p',
          '-threads',
          '4',
          '-crf',
          '17',
          '-preset',
          'veryfast',
          '-c:a',
          'aac',
          '-b:a',
          '160k',
          '-movflags',
          '+faststart',
          'Intro-v4.mp4',
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      )
      for (let i = 0; i < 1656; i++) {
        let jpg = await page.evaluate((clock) => {
          frame(Math.min(15.6, Math.max(0, clock - 12)), clock)
          return master.toDataURL('image/jpeg', 0.93).split(',')[1]
        }, i / 60)
        if (!ff.stdin.write(Buffer.from(jpg, 'base64'))) await once(ff.stdin, 'drain')
      }
      ff.stdin.end()
      process.exitCode = (await once(ff, 'exit'))[0]
      fs.unlinkSync(toneFile)
    }
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
