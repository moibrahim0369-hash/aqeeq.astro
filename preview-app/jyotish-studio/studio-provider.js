(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.AqStudioProvider=api;})(globalThis,function(){
"use strict";
const revision="lahiri-mean-v2";
const signs=["الحمل","الثور","الجوزاء","السرطان","الأسد","العذراء","الميزان","العقرب","القوس","الجدي","الدلو","الحوت"];
const names={sun:"الشمس",moon:"القمر",mars:"المريخ",mercury:"عطارد",jupiter:"المشتري",venus:"الزهرة",saturn:"زحل",node:"راهو",ketu:"كيتو"};
const ruler=["mars","venus","mercury","moon","sun","mercury","venus","mars","jupiter","saturn","saturn","jupiter"];
const date=(ms,tz="UTC")=>new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short",timeZone:tz}).format(ms);
const degrees=v=>Number.isFinite(v)?v.toFixed(3)+"°":"غير متاح";
function required(x,name){if(!x)throw Error("المحرك المطلوب غير متاح: "+name);return x}
function build(engine,input){
 const A=required(engine.Astro,"Astro"), S=required(engine.AqJyotishStudio,"studio");
 const d=/^(\d{4})-(\d{2})-(\d{2})$/.exec(input.date||""), t=/^(\d{2}):(\d{2})$/.exec(input.time||"");
 if(!d||!t)throw Error("أدخل تاريخ ووقت الميلاد الفعليين؛ لا نفترض وقتًا من عندنا.");
 if(!input.city?.trim()||!String(input.lat??"").trim()||!String(input.lon??"").trim()||!input.tz?.trim())throw Error("اختر مكان الميلاد والمنطقة الزمنية.");
 const lat=Number(input.lat),lon=Number(input.lon);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>89||Math.abs(lon)>180)throw Error("الإحداثيات غير صحيحة.");
 const [y,m,day]=d.slice(1).map(Number),[hh,mm]=t.slice(1).map(Number);
 if(y<1900||y>2100)throw Error("نطاق هذه المعاينة من 1900 إلى 2100.");
 const tz=input.tz.trim();try{new Intl.DateTimeFormat("ar-EG",{timeZone:tz});}catch{throw Error("المنطقة الزمنية غير صحيحة؛ اختر مدينة من القائمة أو أدخل رمزًا مثل Africa/Cairo.");}
 // No Date.UTC normalization: delegate strict timezone validation to the existing engine.
 let utcMs; const manual=String(input.offset??"").trim();
 if(manual){
  const offset=Number(manual);
  if(!Number.isFinite(offset)||Math.abs(offset)>14||Math.abs(offset*60-Math.round(offset*60))>1e-7)throw Error("أدخل فرق UTC بالساعات والدقائق ضمن ±14 ساعة؛ مثل 5.75 لفرق +5:45.");
  utcMs=A.localToUtcMs(y,m,day,hh,mm,"UTC")-Math.round(offset*60)*60000;
 }else utcMs=A.localToUtcMs(y,m,day,hh,mm,tz);
 const offsetMinutes=manual?Math.round(Number(manual)*60):A.tzOffsetMin(tz,utcMs);
 const abs=Math.abs(Math.round(offsetMinutes)),offsetLabel="UTC"+(offsetMinutes<0?"−":"+")+String(Math.floor(abs/60)).padStart(2,"0")+":"+String(abs%60).padStart(2,"0");
 if(utcMs>Date.now())throw Error("تاريخ الميلاد في المستقبل.");
 const sky=A.vedicSky(utcMs);if(sky.revision!==revision)throw Error("إصدار المحرك غير مطابق.");
 const ch=A.chart({utcMs,lat,lon,hs:"whole",known:true});
 const margin=Number(input.margin??0);if(![0,0.5,1,2,5,10].includes(margin))throw Error("هامش دقة وقت الميلاد غير مدعوم.");
 const natal={ch,utcMs,y,placeName:input.city,zone:tz,birthMargin:margin};
 const adapter=S.fromNatal(engine,natal);const sid=engine.AqEam.siderealChart(natal);
 return {natal,adapter,sid,offsetLabel,manualOffset:!!manual,input:{...input,lat,lon,tz},key:JSON.stringify(input)};
}
function pair(engine,a,b,groomIsA){
 const make=x=>{const p=k=>x.sid.bodies.find(y=>y.key===k)?.lon;return {known:true,asc:x.sid.asc,moon:p("moon"),mars:p("mars"),jupiter:p("jupiter")}};
 return required(engine.AqVedicCompat,"AqVedicCompat").compute(make(a),make(b),{groomIsA});
}
const transitKeys=['sun','moon','mercury','venus','mars','jupiter','saturn','node','ketu'];
const transitStationKeys=new Set(['mercury','venus','mars','jupiter','saturn']);
const transitHour=3600000,transitMaxDays=370;
const transitNorm=x=>((x%360)+360)%360;
const transitDelta=(a,b)=>transitNorm(a-b+180)-180;
function scanTransits(A,start,end,asc){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||!Number.isFinite(asc))throw Error('الفترة أو الطالع غير صالح لمسح العبور.');
 const stop=Math.min(end,start+transitMaxDays*24*transitHour),lagna=Math.floor(transitNorm(asc)/30);
 const house=s=>(s-lagna+12)%12+1,events=[];
 for(const key of transitKeys){
  const cache=new Map();
  function at(t){if(!cache.has(t)){const L=A.siderealLongitudeAt(key==='ketu'?'node':key,t);
    if(!Number.isFinite(L))throw Error('موضع العبور غير متاح من المحرك.');
    cache.set(t,transitNorm(L+(key==='ketu'?180:0)));}return cache.get(t);}
  const sign=t=>Math.floor(at(t)/30);
  const forward=t=>transitDelta(at(t+transitHour),at(t-transitHour))>=0;
  function firstChanged(a,b,sample){const left=sample(a);while(b-a>1){const m=a+Math.floor((b-a)/2);if(sample(m)===left)a=m;else b=m;}return b;}
  function emit(type,t,info){if(t>=start&&t<stop)events.push({type,key,t,lon:at(t),...info});}
  function ingress(a,b){const from=sign(a),to=sign(b);if(from===to)return;const t=firstChanged(a,b,sign);
    emit('ingress',t,{from,to,fromHouse:house(from),house:house(to),direct:(to-from+12)%12===1});}
  // Twelve-hour brackets and two-hour centered speed, as in the tested annual model.
  // Splitting at a station catches retrograde exits and reentries in one bracket.
  const stations=transitStationKeys.has(key);
  let a=start-1,ad=stations?forward(a):false;
  while(a<stop){const b=Math.min(stop,a+12*transitHour),bd=stations?forward(b):false;
   if(stations&&ad!==bd){const t=firstChanged(a,b,forward);ingress(a,t);ingress(t,b);emit('station',t,{house:house(sign(t)),sign:sign(t),direct:bd});}
   else ingress(a,b);a=b;ad=bd;
  }
 }
 events.sort((a,b)=>a.t-b.t||transitKeys.indexOf(a.key)-transitKeys.indexOf(b.key));
 return {start,end:stop,complete:stop===end,events};
}
function periodWindow(engine,ctx,start,end,{year=null,month=null,loc=null}={}){
 const A=engine.Astro,tz=ctx.input.tz;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end<=ctx.natal.utcMs)throw Error("الفترة غير صحيحة أو قبل الميلاد.");
 const anchor=Math.max(start,ctx.natal.utcMs);
 const keys=["sun","moon","mars","mercury","jupiter","venus","saturn","node"];
 const at=ms=>keys.map(k=>{const l=A.siderealLongitudeAt(k,ms),s=Math.floor(l/30);return {key:k,lon:l,sign:s,house:(s-Math.floor(ctx.sid.asc/30)+12)%12+1}});
 let v=null;const annual=()=>{if(!year)throw Error("اختر سنة للعودة الشمسية");return v??(v=ctx.adapter.annual(year,loc||{lat:ctx.input.lat,lon:ctx.input.lon}));};
 const intervals=[];for(const d of ctx.adapter.dashas())if(d.s<end&&d.e>anchor)for(const a of engine.AqVedic.antars(d))if(a.s<end&&a.e>anchor)for(const p of engine.AqVedic.pratyantars(a))if(p.s<end&&p.e>anchor)intervals.push({maha:d.lord,antar:a.lord,prat:p.lord,s:Math.max(p.s,anchor),e:Math.min(p.e,end)});
 let transitCache;const transitEvents=()=>transitCache??(transitCache=scanTransits(A,anchor,end,ctx.sid.asc));
 return {year,month,start:anchor,end,first:at(anchor),last:at(end-1),intervals,annual,tz,transitEvents};
}
function period(engine,ctx,year,month,loc){
 const y=Number(year),m=Number(month||1),tz=ctx.input.tz;
 if(!Number.isInteger(y)||y<1900||y>2100||!Number.isInteger(m)||m<1||m>12)throw Error("حدد فترة صحيحة.");
 const A=engine.Astro,start=A.localToUtcMs(y,m,1,0,0,tz,"compatible"),end=month?A.localToUtcMs(m===12?y+1:y,m===12?1:m+1,1,0,0,tz,"compatible"):A.localToUtcMs(y+1,1,1,0,0,tz,"compatible");
 return periodWindow(engine,ctx,start,end,{year:y,month:month?m:null,loc});
}
function calendarRange(engine,ctx,kind,startText,endText,now=Date.now()){
 const tz=ctx.input.tz, A=engine.Astro;
 const dayParts=ms=>{const p=new Intl.DateTimeFormat("en-US",{timeZone:tz,year:"numeric",month:"numeric",day:"numeric"}).formatToParts(ms);return ["year","month","day"].map(k=>Number(p.find(x=>x.type===k).value));};
 const parse=text=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(text||"");if(!m)throw Error("حدد تاريخ بداية ونهاية صالحين");const v=m.slice(1).map(Number), check=new Date(Date.UTC(v[0],v[1]-1,v[2]));if(v[0]<1900||v[0]>2100||check.getUTCFullYear()!==v[0]||check.getUTCMonth()!==v[1]-1||check.getUTCDate()!==v[2])throw Error("تاريخ غير صحيح");return v;};
 const shift=(p,days)=>{let d=new Date(Date.UTC(p[0],p[1]-1,p[2]+days));return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
 const shiftMonth=(p,n)=>{let d=new Date(Date.UTC(p[0],p[1]-1+n,1));let y=d.getUTCFullYear(),m=d.getUTCMonth()+1;return [y,m,Math.min(p[2],new Date(Date.UTC(y,m,0)).getUTCDate())]};
 const local=p=>A.localToUtcMs(...p,0,0,tz,"compatible");
 let a,b;
 if(kind==="today"||kind==="tomorrow"){a=shift(dayParts(now),kind==="tomorrow"?1:0);b=shift(a,1);}
 else if(kind==="custom"||kind==="multi"){a=parse(startText);b=shift(parse(endText),1);}
 else {a=startText?parse(startText):dayParts(now);if(kind==="week")b=shift(a,7);else if(kind==="month")b=shiftMonth(a,1);else if(kind==="quarter")b=shiftMonth(a,3);else if(kind==="half")b=shiftMonth(a,6);else if(kind==="year")b=shiftMonth(a,12);else throw Error("نوع الفترة غير معروف");}
 const start=local(a),end=local(b);
 if(end-start>3660*864e5)throw Error("الفترة المخصصة لا تتجاوز عشر سنوات في هذه النسخة");
 return periodWindow(engine,ctx,start,end);
}
// Interpret domain activation from the natal house occupied and houses ruled by each
// period lord. Keep this separate from predictive rules: no event or probability is inferred.
const periodKeys=["ketu","venus","sun","moon","mars","node","jupiter","saturn","mercury"];
const houseThemes=["الهوية والحضور","الموارد والدخل والكلام","التواصل والمهارات والإخوة","الطفولة والسكن والجذور","التعليم والإبداع والعاطفة","العمل اليومي والالتزامات والعادات","العلاقات والعقود والشراكات","الموارد المشتركة والميراث والتحولات","الدراسة العليا والسفر والمعتقدات","المهنة والمكانة والمسؤوليات","المكاسب والجمهور والشبكات الاجتماعية","الاغتراب والخلوة والإنفاق والحدود"];
function lifePeriods(engine,ctx,level=1,majorIndex=null,antarIndex=null){
 if(![1,2,3].includes(level))throw Error("مستوى داشا غير مدعوم");
 const V=engine.AqVedic, map=ctx.adapter.chart(1), birth=ctx.natal.utcMs;
 if(!ctx.adapter.known||!Number.isInteger(map.lagna))throw Error("وقت ميلاد معلوم مطلوب");
 const major=ctx.adapter.dashas();
 const clip=p=>({...p,s:Math.max(p.s,birth),originalStart:p.s});
 const relevant=p=>p.e>birth;
 const planetFacts=lord=>{
  const key=periodKeys[lord],p=map.items.find(x=>x.key===key);
  if(!p||!Number.isInteger(p.house))throw Error("موضع حاكم الفترة غير متاح");
  const occupied=p.house+1, ruled=Array.from({length:12},(_,i)=>i+1).filter(h=>ruler[(map.lagna+h-1)%12]===key);
  const dignity=engine.AqVedicNarratives.dignity(p);
  return {key,occupied,ruled,topics:[...new Set([occupied,...ruled])].map(h=>houseThemes[h-1]),dignity,retro:!!p.retro};
 };
 const pick=(list,index,label)=>{if(!Number.isInteger(index)||!list[index])throw Error("اختر "+label);return list[index]};
 const active=major.findIndex(p=>p.s<=Date.now()&&Date.now()<p.e);
 const mi=majorIndex??(active>=0?active:0), m=pick(major,mi,"الفترة الكبرى");
 const antars=V.antars(m).filter(relevant);
 const current=antars.findIndex(p=>p.s<=Date.now()&&Date.now()<p.e);
 const ai=antarIndex??(current>=0?current:0), a=pick(antars,ai,"الفترة الفرعية");
 const entries=(level===1?major:level===2?antars:V.pratyantars(a)).filter(relevant).map(p=>{
  const chain=level===1?[p.lord]:level===2?[m.lord,p.lord]:[m.lord,a.lord,p.lord];
  return {...clip(p),chain,indicators:[...new Set(chain)].map(planetFacts)};
 });
 return {entries,major:major.map(clip),antars:antars.map(clip),majorIndex:mi,antarIndex:ai};
}
function lifeRows(engine,ctx,level,majorIndex,antarIndex){
 const data=lifePeriods(engine,ctx,level,majorIndex,antarIndex), V=engine.AqVedic.T.LORDS;
 return [["حدود القراءة","الموضوعات المرتبطة بالبيوت الميلادية للحكام؛ ليست أحداثًا مؤكدة أو مواعيد زواج أو مكسب. بداية أول فترة معروضة مقصوصة عند الميلاد بعد حساب التقسيم الأصلي."],
 ...data.entries.map(p=>[p.chain.map(k=>V[k]).join(" / "),date(p.s,ctx.input.tz)+" — "+date(p.e,ctx.input.tz)+" · عمر تقريبي "+Math.floor((p.s-ctx.natal.utcMs)/(365.25*864e5))+"–"+Math.floor((p.e-ctx.natal.utcMs)/(365.25*864e5))+" سنة\n"+p.indicators.map(f=>names[f.key]+": موجود في البيت "+f.occupied+(f.ruled.length?"، ويحكم "+f.ruled.join(" و"):"، لا تُسند له حاكمية برج في هذه القاعدة")+(f.dignity?" · "+({exalted:"شرف",debilitated:"هبوط",own:"برج الحكم"}[f.dignity]||f.dignity):"")+(f.retro?" · متراجع":"")+"؛ محاور القراءة: "+f.topics.join("، ")).join("\n")])];
}
function facts(engine,ctx){
 const map=ctx.adapter.chart(1),planet=k=>map.items.find(x=>x.key===k);
 const placement=p=>p?signs[p.sign]+" · البيت "+(p.house+1)+" · "+degrees(p.lon%30)+(p.retro?" ℞":""):"غير متاح";
 const pl=(...keys)=>keys.map(k=>[names[k]||k,placement(planet(k))]);
 const houseLord=h=>Number.isInteger(h)&&h>=1&&h<=12&&Number.isInteger(map.lagna)&&map.lagna>=0&&map.lagna<12?ruler[(map.lagna+h-1)%12]:null;
 const house=(...hs)=>hs.map(h=>{const s=(map.lagna+h-1)%12,k=houseLord(h),p=planet(k);return ["البيت "+h,signs[s]+" · الحاكم: "+names[k]+" — "+placement(p)+" · الموجودون: "+(map.items.filter(q=>q.house===h-1).map(q=>q.name).join("، ")||"لا كواكب")];});
 const varga=n=>{const m=ctx.adapter.chart(n);return [["الخريطة D"+n,"الطالع "+signs[m.lagna]],...m.items.map(p=>[p.name,signs[p.sign]+" · البيت "+(p.house+1)])];};
 const nk=()=>{const p=planet("moon");const part=360/27,i=Math.floor(p.lon/part),pada=Math.floor((p.lon%part)/(part/4))+1;const n=engine.AqVedic.T.NK[i];return [["Janma Nakshatra",Array.isArray(n)?n[0]:n],["Pada",pada],["حاكم الناكشاترا",engine.AqVedic.T.LORDS[i%9]]];};
 const dosha=k=>{const x=ctx.adapter.doshas().doshas[k];return [["الحالة",x.present===true?"منطبقة وفق القاعدة":x.present==="partial"?"جزئية / مخففة":"لا تنطبق وفق القاعدة"],...(x.lines||[]).map((v,i)=>["الدلالة "+(i+1),v]),...(x.cancel||[]).map(v=>["عامل تخفيف",v])];};
 const yoga=()=>ctx.adapter.doshas().yogas.map(x=>[x.id,x.line]);
 const dasha=()=>ctx.adapter.dashas().map(d=>[engine.AqVedic.T.LORDS[d.lord],date(d.s,ctx.input.tz)+" — "+date(d.e,ctx.input.tz)]);
 const active=ms=>{const r=ctx.adapter.active(ms);return Object.entries(r).filter(([,v])=>v).map(([k,v])=>[{maha:"Mahadasha",antar:"Antardasha",prat:"Pratyantardasha"}[k],engine.AqVedic.T.LORDS[v.lord]+" · "+date(v.s,ctx.input.tz)+" — "+date(v.e,ctx.input.tz)]);};
 let sadeCache;const sade=()=>{const x=sadeCache??(sadeCache=engine.AqStudioNative.sadeCycles({ch:ctx.sid}));return [["الحالة الآن",x.active<0?"خارج المراحل النشطة":"المرحلة "+(x.active+1)],...x.cl.flatMap((c,i)=>c.ph.flatMap((l,j)=>l.map(p=>["دورة "+(i+1)+" · المرحلة "+(j+1),date(p.s,ctx.input.tz)+" — "+date(p.e,ctx.input.tz)])))];};
 return {map,pl,house,houseLord,varga,nk,dosha,yoga,dasha,active,sade,placement,planet};
}
return {revision,signs,names,date,degrees,build,pair,period,calendarRange,scanTransits,facts,lifePeriods,lifeRows,periodLordKey:lord=>Number.isInteger(lord)&&lord>=0?periodKeys[lord]??null:null};
});
