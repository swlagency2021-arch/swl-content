// بيكتب محتوى الأسبوع: node generate.mjs week.json history.json
import fs from 'fs';
const [,,out='week.json',histFile='history.json']=process.argv,cfg=JSON.parse(fs.readFileSync('config.json'));
const KEY=process.env.GEMINI_API_KEY,API=process.env.GEMINI_URL||'https://generativelanguage.googleapis.com/v1beta/models/';
if(!KEY)throw new Error('GEMINI_API_KEY ناقص');
const DAYS=+(process.env.DAYS||7),hist=fs.existsSync(histFile)?JSON.parse(fs.readFileSync(histFile)):[];
const week=process.env.WEEK||new Date().toISOString().slice(0,10).replace(/-/g,'');
const bank={};{let k;for(const l of fs.readFileSync('topics.txt','utf8').split('\n')){const m=l.match(/^\[(\w+)\]/);if(m)bank[k=m[1]]=[];else if(l.trim())bank[k].push(l.trim())}}
const day0=Math.floor(Date.now()/864e5)+4;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const strip=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#8217;|&#039;|&apos;/g,"'").replace(/&[^;\s]+;/g,' ').replace(/\s+/g,' ').trim();
async function news(){const all=[];for(const u of cfg.feeds){try{const x=await (await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 SWL-content'},signal:AbortSignal.timeout(20000)})).text();
  for(const it of x.split(/<item[\s>]/).slice(1,9)){const g=t=>strip((it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))||[])[1]||'');const d=new Date(g('pubDate'));if(!(Date.now()-d<14*864e5))continue;all.push({title:g('title'),link:g('link'),date:d.toISOString().slice(0,10),text:g('description').slice(0,500)})}}catch(e){console.error('feed',u,e.message)}}return all}
