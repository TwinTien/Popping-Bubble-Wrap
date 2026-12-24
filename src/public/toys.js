// Atlas rectangles in collection order. Square canvases keep the silhouette,
// prize, shelf and postcard on the same center without stretching the art.
const toyFrames = [
  [22, 56, 299, 338],
  [328, 70, 369, 333],
  [698, 107, 401, 261],
  [1101, 80, 411, 317],
  [74, 459, 397, 477],
  [506, 408, 500, 557],
  [1051, 428, 323, 497],
]

export function toyArt(atlas) {
  return toyFrames.map(([x, y, w, h]) => {
    const sprite = document.createElement('canvas')
    const side = Math.max(w, h)
    sprite.width = sprite.height = side
    sprite.getContext('2d').drawImage(atlas, x, y, w, h,
      Math.floor((side-w)/2), Math.floor((side-h)/2), w, h)
    return sprite
  })
}

export const toyLines = [
  'Quạc quạc! Đến giờ tắm rồi!',
  'A lô, mẹ nghe đây!',
  'Bóp một cái, cả nhà cùng cười!',
  'Con đàn cho mẹ nghe nhé!',
  'Cả nhà cười nào!',
  'Ôm tớ ngủ nhé!',
  'Đến lượt con chơi rồi!',
]

export function drawToy(ctx, img, id, age, reduced) {
  if (reduced || age < 0 || age >= 1150) {
    ctx.drawImage(img, -50, -50, 100, 100)
    return
  }
  const u = age / 1150
  const pulse = Math.sin(Math.PI * u)
  const swing = cycles => pulse * Math.sin(cycles * 2 * Math.PI * u)
  ctx.save()
  switch (id) {
    case 0: // Bob on the water.
      ctx.translate(0, -8 * pulse)
      ctx.rotate(.15 * swing(2))
      break
    case 1: // Ring.
      ctx.rotate(.09 * swing(8))
      break
    case 2: // Squeeze the bulb.
      ctx.scale(1 - .16 * Math.abs(swing(1)), 1 + .06 * pulse)
      break
    case 3:
      ctx.translate(0, -6 * Math.abs(swing(2)))
      break
    case 4: {
      const zoom = 1 + .09 * pulse
      ctx.scale(zoom, zoom)
      break
    }
    case 5:
      ctx.rotate(.14 * swing(1))
      break
    case 6: // Shake around the handle.
      ctx.translate(0, 26)
      ctx.rotate(.23 * swing(5))
      ctx.translate(0, -26)
      break
  }
  ctx.drawImage(img, -50, -50, 100, 100)
  ctx.restore()
}
