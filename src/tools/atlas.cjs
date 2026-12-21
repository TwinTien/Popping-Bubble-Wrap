// Offline, deterministic material bake for the film. The game only decodes one WebP.
const { writeFileSync } = require('node:fs')
const { join } = require('node:path')
const { profileDegrees } = require('../public/tuning.json')
const { createCanvas } = require('../../baodevtoolbox/output/popspell-animatic/node_modules/@napi-rs/canvas')
const { sin, cos, abs, exp, min, max, atan2, hypot, sqrt, round } = Math
const size = 240,
  stride = size + 2,
  half = size / 2
const clamp = (x) => max(0, min(1, x))
const mix = (a, b, k) => a + (b - a) * k
const bell = (x) => exp(-x * x)
function fade(x) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

// Bake the overall compression. The local indentation follows the live pointer.
function membrane(frame, seed, side) {
  const force = clamp(frame / 10)
  const air = frame < 12 ? 1 : frame === 12 ? 0.54 : frame === 13 ? 0.19 : 0
  const dent = force * air
  const flat = 1 - air
  const recoil = frame >= 12 && frame < 17 ? sin((frame - 12) * 1.6) * 0.044 : 0
  // Offset, unequal creases keep the collapsed film from forming a radial pinwheel.
  const ridges = Array.from({ length: 8 }, (_, i) => {
    const angle = i * 0.7854 + seed + 0.29 * sin(i * 13.2 + seed)
    return {
      u: cos(angle),
      v: sin(angle),
      width: 0.079 + 0.045 * cos(i * 1.5 + seed),
      weight: 0.057 + 0.02 * sin(i * 17 + seed),
    }
  })
  const heights = new Float32Array(stride * stride)
  const radii = new Float32Array(heights.length)
  for (let j = 0; j < stride; j++)
    for (let i = 0; i < stride; i++) {
      const x = (i - half - 0.5) / half,
        y = (j - half - 0.5) / half
      const a = atan2(y, x),
        d = hypot(x, y)
      const ripple = sin(a * 7 + seed) * 0.005 + sin(a * 13 + seed * 3) * 0.0024 + sin(a * 4 + seed) * 0.003
      const r = d / (0.933 + ripple)
      const p = j * stride + i
      radii[p] = r
      const edge = fade((r - 0.72) / 0.33)
      const seal = min(1 - abs(x), 1 - abs(y))
      const warp = sin(11 * x + 3 * y + seed) + 0.6 * cos(8 * y - 4 * x + seed) + 0.35 * sin(20 * y + 14 * x)
      const skirt =
        0.013 * abs(sin(32 * d + 4 * warp + seed)) +
        0.011 * abs(sin(16 * a + 2 * warp + seed)) +
        0.004 * sin(61 * x + 42 * y + warp * 3) +
        0.008 * warp
      const pleat = sin(a * 7 + seed + 1.2 * cos(3 * a + seed) + r * 1.2 + 0.42 * warp)
      let folds = 0
      if (flat && r < 1) {
        const X = x + 0.16 * sin(seed) + 0.018 * warp,
          Y = y + 0.13 * cos(2 * seed) + 0.022 * sin(6 * x + seed)
        for (const ridge of ridges) {
          const length = X * ridge.u + Y * ridge.v
          if (length <= 0) continue
          const dist = abs(X * ridge.v - Y * ridge.u + 0.035 * sin(6 * length + seed))
          folds += ridge.weight * fade(length / 0.38) * max(0, 1 - dist / (ridge.width + 0.09 * length))
        }
        folds += 0.026 * abs(sin(6 * x + 5 * y + warp * 0.74)) + 0.014 * abs(sin(11 * x - 4 * y + warp * 1.3))
      }
      const bubble = 0.893 * sqrt(max(0, 1 - r * r))
      const height = air * bubble * (1 - 0.54 * force)
      const pinch = dent * (0.012 * abs(pleat) + 0.002 * sin(24 * a + warp)) * r ** 3
      const collapse = flat * (0.022 + folds * min(1, r * 3.1) + recoil * sin(17 * r + 5 * a))
      const film =
        (side ? 0.16 : 1) * (1 - 0.88 * flat) * edge * (skirt + 0.008 * bell((seal - 0.022) / 0.012)) +
        0.002 * warp
      heights[p] = film + fade((1 - r) / 0.065) * (height + pinch + collapse)
    }
  return { heights, radii, air, dent }
}

