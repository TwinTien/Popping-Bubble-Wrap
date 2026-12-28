// Original non-musical toy Foley. Bake once so a chain only schedules buffer sources.
export function makeToyBuffers(ctx) {
  const rate = 24000, tau = 2*Math.PI
  const {sin, exp, min, max} = Math
  // Independent seeds keep other toys identical when one effect changes length.
  const seeds = [721, 3463141217, 1236275969, 2350415505, 2506988289, 857067825, 451300561]
  let seed
  const random = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296
  const noise = () => 2*random()-1
  const buffers = []
  let data
  function begin(seconds) {
    seed = seeds[buffers.length]
    const buffer = ctx.createBuffer(1, Math.ceil(seconds*rate), rate)
    buffers.push(buffer)
    data = buffer.getChannelData(0)
  }
  function layer(start, length, fn) {
    const at = Math.round(start*rate), n = min(Math.round(length*rate),data.length-at)
    for(let i=0;i<n;i++) data[at+i] += fn(i/rate,i/n)*min(1,i/10,(n-1-i)/110)
  }
  function knock(at, hz, gain, decay=.012) {
    layer(at, decay*6, t => gain*exp(-t/decay)*(
      sin(tau*hz*t) + .46*sin(tau*hz*2.41*t) + noise()*exp(-t*225)))
  }
  // A damped resonator driven by a reed, an impact or a voice pulse.
  function resonator(hz, width) {
    const r=exp(-Math.PI*width/rate), a=2*r*Math.cos(tau*hz/rate)
    let y=0, last=0
    return x=>{
      const v=x*(1-r)+a*y-r*r*last
      last=y
      y=v
      return v
    }
  }
  // A raspy quack: a short throat catch, a bright open bill, then a falling vowel.
  begin(.76)
  for(const [at,len,f,gain] of [[0,.326,301,1],[.388,.257,269,.84]]){
    const bill=resonator(1250,420), throat=resonator(730,285), edge=resonator(2480,650)
    let p=0
    layer(at,len,(t,u)=>{
      const open=min(1,t*25)*(1-u**2)
      p+=tau*f*(.59+.82*(1-exp(-t*75))-.73*u+.032*sin(137*t)+.062*noise())/rate
      const reed=Math.tanh(6*(sin(p)+.41))+.115*noise()
      const rasp=.86+.14*sin(p*.5)
      return gain*min(1,t*51,6*(1-u))*rasp*(.32*throat(reed)+.77*open*bill(reed)
        +1.36*edge(reed)+.49*sin(3*p)+.29*sin(2*p)+.21*sin(4*p))
    })
  }
  // One short telephone ring with a natural decay.
  begin(.58)
  for(let i=0;i<8;i++){
    const at=i*.041, f=i%2?1266:1007
    knock(at,577,.46,.005)
    layer(at,.35,t=>exp(-12*t)*(sin(tau*f*t)+.68*sin(tau*f*1.009*t)
      +.72*exp(-7*t)*sin(tau*f*2.63*t)+.48*exp(-21*t)*sin(tau*f*4.17*t)))
  }
  // Two bulb compressions with a pinched, brassy release.
  begin(.8)
  for(const [at,len] of [[0,.16],[.222,.47]]){
    let p=0
    layer(at,len,(t,u)=>{
      p+=tau*(325+84*(1-exp(-t*130))-93*u**5+3*sin(t*97))/rate
      const pressure=min(1,t*83,(1-u)*9)
      return pressure*(Math.tanh(3.8*sin(p))+.59*sin(2*p)+.3*sin(4*p)+.2*sin(5*p)
        +.18*sin(7*p)+.055*noise())
    })
  }
  // One toy piano key: hammer noise, a slightly detuned tine and key return.
  begin(1.27)
  knock(0,422,.94,.009)
  knock(.386,285,.23,.014)
  for(const [hz,gain,decay] of [[392,1,3.2],[394,.42,4],[785,.83,5],[1180,.48,6],[1581,.24,9],[2080,.47,13],[3292,.26,20]])
    layer(.005,1.25,t=>gain*min(1,670*t)*exp(-decay*t)*sin(tau*hz*t))
  // SLR: mirror lifts, curtains travel, mirror drops and rebounds.
  begin(.34)
  for(const [at,f,v,decay] of [[0,945,.46,.005],[.012,275,.95,.012],[.03,1560,.37,.006],
      [.092,2070,.7,.005],[.103,395,1.24,.009],[.126,235,.86,.014],[.159,702,.24,.007]]){
    knock(at,f,v,decay)
    const metal=resonator(2720,1250)
    layer(at,.088,t=>v*(noise()+1.2*metal(noise()))*exp(-t/decay))
  }
  const curtain=resonator(1660,720)
  layer(.023,.079,(t,u)=>.35*sin(Math.PI*u)*curtain(noise()))
  // Pull-string doll: two connected nasal-to-open vowel sounds.
  begin(1.03)
  for(const [at,len,f] of [[0,.37,322],[.382,.54,298]]){
    const low=resonator(920,175), mid=resonator(1460,206), high=resonator(3450,350)
    let p=0
    layer(at,len,(t,u)=>{
      const open=min(1,max(0,(u-.23)*8))
      p+=tau*f*(.94+.23*sin(Math.PI*u)-.19*u+.009*noise())/rate
      const voice=2*((p/tau)%1)-1+.056*noise()
      const vowel=low(voice)+.87*mid(voice)+.82*high(voice)
      return min(1,t*23,(1-u)*3)*(.31*sin(p)+.08*sin(2*p)+open*vowel)
    })
  }
  // Baby rattle: short, loosely clustered impacts around the shell's high resonance.
  // Reference: the shake at 3.2–4.2 s in Bao's clip. No recording is embedded.
  begin(1.19)
  for (const [at, force] of [[0,1],[.128,.64],[.245,.24],[.58,.35],[.709,.73],[.84,.88],[.986,.26]]) {
    for (let i=0; i<10; i++) {
      const shell = resonator(1510 + random()*665, 830)
      const hit = at + .157 * random()**1.15
      const f = 4420 + 525 * random()
      const gain = force * (.18 + .82 * random()**2)
      const decay = .011 + .021 * random()
      layer(hit, .132, t => {
        const impact = noise() * exp(-t*360)
        return gain * (exp(-t/decay) * (sin(tau*f*t) + .33*sin(tau*f*1.286*t))
          + 1.06*impact + 2.45*shell(impact))
      })
    }
  }
  // Match the loudest 50 ms of each toy while retaining transient headroom.
  for(const buffer of buffers){
    const samples=buffer.getChannelData(0)
    let peak=0, energy=0, loudest=0
    for(let i=0;i<samples.length;i++){
      peak=max(peak,Math.abs(samples[i]))
      energy+=samples[i]**2-(i>=1200?samples[i-1200]**2:0)
      loudest=max(loudest,energy)
    }
    const target = buffer===buffers[6] ? .076 : buffer===buffers[1] ? .115 : .17
    const scale=min(.78/peak,target/Math.sqrt(loudest/1200))
    for(let i=0;i<samples.length;i++) samples[i]*=scale
  }
  return buffers
}

