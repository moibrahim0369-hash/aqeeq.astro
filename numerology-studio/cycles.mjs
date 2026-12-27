/* AQEEQ ASTRO - personal calendar adapter. Calculation is delegated to the native life-path engine. */
import {cycleGuide} from './cycles-guide.mjs';
export const CAIRO='Africa/Cairo';
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:CAIRO,year:'numeric',month:'2-digit',day:'2-digit'});
export function cairoISO(now=new Date()){const a=Object.fromEntries(formatter.formatToParts(now).map(x=>[x.type,x.value]));return a.year+'-'+a.month+'-'+a.day}
export function parts(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3];if(y<1||mo<1||mo>12||d<1||d>[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][mo-1])return null;return {y,m:mo,d}}
function digits(n){return String(n).split('').reduce((s,x)=>s+Number(x),0)}
function single(n){while(n>9)n=digits(n);return n}
export function universal(date){const a=parts(date);if(!a)return null;const y=single(digits(a.y));return {year:y,month:single(y+a.m),day:single(y+a.m+a.d)}}
export function personal(birth,date,native){const b=parts(birth),a=parts(date);if(!a||!b||birth>date||!native?.calculatePersonalYear||!native?.calculatePersonalMonth||!native?.calculatePersonalDay)return null;
 const ref={getFullYear:()=>a.y,getMonth:()=>a.m-1,getDate:()=>a.d};
 const y=native.calculatePersonalYear(b.d,b.m,a.y),m=native.calculatePersonalMonth(b.d,b.m,a.y,ref),d=native.calculatePersonalDay(b.d,b.m,a.y,ref);return {year:y,month:m,day:d};}
