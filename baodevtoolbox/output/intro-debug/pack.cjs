// Office: package for file:// and transfer without a server. No runtime imports.
const fs = require('node:fs')
let page = fs.readFileSync('index.html', 'utf8')
for (let file of [
  'art.js',
  'parcel.js',
  'night.js',
  'studio-night.js',
  'sequence.js',
  'room-tone.js',
  'player.js',
]) {
  page = page.replace(
    '<script src="' + file + '"></script>',
    () => '<script>\n' + fs.readFileSync(file, 'utf8') + '\n</script>',
  )
}
for (let file of [
  'skyline.png',
  'nod-v2.png',
  'skyline-asleep.png',
  'crossing.png',
  'menu.png',
  'river.png',
  'closed-ref.png',
  'open-ref.png',
  'lullaby.mp3',
]) {
  const path = 'assets/' + file
  let data =
    'data:' +
    (file.endsWith('mp3') ? 'audio/mpeg' : 'image/png') +
    ';base64,' +
    fs.readFileSync(path).toString('base64')
  page = page.replaceAll(path, data)
}
fs.writeFileSync('Bup-Bup-Intro-Debug.html', page)