// Short original effects for the four themed shelves. No loops or timers.
export function miniatureSound(ctx,id){
  const book=Math.floor(id/7),slot=id%7
  const hz=[[515,166,275,603,1270,106,875],[118,835,440,293,1020,1780,715],[705,390,870,135,178,248,85],[974,714,155,378,659,268,582]][book-1][slot]
  const rate=24000,buf=ctx.createBuffer(1,rate,rate),data=buf.getChannelData(0)
  let seed=id*709,phase=0,soft=0
  const {sin,exp,PI}=Math
  for(let i=0;i<rate;i++){
    const t=i/rate, n=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
    soft+=.13*(n-soft)
    const turn=2*PI*t
    let f=hz,amp=1,noise=0,harm=.3
    if(book===1){
      const u=slot===1||slot===2||slot===6?(t*2)%1:t
      f*=1+.32*sin(PI*u)-.34*u+.05*sin(14*turn)+.01*n
      amp=Math.min(1,28*u,5*(1-u))*(.82+.14*sin(turn*9))
      noise=slot===5?1.4:.16
      harm=slot===0?.88:.45
    }else if(book===2){
      const k=t%[.25,.14,.48,.5,1,.5,.25][slot]
      amp=exp(-k*[17,66,3,5,4,7,10][slot])
      noise=[.65,2,.22,.1,.08,3,.4][slot]
      if(slot===3)f*=.65+1.4*exp(-k*10)+.15*sin(12*turn)
      if(slot===6)f*=1+.4*sin(4*turn)
      if(slot===1||slot===0)f*=1+.6*exp(-k*100)
    }else if(book===3){
      if(slot===0||slot===2)f*=slot===0?1+.3*sin(2*turn):1+.23*Math.sign(sin(turn*3))
      else if(slot===1||slot===5){noise=slot===1?.9:.3; amp=slot===1?.45+.55*exp(-24*(t%.23)):1;f*=1+.04*sin(turn*2)}
      else{f*=.7+.75*sin(PI*t);amp=.7+.3*sin(turn*(slot===6?13:35));noise=.95;harm=.75}
    }else{
      f*=[1,1.4-t,.55+.35*Math.floor((t*5)%3),1+.15*sin(turn*5),1,.6+.45*sin(turn*3),1.6-t][slot]
      amp=[sin(9*turn)>.1?1:.04,exp(-45*(t%.32))*(t<.43),.68,exp(-6*(t%.32)),exp(-4*t),.4+.38*sin(6*turn),1-t][slot]
      noise=slot===1?4:.08
    }
    phase+=2*PI*f/rate
    const v=sin(phase)+harm*sin(phase*(book===2?2.41:2))+.24*sin(3*phase)+noise*(book===2?n:soft)
    data[i]=.36*Math.tanh(v)*amp*Math.min(1,t*250,(1-t)*10)
  }
  return buf
}
