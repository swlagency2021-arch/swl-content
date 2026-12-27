import {createRequire} from 'module';import {spawn,execFileSync} from 'child_process';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require(process.env.PW||'/opt/npm-tools/node_modules/playwright')}
const [,,file,outDir='out',still]=process.argv,J=JSON.parse(fs.readFileSync(file)),posts=J.posts||J,FPS=30;
const b=await pw.chromium.launch({channel:'chrome'}),pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>{console.error('PAGE',e.message);process.exit(1)});
await pg.goto('file://'+path.resolve('template.html'));
for(const p of posts){const r=await pg.evaluate(p=>setup(p),p);
 if(p.type=='image'){if(r.over>2)console.error(p.id,'overflow',r.over);await pg.screenshot({path:`${outDir}/${p.id}.jpg`,type:'jpeg',quality:93,clip:{x:0,y:0,width:1080,height:1350}});console.log(p.id,'ok');continue}
 if(still){for(const t of still.split(',')){await pg.evaluate(t=>seek(+t),t);await pg.screenshot({path:`${outDir}/${p.id}_${t}.jpg`,type:'jpeg',quality:85})}continue}
 const cuts=await pg.evaluate(()=>scenes.slice(1).map(s=>s.s)),wav=`${outDir}/${p.id}.wav`,tmp=`${outDir}/${p.id}.tmp.mp4`;
 execFileSync('python3',['audio.py',wav,String(r),String(p.seed||0),JSON.stringify(cuts)]);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-i',wav,'-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
 const n=Math.round(r*FPS);for(let i=0;i<n;i++){await pg.evaluate(t=>seek(t),i/FPS);const s=await pg.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(s))await new Promise(f=>ff.stdin.once('drain',f))}
 ff.stdin.end();const c=await new Promise(f=>ff.on('close',f));if(c)process.exit(c);fs.renameSync(tmp,`${outDir}/${p.id}.mp4`);fs.unlinkSync(wav);console.log(p.id,r+'s ok')}
await b.close();
