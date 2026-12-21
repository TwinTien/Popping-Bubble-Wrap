import { clamp } from './game.js'

// All distances on the sheet are in radii. The sealed rim stays at z = 0.
// Use the same sampled surface for the overhead view and the tilted monitor.
export function surfacePose(shape, cfg, t) {
  const { dx, dy, depth, tension } = shape
  const reach = Math.max(73, Math.hypot(dx, dy) / 0.86)
  const strain = clamp((tension - cfg.strainStart) / (1 - cfg.strainStart))
  const tremor = strain * Math.sin(t * cfg.quiverHz * Math.PI / 500)
  const radius = 0.48 + 0.29 * depth + tremor * 0.014
  return {
    x: dx / reach, y: dy / reach,
    width: 1 / (radius * radius),
    press: cfg.indent * depth + tremor * cfg.quiverDepth,
    lift: cfg.bulge * depth * (0.65 + 0.35 * tension),
    strain, depth,
  }
}

// The contact has a round floor and a soft shoulder. Air displaced under
// the finger lifts the opposite wall more than the wall next to the finger.
export function sampleHeight(pose, x, y, dome, fold) {
  const a = x - pose.x, b = y - pose.y
  const weight = Math.max(0, 1 - (a * a + b * b) * pose.width)
  const dent = weight * weight * (1.5 - 0.5 * weight)
  const away = 0.62 - 1.15 * (x * pose.x + y * pose.y)
  const bulge = pose.lift * (1 - weight) * (away + fold)
  return dome * (1 + bulge - pose.press * dent - 0.1 * pose.depth ** 2)
}

// Precompute a small environment map indexed by the screen-space normal.
// Reflected softboxes move with the actual slope on either side of the dent.
function material(type, oblique = false) {
  const rgb = new Uint8ClampedArray(256 * 256 * 3)
  const bell = (v) => Math.exp(-v * v)
  for (let i = 0; i < 65536; i++) {
    const nx = (i % 256 - 127.5) / 127.5, ny = ((i >> 8) - 127.5) / 127.5
    const a = 0.65 * nx + 0.76 * ny, b = 0.76 * nx - 0.65 * ny
    const key = a + 0.58 + 0.32 * b * b
    const strip = bell(key / (oblique ? 0.047 : 0.065)) * Math.exp(-((b / 0.31) ** 6))
    // The lower softbox reflects higher on the wall facing the angled camera.
    const fill = oblique
      ? 1.55 * bell((a - 0.27 + 0.28 * (b - 0.27) ** 2) / 0.071) * bell((b - 0.27) / 0.3)
      : bell((a - 0.59 + 0.27 * b * b) / 0.058) * bell(b / 0.37)
    const fleck = bell((nx - 0.58) / 0.038) * bell((ny + 0.36) / 0.14)
    const edge = clamp(nx * nx + ny * ny) ** 7
    const glaze = oblique ? 0.27 * bell((a - 0.26) / 0.23) * bell((b - 0.27) / 0.53) : 0
    const light = clamp(1.55 * strip + 0.96 * fill + 0.88 * fleck + glaze +
      0.32 * bell(key / 0.24) * bell(b / 0.5) + 0.45 * edge)
    const f = clamp(0.56 + 0.36 * ny + 0.22 * nx - 0.2 * edge)
    const base = type === 1 ? [0, 146 + 99 * f, 163 + 84 * f]
      : type === 2 ? [202 + 65 * f, 2 + 32 * f, 60 + 62 * f]
        : [171 + 52 * f, 174 + 52 * f, 187 + 52 * f]
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = base[c] + (255 - base[c]) * light
  }
  return rgb
}

