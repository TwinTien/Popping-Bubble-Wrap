export class Sound {
  constructor(cfg) {
    this.cfg = cfg
    this.muted = false
    this.clips = {}
    this.buffers = {}
  }
  async prepare(asset) {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return
    const ctx = (this.ctx = new Context({ latencyHint: 'interactive' }))
    this.out = ctx.createGain()
    this.out.gain.value = this.cfg.volume
    this.out.connect(ctx.destination)
    await Promise.all(
      ['blue', 'red', 'red2'].map(async (name) => {
        const raw = await (await fetch(asset(name + '.wav'))).arrayBuffer()
        this.clips[name] = await ctx.decodeAudioData(raw)
      }),
    )
    // Original plastic Foley, precomputed to avoid audio work during the roll.
    for (let i = 0; i < 6; i++) {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.21), ctx.sampleRate)
      const samples = buf.getChannelData(0)
      let prev = 0
      for (let j = 0; j < samples.length; j++) {
        const x = j / ctx.sampleRate,
          n = Math.random() * 2 - 1
        const tone = Math.sin(6.283 * (0.88 + 0.05 * i) * (161 * x + 1.7 * (1 - Math.exp(-340 * x))))
        samples[j] =
          i === 5
            ? (n - prev) * 0.16 * (0.72 + 0.28 * Math.sin(x * 409)) * Math.sin(15 * x) ** 2
            : 0.31 * (n - prev) * Math.exp(-x * 310) +
              0.59 * tone * Math.exp(-x * 64) +
              0.23 * n * Math.exp(-x * 53) +
              0.18 * Math.sin(x * 2582) * Math.exp(-x * 38)
        prev = n
      }
      this.buffers[i] = buf
    }
  }
  unlock() {
    this.ctx?.resume().catch(() => {})
  }
  mute() {
    this.muted = !this.muted
    if (this.out) this.out.gain.value = this.muted ? 0 : this.cfg.volume
  }
  sample(buf, gain, rate = 1, offset = 0) {
    if (!buf) return
    const s = this.ctx.createBufferSource(),
      v = this.ctx.createGain()
    s.buffer = buf
    s.playbackRate.value = rate
    v.gain.value = gain
    s.connect(v).connect(this.out)
    s.start(0, offset)
  }
  chime(hz, gain = 0.15, duration = 0.35, delay = 0, end = hz) {
    const ctx = this.ctx,
      t = ctx.currentTime + delay
    const s = ctx.createOscillator(),
      v = ctx.createGain()
    s.frequency.setValueAtTime(hz, t)
    s.frequency.exponentialRampToValueAtTime(end, t + duration * 0.65)
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(gain, t + 0.006)
    v.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    s.connect(v).connect(this.out)
    s.start(t)
    s.stop(t + duration)
  }
  play(event, n, strong) {
    if (!this.ctx || this.muted) return
    const melody = (notes, delay) => notes.forEach((h, i) => this.chime(h, 0.16, 0.65, i * delay))
    switch (event) {
      case 'start':
        melody([523, 659, 784], 0.09)
        break
      case 'turn':
        melody([523, 784], 0.13)
        break
      case 'voice': {
        const key = n === 3 && this.cfg.colors[n] === 'red' ? 'red2' : this.cfg.colors[n]
        this.sample(
          this.clips[key],
          key === 'blue' ? 2.15 : 1.16,
          1.13,
          { blue: 0.118, red: 0.074, red2: 0.063 }[key],
        )
        break
      }
      case 'press':
        this.chime(198, 0.09, 0.22, 0, 504)
        break
      case 'retry':
        this.sample(this.buffers[2], 1.1, 0.87)
        this.chime(333, 0.13, 0.32, 0.04, 169)
        this.chime(390, 0.12, 0.14, 0.22, 830)
        this.chime(270, 0.1, 0.17, 0.41, 590)
        break
      case 'squeezePop':
        this.sample(this.buffers[Math.floor(Math.random() * 5)], 1.12)
        break
      case 'pop':
        this.sample(this.buffers[Math.floor(Math.random() * 5)], strong ? 1.18 : 0.62)
        if (strong) this.chime(1046, 0.13, 0.29, 0.03)
        break
      case 'crinkle':
        this.sample(this.buffers[5], 0.48, 0.95 + Math.random() * 0.4)
        break
      case 'clear':
        melody([659, 784, 1046], 0.1)
        break
      case 'win':
        melody([392, 523, 659, 784, 1046, 1318, 1568], 0.082)
        this.chime(620, 0.28, 0.24, 0.62, 1400)
        this.chime(1220, 0.22, 0.3, 0.73, 580)
        break
    }
  }
}
