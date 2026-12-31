// بيغير رقم التواصل جوه الصور والفيديوهات المنشورة في site: node renumber.mjs site
import {createRequire} from 'module';import {execFileSync} from 'child_process';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require(process.env.PW||'/opt/npm-tools/node_modules/playwright')}
const site=process.argv[2],b=await pw.chromium.launch({channel:'chrome'}),pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file://'+path.resolve('template.html'));const pt=[{t:'أ',d:'أ',art:'chart'},{t:'أ',d:'أ',art:'chart'},{t:'أ',d:'أ',art:'chart'}];
await pg.evaluate(p=>setup(p),{type:'image',layout:'tips',hook:'أ',points:pt});await pg.screenshot({path:'foot.png',clip:{x:0,y:1180,width:1080,height:170}});
await pg.evaluate(p=>setup(p),{type:'video',hook:'أ',points:pt});await pg.evaluate(()=>seek(20.9));await pg.screenshot({path:'con.png',clip:{x:0,y:1270,width:1080,height:180}});
await pg.evaluate(()=>{document.getElementById('con').style.opacity=0});await pg.screenshot({path:'blank.png',clip:{x:0,y:1270,width:1080,height:180}});await b.close();
const ff=a=>execFileSync('ffmpeg',['-v','error','-y',...a],{stdio:'inherit'});
for(const d of fs.readdirSync(site).filter(d=>/^\d{8}$/.test(d)))for(const f of fs.readdirSync(`${site}/${d}`)){const p=`${site}/${d}/${f}`;
 if(f.endsWith('.jpg')){ff(['-i',p,'-i','foot.png','-filter_complex','[0]format=gbrp[a];[a][1]overlay=0:1180:format=gbrp','-pix_fmt','yuvj420p','-q:v','1','-qmin','1','t.jpg']);fs.renameSync('t.jpg',p)}
 else if(f.endsWith('.mp4')){ff(['-i',p,'-framerate','30','-loop','1','-i','blank.png','-framerate','30','-loop','1','-i','con.png','-filter_complex',"[0:v]scale=in_color_matrix=bt709:in_range=tv,format=gbrp[v];[2]format=rgba,fade=t=in:st=18.5:d=0.4:alpha=1[c];[v][1]overlay=0:1270:format=gbrp:enable='gte(t,17.8)':shortest=1[x];[x][c]overlay=0:1270:format=gbrp:enable='gte(t,18.5)':shortest=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]",'-map','[o]','-map','0:a','-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','t.mp4']);fs.renameSync('t.mp4',p)}
 else continue;console.log(f)}
const all=[`${site}/latest.json`,...fs.readdirSync(site).filter(d=>/^\d{8}$/.test(d)).map(d=>`${site}/${d}/index.html`)];
for(const f of all){let s=fs.readFileSync(f,'utf8');s=s.replace(/واتساب: \u200e?\+20 106 487 4464(\\n|\n)اتصال: /g,'واتساب واتصال: ');fs.writeFileSync(f,s);console.log(f,s.includes('487 4464')?'OLD':'ok')}
