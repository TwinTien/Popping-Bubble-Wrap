// Hold pulses follow actual progress, so cancelling a press cannot leave a queued ramp.
export function createHaptics(cfg, vibrate) {
  const levels = new Map()
  return (event, cell, progress) => {
    if (event === 'press') {
      levels.set(cell, 0)
      vibrate(cfg.touchMs)
    } else if (event === 'stretch' && levels.has(cell)) {
      const step = Math.min(cfg.holdMs.length, Math.floor(progress * (cfg.holdMs.length + 1)))
      if (step <= levels.get(cell)) return
      levels.set(cell, step)
      vibrate(cfg.holdMs[step - 1])
    } else if (event === 'release' || event === 'snap') {
      levels.delete(cell)
      if (event === 'snap') vibrate(cfg.popMs)
    } else if (event === 'crumple') vibrate(cfg.crumpleMs)
    else if (event === 'clear') vibrate(cfg.clearMs)
    else if (event === 'win') vibrate(cfg.winMs)
  }
}

export const backgroundMusic = 'intro/lullaby-loop.mp3'

export class Sound {
  constructor(cfg) {
    this.cfg = cfg
    this.muted = false
    this.clips = {}
    this.buffers = {}
    this.holds = new Map()
  }
  async prepare(asset) {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return
    const ctx = (this.ctx = new Context({ latencyHint: 'interactive' }))
    this.out = ctx.createGain()
    this.out.gain.value = this.cfg.volume
    this.out.connect(ctx.destination)
    this.prepareFilm()
    if (this.cfg.freePlay) {
      const response = await fetch(asset(backgroundMusic))
      if (!response.ok) throw new Error('Music HTTP ' + response.status)
      // Decode ahead of time, but wait for the Sleep gesture even on browsers allowing autoplay.
      this.musicBuffer = await ctx.decodeAudioData(await response.arrayBuffer())
      return
    }
    await Promise.all(
      ['blue', 'red', 'red2'].map(async (name) => {
        const raw = await (await fetch(asset(name + '.wav'))).arrayBuffer()
        this.clips[name] = await ctx.decodeAudioData(raw)
      }),
    )
  }
  // One looping source for the session. The master gain handles mute, and
  // suspending the shared audio context preserves the playhead on Space.
  startMusic(buffer) {
    if (this.music) return
    const ctx = this.ctx
    const track = ctx.createBufferSource(), level = ctx.createGain()
    track.buffer = buffer
    track.loop = true
    level.gain.setValueAtTime(0, ctx.currentTime)
    level.gain.linearRampToValueAtTime(this.cfg.musicVolume, ctx.currentTime + .25)
    track.connect(level).connect(this.out)
    track.start()
    this.music = track
  }
  prepareFilm() {
    const ctx = this.ctx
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
            : 0.21 * (n - prev) * Math.exp(-x * 250) +
              0.42 * tone * Math.exp(-x * 64) +
              0.21 * Math.sin(6.283 * (870 * x + 2.8 * (1 - Math.exp(-200 * x)))) * Math.exp(-x * 104) +
              0.23 * n * Math.exp(-x * 53) +
              0.18 * Math.sin(x * 2582) * Math.exp(-x * 38)
        prev = n
      }
      this.buffers[i] = buf
    }
    // Micro-creases over a soft bed of noise. Each grip gets a different starting offset.
    this.film = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = this.film.getChannelData(0)
    let crease = 0, pitch = 0
    const decay = Math.exp(-440 / ctx.sampleRate)
    for (let i = 0; i < data.length; i++) {
      if (Math.random() < 48 / ctx.sampleRate) {
        crease = 0.25 + Math.random() * 0.6
        pitch = (980 + 2300 * Math.random()) * 2 * Math.PI / ctx.sampleRate
      }
      data[i] = (Math.random() * 2 - 1) * (0.11 + crease * 0.6) + 0.33 * crease * Math.sin(i * pitch)
      crease *= decay
    }
  }
  beginHold(cell) {
    const ctx = this.ctx
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
    source.buffer = this.film
    source.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = 480
    filter.Q.value = 2.2
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(this.out)
    source.start(0, Math.random())
    source.stop(ctx.currentTime + (this.cfg.pressMs + 200) / 1000 + 0.1)
    this.holds.set(cell, { source, filter, gain })
    this.sample(this.buffers[5], 0.15, 2.1, 0.075)
    this.chime(183, 0.056, 0.074, 0, 122)
  }
  endHold(cell, rebound = 0) {
    const hold = this.holds.get(cell)
    if (!hold) return
    this.holds.delete(cell)
    const t = this.ctx.currentTime
    hold.gain.gain.setTargetAtTime(0, t, 0.003)
    hold.source.stop(t + 0.016)
    if (!this.muted && rebound > 0.05) {
      this.chime(182 + 80 * rebound, 0.082 * rebound, 0.105, 0, 480)
      this.sample(this.buffers[5], 0.22 * rebound, 1.75, 0.055)
    }
  }
  quack(hint=0) {
    const ctx=this.ctx, start=ctx.currentTime+.07
    const reed=ctx.createOscillator(), voice=ctx.createGain()
    reed.type='sawtooth'
    reed.frequency.setValueAtTime(175,start)
    reed.frequency.linearRampToValueAtTime(316,start+.052)
    reed.frequency.exponentialRampToValueAtTime(142,start+.32)
    voice.gain.setValueAtTime(0,start)
    voice.gain.linearRampToValueAtTime(.58,start+.035)
    voice.gain.linearRampToValueAtTime(.42,start+.235)
    voice.gain.exponentialRampToValueAtTime(.001,start+.34)
    for(const hz of [780,1450,2530]){
      const band=ctx.createBiquadFilter()
      band.type='bandpass'
      band.Q.value=4
      band.frequency.setValueAtTime(hz,start)
      band.frequency.linearRampToValueAtTime(hz*.77,start+.31)
      reed.connect(band).connect(voice)
    }
    if(hint){
      const gate=ctx.createGain()
      gate.gain.setValueAtTime(hint,start)
      gate.gain.setValueAtTime(hint,start+.081)
      gate.gain.exponentialRampToValueAtTime(.0001,start+.127)
      voice.connect(gate).connect(this.out)
    } else voice.connect(this.out)
    reed.start(start)
    reed.stop(start+.35)
  }
  splash() {
    const ctx = this.ctx, t = ctx.currentTime
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
    noise.buffer = this.film
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(4300, t)
    filter.frequency.exponentialRampToValueAtTime(510, t + 0.21)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.88, t + 0.019)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.39)
    noise.connect(filter).connect(gain).connect(this.out)
    noise.start(t)
    noise.stop(t + 0.4)
  }
  unlock() {
    this.ctx?.resume().catch(() => {})
    if (this.musicBuffer && !this.muted) this.startMusic(this.musicBuffer)
  }
  mute() {
    this.muted = !this.muted
    if (this.out) this.out.gain.value = this.muted ? 0 : this.cfg.volume
  }
  sample(buf, gain, rate = 1, offset = 0, delay = 0) {
    if (!buf) return
    const s = this.ctx.createBufferSource(),
      v = this.ctx.createGain()
    s.buffer = buf
    s.playbackRate.value = rate
    v.gain.value = gain
    s.connect(v).connect(this.out)
    s.start(this.ctx.currentTime + delay, offset)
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
  play(event, n, strong, chain = 1, color = null) {
    if (event === 'release' || event === 'snap') {
      this.endHold(n, event === 'release' ? strong : 0)
      return
    }
    if (!this.ctx || this.muted) return
    const melody = (notes, delay) => notes.forEach((h, i) => this.chime(h, 0.16, 0.65, i * delay))
    switch (event) {
      case 'airTransfer':
        this.chime(265+65*n,.054,.16,.065,385+118*n)
        if(n===3) this.chime(785,.075,.21,.2,1046)
        break
      case 'cascade':
        this.chime(470,.11,.28,0,135)
        break
      case 'inflate':
        this.chime(155, 0.09, n ? n/1000 : .52, 0, 575)
        break
      case 'toyNear':
      case 'toyHit':
      case 'toy': {
        const volume=event==='toyNear' ? .28 : 1
        if(n===0) return this.quack(volume*.48)
        const [from,to,harmonic]=[null,[530,790,2],[275,140,2],[1318,1318,1.5],[659,659,2],[990,1040,1.5],[320,890,2]][n]
        this.chime(from,.14*volume,.21,.085,to)
        this.chime(from*harmonic,.055*volume,.15,.085,to*harmonic)
        break
      }
      case 'prize':
      case 'listen': {
        if(n===0) return this.quack()
        // Delay in seconds, pitch contour, duration and peak gain.
        const voices=[
          [],
          [[.12,460,830,.23,.14],[.29,820,410,.44,.13]],
          [[.05,345,152,.17,.19],[.36,390,206,.15,.15]],
          [[.08,1318,1318,.72,.14],[.26,1976,1976,.76,.11]],
          [659,784,988,1318].map((hz,i)=>[.17+i*.155,hz,hz,.42,.12]),
          [[.06,740,784,.17,.14],[.28,950,1046,.39,.14],[.28,1425,1569,.35,.055]],
          [[.02,172,130,.10,.12],[.17,224,182,.1,.12],[.33,260,1420,.59,.15]]
        ]
        for(const [delay,hz,end,duration,level] of voices[n]){
          this.chime(hz,level,duration,delay,end)
          if(n===1 || n===2) this.chime(hz*2,level*.43,duration*.86,delay,end*2)
        }
        const motifs = [[330,230],[530,790,480],[190,275],[1318,1976],[659,784,988,1318],[990,1480],[320,680,1320]]
        if(event==='prize' && strong) motifs.slice(n-2,n+1).flat().forEach((hz,i)=>this.chime(hz,.12,.25,chain/1000+i*.115))
        break
      }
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
        this.beginHold(n)
        break
      case 'stretch': {
        const voice = this.holds.get(n)
        if (!voice) break
        const t = this.ctx.currentTime, p = strong
        voice.filter.frequency.setTargetAtTime(480 + 2320 * p ** 1.35, t, 0.01)
        voice.filter.Q.setTargetAtTime(2.2 + 2.5 * p, t, 0.02)
        voice.gain.gain.setTargetAtTime(this.cfg.stretchGain * (0.12 + .95 * p ** 1.5), t, 0.012)
        break
      }
      case 'crumple':
        this.sample(this.buffers[5], 0.25, 1.45 + 0.35 * Math.random(), 0.065)
        this.sample(this.buffers[5], 0.12, 0.93 + 0.15 * Math.random(), 0.025)
        break
      case 'rub':
        this.sample(this.buffers[5], 0.12 + 0.12 * strong, 1.45 + 0.6 * strong, 0.09)
        break
      case 'retry':
        this.sample(this.buffers[2], 0.84, 0.87)
        this.splash()
        this.chime(333, 0.13, 0.32, 0.04, 169)
        this.chime(390, 0.12, 0.14, 0.22, 830)
        this.chime(270, 0.1, 0.17, 0.41, 590)
        break
      case 'squeezePop':
      case 'pop': {
        const step = Math.min(chain, this.cfg.combo.steps) - 1
        const { pitchStep, gainStep } = this.cfg.combo
        const pitch = 0.98 + step * pitchStep + 0.04 * Math.random()
        const gain = (event === 'squeezePop' ? 0.95 : strong ? 0.99 : 0.56) *
          (0.97 + step * gainStep + 0.06 * Math.random())
        this.sample(this.buffers[Math.floor(Math.random() * 5)], gain, pitch)
        if (color === 'blue') this.chime(720 * pitch, 0.116, 0.16, 0.018, 1090 * pitch)
        if (color === 'red') {
          this.chime(1046 * pitch, 0.1, 0.14, 0.018)
          this.chime(1318 * pitch, 0.063, 0.12, 0.074)
        }
        break
      }
      case 'rollPop':
        this.sample(this.buffers[n%5],.37+.06*Math.random(),.93+.24*Math.random(),0,strong/1000)
        break
      case 'crinkle':
        this.sample(this.buffers[5], 0.48, 0.95 + Math.random() * 0.4)
        break
      case 'clear':
        melody([659, 784, 1046], 0.1)
        break
      case 'win':
        this.sample(this.buffers[2], 0.48, 0.8)
        melody([392, 523, 659, 784, 1046, 1318, 1568], 0.082)
        this.chime(620, 0.28, 0.24, 0.62, 1400)
        this.chime(1220, 0.22, 0.3, 0.73, 580)
        break
    }
  }
}