// Broad panels in the reflected environment make a long curved highlight.
// The small warm bounce and irregular rings come from the inner surface of the film.
function shade(x, y, r, nx, ny, nz, air, dent, type, seed, side) {
  const a = atan2(y, x),
    d = hypot(x, y)
  const phase = sin(5 * a + seed) + 0.42 * sin(19 * a + 2 * seed) + 0.27 * sin(39 * a + seed)
  const u = nx * 0.66 + ny * 0.751,
    v = nx * 0.751 - ny * 0.66
  const key = u + 0.552 + 0.36 * v * v + 0.035 * sin(seed)
  const panel = bell(key / 0.078) * bell((v - 0.03) / 0.292)
  const window = fade((1 - (key / 0.069) ** 2 - ((v - 0.03) / (0.279 + 0.038 * sin(seed * 4))) ** 4) * 3)
  const bounce = u - 0.594 + 0.38 * v * v
  const lower = bell(bounce / 0.092) * bell((v - 0.028) / 0.295)
  const strip = fade((1 - (bounce / 0.048) ** 2 - (v / 0.247) ** 4) * 2)
  const glint = bell((nx - 0.535) / 0.03) * bell((ny + 0.373) / 0.15)
  const broad = bell((u + 0.5) / 0.26) * bell((v - 0.06) / 0.51)
  const rim = bell((r - 0.895 + phase * 0.008) / 0.021)
  const ring = bell((r - 0.954 + phase * 0.006) / 0.011)
  const bright = clamp(0.45 + 0.46 * sin(2 * a - 0.25) + 0.18 * phase)
  const edgeLight =
    (side ? 0.29 : 1) *
    air *
    (rim * (0.1 + bright * 0.56) + ring * (0.38 + 0.52 * bright) + 0.23 * bell((r - 0.855) / 0.057) * bright)
  const film = fade((r - 0.94) / 0.08)
  const seal = min(1 - abs(x), 1 - abs(y))
  const seam = bell((seal - 0.017 - 0.004 * sin(29 * (x + y))) / 0.009)
  const depth = bell((r - 0.993) / 0.043)
  const crinkle = 1 - air + air * film * (side ? 0.18 : 1)
  const grav = clamp(0.48 + 0.55 * (nx + ny))
  const sharp = bell((u + 0.37) / 0.093) + 0.75 * bell((v + 0.55) / 0.065) + 0.56 * bell((u - 0.53) / 0.1)
  const flatShine = crinkle * (0.53 * sharp + 0.17 * grav + 0.45 * bell((nz - 0.62) / 0.085))
  const spec =
    (window * 0.93 + 0.6 * panel + 0.92 * strip + 0.51 * lower + 0.71 * glint + 0.22 * broad) *
      (1 - 0.63 * crinkle) +
    edgeLight +
    flatShine +
    film * seam * 0.57 +
    0.11 * bell((nz - 0.36) / 0.06)
  const shade =
    -0.1 * depth +
    0.16 * film * seam -
    0.09 * bell((r - 0.805) / 0.12) +
    0.039 * sin(2 * a + seed) * d +
    0.034 * cos(x * 7 - y * 3 + seed) -
    0.025 * dent
  const hue = 0.5 + 0.5 * sin(4 * x + 5 * y + seed)
  const shimmer = air * bell((r - 0.72) / 0.22) * clamp(0.5 + nx + 0.43 * ny)
  const warpFilm = sin(9 * x + 6 * y + seed) + 0.64 * cos(8 * x - 9 * y)
  const silver =
    198 +
    shade * 174 +
    14 * u +
    15 * hue +
    shimmer * 14 +
    film * (2 + 17 * warpFilm) -
    8 * bell((r - 0.76) / 0.18)
  const dentShade = 141 + 26 * grav + 14 * r + 43 * u + 8 * warpFilm + 15 * nz
  const white = mix(dentShade, silver, air)
  const tint = type ? air * (side ? 1 : fade((1.013 - r) / 0.079)) : 0
  const caustic = side
    ? clamp(0.59 + 0.44 * ny + 0.18 * nx + 0.23 * shimmer + shade * 0.73)
    : clamp(0.36 + 0.48 * u + 0.26 * ny + 0.12 * sin(3 * a) * d + 0.42 * shimmer + shade * 2)
  const cool = type === 1
  const baseR = mix(white - 13 + 6 * hue, cool ? 3 + 9 * caustic : 222 + 46 * caustic, tint)
  const baseG = mix(white - 2, cool ? 157 + 92 * caustic : 2 + 47 * caustic, tint)
  const baseB = mix(white + 14 - 6 * hue, cool ? 168 + 86 * caustic : 65 + 55 * caustic, tint)
  const light = clamp(spec * (1 - 0.2 * (1 - air)))
  const warm = lower * 20 + shimmer * 14
  return [mix(baseR, 255, light) + warm, mix(baseG, 255, light) + shimmer * 10, mix(baseB, 255, light)]
}

