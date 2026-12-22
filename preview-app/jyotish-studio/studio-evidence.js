(function(root){
"use strict";
const P=root.AqStudioProvider, S=root.AqJyotishStudio;
const pending="القواعد التفسيرية المتخصصة لم تُعتمد بعد. البيانات أدناه مراجع للخبير وليست حكمًا على حياة العميل.";
// A reading link is a reproducible match between a topic house and an existing
// engine fact. No probability, favorable/unfavorable score, or event prediction.
const domains={
 love:{title:"الارتباط",houses:[5,7],division:9},
 money:{title:"المال والمكاسب",houses:[2,11],division:2},
 work:{title:"المهنة",houses:[6,10,11],division:10}
};
const natalLinks={"love-3":"love","love-5":"love","wealth-2":"money","wealth-income-types":"money","career-2":"work","career-employment":"work","career-digital":"work"};
const rangeLinks={"range-love":["love"],"range-work":["work"],"range-money":["money"],"annual-4":["money","work"],"annual-5":["love"]};
const maximumShown=6;
const grades={exalted:"شرف",debilitated:"هبوط",own:"برج الحكم"};
function topicTrace(E,c,F,key,period=null){
 const d=Object.hasOwn(domains,key)?domains[key]:null;
 if(!d)throw Error("محور قراءة غير مدعوم");
 const res={key,title:d.title,division:d.division,houseLinks:[],divisionLinks:[],divisionUnavailable:false,windows:[],snapshots:[],timeline:null,missing:false};
 if(!c?.adapter?.known||!Number.isInteger(F?.map?.lagna)||d.houses.some(h=>!F.houseLord(h))){res.missing=true;return res;}
 const tracked=new Map();
 const track=(k,h,edge)=>{
  if(!tracked.has(k))tracked.set(k,{rules:[],occupies:[]});
  tracked.get(k)[edge].push(h);
 };
 for(const house of d.houses){
  const ruler=F.houseLord(house),p=F.planet(ruler);
  const occupants=F.map.items.filter(x=>x.house+1===house).map(x=>x.key);
  track(ruler,house,"rules");for(const k of occupants)track(k,house,"occupies");
  res.houseLinks.push({house,ruler,rulerHouse:Number.isInteger(p?.house)?p.house+1:null,rulerSign:Number.isInteger(p?.sign)?p.sign:null,
   dignity:p?E.AqVedicNarratives?.dignity(p)??null:null,retro:p?!!p.retro:null,occupants});
 }
 try{
  const m=c.adapter.chart(d.division);
  if(!m||!Array.isArray(m.items))throw Error("لا توجد نتائج للتقسيم");
  for(const ruler of new Set(res.houseLinks.map(r=>r.ruler))){
   const p=m.items.find(x=>x.key===ruler);
   if(Number.isInteger(p?.house)&&Number.isInteger(p?.sign)&&p.house>=0&&p.house<12&&p.sign>=0&&p.sign<12){
    res.divisionLinks.push({ruler,house:p.house+1,sign:p.sign});
   }
  }
  res.divisionUnavailable=res.divisionLinks.length<new Set(res.houseLinks.map(r=>r.ruler)).size;
 }catch{res.divisionUnavailable=true;}
 if(!period)return res;
 const {start,end}=period;
 if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return res;
 const signed=(period.intervals||[]).filter(r=>Number.isFinite(r.s)&&Number.isFinite(r.e)&&r.s<r.e&&r.s<end&&r.e>start).slice().sort((a,b)=>a.s-b.s);
 let cursor=start;
 for(const r of signed){
  if(r.s<=cursor)cursor=Math.max(cursor,r.e);
  const chain=[r.maha,r.antar,r.prat].map(P.periodLordKey);
  if(chain.some(x=>!x))continue;
  const matches=chain.flatMap((k,index)=>tracked.has(k)?[{planet:k,level:index,...tracked.get(k)}]:[]);
  if(matches.length)res.windows.push({start:Math.max(start,r.s),end:Math.min(end,r.e),chain,matches});
 }
 res.timeline={start,end,hasCoverage:signed.length>0,complete:cursor>=end,totalMatches:res.windows.length};
 for(const [boundary,positions] of [["البداية",period.first],["النهاية",period.last]]){
  for(const p of positions||[]){
   if(d.houses.includes(p.house)&&Number.isInteger(p.sign)&&p.sign>=0&&p.sign<12&&Number.isFinite(p.lon))res.snapshots.push({boundary,planet:p.key,house:p.house,sign:p.sign,longitude:p.lon});
  }
 }
 return res;
}
const personPlanet=k=>P.names[k]||k;
const levelNames=["الماها","الأنتار","البراتيانتر"];
const listNumbers=a=>a.join("، ");
function traceRows(trace,tz){
 const rows=[["تتبّع المؤشرات · "+trace.title,"الخريطة الميلادية D1، مع D"+trace.division+" كمرجع. المطابقة هنا بيوت وحكام ومواضع، وليست ترجيحًا لوقوع حدث." ]];
 if(trace.missing)return rows.concat([["حالة الربط","لا يُعرض الربط بالبيوت لعدم ثبوت بيانات الخريطة الميلادية المطلوبة."]]);
 rows.push(...trace.houseLinks.map(r=>["D1 · حاكم البيت "+r.house,
  personPlanet(r.ruler)+(r.rulerHouse?" في البيت "+r.rulerHouse+"، "+P.signs[r.rulerSign]:" · موضع الحاكم غير متاح")+
  (grades[r.dignity]?" · "+grades[r.dignity]:"")+(r.retro?" · متراجع":"")+"؛ الموجودون في البيت: "+(r.occupants.map(personPlanet).join("، ")||"لا كواكب")]));
 rows.push(...trace.divisionLinks.map(r=>["D"+trace.division+" · "+personPlanet(r.ruler),P.signs[r.sign]+" · البيت "+r.house+" في الخريطة التقسيمية، لا في D1"]));
 if(trace.divisionUnavailable)rows.push(["D"+trace.division+" · تغطية ناقصة","بعض مواضع الحكام غير متاحة في هذا التقسيم؛ لم تُقدَّر بديلًا."]);
 if(!trace.timeline)return rows;
 const t=trace.timeline;
 rows.push(["مطابقة حكام الداشا",t.hasCoverage
  ?(t.totalMatches?"عدد الفترات المرتبطة بحكام أو شاغلي بيوت الموضوع: "+t.totalMatches+"؛ المعروض منها: "+Math.min(t.totalMatches,maximumShown)+" بالترتيب الزمني.":"لا توجد مطابقة وفق هذه القاعدة في الجزء المحسوب.")+(!t.complete?" تغطية الداشا جزئية في النطاق المختار.":"")
  :"لا تتوافر فترات داشا محسوبة لهذا النطاق."]);
 rows.push(...trace.windows.slice(0,maximumShown).map(r=>[
  r.chain.map(personPlanet).join(" / "),
  P.date(r.start,tz)+" — "+P.date(r.end,tz)+" (النهاية غير مشمولة)\n"+
  r.matches.map(m=>levelNames[m.level]+" · "+personPlanet(m.planet)+": "+[m.rules.length?"يحكم "+listNumbers(m.rules):"",m.occupies.length?"يشغل "+listNumbers(m.occupies):""].filter(Boolean).join("؛ ")).join("\n")
 ]));
 rows.push(["لقطتا العبور","المواضع التالية من طرفَي الفترة، في البيوت نسبةً إلى الطالع الميلادي. لا تحدد دخول الكوكب إلى البيت أو خروجه منه داخل الفترة؛ راجع موضوع انتقالات الكواكب ومحطات التراجع."]);
 for(const s of trace.snapshots)rows.push([s.boundary+" · "+personPlanet(s.planet),P.signs[s.sign]+" · البيت "+s.house+" · "+P.degrees(s.longitude%30)]);
 if(!trace.snapshots.length)rows.push(["العبور عند الطرفين","لا تظهر كواكب في بيوت هذا الموضوع عند اللقطتين المحسوبتين فقط."]);
 return rows;
}
// New template topics use declared, traceable evidence rather than an unrelated
// legacy row or a fabricated interpretation. A blocked division does not hide D1.
function declared(E,c,spec,F){
 const r=[];
 if(spec.houses?.length)r.push(...F.house(...spec.houses));
 if(spec.planets?.length)r.push(...F.pl(...spec.planets));
 for(const n of spec.charts||[]){try{r.push(...F.varga(n));}catch(e){r.push(["D"+n+" · غير متاح",e.message]);}}
 if(spec.timeline)r.push(...P.lifeRows(E,c,1));
 if(spec.pending)r.push(["حساب إضافي قيد الربط",spec.pending]);
 return r.length?r:[["الحالة","قالب القراءة جاهز؛ ربط الأدلة المتخصصة قيد الاستكمال"]];
}
function individual(E,c,g,i,F,scope={}){
 const topic=S.section("individual",g)?.topics[i];
 const domain=topic&&Object.hasOwn(natalLinks,topic.id)?natalLinks[topic.id]:null;
 const base=individualBase(E,c,g,i,F,scope);
 if(!domain)return base;
 const linked=traceRows(topicTrace(E,c,F,domain),c.input.tz);
 return [...linked,...base];
}
function individualBase(E,c,g,i,F,scope={}){
 const spec=S.section("individual",g)?.topics[i]?.evidence;if(spec)return declared(E,c,spec,F);
 const {pl,house,varga,nk,dosha,yoga,dasha,active,sade,planet,map}=F, now=Date.now();
 const positions=()=>pl(...Object.keys(P.names));
 const asc=()=>house(1);
 const moksha=()=>{const m=c.adapter.doshas().moksha;return m.lines.map((v,i)=>["دلالة "+(i+1),v]);};
 const ak=()=>{const a=c.adapter.doshas().moksha.ak;return [["Atmakaraka",P.names[a]||a],...pl(a)]};
 const yogaFilter=str=>{const r=yoga().filter(([id,t])=>new RegExp(str,"i").test(id+" "+t));return r.length?r:[["اليوغات","لا نتائج من القواعد الحالية لهذا النوع"]];};
 const strengths=()=>c.adapter.shadbala().rows.map(r=>[r.name,Number.isFinite(r.ratio)?r.ratio.toFixed(3):String(r.total??"راجع تفاصيل الشادبالا")]);
 const sav=()=>c.adapter.ashtakavarga().sav.map((v,i)=>[P.signs[i],v]);
 if(g==="charts"){switch(i){case 0:return [...asc(),...positions()];case 1:return pl("sun","moon");case 2:return S.maps.filter(n=>typeof n==="number").map(n=>["D"+n,n>=27?"يتطلب فحص استقرار وقت الميلاد":"متاح من تبويب الخرائط"]);case 3:return positions();case 4:return nk();case 5:return [...house(1,2,3,4,5,6,7,8,9,10,11,12),...E.AqVedicNarratives.facts(map).aspects.map(a=>["Drishti",P.names[a.from]+" ← "+P.names[a.to]])];case 6:return strengths();case 7:return sav();case 8:return [...map.items.map(p=>[p.name,({exalted:"الشرف · Uchcha",debilitated:"الهبوط · Neecha",own:"برج الحكم · Svakshetra"}[E.AqVedicNarratives.dignity(p)]||"—")]),...yoga()];default:return [["المصدر","لا توجد قاعدة معتمدة في المكتب لهذا البند بعد"]];}}
 if(g==="birth"){return [()=>[...asc(),...pl("mars")],()=>pl("sun","moon"),()=>pl("mars"),()=>nk(),()=>[...house(4),...varga(12)],()=>house(1,4,8,12),()=>dasha().slice(0,3),()=>[["حدود القراءة","الخريطة لا تثبت نوع الولادة أو الحدث الطبي الفعلي"]],nk,()=>[["Janma Tithi","يحتاج ربط البانتشانغا المعتمد"]]][i]();}
 if(g==="identity"){return i===0?asc():i<10?pl(["sun","moon","mars","mercury","jupiter","venus","saturn","node","ketu"][i-1]):i===10?[...house(8,12),...pl("moon","node","ketu")]:[...house(3,5,9),...strengths()];}
 if(g==="love"){return [()=>[...house(5,7),...pl("venus","moon")],()=>[...house(5,8,12),...pl("mars","venus")],()=>[...house(7),...varga(9)],()=>house(3,5,7,11),()=>[...house(5,7),...varga(9)],()=>[...house(5,7,8,12),...pl("node","venus")],()=>[...house(7),...pl("saturn"),...dosha("manglik")],()=>[...house(7,8,12),...dosha("manglik")],()=>varga(9),()=>[...house(7,12),["Jaimini","ربط Darakaraka وUpapada يحتاج تحققًا"]],()=>[...house(7),...active(now),["نوافذ الزواج","الداشا الحالية مرجع؛ الاستدلال الزمني النهائي غير مفعل"]],()=>[...varga(9),...dosha("manglik")]][i]();}
 if(g==="karma"){return [()=>pl("node","ketu"),()=>[...pl("saturn"),...house(8,12)],ak,()=>dosha("pitru"),()=>[...house(4,9),...varga(12)],()=>[...pl("node","ketu"),...moksha()],()=>[...pl("saturn","node"),...yoga()],()=>varga(60)][i]();}
 if(g==="dosha"){return i<7?dosha(["manglik","pitru","kaalsarp","guruchandal","grahan","shrapit","kemadruma"][i]):i===7?Object.entries(c.adapter.doshas().doshas).flatMap(([k,v])=>(v.cancel||[]).map(t=>[k,t])).concat([["القاعدة","راجع أسباب التخفيف إن وجدت"]]):yoga();}
 if(g==="wealth"){return [()=>varga(2),()=>[...house(2,10,11),...pl("jupiter","venus")],()=>yogaFilter("dhana|ثروة|مال"),()=>house(8,11),()=>[...house(2,6,8,12),...pl("saturn")],()=>house(3,7,10),()=>[...varga(4),...varga(11)],()=>[...house(2,11),...active(now)]][i]();}
 if(g==="career"){return [()=>varga(10),()=>[...house(6,10),...varga(10)],()=>strengths(),()=>[...varga(5),...yogaFilter("raja|ملك|مكانة")],()=>[...house(10,11),...pl("sun")],()=>house(6,7,10),()=>house(6,9,10),()=>[...house(6,8,10),...active(now)]][i]();}
 if(g==="family"){return [()=>[...pl("moon"),...house(4),...varga(12)],()=>[...pl("sun"),...house(9),...varga(12)],()=>[...house(3),...varga(3)],()=>[...varga(12),...dosha("pitru")],()=>[...house(5),...varga(7)],()=>[...house(5),...varga(7)],()=>[...house(4),...varga(4)]][i]();}
 if(g==="spirit"){return [()=>varga(20),()=>[...house(9),...varga(9),...ak()],moksha,()=>[...house(8,12),...pl("moon","ketu")],()=>[...pl("node","ketu"),...moksha()],()=>[...house(6,8,12),["حدود القراءة","لا تُثبت الخريطة حسدًا أو أذىً من شخص آخر."]],()=>house(1,7,12),()=>[...house(8,9,12),...varga(20)],()=>[...pl("saturn","node"),...house(6,12)],()=>moksha()][i]();}
 if(g==="education"){return [()=>varga(24),()=>[...house(4,5),...pl("mercury")],()=>[...house(3,5),...pl("venus","mercury")],()=>[...house(9),...varga(24)],()=>[...house(4,6),...pl("saturn")],()=>[...house(3,9),...pl("jupiter","mercury")]][i]();}
 if(g==="cycles"){return i===0||i===3?P.lifeRows(E,c,1):i===1||i===2?P.lifeRows(E,c,i+1,scope.majorIndex,scope.antarIndex):i===4?sade():i<8?[...active(now),...house(2,7,10,11)]:[["النظام","مرحلة لاحقة؛ لم يُفعّل"]];}
 if(g==="summary"){return i===0?[...asc(),...strengths()]:i===1?house(3,5,9):i===2?house(6,8,12):i===3?house(2,10,11):i===4?[...pl("node","ketu","saturn"),...ak()]:[...asc(),...pl("sun","moon"),...active(now)];}
 return [];
}
function matching(E, a,b,result,g,i,F,G){
 const spec=S.section("pair",g)?.topics[i]?.evidence;if(spec)return [["مرجع القراءة","مقارنة دلالات الطرفين؛ التفسير المركب قيد التحرير"],...declared(E,a,spec,F).map(([k,v])=>["أ · "+k,v]),...declared(E,b,spec,G).map(([k,v])=>["ب · "+k,v])];
 const compare=(...keys)=>["الطرف الأول","الطرف الثاني"].flatMap((label,j)=>(j?G:F).pl(...keys).map(([k,v])=>[label+" · "+k,v]));
 const houses=(...h)=>["الطرف الأول","الطرف الثاني"].flatMap((label,j)=>(j?G:F).house(...h).map(([k,v])=>[label+" · "+k,v]));
 const ash=()=>[["Ashtakoota",result.ashtakoot.total+" / 36"],...result.ashtakoot.rows.map(r=>[r.id,r.pts+" / "+r.max])];
 const tamil=()=>[["Tamil Porutham",result.dashakoot.yes+" / 10"],...result.dashakoot.rows.map(r=>[r.id,r.ok==="yes"?"نعم":"لا"]),["Rajju / Vedha",result.dashakoot.gates.join("، ")||"لا علامة مراجعة"]];
 if(g==="traditional"){if(i===0)return ash();if(i===1)return tamil();if(i===2)return [result.manglik.a,result.manglik.b].flatMap((m,j)=>[["مانجليك الطرف "+(j+1),m.present?"منطبق":"غير منطبق"],...m.from.map(v=>["الدلالة",v]),...m.cancel.map(v=>["تخفيف",v])]);return [...ash(),...tamil()];}
 if(g==="chemistry")return [...compare("mars","venus"),...houses(5,8,12)];
 if(g==="emotions")return [...compare("moon","venus","mercury"),...F.nk().map(([k,v])=>["أ · "+k,v]),...G.nk().map(([k,v])=>["ب · "+k,v])];
 if(g==="commitment")return [...houses(5,7,8,12),...F.varga(9).map(([k,v])=>["أ · "+k,v]),...G.varga(9).map(([k,v])=>["ب · "+k,v])];
 if(g==="pairkarma")return [...compare("node","ketu","saturn"),...houses(7,8,12)];
 if(g==="pairtime")return [...F.active(Date.now()).map(([k,v])=>["أ · "+k,v]),...G.active(Date.now()).map(([k,v])=>["ب · "+k,v])];
 return [];
}
function transitRows(period,lords,limit=240){
 const scan=period.transitEvents();
 if(!scan)return [["حالة مسح العبور",period.transitStatus||"الحساب لم يكتمل بعد."]];
 const shown=scan.events.slice(0,limit);
 const result=[["تغيّرات العبور داخل الفترة",scan.events.length+" تغيّرًا"+(shown.length<scan.events.length?"؛ المعروض "+shown.length+" بالترتيب. اختر فترة أقصر لرؤية بقية التفاصيل.":".")+" يشمل دخول الأبراج وتحوّل اتجاه الكواكب الخمسة؛ لا يشمل الزوايا أو الكسوف."]];
 if(!scan.complete)result.push(["نطاق المسح","يغطي أول 370 يومًا فقط حتى "+P.date(scan.end,period.tz)+" (النهاية غير مشمولة). اختر فترة أقصر لمراجعة باقي المدة."]);
 if(!shown.length)result.push(["النتيجة","لا تغيّرات من الأنواع المعروضة في النطاق المحسوب."]);
 for(const x of shown){
  const d=period.intervals.find(v=>v.s<=x.t&&x.t<v.e);
  const active=d?" · الداشا النشطة: "+[d.maha,d.antar,d.prat].map(n=>lords[n]??n).join(" / "):" · لا تتوفر داشا لهذه اللحظة";
  const note=x.type==="ingress"?((x.direct?"مباشر":"متراجع")+" · من "+P.signs[x.from]+" (البيت "+x.fromHouse+") إلى "+P.signs[x.to]+" (البيت "+x.house+")"):((x.direct?"استئناف السير المباشر":"بدء التراجع")+" · "+P.signs[x.sign]+" (البيت "+x.house+")");
  result.push([P.names[x.key]+" · "+(x.type==="ingress"?"انتقال برج":"محطة"),P.date(x.t,period.tz)+" · "+note+active]);
 }
 return result;
}
function forecast(E,c,p,g,i,F){
 if(g==="saturn")return F.sade();
 if(!p)return [["الفترة الشهرية","اختر شهرًا محددًا ثم احسب القراءة."]];
 const V=E.AqVedic.T.LORDS;
 const intervals=()=>p.intervals.map(r=>[V[r.maha]+" / "+V[r.antar]+" / "+V[r.prat],P.date(r.s,p.tz)+" — "+P.date(r.e,p.tz)]);
 const transits=()=>[...p.first.map(x=>["البداية · "+P.names[x.key],P.signs[x.sign]+" · البيت "+x.house+" · "+P.degrees(x.lon%30)]),...p.last.map(x=>["النهاية · "+P.names[x.key],P.signs[x.sign]+" · البيت "+x.house+" · "+P.degrees(x.lon%30)])];
 const topic=S.section("forecast",g)?.topics[i], spec=topic?.evidence;
 const domainsForTopic=topic&&Object.hasOwn(rangeLinks,topic.id)?rangeLinks[topic.id]:null;
 if(["range-events","annual-events","annual-3","monthly-2"].includes(topic?.id)){
  const span=["الفترة المحددة",P.date(p.start,p.tz)+" — "+P.date(p.end,p.tz)+" (النهاية غير مشمولة)"];
  return [span,...transitRows(p,V)];
 }
 if(domainsForTopic)return [["الفترة المحددة",P.date(p.start,p.tz)+" — "+P.date(p.end,p.tz)+" (النهاية غير مشمولة)"],...domainsForTopic.flatMap(key=>traceRows(topicTrace(E,c,F,key,p),p.tz))];
 if(spec){const base=declared(E,c,{...spec,timeline:false},F),summary=["الفترات الدقيقة",p.intervals.length+" نطاقًا خلال الفترة المحسوبة؛ التفاصيل الزمنية في موضوع الأحداث أو الداشا"];return [["الفترة المحددة",P.date(p.start,p.tz)+" — "+P.date(p.end,p.tz)+" (النهاية غير مشمولة)"],...base,...(spec.pending?[...intervals(),...transits()]:[summary,...transits().filter(([k])=>(spec.planets||[]).some(x=>k.endsWith(P.names[x])))])];}
 if(g==="saturn")return F.sade();
 if(g==="monthly")return i===0||i===2?intervals():transits();
 if(g==="annual"){if([1,5].includes(i))return intervals();if([2,3,4].includes(i))return [...(i===3?F.house(2,10,11):i===4?F.house(5,7):[]),...transits()];const a=p.annual();if(i===6)return [["Muntha",Object.entries(a.muntha).map(([k,v])=>k+": "+(Number.isInteger(v)?v:String(v))).join(" · ")]];if(i===7)return [["Tajika","الحاكم والاتصالات من محرك العودة السنوية"],["عدد الاتصالات",a.aspects.length]];return [["العودة الشمسية",P.date(a.returnMs,p.tz)],["العودة التالية",P.date(a.nextMs,p.tz)],["المكان",c.input.city],["النظام",a.convention]];}
 return [];
}
root.AqStudioEvidence={pending,individual,matching,forecast,topicTrace};
})(globalThis);
