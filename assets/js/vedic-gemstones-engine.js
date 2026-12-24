/* Aqeeq Astro — Jyotish gemstone traditions. Uses existing astronomical engine.
 * No prediction or physical effect is calculated. No numeric suitability score. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AqVedicGems=api;})(typeof window==='object'?window:globalThis,function(){
'use strict';
const SIGNS=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const RULERS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const PLANETS={
sun:{name:'الشمس',stone:'الياقوت الأحمر',english:'Ruby',metal:'الذهب',color:'#a03137',alt:'يذكر Drik Panchang النحاس أو سبيكة من خمسة معادن أيضًا.',meaning:'الحضور والهوية والسلطة؛ يمكن تأمل العلاقة بين إثبات الذات وتحمل المسؤولية.'},
moon:{name:'القمر',stone:'اللؤلؤ الأبيض',english:'Pearl',metal:'الذهب',color:'#e5dfcf',alt:'الفضة في Drik Panchang؛ اللؤلؤ مادة عضوية وليس معدنًا.',meaning:'الإحساس بالأمان والتفاعل العاطفي؛ يمكن التأمل في الراحة والعناية بالذات.'},
mars:{name:'المريخ',stone:'المرجان الأحمر',english:'Red coral',metal:'النحاس',color:'#b84c3c',alt:'يذكر Drik Panchang الذهب أو سبيكة خمسة معادن أيضًا. المرجان مادة عضوية، ولا يلزم اقتناء المرجان الطبيعي.',meaning:'المبادرة والجرأة؛ يمكن تأمل الفرق بين الدفاع عن الحدود والاندفاع.'},
mercury:{name:'عطارد',stone:'الزمرد',english:'Emerald',metal:'الفضة أو البلاتين',color:'#46765a',alt:'يذكر Drik Panchang الذهب أو الفضة أو سبيكة خمسة معادن.',meaning:'التعلم والمحادثة والاختيار؛ يمكن التأمل في الدقة دون الإفراط في التفكير.'},
jupiter:{name:'المشتري',stone:'الياقوت الأصفر',english:'Yellow sapphire',metal:'الذهب',color:'#b99039',alt:'يذكر سانجاي راث التوباز أيضًا؛ وهو معدن مختلف عن الياقوت الأصفر. يذكر Drik Panchang سبيكة خمسة معادن إلى جانب الذهب.',meaning:'التوسع والمعرفة والقناعات؛ يمكن التأمل في الفرق بين الثقة والوعود المبالغ فيها.'},
venus:{name:'الزهرة',stone:'الألماس',english:'Diamond',metal:'الفضة أو البلاتين',color:'#c8cdd0',alt:'يذكر Drik Panchang الذهب أو الفضة بدل البلاتين. لا يلزم اقتناء الألماس.',meaning:'الذوق والعلاقات والقيمة؛ يمكن تأمل التوازن بين المتعة والحدود.'},
saturn:{name:'زحل',stone:'الياقوت الأزرق',english:'Blue sapphire',metal:'الحديد أو الفضة',color:'#345175',alt:'يذكر Drik Panchang الذهب أو الفضة أو سبيكة خمسة معادن، ولا يوصف معدن معين إلزاميًا.',meaning:'الوقت والانضباط والمسؤوليات؛ يمكن تأمل الفرق بين الصبر والقسوة على النفس.'},
rahu:{name:'راهو (العقدة الشمالية)',stone:'غارنت هيسونيت',english:'Hessonite garnet',metal:'الفضة',color:'#a36532',alt:'يذكر سانجاي راث الأوبال أيضًا؛ وهو حجر مختلف. ويذكر Drik Panchang سبيكة ثمانية معادن بجانب الفضة.',meaning:'الرغبة والاندفاع نحو المجهول في التقاليد الفيدية؛ لا تُستنتج طبيعة الشخص من العقدة وحدها.'},
ketu:{name:'كيتو (العقدة الجنوبية)',stone:'عين القط من الكريسوبيريل',english:'Cat’s-eye chrysoberyl',metal:'الفضة',color:'#9b9b63',alt:'يذكر Drik Panchang الذهب أو الفضة. وليس كل حجر له تأثير عين القط كريسوبيريل؛ الاسم التجاري وحده لا يثبت الهوية.',meaning:'التجرد وإعادة النظر في التعلق؛ لا يعني ذلك ضرورة الانسحاب من الحياة.'}
};
const FRIENDS={sun:['moon','mars','jupiter'],moon:['sun','mercury'],mars:['sun','moon','jupiter'],mercury:['sun','venus'],jupiter:['sun','moon','mars'],venus:['mercury','saturn'],saturn:['venus','mercury']};
const ENEMIES={sun:['venus','saturn'],moon:[],mars:['mercury'],mercury:['moon'],jupiter:['mercury','venus'],venus:['sun','moon'],saturn:['sun','moon','mars']};
const EXALTED={sun:0,moon:1,mars:9,mercury:5,jupiter:3,venus:11,saturn:6};
const FAVORABLE={sun:[3,6,10,11],moon:[1,3,6,7,10,11],mars:[3,6,11],mercury:[2,4,6,8,10,11],jupiter:[2,5,7,9,11],venus:[1,2,3,4,5,8,9,11,12],saturn:[3,6,11]};
const KEYS=Object.keys(PLANETS);
const norm=x=>((x%360)+360)%360;
const sign=x=>Math.floor(norm(x)/30);
const house=(s,asc)=>(s-asc+12)%12+1;
const relation=(a,b)=>a===b?'own':!FRIENDS[a]||!FRIENDS[b]?'uncertain':FRIENDS[a].includes(b)?'friend':ENEMIES[a].includes(b)?'enemy':'neutral';
const RELATIONS={own:'حاكم البرج',friend:'صديق',enemy:'خصم',neutral:'محايد',uncertain:'محل اختلاف'};
const DIGNITY={exalted:'شرف',debilitated:'هبوط',own:'في بيته',friend:'في برج صديق',enemy:'في برج خصم',neutral:'في برج محايد',uncertain:'لا نصنّف العقدتين هنا'};
function dignity(key,s){
 if(!(key in EXALTED))return 'uncertain';
 if(s===EXALTED[key])return 'exalted';if(s===(EXALTED[key]+6)%12)return 'debilitated';
 return relation(key,RULERS[s]);
}
function role(key,asc){
 const owned=RULERS.map((r,s)=>r===key?house(s,asc):0).filter(Boolean).sort((a,b)=>a-b);
 if(!owned.length)return {owned,type:'node',trine:false,angular:false,yoga:false,mixed:false,maraka:false};
 const trine=owned.some(h=>[1,5,9].includes(h)),angular=owned.some(h=>[1,4,7,10].includes(h));
 const yoga=owned.some(h=>[5,9].includes(h))&&owned.some(h=>[4,7,10].includes(h));
 const challenging=owned.some(h=>[3,6,8,11,12].includes(h)),maraka=owned.some(h=>[2,7].includes(h));
 const mixed=trine&&(challenging||maraka)&&!yoga;
 return {owned,type:yoga?'yoga':mixed?'mixed':trine?'support':maraka?'caution':challenging?'caution':'review',trine,angular,yoga,mixed,maraka,challenging};
}
function evaluate(key,longitude,asc,transitLongitude,natalMoon){
 const s=sign(longitude),h=house(s,asc),r=role(key,asc),d=dignity(key,s);
 const supported=r.type==='support'||r.type==='yoga';
 const status=r.type==='node'?'node':r.type==='mixed'||r.type==='caution'?'caution':!supported?'review':(d==='own'||d==='exalted')?([6,8,12].includes(h)?'review':'noNeed'):(d==='debilitated'||d==='enemy'||[6,8,12].includes(h))?'consider':'review';
 const th=house(sign(transitLongitude),sign(natalMoon));
 const gochar=!(key in FAVORABLE)?'uncertain':FAVORABLE[key].includes(th)?'favorable':key==='mars'&&th===10?'uncertain':'challenging';
 return {key,longitude: norm(longitude),sign:s,house:h,role:r,dignity:d,status,transit:{longitude:norm(transitLongitude),sign:sign(transitLongitude),house:th,gochar},conflict:(status==='consider'&&gochar==='favorable')||((status==='caution'||status==='node')&&gochar==='challenging')};
}
function chartPositions(Astro,utcMs){
 const sky=Astro.vedicSky(utcMs),ayanamsa=Astro.lahiriAyanamsa(sky.jde);
 if(!Number.isFinite(ayanamsa))throw Error('تعذر حساب الأيانامشا.');
 const values=Object.fromEntries(sky.bodies.map(b=>[b.key,norm(b.lon-ayanamsa)]));
 values.rahu=values.node;values.ketu=norm(values.node+180);delete values.node;
 if(KEYS.some(k=>!Number.isFinite(values[k])))throw Error('تعذر حساب مواضع الكواكب.');
 return {values,ayanamsa,revision:sky.revision};
}
/* Same Vimshottari periods as AqVedic.dashas/antars in aq-native-runtime-7.min.js.
 * Preserve the site's 365.25-day year; do not use its out-of-range last-period fallback. */