export const themes={1:['بداية جديدة','القرار والمبادرة'],2:['الصبر والشراكة','الهدوء والتنسيق'],3:['التعبير والانتشار','الكلام والإبداع'],4:['البناء والتنظيم','الترتيب والالتزام'],5:['التغيير والمرونة','التجربة والاختيار'],6:['المسؤولية والانسجام','البيت والرعاية'],7:['المراجعة والعمق','البحث والتأمل'],8:['الإنجاز والإدارة','المقابل والمسؤولية'],9:['الإكمال والتحرير','الحصاد وإنهاء المعلّق'],11:['الإلهام والانتباه','توازن الإحساس مع الوقائع'],22:['البناء واسع النطاق','خطوات عملية ورؤية أكبر']};
const universalNotes={1:'اليوم العام مناسب لطرح فكرة أو بدء خطوة صغيرة. خليك واضح في اللي عايزه، من غير ما تستعجل رد الناس أو تعتبر اختلافهم تحدي.',2:'التركيز العام على التعاون والاستماع والاتفاقات. خد مساحة قبل الرد، خصوصًا لو الرسالة اللي وصلتك محتملة أكتر من معنى.',3:'اليوم العام يشجع التعبير والمشاركة. اخرج بفكرة واحدة واضحة بدل ما تشتت الانتباه في كلام كتير. الضحك مش بديل عن الصراحة.',4:'الموضوع العام هو النظام والأساس. رتب حاجة مؤجلة، راجع المواعيد، وسيب مساحة للتغيير لو الظروف اتبدلت.',5:'اليوم العام مرتبط بالحركة والتنوع. جرب طريقة مختلفة، من غير ما تحوّل الفضول لقرار كبير من غير مراجعة.',6:'الاهتمام بالبيت والناس القريبة ممكن يبقى موضوع اليوم العام. الرعاية مش معناها إن حد يلغي احتياجه أو يتحمل مسؤولية التاني.',7:'موضوع اليوم العام المراجعة والهدوء. اسأل، اقرأ، وخد وقت لفهم الكلام؛ متحولش انطباع أول لحقيقة عن شخص.',8:'اليوم العام بيركز على الإدارة والاتفاقات والوقت. احسب الموارد والجهد، ومتشوفش كل اختلاف على إنه صراع قوة.',9:'موضوع اليوم العام إنهاء مهمة أو مراجعة حاجة بتتكرر. التحرر ممكن يكون تغيير عادة بسيطة، مش بالضرورة قرار كبير أو قطيعة.'};
const $=id=>document.getElementById(id);
function node(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
const datasets=new Map();
async function dataset(kind){if(!datasets.has(kind)){datasets.set(kind,fetch('/assets/data/life-path-eg/v1/individual/personal_'+kind+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('load');return r.json()}).then(d=>{if(!Array.isArray(d.records))throw Error('data');return d.records}).catch(e=>{datasets.delete(kind);throw e}))}return datasets.get(kind)}
const periods=['year','month','day'];
const sectorLabels=['الشغل والمهنة','المال والإدارة','الحب والعلاقات','تنبيه وخطوة عملية'];
const labels={year:'السنة الشخصية',month:'الشهر الشخصي',day:'اليوم الشخصي'};
let following=true,last='',seq=0;
async function render(){if(!$('cycleDate'))return;const today=cairoISO(),date=$('cycleDate').value,birth=$('cycleBirth').value,root=$('cycleResults');const t=++seq;root.replaceChildren();
 const a=parts(date),all=universal(date);$('cycleNotice').textContent='';
 if(!a||!all){$('cycleNotice').textContent='اختار تاريخ قراءة صحيح.';return}
 const month=new Intl.DateTimeFormat('ar-EG',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,a.m-1,1)));
 $('cycleWindow').textContent='اليوم: '+date+' • من 00:00 لحد منتصف الليل التالي بتوقيت القاهرة. الشهر '+month+' '+a.y+'؛ السنة من 1 يناير حتى نهاية ديسمبر.';
 const card=node('article');card.className='cycle-card';card.append(node('h3','اليوم العام '+all.day+' • '+themes[all.day][1]),node('p',universalNotes[all.day]),node('small','السنة العامة '+all.year+' • الشهر العام '+all.month+' • قراءة مشتركة لجميع الناس، مش تفسير شخصي.'));root.append(card);
 if(!birth){$('cycleNotice').textContent='اكتب تاريخ ميلادك علشان يظهر رقم السنة والشهر واليوم الشخصي؛ رقم مسار الحياة لوحده مش كفاية.';return}
 if(birth>today||!parts(birth)){ $('cycleNotice').textContent='اكتب تاريخ ميلاد صالح غير مستقبلي.';return }
 const result=personal(birth,date,globalThis.AqeqNameReadings);if(!result){$('cycleNotice').textContent='تاريخ القراءة لازم يكون في يوم الميلاد أو بعده.';return}
 const path=globalThis.AqeqLifePathCore?.fromISO(birth);const upcoming=+today.slice(0,4)+1;const next=personal(birth,String(upcoming)+'-01-01',globalThis.AqeqNameReadings);
 const quick=node('article');quick.className='cycle-card cycle-summary';quick.append(node('h3','ملخص القراءة الشخصية'),node('p','مسار الحياة: '+path+' • السنة '+a.y+': '+result.year.value+' • الشهر: '+result.month.value+' • اليوم: '+result.day.value+(next&&upcoming!==a.y?' • السنة القادمة '+upcoming+': '+next.year.value:'')));const jump=node('button','افتح تفسير مسار الحياة '+path);jump.onclick=()=>document.dispatchEvent(new CustomEvent('aq:cycle-path',{detail:path}));quick.append(jump);root.append(quick);
 const specs=periods.map(kind=>({kind,info:result[kind],year:a.y,preview:false}));if(next&&upcoming!==a.y)specs.splice(1,0,{kind:'year',info:next.year,year:upcoming,preview:true});
 const cards=specs.map(({kind,info,year,preview})=>{const box=node('article');box.className='cycle-card';const name=themes[info.value];box.append(node('h3',(preview?'السنة الشخصية '+year+' (القادمة)':labels[kind])+' '+info.value+' • '+name[0]),node('p',kind==='year'?'المحور العام خلال سنة '+year:kind==='month'?'المحور خلال '+month+' '+a.y:'المحور خلال '+date));const infoEl=node('p','جاري تحميل القراءة…');box.append(infoEl);root.append(box);const sections=cycleGuide[kind]?.[info.value];if(sections){for(let i=0;i<sections.length;i++){const d=node('details');d.open=true;d.append(node('summary',sectorLabels[i]),node('p',sections[i]));box.append(d)}}return {kind,info,box,infoEl}});
 await Promise.all(cards.map(async ({kind,info,box,infoEl})=>{try{const rows=await dataset(kind);if(t!==seq)return;const k='individual/personal_'+kind+'/'+info.value,r=rows.find(x=>x.reading_key===k&&x.source_version==='life-path-editorial-v1'&&x.payload?.status==='approved'&&x.payload?.readingKey===k);if(!r)throw Error('missing');infoEl.remove();for(const b of r.payload.blocks){const d=node('details');d.open=true;d.append(node('summary',b.heading));for(const p of b.paragraphs)d.append(node('p',p));box.append(d)}if(r.payload.questions?.length){const q=node('details');q.append(node('summary','أسئلة للتأمل واللايف'));for(const x of r.payload.questions)q.append(node('p',x));box.append(q)}}catch{if(t===seq)infoEl.textContent='القراءة النصية غير متاحة الآن؛ الرقم المحسوب ظاهر فوق.'}}));
}
export function bindCycles(){const date=$('cycleDate'),birth=$('cycleBirth'),panel=$('cyclesPanel');date.value=cairoISO();birth.max=cairoISO();last=cairoISO();
 $('cycleToday').onclick=()=>{following=true;date.value=cairoISO();render()};
 $('cycleNext').onclick=()=>{following=false;date.value=String(+cairoISO().slice(0,4)+1)+'-01-01';render()};
 date.onchange=()=>{following=date.value===cairoISO();render()};birth.onchange=render;
 $('cycleCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('cycleWindow').textContent+'\n'+$('cycleResults').textContent);$('cycleCopyStatus').textContent='تم نسخ القراءة.'}catch{$('cycleCopyStatus').textContent='تقدر تحدد النص وتنسخه يدويًا.'}};
 $('cycleOpen').onclick=()=>{panel.open=true;render();panel.scrollIntoView({block:'start'})};panel.addEventListener('toggle',()=>{if(panel.open)render()});
 const tick=()=>{const today=cairoISO();if(today===last)return;last=today;birth.max=today;$('cycleNext').textContent='السنة الجديدة '+(+today.slice(0,4)+1);if(following)date.value=today;if(panel.open)render()};$('cycleNext').textContent='السنة الجديدة '+(+last.slice(0,4)+1);setInterval(tick,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
}
export function setCycleBirth(value){if(!$('cycleBirth'))return;$('cycleBirth').value=value||'';if($('cyclesPanel').open)render()}
export async function preloadCycles(){return Promise.all(periods.map(dataset))}
