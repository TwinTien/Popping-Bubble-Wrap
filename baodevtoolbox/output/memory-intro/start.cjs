const fs=require('fs')
eval(['intro','box','render'].map(f=>fs.readFileSync(f+'.cjs','utf8')).join('\n'))