export function createMembrane(cfg) {
  const size = 176, radius = size / 2 - 2
  const tilt = Math.sin(cfg.profileDegrees * Math.PI / 180)
  const up = Math.sqrt(1 - tilt * tilt)
  const maps = [0, 1, 2].map(type => material(type))
  const silverProfile = material(0, true)
  const dome = new Float32Array(size * size)
  const fold = new Float32Array(size * size)
  const height = new Float32Array(size * size)
  const coords = Float32Array.from({ length: size }, (_, i) => (i + 0.5 - size / 2) / radius)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = coords[i], y = coords[j], r2 = x * x + y * y
      const k = j * size + i
      dome[k] = cfg.membrane.height * Math.sqrt(Math.max(0, 1 - r2))
      const a = Math.atan2(y, x)
      fold[k] = r2 * (0.12 * Math.sin(9 * a + 4 * r2) + 0.06 * Math.sin(17 * a - 3 * r2)
        + 0.047 * Math.abs(Math.sin(23 * a + 7 * r2)))
    }
  }
  function layer() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    const image = ctx.createImageData(size, size)
    return { canvas, ctx, image, pixels: image.data }
  }
  const top = layer(), side = layer()
  function paint(out, k, map, nx, ny, shade, shine, transmission) {
    const index = 3 * (Math.round(127.5 + 127.5 * nx) + 256 * Math.round(127.5 + 127.5 * ny))
    const light = 255 * shine, mix = shade * (1 - shine)
    out[k] = map[index] * mix + light
    out[k + 1] = map[index + 1] * mix + light
    out[k + 2] = map[index + 2] * mix + light
    // Reflections stay bright while the underlying film shows through the clear areas.
    const reflection = Math.max(shine, clamp((map[index] - 220) / 35))
    out[k + 3] = 255 * (1 - transmission * (1 - reflection))
  }
  function draw(g, layer, x, y, r) {
    layer.ctx.putImageData(layer.image, 0, 0)
    const half = size * r / (2 * radius)
    g.drawImage(layer.canvas, x - half, y - half, 2 * half, 2 * half)
  }
  function solve(pose, type, monitor) {
    const map = maps[type]
    const sideMap = type === 0 ? silverProfile : map
    if (monitor) side.pixels.fill(0)
    for (let j = 1; j < size - 1; j++) {
      for (let i = 1; i < size - 1; i++) {
        const k = j * size + i
        if (dome[k]) height[k] = sampleHeight(pose, coords[i], coords[j], dome[k], fold[k])
      }
    }
    // Project columns from back to front so the near lip hides the bottom
    // of a deep indentation. Fill vertical gaps where the surface is steep.
    for (let i = 1; i < size - 1; i++) {
      let previous = -1
      // Fade transmission where the dome rises beyond the backing film.
      const back = size / 2 - radius * tilt * Math.sqrt(Math.max(0, 1 - coords[i] ** 2))
      for (let j = 1; j < size - 1; j++) {
        const k = j * size + i
        if (!dome[k]) continue
        const x = coords[i], y = coords[j]
        const dx = (height[k - 1] - height[k + 1]) * radius * 0.5
        const dy = (height[k - size] - height[k + size]) * radius * 0.5
        const nz = 1 / Math.sqrt(1 + dx * dx + dy * dy)
        const nx = dx * nz, ny = dy * nz
        const d2 = ((x - pose.x) ** 2 + (y - pose.y) ** 2) * pose.width
        const occlusion = Math.max(0, 1 - d2 * 1.75)
        const ridge = Math.max(0, 1 - Math.abs(d2 - 0.58) * 3.9)
        const rim = Math.max(0, 1 - Math.abs(x * x + y * y - 0.92) * 17)
        const contact = pose.depth * occlusion
        const shoulder = Math.max(0, 1 - Math.abs(d2 - 0.36) * 6)
        const shade = 1 + 0.042 * y - (type ? 0.47 * contact
          : 0.15 * contact + 0.2 * pose.depth * shoulder * (0.85 - 0.3 * ny))
        const shine = ridge * ridge * ((type ? 0.15 : 0.42) * pose.depth + 0.39 * pose.strain) + 0.43 * rim
        const transmission = type ? 0 : 0.72 - 0.4 * shoulder * pose.depth
        paint(top.pixels, k * 4, map, nx, ny, shade, shine, transmission)
        if (!monitor) continue
        const row = Math.floor(size / 2 + radius * (y * tilt - height[k] * up))
        const first = previous < 0 ? row : Math.min(previous + 1, row)
        for (let b = first; b <= row; b++) {
          paint(side.pixels, (b * size + i) * 4, sideMap, nx, ny * tilt - nz * up, shade, shine,
            transmission * (0.68 + 0.3 * contact) * clamp((b - back) / 10 + 0.2))
        }
        previous = row
      }
      // The last sample sits inside the circular seal. Extend it to the exact
      // footprint instead of leaving a sawtooth gap below the steep front wall.
      if (monitor && previous >= 0) {
        const foot = Math.floor(size / 2 + radius * tilt * Math.sqrt(1 - coords[i] ** 2))
        const src = (previous * size + i) * 4
        for (let row = previous + 1; row <= foot; row++) {
          const k = (row * size + i) * 4
          const fade = 1 - (type ? 0.32 : 0.12) * (row - previous) / (foot - previous)
          for (let c = 0; c < 3; c++) side.pixels[k + c] = side.pixels[src + c] * fade
          side.pixels[k + 3] = 255
        }
      }
    }
  }
  return {
    solve,
    board: (g, x, y, r) => draw(g, top, x, y, r),
    monitor: (g, x, y, r) => draw(g, side, x, y, r),
  }
}
