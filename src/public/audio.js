import { miniatureSound, makeToyBuffers } from './toy-audio.js'

// Hold pulses follow actual progress, so cancelling a press cannot leave a queued ramp.
export function createHaptics(cfg, vibrate) {
  const levels = new Map()
  return (event, cell, progress, pan, manual) => {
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
    } else if (event === 'filmSnap' && !manual && progress>=3) vibrate(5)
    else if (event === 'crumple') vibrate(cfg.crumpleMs)
    else if (event === 'waveEnd') vibrate(cell>=8?[14,24,9]:11)
    else if (event === 'prize') vibrate([10,58,23])
    else if (event === 'mega') vibrate([24,28,12])
    else if (event === 'clear') vibrate(cfg.clearMs)
    else if (event === 'win') vibrate(cfg.winMs)
  }
}

export const toySounds=Array.from({length:7},(_,i)=>'toy'+(i+1)+'.wav')
export const duckSound = 'toy-duck.mp3'
export const rattleSound = 'rattle.wav'
// Seven recorded bubble wrap pops, one per 5733-sample slot (130 ms at 44.1 kHz).
// Cut from the ASMR clip Bao supplied in Docs/ (video Dqn_9C5U7s0).
export const popSound = 'bubble-pops.wav'
export const popSlots = 7, popSlot = .13

// Keep the source MP3 intact. Remove encoder padding and lead-in for short hints.
export function duckCue(ctx, decoded) {
  const samples = decoded.getChannelData(0), rate = decoded.sampleRate
  const onset = samples.findIndex(x => Math.abs(x) > .02)
  if (onset < 0) throw new Error('Silent duck recording')
  const start = Math.max(0, onset - Math.round(rate * .005))
  const cue = ctx.createBuffer(decoded.numberOfChannels, decoded.length - start, rate)
  for (let i = 0; i < decoded.numberOfChannels; i++) {
    cue.getChannelData(i).set(decoded.getChannelData(i).subarray(start))
  }
  return cue
}

