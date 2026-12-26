/* Use the existing ephemeris and Home's exact context calculations off the UI thread. */
self.window=self;
importScripts('/astronomy.min.js?v=20261222-sky-responsive','/assets/js/astro-engine.js?v=20261222-sky-responsive');
// The existing Home context creates its two DateTimeFormat instances at import.
// Apply Cairo only during this dedicated worker's synchronous import; the shared
// Home file, browser timezone behavior and the ephemeris remain unchanged.
const Format=Intl.DateTimeFormat;
try {
 Intl.DateTimeFormat=class extends Format {constructor(locale,options){super(locale,{...options,timeZone:'Africa/Cairo'});}};
 importScripts('/assets/js/home-forecast-context.js?v=20261216');
} finally {Intl.DateTimeFormat=Format;}
const keys=['moon','sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
const names=['القمر','الشمس','عطارد','الزهرة','المريخ','المشتري','زحل','أورانوس','نبتون','بلوتو'];
const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const houses=['الهوية والمبادرات الشخصية','المال والقيمة الشخصية','التواصل والتنقلات','البيت والعائلة','الإبداع والعاطفة','العمل اليومي والعادات','العلاقات والشراكات','المال المشترك والثقة','التعلّم والسفر','المهنة والمسؤوليات','الأصدقاء والخطط الجماعية','الراحة والمراجعة الداخلية'];
const angles=[[0,'اقتران','يجمع موضوعات المجالين، وقد يدفعك إلى التركيز عليهما معًا'],[60,'تسديس','يتيح فرصة للتنسيق بين المجالين إذا أخذت خطوة عملية'],[90,'تربيع','قد يظهر توتر بين متطلبات المجالين؛ رتّب أولوياتك قبل اتخاذ قرار'],[120,'تثليث','قد يساعد على انسجام المجالين واستثمار فرصة متاحة'],[180,'مقابلة','يدعوك إلى إيجاد توازن بين مطالب المجالين بدل تفضيل طرف واحد']];
const norm=n=>(n%360+360)%360;
const fold=(a,b)=>Math.min(norm(a-b),norm(b-a));
const point=(key,ms)=>{const a=self.Astro,jd=a.jdFromMs(ms);return norm(a.lonOf(key,jd+a.deltaT(a.yearOf(jd))/86400));};
const fmt=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2});
function make(stamp,index){
 const c=self.AqHomeForecastContext.cards(stamp,index);
 const out=[c.moon,c.quick,c.long].filter(Boolean), seen=new Set(out.map(x=>x.title));
 const pos=keys.map(k=>point(k,stamp)),before=keys.map(k=>point(k,stamp-300000)),after=keys.map(k=>point(k,stamp+300000));
 // Include a genuine slow transit even when Home has no recently changing long event.
 // Position and direction come from the very same apparent tropical engine.
 if(!c.long){
  const k=6,s=Math.floor(pos[k]/30),h=houses[(s-index+12)%12],retro=norm(after[k]-before[k]+180)-180<0;
  out.push({title:names[k]+' في '+signs[s],badge:'عبور ممتد',meta:fmt.format(pos[k]%30)+'° من البرج'+(retro?' · متراجع ظاهريًا':''),lead:'زحل يبرز في هذه القراءة مجال '+h+'. تأمّل ما يحتاج إلى تنظيم أو التزام واقعي في هذا المجال؛ هذا موضع حالي ممتد، لا حدث يبدأ اليوم.'});
 }
 const choices=[];
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)for(const [angle,label,meaning] of angles){
  const orb=Math.abs(fold(pos[i],pos[j])-angle);
  if(orb>5)continue;
  const app=Math.abs(fold(after[i],after[j])-angle)<Math.abs(fold(before[i],before[j])-angle);
  const a=Math.floor(pos[i]/30),b=Math.floor(pos[j]/30),h=houses[(a-index+12)%12],h2=houses[(b-index+12)%12];
  const title=label+' '+names[i]+' مع '+names[j];
  if(seen.has(title)||(out.some(x=>x.sky?.length===2&&x.sky.some(y=>y[1]===keys[i])&&x.sky.some(y=>y[1]===keys[j]))))continue;
  choices.push({orb,title,badge:'زاوية حاضرة',meta:signs[a]+' · '+signs[b]+' · '+fmt.format(orb)+'° عن الدقة · '+(app?'تقترب من الدقة':'تبتعد عن الدقة'),lead:meaning+'. مجال القراءة لبرجك: '+h+(h2===h?'':' و'+h2)+'.'});
 }
 choices.sort((a,b)=>a.orb-b.orb);
 out.push(...choices.slice(0,3));
 return out;
}
self.onmessage=e=>{try{const {stamp,index}=e.data;if(!Number.isFinite(stamp)||!Number.isInteger(index)||index<0||index>11)throw Error('Invalid input');self.postMessage({stamp,cards:make(stamp,index)});}catch(err){self.postMessage({error:String(err)});}};
