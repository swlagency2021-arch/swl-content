// بيمسح الخط الأسود اللي على الحافة اليمين: node fixedge.mjs site
import {execFileSync} from 'child_process';import fs from 'fs';
const site=process.argv[2],ff=a=>execFileSync('ffmpeg',['-v','error','-y',...a],{stdio:'inherit'}),S='fillborders=right=16:mode=smear';
for(const d of fs.readdirSync(site).filter(d=>/^\d{8}$/.test(d)))for(const f of fs.readdirSync(`${site}/${d}`)){const p=`${site}/${d}/${f}`;
 if(f.endsWith('.jpg')){ff(['-i',p,'-vf',S,'-pix_fmt','yuvj420p','-q:v','1','-qmin','1','t.jpg']);fs.renameSync('t.jpg',p)}
 else if(f.endsWith('.mp4')){ff(['-i',p,'-vf',S,'-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','t.mp4']);fs.renameSync('t.mp4',p)}else continue;
 const y=execFileSync('ffmpeg',['-v','error',...(f.endsWith('.mp4')?['-ss','7']:[]),'-i',p,'-frames:v','1','-vf','crop=20:2:1060:700','-pix_fmt','gray','-f','rawvideo','-']);console.log(f,Math.max(...y)-Math.min(...y)<12?'ok':'CHECK '+[...y].join())}
