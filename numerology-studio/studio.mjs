import {paths,meta,chapters,keys,oldVersion,newVersion,parseNumber,selectChapter,validRow,countWords} from './model.mjs';
const $=id=>document.getElementById(id), make=(tag,t)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;return x};
let n=1,chapter='core',size=20,cache=new Map(),notes=new Map(),checks=new Map(),inflight=new Map(),current=[];
const core=globalThis.AqeqLifePathCore;
const authorized=()=>true;
async function fetchNumber(num){
 if(cache.has(num))return cache.get(num);
 if(inflight.has(num))return inflight.get(num);
 const p=(async()=>{const res=await fetch('/assets/data/life-path-eg/v1/studio/'+num+'.json',{credentials:'same-origin'});
 if(!res.ok)throw Error('load');const body=await res.json();if(!Array.isArray(body.records))throw Error('load');
 const allowed=keys(num),rows=body.records.filter(r=>validRow(r,allowed));cache.set(num,rows);return rows})();
 inflight.set(num,p);try{return await p}finally{if(inflight.get(num)===p)inflight.delete(num)}
}
function updateButtons(){for(const b of $('numbers').children)b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n));for(const b of $('chapters').children)b.setAttribute('aria-pressed',String(b.dataset.id===chapter));const m=meta[paths.indexOf(n)];$('pathNumber').textContent=n;$('pathTitle').textContent=m[0];$('pathMeta').textContent='الحاكم العددي: '+m[1]+' | الأقرب نفسيًا: '+m[2]}
const key=()=>n+'/'+chapter;
function render(rows){current=selectChapter(rows,n,chapter);let c=chapters.find(x=>x[0]===chapter);$('chapterTitle').textContent=c[1];$('subtopics').textContent='محاور التوسعة المستهدفة: '+c[2].join(' • ');$('reading').replaceChildren();$('questions').replaceChildren();$('notes').value=notes.get(key())||'';const words=countWords(current);$('status').textContent=words?(words.toLocaleString('ar-EG')+' كلمة متاحة • '+(words<1500?'محتوى أولي، التوسعة لم تكتمل':'بلغ الحد الأدنى المستهدف؛ يحتاج مراجعة تحريرية')):'الفصل لسه محتاج كتابة؛ مفيش نص بديل مكرر.';$('copy').disabled=!words;
for(const r of current){const p=r.payload;const section=make('section');section.append(make('h3',p.title),make('small',r.source_version===oldVersion?'من مكتبة الخبير الحالية':'إضافة خاصة بالاستوديو'));for(const b of p.blocks){const d=make('details');d.open=true;d.append(make('summary',b.heading));for(const t of b.paragraphs)d.append(make('p',t));section.append(d)}$('reading').append(section)}
if(current.length){$('questions').append(make('h3','أسئلة اللايف'));const q=[...new Set(current.flatMap(r=>r.payload.questions))];q.forEach((t,i)=>{const label=make('label');label.className='question';const cb=make('input');cb.type='checkbox';const k=key()+'/'+i;cb.checked=!!checks.get(k);cb.addEventListener('change',()=>checks.set(k,cb.checked));label.append(cb,make('span',t));$('questions').append(label)})}}
let seq=0;async function show(){updateButtons();const s=++seq,num=n;current=[];$('reading').replaceChildren();$('questions').replaceChildren();$('notes').value=notes.get(key())||'';$('copy').disabled=true;$('chapterTitle').textContent=chapters.find(x=>x[0]===chapter)[1];$('subtopics').textContent='';$('status').textContent='جاري تحميل النص…';try{const rows=await fetchNumber(num);if(s===seq&&authorized()&&num===n)render(rows)}catch{if(s===seq&&authorized())$('status').textContent='تعذّر تحميل النص. جرّب تاني أو اختار رقم تم تحميله.'}}
function choose(num){if(!paths.includes(num)){$('calcStatus').textContent='اكتب رقم صحيح أكبر من صفر أو تاريخ ميلاد صالح.';return}n=num;show()}
for(const x of paths){const b=make('button',x);b.dataset.n=x;b.onclick=()=>{choose(x);$('direct').value=x;$('calcStatus').textContent='تم اختيار المسار '+x};$('numbers').append(b)}
for(const [id,title] of chapters){const b=make('button',title);b.dataset.id=id;b.onclick=()=>{chapter=id;show()};$('chapters').append(b)}
$('calculate').onclick=()=>{const v=$('birth').value;if(!v||v>new Date().toISOString().slice(0,10)){ $('calcStatus').textContent='اكتب تاريخ ميلاد صحيح غير مستقبلي.';return}const out=core.fromISO(v);if(out){$('calcStatus').textContent='مسار الحياة: '+out+' • نجمع كل خانات التاريخ ونختزل مع إبقاء 11 و22 و33';$('direct').value=out}choose(out)};
$('lookup').onclick=()=>{const x=parseNumber($('direct').value,core);if(x)$('calcStatus').textContent='المسار الأساسي: '+x;choose(x)};$('direct').onkeydown=e=>{if(e.key==='Enter')$('lookup').click()};
$('notes').oninput=()=>{if(authorized())notes.set(key(),$('notes').value.slice(0,8000))};$('clear').onclick=()=>{notes.delete(key());for(const k of checks.keys())if(k.startsWith(key()+'/'))checks.delete(k);if(cache.has(n))render(cache.get(n))};
$('live').onclick=()=>{const on=document.body.classList.toggle('live');$('live').textContent=on?'خروج من وضع اللايف':'وضع اللايف';if(on)$('readingPanel').scrollIntoView({block:'start'})};
function font(d){size=Math.max(16,Math.min(38,size+d));document.documentElement.style.setProperty('--reading-size',size+'px')}$('smaller').onclick=()=>font(-2);$('bigger').onclick=()=>font(2);
$('copy').onclick=async()=>{if(!authorized()||!current.length)return;const body=current.map(r=>r.payload.title+'\n'+r.payload.blocks.map(b=>b.heading+'\n'+b.paragraphs.join('\n\n')).join('\n\n')+'\n'+r.payload.questions.join('\n')).join('\n\n');try{await navigator.clipboard.writeText(body);$('status').textContent='تم النسخ. النص أصبح في حافظة جهازك.'}catch{$('status').textContent='النسخ غير متاح؛ تقدر تحدد النص وتنسخه يدويًا.'}};
$('preload').onclick=()=>{show();if(cache.has(n))$('status').textContent='فصول الرقم المحفوظة حاليا متاحة داخل الجلسة فقط.'};
$('lock').onclick=()=>{notes.clear();checks.clear();$('birth').value='';$('direct').value='';$('calcStatus').textContent='';n=1;chapter='core';show()};show();
