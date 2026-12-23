const {loadImage}=require('../popspell-animatic/node_modules/@napi-rs/canvas')
const io=require('fs')
Promise.all(['city','river'].map(id=>loadImage(id+'.png'))).then(([city,river])=>{
 eval(['intro','box','dream','scene','render'].map(f=>io.readFileSync(f+'.cjs','utf8')).join('\n'))
}).catch(err=>{console.error(err);process.exitCode=1})