function tile(ctx, frame, type, side, seed) {
  const { heights: h, radii, air, dent } = membrane(frame, seed, side)
  const image = ctx.createImageData(size, size),
    out = image.data
  // Keep the projected rim inside the tile.
  const view = side ? sin(profileDegrees * Math.PI / 180) : 1,
    up = sqrt(1 - view * view)
  for (let i = 1; i <= size; i++) {
    let last = null
    for (let j = 1; j <= size; j++) {
      const p = j * stride + i,
        x = (i - half - 0.5) / half,
        y = (j - half - 0.5) / half
      const r = radii[p]
      if (side && r > 1) continue
      const dx = ((h[p - 1] - h[p + 1]) * half) / 2,
        dy = ((h[p - stride] - h[p + stride]) * half) / 2
      const z = 1 / hypot(dx, dy, 1),
        nx = z * dx,
        ny = z * dy
      const rgb = shade(
        x,
        y,
        r,
        nx,
        ny * view - z * up,
        max(0, z * view + ny * up),
        air,
        dent,
        type,
        seed,
        side,
      )
      const row = side ? round(136 + half * (y * view - h[p] * up)) : j - 1
      if (!side) {
        const k = ((j - 1) * size + i - 1) * 4
        out[k] = rgb[0]
        out[k + 1] = rgb[1]
        out[k + 2] = rgb[2]
        out[k + 3] = type || frame ? 255 * fade((1.035 - r) / 0.031) : 255
      } else {
        // Scan the profile from back to front so the near edge occludes the dent.
        if (last)
          for (let b = min(row, last.row); b <= max(row, last.row); b++) {
            const k = (b * size + i - 1) * 4,
              ratio = row === last.row ? 1 : (b - last.row) / (row - last.row)
            for (let channel = 0; channel < 3; channel++)
              out[k + channel] = mix(last.rgb[channel], rgb[channel], ratio)
            out[k + 3] = 255
          }
        last = { row, rgb }
      }
    }
  }
  return image
}
// For each material the two views share rows, with six frames per camera per row.
const atlas = createCanvas(12 * size, 9 * size)
const ctx = atlas.getContext('2d')
for (let type = 0; type < 3; type++) {
  for (let frame = 0; frame < 18; frame++) {
    const x = (frame % 6) * size
    const y = (type * 3 + Math.floor(frame / 6)) * size
    // The intact and fully flattened top views use wrap.png.
    if (frame > 0 && frame < 14) ctx.putImageData(tile(ctx, frame, type, false, 0.43), x, y)
    ctx.putImageData(tile(ctx, frame, type, true, 0.43), x + 6 * size, y)
  }
}
writeFileSync(join(__dirname, '../public/assets/domes.webp'), atlas.toBuffer('image/webp', 92))
