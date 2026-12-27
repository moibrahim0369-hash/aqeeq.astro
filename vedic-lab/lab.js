(function(){
'use strict';
const L=window.AqJyotishLab,$=id=>document.getElementById(id);
const V=window.AqVedic,VC=window.AqVedicChart;
const state={mode:'manual',layout:'north',division:'1',house:6,planet:'saturn',explore:'house',real:null,manual:null,questions:[],answers:[],q:0};
let place=null,scope='',epoch=0;
const opts=(xs,selected)=>xs.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(selected)?' selected':'')+'>'+t+'</option>').join('');
const chart=()=>state.mode==='manual'?state.manual:state.real;
const current=()=>chart()?VC.build(chart(),/^\d+$/.test(state.division)?Number(state.division):state.division):null;
const pName=L.name,fmt=n=>{const x=Math.min(1799,Math.floor((L.norm(n)%30)*60+1e-8));return Math.floor(x/60)+'° '+String(x%60).padStart(2,'0')+'′'};
const starThemes=['بداية ومبادرة؛ إزاي تبدأ من غير استعجال؟','تحمّل وحدود؛ إمتى المسؤولية تبقى ضغط؟','تمييز وقطع؛ إزاي تستخدم الوضوح من غير قسوة؟','نمو وجمال؛ إيه اللي بيربطك بالراحة؟','بحث وفضول؛ إيه اللي بيخليك تفضل تدور؟','تفكيك وإعادة بناء؛ إيه اللي بتعمله بعد الأزمة؟','رجوع وتجديد؛ إزاي تبدأ تاني بوعي؟','رعاية ونظام؛ إمتى العطاء يبقى استنزاف؟','عمق وحدود؛ إزاي تفرق بين الحدس والشك؟','جذور ومكانة؛ إيه معنى الانتماء عندك؟','متعة وإبداع؛ إزاي تستمتع من غير إفراط؟','اتفاق ووفاء؛ إزاي توازن بين العطاء والالتزام؟','مهارة وإنجاز؛ إزاي تحول المعرفة لفعل؟','تصميم وإتقان؛ إمتى حب الإتقان يبقى هوس؟','استقلال ومرونة؛ إزاي تحافظ على حريتك وتلتزم؟','هدف وإصرار؛ هل الهدف بيقودك ولا بيستهلكك؟','صداقة ووفاء؛ إزاي تبني روابط صحية؟','مسؤولية ومكانة؛ إزاي تدير السلطة من غير سيطرة؟','بحث عن الجذور؛ إيه اللي محتاج تفهم أصله؟','اقتناع وتجديد؛ إمتى تغير رأيك؟','ثبات ومجهود؛ إزاي تكمل من غير عناد؟','استماع وتعلم؛ إيه اللي بتفهمه لما تسكت؟','إيقاع ومجموعة؛ إزاي توازن بين طموحك والجماعة؟','استقلال وبحث؛ إمتى العزلة مفيدة وإمتى بتعطلك؟','شدة وتحول؛ إزاي تدير تطرف الأفكار؟','صبر وعمق؛ إزاي تواجه مشاعرك من غير كبت؟','رعاية وختام؛ إمتى تساعد وإمتى تسيب؟'];
const star=lon=>{const v=L.nak(lon);return {n:V.T.NK[v.idx][0],desc:starThemes[v.idx],pada:v.pada,lord:V.T.LORDS[v.lordIdx]}};
const setStatus=(id,txt,err=false)=>{const a=$(id);a.textContent=txt;a.hidden=!txt;a.classList.toggle('error',err)};
function pressed(sel,key,value){document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(value))))}
function mode(m){
  state.mode=m;state.division='1';state.house=1;state.explore='house';
  $('birth').hidden=m!=='real';$('manual').hidden=m!=='manual';$('division').value='1';
  pressed('#mode-tabs button','mode',m);state.planet=chart()?.bodies[0]?.key||'saturn';refresh(true);
}
function exerciseExample(){const a=L.simulation(160,{saturn:310});state.manual=a;writeManual(a);state.house=6;state.planet='saturn';state.division='1';$('division').value='1';state.explore='house';setStatus('manual-status','');refresh(true)}
function writeManual(c){
  $('asc-sign').value=String(L.sign(c.asc));$('asc-degree').value=String(c.asc%30);
  for(const p of L.planets){if(p[0]==='ketu')continue;const b=c.bodies.find(x=>x.key===p[0]);$('ps-'+p[0]).value=b?String(L.sign(b.lon)):'';$('pd-'+p[0]).value=b?String(b.lon%30):'10';$('pd-'+p[0]).disabled=!b}
  updateKetu(c);
}
function updateKetu(c){const k=c.bodies.find(b=>b.key==='ketu');$('ketu-preview').textContent=k?L.signs[L.sign(k.lon)]+' · '+fmt(k.lon):'غير محدد'}
function manualChange(){
  try{
    const ascD=$('asc-degree').valueAsNumber;if(!Number.isFinite(ascD)||ascD<0||ascD>=30)throw Error('درجة الطالع لازم تكون من صفر لأقل من 30.');
    const ps={};for(const p of L.planets){if(p[0]==='ketu')continue;const key=p[0],s=$('ps-'+key).value,deg=$('pd-'+key);deg.disabled=s==='';if(s==='')continue;const d=deg.valueAsNumber;if(!Number.isFinite(d)||d<0||d>=30)throw Error('راجع درجة '+pName(key)+'، لازم تكون من صفر لأقل من 30.');ps[key]=Number(s)*30+d;}
    state.manual=L.simulation(Number($('asc-sign').value)*30+ascD,ps);updateKetu(state.manual);setStatus('manual-status','');refresh(true);
  }catch(e){setStatus('manual-status',e.message+' الخريطة لسه على آخر قيم صحيحة.',true)}
}
function draw(m){
  const n=state.division,shown=L.cells(state.layout,m.lagna);
  const picked=m.items.find(x=>x.key===state.planet);
  const targets=n==='1'&&state.explore==='aspect'&&picked?L.drishti(picked.key,picked.house+1).map(x=>x.house):[];
  let out='<svg viewBox="-3 -3 406 406" role="group" aria-label="خريطة تفاعلية، اضغط على أحد البيوت">';
  for(const cell of shown){
    const {h,s,poly,center:[x,y]}=cell,its=m.items.filter(b=>b.house===h-1),isAsc=h===1;
    const cls=[h===state.house?'selected':'',targets.includes(h)?'aspect':''].join(' ');
    const labels=its.map(b=>L.planets.find(p=>p[0]===b.key)[2]+(b.retro?'℞':''));if(isAsc)labels.unshift('Asc');
    const groups=[];const per=3;for(let i=0;i<labels.length;i+=per)groups.push(labels.slice(i,i+per).join(' · '));
    const total=1+groups.length,line=12,yy=y-(total-1)*line/2;
    out+='<g role="button" tabindex="0" data-house="'+h+'" aria-label="بيت '+h+' '+L.signs[s]+'" aria-pressed="'+(h===state.house)+'" class="'+cls+'"><polygon points="'+poly.map(p=>p.join(',')).join(' ')+'"/><text class="sign-head" x="'+x+'" y="'+(yy+3)+'" text-anchor="middle" direction="rtl">'+(s+1)+' · '+L.signs[s]+'</text>';
    groups.forEach((g,i)=>out+='<text class="planet-text" x="'+x+'" y="'+(yy+3+(i+1)*line)+'" text-anchor="middle">'+g+'</text>');
    out+='</g>';
  }
  if(state.layout!=='north')out+='<text x="200" y="188" text-anchor="middle" font-size="24" font-weight="700" fill="#601b35">'+(n==='moon'?'Moon':n==='sun'?'Sun':'D'+n)+'</text><text x="200" y="210" text-anchor="middle" font-size="11">Lahiri</text>';
  out+='</svg>';$('diagram').innerHTML=out;
  $('layout-note').textContent=state.layout==='north'?'الشمالي: البيت الأول فوق في المنتصف، والبيوت ثابتة عكس عقارب الساعة. الرقم جوه الخانة هو رقم البرج.':state.layout==='south'?'الجنوبي: برج الحمل في ثاني مربع من الشمال فوق، والأبراج ثابتة مع عقارب الساعة. دور على Asc عشان تحدد البيت الأول.':'الشرقي: الحمل في منتصف الصف العلوي، والأبراج ثابتة عكس عقارب الساعة. دور على Asc عشان تعد البيوت.';
  $('house-buttons').innerHTML=Array.from({length:12},(_,i)=>'<button type="button" data-house="'+(i+1)+'" aria-label="البيت '+(i+1)+'" aria-pressed="'+(i+1===state.house)+'">'+(i+1)+'</button>').join('');
}
function housePick(h,focus=false,from='diagram'){
  state.house=h;state.explore='house';refresh(false);if(focus)$(from).querySelector('[data-house="'+h+'"]')?.focus();
}
function planetPick(key){state.planet=key;const m=current(),b=m?.items.find(i=>i.key===key);if(b)state.house=b.house+1;state.explore='planet';refresh(false);$('planet-select')?.focus()}
function planetSelector(m){
  if(!m.items.length)return '<p>مفيش كواكب محددة. اختار موقع كوكب من المحاكاة الأول.</p>';
  if(!m.items.some(p=>p.key===state.planet))state.planet=m.items[0].key;
  return '<label for="planet-select">اختار كوكب</label><select id="planet-select">'+opts(m.items.map(b=>[b.key,pName(b.key)]),state.planet)+'</select>';
}
const kv=pairs=>'<dl class="detail-kv">'+pairs.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>';
function renderExplore(m){
  pressed('#explore-tabs button','explore',state.explore);
  if(!m){$('explore').innerHTML='<p class="muted">احسب خريطة أو اختار التجربة التعليمية عشان تبدأ.</p>';return;}
  const h=state.house,s=L.signAt(h,m.lagna),r=L.rulers[s],rl=m.items.find(b=>b.key===r),hs=L.houses[h-1],isD1=state.division==='1';
  let html='';
  if(state.explore==='house'){
    html='<h3 class="detail-title">البيت '+h+' · '+L.signs[s]+'</h3><p>'+hs[0]+'</p>'+kv([['تصنيف البيت',hs[1]],['طبيعة البرج',L.signStyles[s]],['حاكمه',pName(r)],['موقع الحاكم',rl?'في البيت '+(rl.house+1)+' · '+L.signs[rl.sign]:'مش محدد في التدريب'],['الكواكب فيه',m.items.filter(b=>b.house===h-1).map(b=>pName(b.key)).join('، ')||'مفيش كواكب مرسومة']]);
    if(rl)html+='<button type="button" class="link-btn" data-planet="'+r+'">استكشف '+pName(r)+'</button>';
    html+='<div class="lesson"><h3>إزاي تركّب القراءة؟</h3><p>'+hs[3]+'</p>';
    if(rl)html+='<p>حاكم البيت '+h+' موجود في البيت '+(rl.house+1)+'؛ اربط مجال «'+hs[0]+'» بمجال «'+L.houses[rl.house][0]+'». '+(h===rl.house+1?'الحاكم في بيته، يعني قدرته على إدارة موضوعات البيت تستحق الدراسة، مش ضمان إن كل نتائجه مريحة.':'اسأل نفسك إزاي المجالين ممكن يتداخلوا في الواقع.')+'</p>';
    else html+='<p>البيت الفاضي مش بيت ملغي؛ افحص مكان حاكمه قبل أي حكم.</p>';
    html+='<p><strong>سؤال تدريبي:</strong> '+hs[2]+'</p></div>';
  }else{
    html=planetSelector(m);const b=m.items.find(x=>x.key===state.planet);
    if(b){const p=L.planets.find(x=>x[0]===b.key),base=chart().bodies.find(x=>x.key===b.key),bh=b.house+1;
      if(state.explore==='planet'){
        const ruled=L.lordHouses(b.key,m.lagna),ruler=L.rulers[b.sign],other=m.items.find(i=>i.key===ruler);
        html+='<h3 class="detail-title" style="margin-top:14px">'+p[1]+' في '+L.signs[b.sign]+'</h3>'+kv([['وظيفته',p[3]],['أسلوب البرج',L.signStyles[b.sign]],['البيت',bh+' · '+L.houses[b.house][0]],['كرامته',L.dignity(b.key,b.sign)],['البيوت اللي بيحكمها',ruled.join('، ')||'لا حاكمية أساسية في التقليد المعتمد'],['حاكم البرج',pName(ruler)+(other?' · البيت '+(other.house+1):'')]]);
        html+='<div class="lesson"><h3>التركيب</h3><p>اربط وظيفة '+p[1]+' ('+p[3]+') بأسلوب '+L.signs[b.sign]+' ومجال البيت '+bh+'.</p>';
        if(ruled.length)html+='<p>الكوكب بيمثل كمان موضوعات '+ruled.map(h=>'البيت '+h+' ('+L.houses[h-1][0]+')').join(' و')+'، وبيوصلها لمجال البيت '+bh+'.</p>';
        if(b.key==='saturn'&&bh===6&&isD1)html+='<p>مثلاً ممكن تتعلم إدارة الصعوبات بالصبر والانضباط، لكن خلي بالك من تحويل الحياة كلها لواجبات. افحص باقي الخريطة قبل ما تستنتج نتيجة.</p>';
        html+='</div>';
      }else if(state.explore==='nak'){
        const st=star(base.lon);html+='<h3 class="detail-title" style="margin-top:14px">'+st.n+'</h3>'+kv([['الكوكب',pName(b.key)],['درجة D1',L.signs[L.sign(base.lon)]+' · '+fmt(base.lon)],['القدم Pada',st.pada+' من 4'],['حاكم الناكشاترا',st.lord]])+'<div class="lesson"><p>'+st.desc+'</p><p>الناكشاترا بتتحدد من طول الكوكب الأصلي في D1. كل واحدة 13°20′ وكل قدم 3°20′. افحص حاكمها وموقعه قبل ما تركب معنى كامل.</p></div>';
      }else{
        html+='<h3 class="detail-title" style="margin-top:14px">نظرات '+pName(b.key)+'</h3>';
        if(!isD1)html+='<p>هنا بنشرح النظرات من D1 فقط. ارجع للخريطة الأصلية عشان تشوفها.</p><button class="secondary" type="button" id="back-d1">ارجع لـ D1</button>';
        else if(['node','ketu'].includes(b.key))html+='<p>نظرات راهو وكيتو مختلف عليها بين المدارس. مش هنفترضها في المعمل الأساسي.</p>';
        else{const ds=L.drishti(b.key,bh);html+='<p>ابدأ العد من بيت الكوكب نفسه باعتباره رقم واحد (باراشارا).</p>'+ds.map(d=>'<div class="lesson"><strong>النظرة '+d.count+' من موقعه · البيت '+d.house+' ('+L.signs[L.signAt(d.house,m.lagna)]+')</strong><p>'+L.houses[d.house-1][0]+' — اسأل إزاي وظيفة '+pName(b.key)+' ممكن تظهر في المجال ده.</p></div>').join('');}
      }
    }
  }
  if(!isD1&&state.explore!=='nak')html+='<p class="muted">دي خريطة فرعية: استخدمها جنب D1، ما تقرأهاش منفصلة كأنها خريطة ميلاد جديدة.</p>';
  $('explore').innerHTML=html;
}
function renderChart(m){
  $('chart-content').hidden=!m;$('chart-empty').hidden=!!m;$('division').disabled=!m;document.querySelectorAll('#layouts button').forEach(b=>b.disabled=!m);
  if(!m)return;
  const c=chart(),v=VC.VARGAS.find(x=>String(x[0])===state.division);
  $('chart-desc').textContent=(c.simulation?'محاكاة تعليمية · ':'خريطة محسوبة · ')+(v?v[1]+' — '+v[3]:'');
  $('chart-summary').innerHTML=[['طالع الخريطة',L.signs[m.lagna]],['حاكم الطالع',pName(L.rulers[m.lagna])],['الطالع D1',fmt(c.asc)+' '+L.signs[L.sign(c.asc)]]].map(([k,v])=>'<div class="stat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
  draw(m);
  $('positions').innerHTML=m.items.map(b=>{const st=star(b.lon);return '<tr data-key="'+b.key+'" class="'+(b.key===state.planet?'selected':'')+'"><td><button type="button" data-planet="'+b.key+'">'+pName(b.key)+(b.retro?' ℞':'')+'</button></td><td>'+L.signs[b.sign]+'</td><td>'+ (b.house+1)+'</td><td dir="ltr">'+fmt(b.lon)+'</td><td>'+st.n+' · '+st.pada+'</td></tr>'}).join('')||'<tr><td colspan="5">حدد كوكب في وضع التجربة.</td></tr>';
  $('position-note').textContent=state.division==='1'?'اختار اسم كوكب عشان تفهم وظيفته. ℞ يعني متراجع في الخريطة الحقيقية.':'البرج والبيت هنا من التقسيم المختار؛ الدرجة والناكشاترا من D1 الأصلية. التقسيمات العليا حساسة جدًا لوقت الميلاد.';
}
function makeQuiz(){
  const c=chart();state.answers=[];state.q=0;state.questions=[];if(!c)return;
  const asc=L.sign(c.asc),target=c.bodies.find(b=>b.key==='saturn')||c.bodies.find(b=>!['node','ketu'].includes(b.key));
  const arr=[];const add=(q,a,wrong,e)=>{const options=[...new Set([a,...wrong])].slice(0,3);const rotate=arr.length%options.length;arr.push({q,a,options:options.slice(rotate).concat(options.slice(0,rotate)),e})};
  const others=(a)=>L.planets.filter(p=>p[1]!==a&&!['node','ketu'].includes(p[0])).map(p=>p[1]);
  const al=pName(L.rulers[asc]);add('مين حاكم الطالع في D1؟',al,others(al),'الطالع '+L.signs[asc]+' وحاكم البرج '+al+'.');
  const sr=pName(L.rulers[L.signAt(6,asc)]);add('مين حاكم البيت السادس؟',sr,others(sr),'البيت السادس في '+L.signs[L.signAt(6,asc)]+'؛ حاكمه '+sr+'.');
  if(target){
    const k=target.key,h=L.house(L.sign(target.lon),asc),n=String(h);
    add(pName(k)+' موجود في أنهي بيت في D1؟',n,[String(L.mod(h,12)+1),String(L.mod(h+4,12)+1)],'الطالع هو البيت 1. عد الأبراج لحد برج '+pName(k)+'.');
    const ds=L.drishti(k,h).map(a=>a.house).join('، ');add(pName(k)+' في D1 بينظر لأنهي بيوت؟',ds, ['1، 2، 3','8، 9، 10','4، 5، 6'].filter(s=>s!==ds),'بنعد من موقع الكوكب نفسه، والنظرات الخاصة لزحل والمشتري والمريخ.');
  }
  add('البيت الفاضي معناه إيه؟','لازم أتبع حاكمه',['ملوش أي دور','معناه نحس أكيد'],'البيت يفضل ليه دلالة حتى من غير كواكب، وحاكمه بيوصله بباقي الخريطة.');
  state.questions=arr;
}
function renderQuiz(){
  const qs=state.questions,i=state.q;if(!qs.length){$('quiz').textContent='احسب خريطة أو اختار المحاكاة عشان الأسئلة تتكوّن من مواقعها.';return;}
  if(i>=qs.length){$('quiz').innerHTML='<h3>النتيجة: '+state.answers.filter(Boolean).length+' / '+qs.length+'</h3><p>'+(state.answers.every(Boolean)?'ممتاز! جرّب طالع مختلف.':'راجع الحكام وطريقة العد، وبعدها جرّب تاني.')+'</p>';return;}
  const q=qs[i],answered=state.answers[i]!==undefined;
  $('quiz').innerHTML='<div class="muted">سؤال '+(i+1)+' من '+qs.length+'</div><div class="progress"><div style="width:'+100*i/qs.length+'%"></div></div><h3>'+q.q+'</h3>'+q.options.map((o,j)=>'<button type="button" data-answer="'+j+'" class="quiz-option'+(answered&&o===q.a?' correct':'')+(answered&&o!==q.a?' wrong':'')+'"'+(answered?' disabled':'')+'>'+o+'</button>').join('')+(answered?'<div class="lesson"><strong>'+(state.answers[i]?'إجابة مظبوطة':'مش مظبوط، ركّز في القاعدة')+'</strong><p>'+q.e+'</p></div><button class="primary wide" style="margin-top:12px" id="next-question" type="button">'+(i===qs.length-1?'شوف النتيجة':'السؤال اللي بعده')+'</button>':'');
}
function refresh(resetQuiz){
  const m=current();renderExplore(m);renderChart(m);if(resetQuiz){makeQuiz();renderQuiz();}
  $('copy-real').disabled=!state.real;
}
// Birth place selector reuses the vetted first-party atlas and IANA history.
async function searchPlaces(){
  const id=++epoch,q=$('place-query').value.trim(),out=$('places');out.replaceChildren();if(!q&&!scope)return;
  $('place-note').textContent='بندور في دليل المدن…';
  try{const atlas=await window.AqBirthAtlas.load(),matches=window.AqBirthAtlas.search(atlas,q,scope||undefined);if(id!==epoch)return;
    $('place-note').textContent=matches.length?'اختار نتيجة محددة عشان ما نخلطش بين مدن بنفس الاسم.':'مفيش نتيجة؛ اكتب اسم تاني أو استخدم الإحداثيات يدويًا.';
    matches.forEach(entry=>{const b=document.createElement('button');b.type='button';
      if(entry.kind==='country'){b.textContent=entry.country.name+' · اختار مدينة';b.addEventListener('click',()=>{scope=entry.country.code;$('place-query').value='';$('place-query').placeholder='اكتب المدينة في '+entry.country.name;$('place-query').focus();searchPlaces()});}
      else{const p=entry.place;b.textContent=p.name+' — '+p.country.name+' · '+p.en;b.addEventListener('click',()=>{place=p;scope='';++epoch;$('place-query').value=p.name+'، '+p.country.name;$('places').replaceChildren();$('place-note').textContent=p.zone+' · '+p.lat.toFixed(3)+', '+p.lon.toFixed(3);$('lat').value='';$('lon').value='';$('tz').value='';$('offset').value='';$('manual-place').open=false;});}
      out.append(b);
    });
  }catch(e){if(id===epoch)$('place-note').textContent='دليل المدن مش متاح دلوقتي. ممكن تدخل الإحداثيات والمنطقة الزمنية يدويًا.'}
}
$('birth').addEventListener('submit',e=>{
  e.preventDefault();try{
    if(!$('birth-date').value||!$('birth-time').value)throw Error('اكتب تاريخ ووقت الميلاد الحقيقيين.');
    const [y,m,d]=$('birth-date').value.split('-').map(Number),[hh,mm]=$('birth-time').value.split(':').map(Number);
    const manual=['lat','lon','tz'].some(id=>$(id).value!=='');let coords;
    if(manual){if(!$('lat').value||!$('lon').value||(!$('tz').value.trim()&&$('offset').value===''))throw Error('كمّل خط العرض والطول والمنطقة الزمنية أو فرق UTC الفعلي.');coords={lat:$('lat').valueAsNumber,lon:$('lon').valueAsNumber,tz:$('tz').value.trim()};}
    else if(place)coords={lat:place.lat,lon:place.lon,tz:place.zone};
    else throw Error('اختار مدينة حقيقية أو اكتب إحداثياتها وتوقيتها.');
    state.real=L.calculate(window.Astro,{y,m,d,hh,mm,...coords,offset:$('offset').value});state.real.label=manual?'إحداثيات يدوية':place.name+'، '+place.country.name;
    state.house=1;state.planet='sun';state.explore='house';state.division='1';$('division').value='1';
    setStatus('birth-status','تم الحساب: '+$('birth-date').value+' '+$('birth-time').value+' · '+state.real.label+' · UTC '+new Date(state.real.utcMs).toISOString().slice(0,16).replace('T',' ')+' · Lahiri '+state.real.ayanamsa.toFixed(4)+'°');
    refresh(true);
  }catch(x){state.real=null;setStatus('birth-status',x.message||'تعذر حساب الخريطة.',true);refresh(true)}
});
$('place-query').addEventListener('input',()=>{place=null;if(!$('place-query').value&&scope){scope='';$('place-query').placeholder='اكتب المدينة أو البلد، مثلاً القاهرة'}searchPlaces()});
$('place-query').addEventListener('focus',()=>{if(!place)searchPlaces()});
$('birth').addEventListener('input',()=>{if(state.real)setStatus('birth-status','المدخلات اتغيرت. الخريطة المعروضة لسه نتيجة الحساب السابق؛ اضغط احسب لتحديثها.')});
$('mode-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)mode(b.dataset.mode)});
$('layouts').addEventListener('click',e=>{const b=e.target.closest('[data-layout]');if(b){state.layout=b.dataset.layout;pressed('#layouts button','layout',state.layout);refresh(false)}});
$('explore-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-explore]');if(b){state.explore=b.dataset.explore;refresh(false)}});
$('division').addEventListener('change',()=>{state.division=$('division').value;state.house=1;refresh(false)});
for(const id of ['diagram','house-buttons']){
  $(id).addEventListener('click',e=>{const b=e.target.closest('[data-house]');if(b)housePick(Number(b.dataset.house),false,id)});
  $(id).addEventListener('keydown',e=>{const b=e.target.closest('[data-house]');if(b&&id==='diagram'&&['Enter',' '].includes(e.key)){e.preventDefault();housePick(Number(b.dataset.house),true,id)}});
}
$('positions').addEventListener('click',e=>{const b=e.target.closest('[data-planet]')||e.target.closest('[data-key]');if(b)planetPick(b.dataset.planet||b.dataset.key)});
$('explore').addEventListener('change',e=>{if(e.target.id==='planet-select'){state.planet=e.target.value;const b=current()?.items.find(x=>x.key===state.planet);if(b)state.house=b.house+1;refresh(false);$('planet-select')?.focus()}});
$('explore').addEventListener('click',e=>{const b=e.target.closest('[data-planet]');if(b)planetPick(b.dataset.planet);if(e.target.id==='back-d1'){state.division='1';$('division').value='1';refresh(false)}});
$('quiz').addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(b&&state.answers[state.q]===undefined){const q=state.questions[state.q];state.answers[state.q]=q.options[Number(b.dataset.answer)]===q.a;renderQuiz();$('next-question')?.focus()}else if(e.target.id==='next-question'){state.q++;renderQuiz();$('quiz').querySelector('button')?.focus()}});
$('restart-quiz').onclick=()=>{makeQuiz();renderQuiz()};
$('asc-sign').innerHTML=opts(L.signs.map((s,i)=>[i,s]),5);
$('planet-editor').innerHTML='<span class="muted">الكوكب</span><span class="muted">البرج</span><span class="muted">درجة</span>'+L.planets.filter(p=>p[0]!=='ketu').map(p=>'<span>'+p[1]+'</span><select id="ps-'+p[0]+'" aria-label="برج '+p[1]+'">'+opts([['','غير محدد'],...L.signs.map((s,i)=>[i,s])],'')+'</select><input id="pd-'+p[0]+'" aria-label="درجة '+p[1]+'" type="number" min="0" max="29.9999" step="any" value="10" dir="ltr" disabled>').join('')+'<span>كيتو</span><span id="ketu-preview" style="grid-column:span 2"></span>';
$('manual').addEventListener('input',e=>{if(e.target.matches('input,select'))manualChange()});
$('manual').addEventListener('change',e=>{if(e.target.matches('select'))manualChange()});
$('division').innerHTML=opts(VC.VARGAS.filter(v=>typeof v[0]==='number').map(v=>[v[0],v[1]+' · '+v[2]]),'1');
$('reset-example').onclick=exerciseExample;
$('copy-real').onclick=()=>{if(!state.real)return;const ps=Object.fromEntries(state.real.bodies.filter(b=>b.key!=='ketu').map(b=>[b.key,b.lon]));state.manual=L.simulation(state.real.asc,ps);writeManual(state.manual);state.division='1';$('division').value='1';state.house=1;state.explore='house';refresh(true)};
exerciseExample();
})();