const str={type:'STRING'},schema={type:'ARRAY',items:{type:'OBJECT',required:['hook','points','caption','hashtags','yt_title','topic'],properties:{topic:str,hook:str,points:{type:'ARRAY',items:{type:'OBJECT',required:['t','d','art'],properties:{t:str,d:str,art:{type:'STRING',enum:['search','chart','phone','chat','target','calendar']},demo:str,demo2:str}}},caption:str,hashtags:{type:'ARRAY',items:str},yt_title:str,source:str}}};
const RULES=`إنت كاتب محتوى في ${cfg.brand}. بتكتب لأصحاب المشاريع بالعامية المصرية البسيطة والمهنية.
قواعد لازم تتنفذ:
- كل معلومة صحيحة ومعروفة. ممنوع أي إحصائية أو نسبة أو رقم أو دراسة، إلا لو مكتوبة حرفيا في الأخبار المرفقة.
- ممنوع وعود أو ضمانات نتائج، أو أسعار، أو خصومات، أو قصص عملاء، أو آراء منسوبة لحد، أو أسماء منافسين.
- الخدمات المسموح تتكلم عنها بس: ${cfg.services.join('، ')}.
- كل منشور عن الموضوع المكتوب قدامه بس. منشورات الأخبار: من الأخبار المرفقة بس، بصياغتك إنت، من غير نقل جمل، وحط رابط الخبر في source. باقي المنشورات source فاضي ومالهاش علاقة بالأخبار.
- ادخل في الموضوع على طول. كل نقطة خطوة محددة ينفع تتنفذ، مش كلام عام. من غير إيموجي في hook وpoints.
- عامية مصرية في كل كلمة، كأنك بتكلم صاحب محل. ممنوع: هل، يمكنك، التي، الذي، هذا، هذه، الآن، لديك، سوف. ممنوع "يضمن" و"النتائج الأولى" وأي كلام إنشائي زي "خطوات منظمة لنتائج ممتازة". راجع الإملاء.
- مثال للأسلوب: hook "بترد على العميل بكلمة: السعر خاص؟". نقطة t "اكتب السعر في أول رد" وd "اللي بيسأل عن السعر عايز يقرر، فاديله الرقم وبعده سطر عن اللي هياخده." caption "لما حد يسأل بكام ويجيله: التفاصيل في الخاص، بيحس إن فيه حاجة مستخبية. جرب العكس أسبوع واحد: رد بالسعر، وبعده سطر واحد عن اللي داخل فيه، وبعده سؤال صغير عن اللي محتاجه بالظبط. هتلاقي الكلام بقى عن المنتج بدل الرقم. إيه أول رد بيوصل لعميلك دلوقتي؟"
أطوال (بالحروف، ممنوع تزيد):
- فيديو: hook لحد 48، و3 points بالظبط، t لحد 32، d لحد 75. art يناسب المعنى: search بحث جوجل (demo = جملة بحث لحد 24)، chat رسايل (demo = سؤال عميل لحد 40، demo2 = رد لحد 45)، chart نمو من غير أرقام، phone محتوى سوشيال، target استهداف، calendar تخطيط. كل نقطة art مختلف.
- صورة mistake: hook = الغلطة لحد 48، نقطة واحدة: t = الحل لحد 40، d لحد 110.
- صورة question: hook = السؤال لحد 60، من 3 لـ 4 نقط t = اختيار لحد 26.
- صورة tips: hook لحد 48، 3 نقط t لحد 32، d لحد 70.
- caption من 250 لـ 600 حرف، يضيف معلومة مش في التصميم، وينتهي بسؤال أو خطوة واحدة. من غير هاشتاجات ومن غير أرقام تليفون.
- hashtags من 4 لـ 5 من غير #، والمسافة تتكتب _. yt_title لحد 80.`;
async function ask(prompt){let err;for(let a=0;a<10;a++){const model=cfg.models[a%cfg.models.length];try{
  const r=await fetch(`${API}${model}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':KEY},signal:AbortSignal.timeout(100000),body:JSON.stringify({systemInstruction:{parts:[{text:RULES}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,temperature:1,thinkingConfig:{thinkingLevel:'low'}}})});
  if(!r.ok)throw new Error(model+' '+r.status+' '+(await r.text()).slice(0,200));const j=await r.json();return JSON.parse(j.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''))}catch(e){err=e;console.error('retry',e.message);if(/ 40[013] /.test(e.message)&&/API.?key/i.test(e.message))break;await sleep(process.env.GEMINI_URL?10:Math.min(15000*(a+1),60000))}}throw err}
const L=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
function bad(p,sl,links){if(sl.key!=='news')p.source='';const e=[],P=p.points||[],chk=(x,a,b)=>{if(!L(x.t,a)||!L(x.d,b))e.push(`نقطة طولها t=${(x.t||'').length} من ${a} وd=${(x.d||'').length} من ${b} حرف`)};if(!L(p.hook,66))e.push('hook');
 if(sl.type==='video'){if(P.length!==3)e.push('points=3');P.forEach(x=>chk(x,44,95))}
 else if(sl.layout==='mistake'){chk(P[0]||{},54,140)}
 else if(sl.layout==='question'){if(P.length<3||P.length>4||P.some(x=>!L(x.t,34)))e.push('options')}
 else{if(P.length!==3)e.push('points=3');P.forEach(x=>chk(x,44,95))}
 if(!L(p.caption,1100)||p.caption.length<180)e.push(`caption طوله ${(p.caption||'').length} والمطلوب من 250 لـ 600 حرف`);if(!Array.isArray(p.hashtags)||!p.hashtags.length)e.push('hashtags');
 const body=[p.hook,p.caption,...P.flatMap(x=>[x.t,x.d])].join(' ');if(!p.source&&/[%٪]|في المية|في المائة|دراس[ةا]|إحصائي/.test(body))e.push('إحصائية من غير مصدر');
 if(/ضمان|[نيتأ]ضمن|مضمون|خصم|النتا[ئي]ج الأولى|أول نتيجة/.test(body))e.push('فيه وعد أو ضمان أو خصم');const fus=(' '+body.replace(/[،.؟!:\n]/g,' ')+' ').match(/ (هل|يمكنك|التي|الذي|هذا|هذه|الآن|لديك|سوف|قم|كيف) /);if(fus)e.push('كلمة فصحى: '+fus[1]);const odd=body.match(/[\u0590-\u05FF]|[\u0621-\u064A][A-Za-z]|[\u064B-\u0652]{2}/);if(odd)e.push('حروف غريبة جوه الكلام: '+odd[0]);
 if(sl.key==='news'?!links.includes(p.source):0)e.push('source لازم يبقى رابط خبر من القائمة');return e}
const feed=await news(),links=feed.map(n=>n.link),used=hist.slice(-150),posts=[];console.log('news',feed.length);
for(let d=0;d<DAYS;d++){const slots=cfg.day.map(s=>{const rot=s.key==='ROTATE',n=day0+d,key=rot?cfg.rotate[d%cfg.rotate.length]:s.key,b=bank[key];return{...s,key,pillar:rot?cfg.names[key]:s.pillar,about:b?b[(rot?Math.floor(n/7):n)%b.length]:'أهم خبر يفيد صاحب مشروع'}});let todo=slots.map((s,i)=>i),got=[],note='';
 for(let tr=0;tr<4&&todo.length;tr++){const need=todo.map(i=>slots[i]);
  let r;try{r=await ask(`اكتب ${need.length} منشورات بنفس الترتيب ده:\n${need.map((s,i)=>`${i+1}. ${s.type==='video'?'فيديو':'صورة '+s.layout}: ${s.pillar}. الموضوع: ${s.about}`).join('\n')}\n\nعناوين نزلت قبل كده، ما تكررش نفس الزاوية:\n${used.slice(-150).join('\n')||'-'}${need.some(s=>s.key==='news')?'\n\nأخبار آخر أسبوعين:\n'+feed.map(n=>`- ${n.title} (${n.date}) ${n.link}\n  ${n.text}`).join('\n'):''}\n${note}`)}catch(e){if(/API.?key/i.test(e.message))throw e;break}
  const next=[];note='';todo.forEach((i,k)=>{const p=r[k],e=p?bad(p,slots[i],links):['ناقص'];if(e.length){next.push(i);note+=`\nالمحاولة اللي فاتت لمنشور ${slots[i].pillar} اترفضت بسبب: ${e.join('، ')}`;console.error('reject',d,i,e.join())}else got[i]=p});todo=next}
 slots.forEach((s,i)=>{const p=got[i];if(!p)return;used.push(p.hook);const n=posts.length;posts.push({id:`${week}-${String(d*5+i+1).padStart(2,'0')}`,slot:d*5+i,about:s.about,type:s.type,layout:s.layout,seed:n,pillar:s.pillar,hook:p.hook,points:p.points,caption:p.caption.trim(),hashtags:p.hashtags.map(h=>h.replace(/^#/,'').trim().replace(/\s+/g,'_')).slice(0,5),yt_title:(p.yt_title||p.hook).slice(0,95),source:p.source||'',topic:p.hook})})}
if(posts.length<DAYS*5*.6)throw new Error('محتوى قليل: '+posts.length);
fs.writeFileSync(out,JSON.stringify({week,posts},null,1));fs.writeFileSync(histFile,JSON.stringify([...hist,...posts.map(p=>p.topic)].slice(-400),null,1));console.log('posts',posts.length);