const DASHA_KEYS=['ketu','venus','sun','moon','mars','rahu','jupiter','saturn','mercury'];
const YRS=[7,20,6,10,7,18,16,19,17],DAY=365.25*864e5;
function dasha(moonLon,birthMs,nowMs){
 const seg=360/27,n=Math.floor(norm(moonLon)/seg),frac=1-norm(moonLon)%seg/seg,i=n%9;
 let t=birthMs-YRS[i]*(1-frac)*DAY,maha=null,antara=null;
 for(let k=0;k<9;k++){const j=(i+k)%9,e=t+YRS[j]*DAY;if(nowMs>=t&&nowMs<e)maha={lord:DASHA_KEYS[j],s:t,e,j};t=e;}
 if(!maha||nowMs<birthMs)return null;
 t=maha.s;const total=maha.e-maha.s;
 for(let k=0;k<9;k++){const j=(maha.j+k)%9,e=k===8?maha.e:t+total*YRS[j]/120;if(nowMs>=t&&nowMs<e)antara={lord:DASHA_KEYS[j],s:t,e};t=e;}
 return {maha,antara};
}
function compute({Astro,utcMs,lat,lon,nowMs=Date.now(),known=true}){
 if(!known)return {known:false,planets:KEYS.map(key=>({key}))};
 if(!Astro||![utcMs,lat,lon,nowMs].every(Number.isFinite)||lat<-90||lat>90||lon<-180||lon>180)throw Error('بيانات الميلاد غير مكتملة.');
 const natal=chartPositions(Astro,utcMs),transit=chartPositions(Astro,nowMs),chart=Astro.chart({utcMs,lat,lon,hs:'whole',known:true});
 if(!Number.isFinite(chart.asc))throw Error('تعذر حساب الطالع.');
 const ascLongitude=norm(chart.asc-natal.ayanamsa),asc=sign(ascLongitude);
 return {known:true,utcMs,nowMs,asc,ascLongitude,moon:sign(natal.values.moon),ayanamsa:natal.ayanamsa,revision:natal.revision,dasha:dasha(natal.values.moon,utcMs,nowMs),planets:KEYS.map(key=>evaluate(key,natal.values[key],asc,transit.values[key],natal.values.moon))};
}
/* Classical whole-sign graha drishti; nodes vary by tradition and are excluded. */
function aspectHouses(key){return key==='mars'?[4,7,8]:key==='jupiter'?[5,7,9]:key==='saturn'?[3,7,10]:key==='rahu'||key==='ketu'?[]:[7];}
function aspectsTo(planets,target){return planets.filter(p=>p.key!==target.key&&aspectHouses(p.key).includes(house(target.sign,p.sign))).map(p=>({key:p.key,house:house(target.sign,p.sign)}));}
function compare(a,b){
 if(!a||!b||a.key===b.key)return {kind:'invalid'};
 const ab=relation(a.key,b.key),ba=relation(b.key,a.key);
 const supported=x=>['yoga','support'].includes(x.role?.type);
 const kind=ab==='uncertain'||ba==='uncertain'?'uncertain':ab==='enemy'||ba==='enemy'?'review':!supported(a)||!supported(b)?'roleReview':ab==='friend'&&ba==='friend'?'conditional':'review';
 return {ab,ba,kind,conjunction:a.sign===b.sign,opposition:(a.sign-b.sign+12)%12===6};
}
return {KEYS,PLANETS,SIGNS,RULERS,RELATIONS,DIGNITY,role,dignity,evaluate,compute,compare,relation,house,dasha,aspectHouses,aspectsTo};
});