// The same noise on every load and device, so a phone and a desktop share one set of sounds.
export function steadyNoise(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
const filmRate = 44100

export const backgroundMusic = 'intro/lullaby-loop.mp3'

export class Sound {
  constructor(cfg) {
    this.cfg = cfg
    this.muted = false
    this.clips = {}
    this.buffers = {}
    this.holds = new Map()
    this.toyVoices = new Map()
  }
  // Enough for the language sheet: the mixer, plastic Foley and, once loaded, the recorded pops.
  open() {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context || this.ctx) return
    const ctx = (this.ctx = new Context({ latencyHint: 'interactive' }))
    this.out = ctx.createGain()
    this.out.gain.value = this.cfg.volume
    this.out.connect(ctx.destination)
    this.connectEffects()
    this.prepareFilm()
  }
  loadPops(asset) {
    return this.popsLoading ??= (async () => {
      if (!this.ctx) return
      try {
        const response = await fetch(asset(popSound))
        if (!response.ok) throw new Error('HTTP ' + response.status)
        this.wrapPops = await this.ctx.decodeAudioData(await response.arrayBuffer())
      } catch (err) {
        console.warn('Using synthesized pops', err)
      }
    })()
  }
  async prepare(asset, { effectsOnly = false } = {}) {
    this.open()
    const ctx = this.ctx
    if (!ctx) return
    if (this.cfg.freePlay || effectsOnly) {
      this.toys = []
      let fallback
      if (!effectsOnly) await this.loadPops(asset)
      await Promise.all([[0, duckSound], ...toySounds.map((name,i)=>[i+1,name])].map(async ([id, file]) => {
        try {
          const response = await fetch(asset(file))
          if (!response.ok) throw new Error('HTTP ' + response.status)
          const decoded = await ctx.decodeAudioData(await response.arrayBuffer())
          this.toys[id] = id === 0 ? duckCue(ctx, decoded) : decoded
        } catch (err) {
          fallback ??= makeToyBuffers(ctx)
          this.toys[id] = fallback[id] ?? fallback.at(-1)
          console.warn('Using synthesized fallback for ' + file, err)
        }
      }))
    }
    if (effectsOnly) return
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
    this.musicLevel=level
    this.music = track
  }
  quietTurn(quiet){
    if(!this.musicLevel || this.quiet===quiet) return
    this.quiet=quiet
    const reveal=quiet==='reveal'
    this.musicLevel.gain.setTargetAtTime(this.cfg.musicVolume*(reveal?.12:quiet?.33:1),this.ctx.currentTime,reveal?.026:.09)
  }
  connectEffects() {
    const ctx = this.ctx
    // Leave normal hits linear. Round only loud overlaps before mixing in music.
    const peak = ctx.createWaveShaper()
    const range = 4, knee = .85, headroom = .3
    peak.curve = Float32Array.from({length: 4097}, (_, i) => {
      const x = (i / 2048 - 1) * range
      if (Math.abs(x) <= knee) return x
      return Math.sign(x) * (knee + headroom * Math.tanh((Math.abs(x) - knee) / headroom))
    })
    this.sfx = ctx.createGain()
    this.sfx.gain.value = this.cfg.sfxVolume / range
    this.sfx.connect(peak).connect(this.out)
  }
  prepareFilm() {
    const ctx = this.ctx, random = steadyNoise(20)
    // Original plastic Foley, precomputed to avoid audio work during the roll.
    for (let i = 0; i < 6; i++) {
      const buf = ctx.createBuffer(1, Math.ceil(filmRate * 0.21), filmRate)
      const samples = buf.getChannelData(0)
      let prev = 0
      for (let j = 0; j < samples.length; j++) {
        const x = j / filmRate,
          n = random() * 2 - 1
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
    this.film = ctx.createBuffer(1, filmRate, filmRate)
    const data = this.film.getChannelData(0)
    let crease = 0, pitch = 0
    const decay = Math.exp(-440 / filmRate)
    for (let i = 0; i < data.length; i++) {
      if (random() < 48 / filmRate) {
        crease = 0.25 + random() * 0.6
        pitch = (980 + 2300 * random()) * 2 * Math.PI / filmRate
      }
      data[i] = (random() * 2 - 1) * (0.11 + crease * 0.6) + 0.33 * crease * Math.sin(i * pitch)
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
    source.connect(filter).connect(gain).connect(this.sfx)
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
  playToy(event, id, strength=1) {
    if(id>=7 && id<35){
      this.miniSounds??=new Map()
      if(!this.miniSounds.has(id))this.miniSounds.set(id,miniatureSound(this.ctx,id))
    }
    const buffer = id>=7?this.miniSounds?.get(id):this.toys[id]
    if (!buffer) return
    const ctx = this.ctx, now = ctx.currentTime
    const near = event === 'toyNear', hit = event === 'toyHit'
    const full = event === 'listen' || event === 'prize' || event === 'toy'
    const length = full ? (id>=7 && event==='listen'?buffer.duration*strength:buffer.duration) : Math.min(buffer.duration, near ? .16 : .24)
    const volume = near ? .24 : hit ? .61 : strength
    const previous = this.toyVoices.get(id)
    if (previous) {
      if ((near || hit) && now < previous.until) return
      previous.gain.cancelScheduledValues(now)
      previous.gain.setTargetAtTime(0, now, .004)
      previous.source.stop(now + .022)
    }
    const source = ctx.createBufferSource(), level = ctx.createGain()
    source.buffer = buffer
    const start = now + (near || hit ? .045 : 0)
    level.gain.value = volume
    level.gain.setValueAtTime(volume, start + length - .052)
    level.gain.linearRampToValueAtTime(0, start + length)
    source.connect(level).connect(this.sfx)
    this.toyVoices.set(id, {source, gain:level.gain, until:start+length})
    source.onended = () => {
      if (this.toyVoices.get(id)?.source === source) this.toyVoices.delete(id)
    }
    source.start(start, 0, length)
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
    noise.connect(filter).connect(gain).connect(this.sfx)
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
    s.connect(v).connect(this.sfx)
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
    s.connect(v).connect(this.sfx)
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
      case 'frameSlide':
        this.sample(this.buffers[5], .14, 1.35, .032)
        break
      case 'postcard':
        this.sample(this.buffers[5], .28, .68)
        break
      case 'shelfOpen':
        this.sample(this.buffers[5], .24, .95)
        this.sample(this.buffers[1], .32, .86, 0, .09)
        break
      case 'parcelLand':
        this.sample(this.buffers[0], .52, .58)
        this.sample(this.buffers[5], .26, .82)
        break
      case 'sheetFall':
        // Loose film: a tug, a long rustling slide and a soft landing.
        this.sample(this.buffers[5], .5, .72)
        this.sample(this.film, .2, .62, .1, .12)
        this.sample(this.buffers[5], .42, .9, 0, .2)
        this.sample(this.buffers[5], .36, .66, 0, .42)
        this.sample(this.buffers[5], .24, .5, 0, .68)
        break
      case 'emptySheet':
        this.sample(this.buffers[5], .38, .58)
        this.sample(this.buffers[0], .28, .52, 0, .15)
        break
      case 'airTransfer':
        if(n>=4) this.sample(this.buffers[5],n===5?.26:.14,n===5?1.68:1.32,0,.105)
        this.chime(265+65*n,.054,.16,.065,385+118*n)
        if(n===3) this.chime(785,.075,.21,.2,1046)
        break
      case 'mega':
        this.chime(n===5?142:182,.12,.14,.01,57)
        return this.sample(this.toys[7],.85,n===5 ? .76 : .89)
      case 'stamp':
        this.sample(this.buffers[0],.44,.54)
        this.chime(145,.16,.095,0,52)
        this.sample(this.buffers[5],.12,1.14,0,.043)
        break
      case 'cascade':
        this.chime(470,.11,.28,0,135)
        break
      case 'inflate':
        this.chime(155, 0.09, n ? n/1000 : .52, 0, 575)
        break
      case 'prize':
        this.chime(175,.16,.16,.065,68)
        this.chime(265,.074,.21,.11,890)
        this.playToy(event,n)
        break
      case 'toyNear':
      case 'toyHit':
      case 'toy':
      case 'listen':
        this.playToy(event, n,event==='listen' && typeof strong==='number'?strong:1)
        break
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
        voice.filter.frequency.setTargetAtTime(450 + 1920 * p ** 1.2 + 560 * p ** 6, t, 0.01)
        voice.filter.Q.setTargetAtTime(2.2 + 2.5 * p, t, 0.02)
        voice.gain.gain.setTargetAtTime(this.cfg.stretchGain * (0.12 + .95 * p ** 1.5), t, 0.012)
        break
      }
      case 'carton': {
        // Filter the existing creased film into a short dry flap and a lower rebound.
        const ctx=this.ctx, at=ctx.currentTime
        const src=ctx.createBufferSource(), band=ctx.createBiquadFilter(), amp=ctx.createGain()
        src.buffer=this.film
        src.playbackRate.value=.57+.1*Math.random()
        band.type='bandpass'
        band.frequency.setValueAtTime(1250,at)
        band.frequency.exponentialRampToValueAtTime(360,at+.16)
        band.Q.value=.72
        for(const [dt,g] of [[0,0],[.019,.72],[.068,.06],[.092,.37],[.2,0]])
          amp.gain.linearRampToValueAtTime(n*g,at+dt)
        src.connect(band).connect(amp).connect(this.sfx)
        src.start(at,Math.random()*.75,.14)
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
        const gain = (event === 'squeezePop' ? (this.wrapPops ? .78 : .95) : strong ? .99 : (this.wrapPops ? .48 : .56)) *
          (0.97 + step * gainStep + 0.06 * Math.random())
        this.sample(this.buffers[Math.floor(Math.random() * 5)], gain, pitch)
        if (color === 'blue') this.chime(720 * pitch, 0.116, 0.16, 0.018, 1090 * pitch)
        if (color === 'red') {
          this.chime(1046 * pitch, 0.1, 0.14, 0.018)
          this.chime(1318 * pitch, 0.063, 0.12, 0.074)
        }
        break
      }
      // n picks the recording, strong is stored air, chain is stereo position. Pitch stays as recorded.
      case 'waveEnd':
        // One low, short release underneath the last crackle.
        this.sample(this.buffers[0],n>=8 ? .49:.32,.64,0,.018)
        this.sample(this.buffers[5],.23,.84,0,.064)
        break
      case 'filmSnap':
      case 'wrapPop': {
        const board=event==='filmSnap'
        if(board && !this.wrapPops) break
        if (!this.wrapPops) { this.play('squeezePop', 0, false, 1); break }
        let slot = color === 'large' ? 0 : Math.floor(n * popSlots) % popSlots
        if (slot === this.lastPop) slot = (slot + 1) % popSlots
        this.lastPop = slot
        const source = this.ctx.createBufferSource(), level = this.ctx.createGain()
        source.buffer = this.wrapPops
        level.gain.value = board ? (color ? .38 : .21)+.035*strong : (color === 'large' ? .84 : .66) + .12 * strong
        if(board) source.playbackRate.value=(color ? 1.05 : 1.13)-.055*strong+.04*Math.sin(n*13)+.035*(Math.random()-.5)
        let last = source.connect(level)
        if (this.ctx.createStereoPanner) {
          const pan = this.ctx.createStereoPanner()
          pan.pan.value = .35 * chain
          last = last.connect(pan)
        }
        last.connect(this.sfx)
        source.start(0, slot * popSlot, popSlot)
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
