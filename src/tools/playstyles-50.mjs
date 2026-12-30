import {source50} from './campaign50-engine.mjs'
import {registerHooks} from 'node:module'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {boards50,lessons50} from '../public/campaign50.js'
registerHooks({load(url,ctx,next){if(url.endsWith('/public/cascade.js'))return {format:'module',source:source50('cascade.js'),shortCircuit:true};return next(url,ctx)}})
const {Cascade}=await import('../public/cascade.js')
const cfg=JSON.parse(source50('tuning.json'))
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// This process alone shares the module instance with the hooked Cascade.
const variant=process.argv.includes('--offset')
let onToy=0,all=0,covered=0,prizes=0
for(const b of boards50.flatMap(b=>b.lower?[b,b.lower]:[b])){
 const under=(r,c,[,y,x,mask])=>mask[r-y]?.[c-x]==='#'
 const reserved=new Set([...b.firm,...b.pair,...b.flat,...b.colors.map(([r,c])=>r*b.cols+c)])
 for(const color of b.colors){
  const [r,c,axis]=color
  const item=b.items.find(p=>under(r,c,p))
  if(variant && item && !b.pair.includes(r*b.cols+c)){
   const possible=[]
   for(let i=0;i<b.cols*(b.cols+1);i++){
    const y=Math.floor(i/b.cols),x=i%b.cols
    if(reserved.has(i)||b.items.some(p=>under(y,x,p)))continue
    const distance=Math.max(Math.abs(r-y),Math.abs(c-x))
    const aligned=[[0,1],[1,0],[1,1],[1,-1]][axis]
    const seen=[-1,1].some(d=>under(y+d*aligned[0],x+d*aligned[1],item))
    if(distance<=2 && seen)possible.push({i,x,y,distance})
   }
   const dest=possible.sort((a,b)=>a.distance-b.distance)[0]
   if(dest){reserved.add(dest.i);color[0]=dest.y;color[1]=dest.x}
  }
  all++;if(b.items.some(p=>under(color[0],color[1],p)))onToy++
 }
 for(const p of b.items){prizes++;if(b.colors.some(([r,c])=>under(r,c,p)))covered++}
}
const modes=['random','max','rim','plan','oracle']
const runs=100
function choose(view,mode,rand){
 const pick=list=>list[Math.floor(list.length*rand())]
 const {open,targets,around,colors,visible,heard,goal,peak}=view
 if(mode==='random')return pick(open)
 const best=list=>{const hi=Math.max(...list.map(i=>colors.get(i)||0));return pick(list.filter(i=>(colors.get(i)||0)===hi))}
 if(mode==='max')return best(open)
 if(mode==='oracle')return best(targets)
 const rims=open.filter(i=>visible.has(i))
 if(mode==='rim')return best(rims.length?rims:open)
 const hub=best(open)
 if(peak<goal && colors.get(hub)>=goal)return hub
 if(rims.length)return best(rims)
 if(heard.length)return best(heard)
 if(peak<goal && colors.has(hub)){
  const near=around(hub).filter(i=>open.includes(i)&&!colors.has(i))
  if(near.length)return pick(near)
 }
 return hub
}
function trial(level,mode,k){
 const seed=(level+1)*65537+k
 Math.random=rng(seed)
 const rand=rng(seed^0xa020ab)
 const g=new Cascade(cfg,()=>{})
 g.enableTutorial()
 g.playMode('',0,level)
 let t=2000,heard=[],path=[]
 for(let turn=0;turn<40;turn++){
  if(Number.isFinite(g.claimAt)){
   if(!g.moreLayers)break
   t=g.arrival+2300
   assert(g.advanceIfReady(t))
   t+=1700;heard=[];path.push(-1)
  }
  if(g.exhausted)break
  const open=g.cells.map(c=>c.i).filter(i=>g.available(i))
  const view={open,visible:new Set(g.goldRims),around:i=>g.neighbors(i),heard:heard.filter(i=>open.includes(i)),goal:g.chainTarget,peak:g.bestChain,
   colors:new Map(mode==='random'?[]:open.filter(i=>g.arrows[i]).map(i=>[i,g.forecast(i)]))}
  if(mode==='oracle')view.targets=g.prizes.flatMap(p=>p.cover.filter(i=>open.includes(i)))
  const i=g.guideTarget??choose(view,mode,rand),c=g.cells[i]
  assert(c && open.includes(i))
  path.push(i)
  const moves=g.moves
  g.down(t,c.x,c.y,1);g.up(t+600,1)
  const near=g.nearAt>=t
  t+=600
  for(let z=0;z<30 && g.pending.size;z++)g.update(t+=120)
  assert(!g.pending.size)
  assert.equal(g.moves,moves+1)
  heard=near?g.neighbors(i):[]
  t+=1000
 }
 assert(g.result||g.exhausted)
 return {stars:g.result?.stars??0,moves:g.totalMoves,chain:g.bestChain,path}
}
const rows=[]
for(let l=0;l<50;l++){
 const row={level:l+1,title:lessons50[l]||boards50[l-3].title}
 for(const mode of modes){
  const data=Array.from({length:runs},(_,k)=>trial(l,mode,k))
  row[mode]={wins:data.filter(r=>r.stars).length,perfect:data.filter(r=>r.stars===3).length,firstWin:data.find(r=>r.stars)?.path}
 }
 rows.push(row)
 if((l+1)%10===0)console.log('Checked',l+1)
}
const ids=test=>rows.slice(3).filter(test).map(r=>r.level).join(', ')||'không có'
const avg=(data,m,key)=>(data.reduce((n,r)=>n+r[m][key],0)/data.length).toFixed(1)
const md=['# Bóc Bóc! · Kiểm tra 50 màn'+(variant?' · đối chứng':'') ,'', variant?'Chỉ trong mô phỏng, dời bóng màu ngoài cặp tim ra ngoài món đồ nếu có ô trống thẳng hướng nổ cách vị trí gốc tối đa hai bước. Không đổi bản chơi.':'Bố cục gốc.', onToy+'/'+all+' bóng màu nằm trên đồ chơi. '+covered+'/'+prizes+' vùng đồ chơi có ít nhất một bóng màu ban đầu.', '', 'Mỗi ô là % qua màn / % đạt 3 sao trên 100 ván, tính cả ván thua. Các bot theo tay hướng dẫn trước khi tự chọn. Mỗi lượt đều giữ đủ lâu. Cùng hạt giống cho bàn chơi, tách ngẫu nhiên khi chọn ô. Không mô phỏng bấm trượt, nghe nhầm hoặc học thuộc khi chơi lại.','',
'1. Ngẫu nhiên chọn đều trong các ô còn nguyên.',
'2. Max chọn × lớn nhất, hết bóng màu thì bóp ngẫu nhiên.',
'3. Viền chọn ô viền vàng trước rồi mới chọn × lớn nhất.',
'4. Dồn ưu tiên chuỗi đủ mốc, viền vàng, tiếng gần ở lượt trước rồi thử bơm cạnh bóng mạnh. Đây chỉ là một chiến thuật.',
'5. Biết vị trí chỉ bóp ô thuộc đồ chơi và ưu tiên × trên các ô đó. Dùng để đối chiếu, không phải lời giải tối ưu.','',
'## Điểm cần xem lại (bỏ qua ba bài học)','',
'• Ngẫu nhiên thắng ít nhất 10% — '+ids(r=>r.random.wins>=10),
'• Max thắng ít nhất 50% — '+ids(r=>r.max.wins>=50),
'• Cả Viền và Dồn đều thắng dưới 25% — '+ids(r=>Math.max(r.rim.wins,r.plan.wins)<25),'',
'| Màn | Ngẫu nhiên | Max | Viền | Dồn | Biết vị trí |','|---|---|---|---|---|---|']
for(const r of rows)md.push('| '+[r.level+' · '+r.title,...modes.map(m=>r[m].wins+'/'+r[m].perfect)].join(' | ')+' |')
md.push('| '+['Trung bình màn 4–50',...modes.map(m=>avg(rows.slice(3),m,'wins')+'/'+avg(rows.slice(3),m,'perfect'))].join(' | ')+' |')
console.log(md.slice(12,15),md.at(-1))
writeFileSync(new URL(variant?'../../Docs/PLAYTEST-50-offset.md':'../../Docs/PLAYTEST-50.md',import.meta.url),md.join('\n')+'\n')
writeFileSync(new URL(variant?'../../qa/playstyles-50-offset.json':'../../qa/playstyles-50.json',import.meta.url),JSON.stringify(rows,null,2))
