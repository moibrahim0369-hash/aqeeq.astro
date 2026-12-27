/* Aqeeq Jyotish Lab: educational transforms over the existing Lahiri engine. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AqJyotishLab=api})(typeof window==='object'?window:globalThis,function(){
'use strict';
const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const signStyles=['مبادرة وجرأة','ثبات وقيمة','فضول وتواصل','رعاية وأمان','حضور وإبداع','تحليل وإتقان','توازن وتفاوض','عمق وتحول','بحث ومعنى','تنظيم ومسؤولية','استقلال ونُظم','خيال وتعاطف'];
const rulers=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const planets=[
['sun','الشمس','Su','الإرادة والسلطة والحيوية',0,6],
['moon','القمر','Mo','الاحتياج العاطفي والاستجابة والأمان',1,7],
['mars','المريخ','Ma','المبادرة والدفاع والمنافسة',9,3],
['mercury','عطارد','Me','التمييز والكلام والتعلم والتجارة',5,11],
['jupiter','المشتري','Ju','الحكمة والمعرفة والتوسع',3,9],
['venus','الزهرة','Ve','العلاقات والذوق والقيمة والمتعة',11,5],
['saturn','زحل','Sa','الوقت والحدود والمسؤولية والمثابرة',6,0],
['node','راهو','Ra','الرغبة والتوسع في المجهول',null,null],
['ketu','كيتو','Ke','التجرد والتحرر والانسحاب',null,null]
];
const houses=[
['الهوية والجسد','Kendra / Trikona','إزاي بتبدأ وتقدم نفسك؟','الطالع وحاكمه هما نقطة البداية.'],
['المال والأسرة والكلام','Maraka','إيه اللي بتعتبره قيمة وتراكمه؟','فرّق بين المال المتراكم ومكاسب البيت 11.'],
['المهارة والمبادرة والإخوة','Upachaya','إيه اللي بتحسنه بالممارسة؟','الجهد الشخصي أهم من انتظار الفرصة.'],
['البيت والأم والأمان','Kendra','إيه اللي بيخليك تحس إنك في بيتك؟','افحص القمر وحاكم الرابع.'],
['الذكاء والإبداع والأبناء','Trikona','إزاي بتحول المعرفة لإبداع؟','افحص حاكم الخامس والمشتري من غير أحكام قطعية.'],
['الخدمة والمنافسة والديون','Dusthana / Upachaya','إزاي بتواجه المشكلات والالتزامات؟','بيت صعوبات ونمو مع الوقت؛ مش نحس مطلق.'],
['الزواج والشراكات','Kendra / Maraka','إزاي بتشارك شخص تاني؟','اقرأ مع الزهرة وD9 من غير ضمان للنتيجة.'],
['التحولات والميراث والمال المشترك','Dusthana','إزاي بتتعامل مع التغيير وفقدان السيطرة؟','افصل الموارد المشتركة عن المال الشخصي.'],
['المعرفة والمعلم والدارما','Trikona','إيه المبادئ اللي بترشدك؟','افحص حاكم التاسع والمشتري.'],
['المهنة والمكانة والفعل','Kendra / Upachaya','إيه دورك ومسؤوليتك قدام الناس؟','اقرأ مع D10 بعد D1.'],
['المكاسب والدوائر والطموحات','Upachaya','إزاي بتترجم جهدك لمكاسب؟','ميّز المكاسب عن الدخل المدخر في الثاني.'],
['النفقات والعزلة والتحرر','Dusthana','إيه اللي محتاج تسيبه أو تحط له حدود؟','افحص النفقات والراحة، لا تفترض خسارة حتمية.']
];
const mod=(n,m=12)=>((n%m)+m)%m;
const norm=n=>mod(n,360);
const sign=n=>Math.floor(norm(n)/30);
const house=(s,asc)=>mod(s-asc)+1;
const signAt=(h,asc)=>mod(asc+h-1);
const name=k=>planets.find(p=>p[0]===k)?.[1]||'—';
const lordHouses=(k,asc)=>rulers.map((r,s)=>r===k?house(s,asc):null).filter(Boolean).sort((a,b)=>a-b);
function drishti(key,h){
  // Parashari whole-sign teaching convention; nodal aspects intentionally not assumed.
  const offsets=key==='saturn'?[3,7,10]:key==='mars'?[4,7,8]:key==='jupiter'?[5,7,9]:['node','ketu'].includes(key)?[]:[7];
  return offsets.map(n=>({count:n,house:mod(h+n-2)+1}));
}
function nak(lon){
  const n=norm(lon),unit=360/27,idx=Math.min(26,Math.floor(n/unit)),pada=Math.min(4,Math.floor((n-idx*unit)/(unit/4))+1);
  return {idx,pada,lordIdx:idx%9};
}
function dignity(key,s){
  if(['node','ketu'].includes(key))return 'الكرامة محل اختلاف بين المدارس';
  const p=planets.find(p=>p[0]===key);if(!p)return '—';
  if(s===p[4])return 'شرف';if(s===p[5])return 'هبوط';if(rulers[s]===key)return 'في برجه';return 'افحص علاقة الكوكب بحاكم البرج';
}
function calculate(A,input){
  const {y,m,d,hh,mm,lat,lon,tz,offset}=input;
  if(![lat,lon].every(Number.isFinite)||Math.abs(lat)>=90||Math.abs(lon)>180)throw Error('راجع إحداثيات مكان الميلاد (بعيد عن القطبين).');
  if(!Number.isInteger(y)||y<1900||y>2100)throw Error('اختار سنة من 1900 لحد 2100.');
  let utcMs;
  if(offset!==undefined&&offset!==''){
    const off=Number(offset);if(!Number.isFinite(off)||Math.abs(off)>14)throw Error('فرق التوقيت لازم يكون بين -14 و+14 ساعة.');
    utcMs=A.localToUtcMs(y,m,d,hh,mm,'UTC')-off*3600000;
  }else utcMs=A.localToUtcMs(y,m,d,hh,mm,tz);
  // Same strict calculation contract as AqEam.siderealChart; no fallback or hardcoded offset.
  const tropical=A.chart({utcMs,lat,lon,known:true,hs:'whole'}),sky=A.vedicSky(utcMs);
  if(!Number.isFinite(tropical.asc)||Math.abs(sky.jde-tropical.jde)>1e-7||sky.bodies.some(b=>{
    const prior=tropical.bodies.find(p=>p.key===b.key);
    return !prior||!Number.isFinite(prior.lon)||Math.abs(A.d180(prior.lon-b.lon))>1e-5;
  }))throw Error('تعذر التحقق من الحساب؛ اتأكد من تحميل المحرك وحاول تاني.');
  const ay=A.lahiriAyanamsa(sky.jde),asc=A.norm(tropical.asc-ay);
  const bodies=sky.bodies.map(b=>{const original=tropical.bodies.find(p=>p.key===b.key),lon=A.norm(b.lon-ay);return {key:b.key,lon,sign:sign(lon),house:house(sign(lon),sign(asc)),retro:original.retro};});
  const node=bodies.find(b=>b.key==='node');bodies.push({key:'ketu',lon:norm(node.lon+180),sign:sign(node.lon+180),house:house(sign(node.lon+180),sign(asc))});
  return {known:true,asc,bodies,utcMs,ayanamsa:ay,hs:'whole',sidereal:true,revision:sky.revision};
}
function simulation(asc,placements){
  if(!Number.isFinite(asc)||asc<0||asc>=360)throw Error('درجة الطالع غير صالحة.');
  const bodies=[];
  for(const p of planets){const k=p[0];if(k==='ketu')continue;const lon=placements[k];if(lon==null)continue;if(!Number.isFinite(lon)||lon<0||lon>=360)throw Error('درجة الكوكب غير صالحة.');
    bodies.push({key:k,lon,sign:sign(lon),house:house(sign(lon),sign(asc))});
    if(k==='node')bodies.push({key:'ketu',lon:norm(lon+180),sign:sign(lon+180),house:house(sign(lon+180),sign(asc))});
  }
  return {known:true,asc,bodies,hs:'whole',sidereal:true,simulation:true};
}
// North: fixed houses counterclockwise. South and East: fixed signs, clockwise and counterclockwise respectively.
const north=[
[[200,0],[100,100],[200,200],[300,100]],[[0,0],[200,0],[100,100]],[[0,0],[100,100],[0,200]],[[0,200],[100,100],[200,200],[100,300]],[[0,200],[100,300],[0,400]],[[0,400],[100,300],[200,400]],[[200,200],[100,300],[200,400],[300,300]],[[200,400],[300,300],[400,400]],[[400,400],[300,300],[400,200]],[[200,200],[300,100],[400,200],[300,300]],[[400,0],[400,200],[300,100]],[[200,0],[400,0],[300,100]]];
const southXY=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const t=400/3;
const east=[rect(t,0,t,t),[[0,0],[t,0],[t,t]],[[0,0],[t,t],[0,t]],rect(0,t,t,t),[[0,2*t],[t,2*t],[0,400]],[[t,2*t],[t,400],[0,400]],rect(t,2*t,t,t),[[2*t,2*t],[400,400],[2*t,400]],[[2*t,2*t],[400,2*t],[400,400]],rect(2*t,t,t,t),[[2*t,0],[400,t],[2*t,t]],[[2*t,0],[400,0],[400,t]]];
// The corner splits run from outer corner to inner corner. For NE outer corner is (400,0).
east[10]=[[400,0],[400,t],[2*t,t]];east[11]=[[2*t,0],[400,0],[2*t,t]];
// For SE outer corner is (400,400), NW (0,0), SW (0,400).
function cells(layout,asc){
  const polys=layout==='north'?north:layout==='south'?southXY.map(([x,y])=>rect(x*100,y*100,100,100)):east;
  return polys.map((poly,i)=>{
    const h=layout==='north'?i+1:house(i,asc),s=signAt(h,asc);
    const center=poly.reduce((a,p)=>[a[0]+p[0]/poly.length,a[1]+p[1]/poly.length],[0,0]);
    return {poly,h,s,center};
  });
}
return {signs,signStyles,rulers,planets,houses,mod,norm,sign,house,signAt,name,lordHouses,drishti,nak,dignity,calculate,simulation,cells};
});
