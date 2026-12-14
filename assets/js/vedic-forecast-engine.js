/* Aqeeq Rashifal: sidereal gochar from Janma Rashi. Astronomy and Aqeeq's
   editorial scoring are separate. No fetched readings or fixed prediction dates. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory;
  else root.AqRashifal=factory(root.Astro,root.Astronomy);
})(typeof window==='undefined'?globalThis:window,function(Astro,Astronomy){
  'use strict';
  const DAY=86400000, NAMES=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const SLUGS=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const GLYPHS=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
  const PLANETS={moon:'القمر',sun:'الشمس',mars:'المريخ',mercury:'عطارد',jupiter:'المشتري',venus:'الزهرة',saturn:'زحل',node:'راهو',ketu:'كيتو'};
  const KEYS=Object.keys(PLANETS), SLOW=['jupiter','saturn','node','ketu'], MOVING=['mars','mercury','jupiter','venus','saturn'];
  const PERIODS={today:'اليوم',week:'الأسبوع',month:'الشهر',year:'السنة'};
  const LEVELS=['مؤاتٍ جدًا','مؤاتٍ','متوازن','يحتاج صبرًا','يحتاج تروّيًا'];
  const CAIRO={name:'القاهرة',tz:'Africa/Cairo',lat:30.0626,lon:31.2497};
  // Phaladeepika 26.1–2: favourable transit houses from the birth Moon.
  // Rahu and Ketu are shown separately; their dignity varies by tradition.
  const GOOD={sun:[3,6,10,11],moon:[1,3,6,7,10,11],mars:[3,6,11],mercury:[2,4,6,8,10,11],jupiter:[2,5,7,9,11],venus:[1,2,3,4,5,8,9,11,12],saturn:[3,6,11]};
  const RISE={sun:0,moon:1,mars:9,mercury:5,jupiter:3,venus:11,saturn:6};
  const OWN={sun:[4],moon:[3],mars:[0,7],mercury:[2,5],jupiter:[8,11],venus:[1,6],saturn:[9,10]};
  const ORB={moon:12,mars:17,mercury:14,jupiter:11,venus:10,saturn:15};
  const AREAS=[
    ['career','المهنة',['sun','saturn','mercury'],[6,10,11],['عرض ثمرة عملٍ أنجزته','تحديد نتيجة واحدة تريد الوصول إليها في العمل','مراجعة التزاماتك قبل قبول مهمة أخرى']],
    ['business','التجارة والعمل الحر',['mercury','venus','jupiter'],[3,7,10],['فتح حوار مع عميل حول خطوة محددة','توضيح نطاق العمل والموعد قبل الاتفاق','ترتيب الطلبات القائمة قبل توسيعها']],
    ['money','المال',['jupiter','venus','mercury'],[2,8,11],['مراجعة بند مالي له أثر واضح على ميزانيتك','الفصل بين ما تحتاجه وما يمكن تأجيله','طلب التفاصيل المكتوبة قبل الالتزام بمصروف']],
    ['love','الحب',['venus','moon'],[5,7],['فتح حديث لطيف من غير استعجال الرد','تسمية ما تحتاجه بدل انتظار أن يُفهم وحده','تأجيل الرد السريع على كلام لم يتضح مقصده']],
    ['marriage','الزواج والشراكة',['venus','jupiter','saturn'],[2,7,8],['الاتفاق على تفصيل يومي يخفف العبء عن الاثنين','توزيع مسؤولية محددة بدل نقاش كل الخلافات مرة واحدة','اختيار وقت أهدأ لحوار لا يناسبه الاستعجال']],
    ['family','العائلة',['moon','jupiter'],[2,4],['بدء حديث بسيط مع شخص قريب','عرض مساعدة محددة بدل وعد مفتوح','تخفيف التزامات البيت والتركيز على الأهم']],
    ['children','الأبناء',['jupiter','moon','sun'],[4,5],['تخصيص وقت لنشاط يختاره الطفل','سؤال الطفل عن رأيه قبل ترتيب كل شيء عنه','تخفيف التوقعات وإعطاء الطفل وقتًا للتعبير']],
    ['rest','الراحة والإيقاع',['moon','sun','saturn'],[1,6,12],['حجز مساحة للراحة قبل ازدحام المواعيد','ملاحظة أي جزء من الروتين يستهلك وقتك دون فائدة','تخفيف التزاحم وترك هامش بين المهام']],
    ['study','الدراسة والتعلّم',['mercury','jupiter'],[4,5,9],['الانتقال من القراءة إلى تجربة ما تعلّمته','تحويل الموضوع إلى سؤال واحد قابل للإجابة','مراجعة الأساس بدل القفز إلى خطوة أصعب']]
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const norm=x=>((x%360)+360)%360, signed=x=>norm(x+180)-180;
  const keyOf=d=>d.toISOString().slice(0,10);
  const fromKey=key=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key||'')) return null;
    const d=new Date(key+'T00:00:00Z');
    return Number.isFinite(+d)&&d.getUTCFullYear()>=1900&&d.getUTCFullYear()<=2100&&keyOf(d)===key?d:null;
  };
  const makeDay=(y,m,d)=>new Date(Date.UTC(y,m,d));
  const addDays=(d,n)=>new Date(+d+n*DAY);
  function range(key,period){
    const d=fromKey(key); if(!d||!Object.hasOwn(PERIODS,period)) throw RangeError('date or period');
    const y=d.getUTCFullYear(),m=d.getUTCMonth();
    if(period==='year')return {start:makeDay(y,0,1),end:makeDay(y+1,0,1)};
    if(period==='month')return {start:makeDay(y,m,1),end:makeDay(y,m+1,1)};
    if(period==='week'){const start=addDays(d,-(d.getUTCDay()+1)%7);return {start,end:addDays(start,7)};}
    return {start:d,end:addDays(d,1)};
  }
  function localKey(ms,city=CAIRO){
    const f=new Intl.DateTimeFormat('en-CA',{timeZone:city.tz,year:'numeric',month:'2-digit',day:'2-digit'}),p={};
    f.formatToParts(new Date(ms)).forEach(x=>p[x.type]=x.value);
    return p.year+'-'+p.month+'-'+p.day;
  }
  function local(d,city,h=0){
    return Astro.localToUtcMs(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),h,0,city.tz);
  }
  function anchor(d,city){
    const from=local(d,city),to=local(addDays(d,1),city);
    const rise=Astronomy.SearchRiseSet('Sun',new Astronomy.Observer(city.lat,city.lon,0),1,new Date(from-1000),(to-from+1000)/DAY)?.date?.getTime();
    return rise>=from&&rise<to?{ms:rise,sunrise:true}:{ms:local(d,city,12),sunrise:false};
  }
  function jde(ms){const jd=Astro.jdFromMs(ms);return jd+Astro.deltaT(Astro.yearOf(jd))/86400;}
  function ayan(j){const t=(j-2415020)/36525;return (22*3600+27*60+37.65+5025.75*t+1.11*t*t)/3600+(Astro._nut?.((j-2451545)/36525)?.dpsi||0);}
  function transit(key,ms){const j=jde(ms);return norm(Astro.lonOf(key==='ketu'?'node':key,j)-ayan(j)+(key==='ketu'?180:0));}
  function snapshot(ms,keys=KEYS){
    const j=jde(ms),a=ayan(j),sun=norm(Astro.lonOf('sun',j)-a);
    const planets={};
    for(const key of keys){
      const k=key==='ketu'?'node':key;
      const lon=norm(Astro.lonOf(k,j)-a+(key==='ketu'?180:0)),sg=Math.floor(lon/30);
      const retro=MOVING.includes(key)&&signed(Astro.lonOf(k,j+.25)-Astro.lonOf(k,j-.25))<0;
      const combust=!!ORB[key]&&Math.abs(signed(lon-sun))<=ORB[key]-(retro&&['mercury','venus'].includes(key)?2:0);
      const dignity=RISE[key]===sg?'exalted':RISE[key]!==undefined&&(RISE[key]+6)%12===sg?'debilitated':OWN[key]?.includes(sg)?'own':'';
      planets[key]={lon,sg,retro,combust,dignity};
    }
    return {ms,planets};
  }
  const house=(sg,sign)=>(sg-sign+12)%12+1;
  function tone(key,p,h){
    const dignity=p.dignity==='exalted'?.68:p.dignity==='own'?.40:p.dignity==='debilitated'?-.68:0;
    const placement=GOOD[key]?GOOD[key].includes(h)?1:-.42:0;
    return placement+dignity-(p.combust?.32:0);
    // Retrograde is shown from the ephemeris; it is not automatically negative.
  }
  function conditions(planets,sign){
    const out=[];
    const m=planets.moon&&house(planets.moon.sg,sign),s=planets.saturn&&house(planets.saturn.sg,sign);
    if(m===8)out.push('تشاندراشتاما: القمر في البيت 8 من برج قمرك.');
    if([12,1,2].includes(s))out.push('ساتي ساتي: زحل يمر في البيت '+s+' من برج قمرك.');
    if([4,8].includes(s))out.push('دايّا: زحل في البيت '+s+' من برج قمرك بحسب هذا الاصطلاح.');
    return out;
  }
  const CACHE=new Map;
  function samples(key,period,city=CAIRO){
    const d=range(key,period), cacheKey=[period,keyOf(d.start),city.tz,city.lat,city.lon].join('|');
    if(CACHE.has(cacheKey))return CACHE.get(cacheKey);
    const first=anchor(d.start,city), last=anchor(d.end,city);
    const catalog=period==='year'?SLOW:KEYS;
    const dates=[];
    if(period==='today')dates.push(first.ms);
    else if(period==='year'){
      for(let m=0;m<12;m++)for(const date of [1,8,15,22]){
        dates.push(local(makeDay(d.start.getUTCFullYear(),m,date),city,12));
      }
    }else{
      for(let cur=d.start;cur<d.end;cur=addDays(cur,1)) dates.push(local(cur,city,12));
    }
    const span={start:keyOf(d.start),end:keyOf(addDays(d.end,-1)),first,last,period,samples:dates.map(t=>snapshot(t,catalog)),city,events:null};
    if(CACHE.size>=10)CACHE.delete(CACHE.keys().next().value);
    CACHE.set(cacheKey,span);return span;
  }
  function signChanges(span){
    if(span.events)return span.events;
    const keys=span.period==='today'?['moon','sun','mars','mercury','jupiter','venus','saturn','node']:span.period==='year'?['jupiter','saturn','node']:['sun','mars','mercury','jupiter','venus','saturn','node','moon'];
    const events=[];
    const from=span.period==='today'?span.first.ms:local(new Date(span.start+'T00:00:00Z'),span.city);
    const until=span.period==='today'?span.last.ms:local(addDays(new Date(span.end+'T00:00:00Z'),1),span.city);
    for(const key of keys){
      const step=span.period==='year'?3*DAY:span.period==='today'?3*3600000:DAY;
      let a=from,prev=Math.floor(transit(key,a)/30);
      while(a<until){
        const b=Math.min(a+step,until), next=Math.floor(transit(key,b)/30);
        if(next!==prev) {
          let lo=a,hi=b;
          while(hi-lo>1000){const mid=(lo+hi)/2;if(Math.floor(transit(key,mid)/30)===prev)lo=mid;else hi=mid;}
          if(hi<until-1000)events.push({key,sg:next,at:hi});
        }
        prev=next;a=b;
      }
    }
    span.events=events.sort((a,b)=>a.at-b.at);return span.events;
  }
  function weights(period){return period==='today'?{moon:3.4,saturn:1.15,jupiter:1.25}:period==='year'?{saturn:2.6,jupiter:2.6,node:1.3,ketu:1.3}:{moon:period==='week'?2.1:1,saturn:1.6,jupiter:1.6};}
  function band(score){return score>=.83?0:score>=.41?1:score>-.08?2:score>-.34?3:4;}
  function avg(n){return n.length?n.reduce((a,b)=>a+b,0)/n.length:0;}
  function rating(sample,sign,period,area){
    const cells=Object.entries(sample.planets);
    let sum=0,count=0,tracked=[];
    for(const [key,p] of cells){
      const h=house(p.sg,sign), primary=area?area[2].includes(key):true, inArea=area&&area[3].includes(h);
      if(area&&!primary&&!inArea)continue;
      const factor=(weights(period)[key]||1)*(area ? (primary?1.25:0)+(inArea?.85:0):1);
      const value=tone(key,p,h);
      sum+=value*factor;count+=factor;
      tracked.push({key,h,value,power:Math.abs(value)*factor});
    }
    return {score:count?sum/count:0,tracked:tracked.sort((a,b)=>b.power-a.power)};
  }
  function read(sign,span){
    if(!Number.isInteger(sign)||sign<0||sign>=12)throw RangeError('moon sign');
    const f=span.samples[0],daily=span.period==='today', y=span.period==='year';
    const baseline=span.samples.map(sample=>rating(sample,sign,span.period));
    const special=conditions(f.planets,sign);
    let overall=band(avg(baseline.map(x=>x.score)));
    if(daily&&house(f.planets.moon.sg,sign)===8)overall=Math.max(overall,3);
    const areas=AREAS.map(area=>{
      const all=span.samples.map(s=>rating(s,sign,span.period,area)),score=avg(all.map(x=>x.score));
      const level=band(score);
      const ranked=all.flatMap(x=>x.tracked).reduce((out,t)=>{const k=t.key+':'+t.h;out[k]=(out[k]||0)+t.power;return out;},{});
      const lead=Object.keys(ranked).sort((a,b)=>ranked[b]-ranked[a])[0]?.split(':');
      const sampleIndex=lead?span.samples.findIndex(sample=>sample.planets[lead[0]]&&house(sample.planets[lead[0]].sg,sign)===Number(lead[1])):-1;
      const reason=sampleIndex>=0?{key:lead[0],house:Number(lead[1]),ms:span.samples[sampleIndex].ms}:null;
      const action=area[4][level<2?0:level===2?1:2];
      const variation=(Number(span.start.replace(/-/g,''))+sign+area[3][0])%3;
      const openings=level<2?['مساحة جيدة لـ','استفد من الفترة في ','من الخطوات التي يسهل البدء بها: ']:
        level===2?['ابدأ بـ','جرّب خطوة واحدة: ','ما ينفعك هنا هو ']:
        ['أعطِ الأولوية لـ','خفّف الضغط بالبدء في ','قبل توسيع التزاماتك، جرّب '];
      const text=openings[variation]+action+'.';
      return {id:area[0],name:area[1],level,text,reason};
    });
    let changes=signChanges(span);
    if(span.period==='month'&&changes.length>8)changes=changes.filter(x=>x.key!=='moon');
    const shown=changes.slice(0,span.period==='year'?18:span.period==='today'?6:8).map(x=>({...x,house:house(x.sg,sign)}));
    return { sign, overall, areas, special, first:span.first.ms, sunrise:span.first.sunrise,
      start:span.start,end:span.end, period:span.period, city:span.city, count:span.samples.length, changes:shown,
      positions:Object.entries(f.planets).map(([key,p])=>({key,...p,house:house(p.sg,sign)})),
      main: daily ? f.planets.moon : y ? f.planets.saturn : f.planets.moon };
  }
  return {NAMES,SLUGS,GLYPHS,PLANETS,LEVELS,PERIODS,CAIRO,fromKey,localKey,range,transit,snapshot,house,samples,read};
});
