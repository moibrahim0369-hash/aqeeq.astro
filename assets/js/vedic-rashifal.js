(() => {
  'use strict';
  const E=window.AqRashifal, out=document.getElementById('rh-output');
  if(!out) return;
  if(!E?.snapshot||!window.Astro||!window.Astronomy){out.textContent='تعذّر تحميل محرك الفلك. أعد فتح الصفحة للمحاولة.';return;}
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=x=>String(x??'').replace(/[<>&"']/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[s]);
  const fmt=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
  const fmtDate=key=>fmt.format(new Date(key+'T00:00:00Z'));
  function referenceCity(){
    try{
      const data=JSON.parse(localStorage.getItem('aq_today_city_v2')||'null');
      if(!data||typeof data.name!=='string'||data.name.length>100||!Number.isFinite(data.lat)||Math.abs(data.lat)>90||!Number.isFinite(data.lon)||Math.abs(data.lon)>180||typeof data.tz!=='string')return E.CAIRO;
      new Intl.DateTimeFormat('en',{timeZone:data.tz}).format();
      return {name:data.name,tz:data.tz,lat:data.lat,lon:data.lon};
    }catch(_){return E.CAIRO;}
  }
  const city=referenceCity(), today=()=>E.localKey(Date.now(),city);
  const localClock=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:city.tz,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  function readParams(){
    const q=new URLSearchParams(location.search), f=q.get('forecast');
    const period=Object.hasOwn(E.PERIODS,f)?f:'today';
    const oldYear=q.get('year'),fallback=oldYear&&E.fromKey(oldYear+'-01-01')?oldYear+'-01-01':today();
    const raw=q.get('date');
    return {period,sign:E.SLUGS.indexOf(q.get('sign')),date:E.fromKey(raw)?raw:fallback,explicit:E.fromKey(raw)!==null||fallback!==today()};
  }
  let state=readParams(),renderId=0;
  function route(s){
    const q=new URLSearchParams();
    if(s.period!=='today')q.set('forecast',s.period);
    if(s.sign>=0)q.set('sign',E.SLUGS[s.sign]);
    if(s.explicit)q.set('date',s.date);
    const query=q.toString();return '/daily-horoscope/'+(query?'?'+query:'');
  }
  function controls(){
    for(const a of $$('[data-rh-period]')){
      const period=a.dataset.rhPeriod;
      a.href=route({...state,period});
      if(period===state.period)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    const y=state.period==='year';
    $('#rh-date').value=state.date;$('#rh-year').value=state.date.slice(0,4);
    $('#rh-date-wrap').hidden=y;$('#rh-date').disabled=y;$('#rh-year-wrap').hidden=!y;$('#rh-year').disabled=!y;
    $('#rh-zone').textContent='مرجع الحساب: '+city.name+' · البروج النجمية (لاهيري)';
    const signBox=$('#rh-signs');
    if(!signBox.firstElementChild)signBox.innerHTML=E.NAMES.map((name,i)=>'<a data-rh-sign="'+i+'" href="'+esc(route({...state,sign:i}))+'"><span class="rh-glyph" aria-hidden="true">'+E.GLYPHS[i]+'&#xfe0e;</span><b>'+name+'</b></a>').join('');
    for(const a of $$('[data-rh-sign]')){
      const sign=Number(a.dataset.rhSign);
      a.href=route({...state,sign});
      if(sign===state.sign)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
  }
  const phaseLabel={today:'قراءة اليوم',week:'قراءة الأسبوع',month:'قراءة الشهر',year:'قراءة السنة'};
  const shortHouse=['','البداية والحضور','الموارد','الكلام والمبادرات','البيت','الإبداع والأبناء','العمل اليومي','الشراكات','المشاركة والتحول','التعلّم والمعنى','المهنة','الدوائر والمكاسب','الراحة والانسحاب'];
  function chip(level){return '<span class="rh-band rh-band-'+level+'">'+E.LEVELS[level]+'</span>';}
  function result(f){
    const sign=E.NAMES[f.sign], daily=f.period==='today';
    const lead=daily?f.positions.find(x=>x.key==='moon'):f.positions.find(x=>x.key==='saturn');
    const frame=f.start===f.end?fmtDate(f.start):fmtDate(f.start)+' – '+fmtDate(f.end);
    const how=daily?(f.sunrise?'المواضع عند شروق '+city.name:'المواضع عند الظهر المحلي في '+city.name):'المواضع في بداية الفترة؛ القراءة تجمع '+f.count+' عينة عبرها.';
    const strong=f.areas.filter(x=>x.level<=1).sort((a,b)=>a.level-b.level)[0],care=f.areas.filter(x=>x.level>=3).sort((a,b)=>b.level-a.level)[0];
    const main=lead
      ? '<p class="rh-main"><b>'+E.PLANETS[lead.key]+' في '+E.NAMES[lead.sg]+'</b> · البيت '+lead.house+' من برج قمرك: '+shortHouse[lead.house]+'.</p>':'';
    const reasons='<section class="td-card rh-areas" aria-labelledby="rh-areas-title"><h2 id="rh-areas-title">مجالات القراءة</h2><p class="rh-brief">افتح المجال الذي يهمّك.</p>'+
      f.areas.map(a=>'<details class="rh-area"><summary><span>'+a.name+'</span>'+chip(a.level)+'</summary><div class="rh-area-body"><p>'+esc(a.text)+'</p>'+
      (a.reason?'<p class="rh-reason"><b>من المواضع المؤثّرة:</b> '+E.PLANETS[a.reason.key]+' في البيت '+a.reason.house+' من برج قمرك'+(daily?'':' · إحدى عينات الفترة في '+esc(localClock.format(a.reason.ms)))+'.</p>':'')+'</div></details>').join('')+'</section>';
    const special=f.special.length?(daily?'':'<p class="rh-brief">حالات عند بداية الفترة</p>')+'<ul class="rh-special">'+f.special.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
    return '<article class="td-card rh-result" aria-labelledby="rh-title"><div class="rh-result-top"><span class="rh-glyph" aria-hidden="true">'+E.GLYPHS[f.sign]+'&#xfe0e;</span><div><span class="td-kicker">'+phaseLabel[f.period]+' · الفلك الفيدي</span><h2 id="rh-title" tabindex="-1">قمر '+sign+'</h2></div>'+chip(f.overall)+'</div><p class="rh-frame">'+esc(frame)+'</p>'+
      main+'<div class="rh-highlights">'+(strong?'<p><b>مساحة أسهل:</b> '+strong.name+'</p>':'')+(care?'<p><b>يحتاج انتباهًا:</b> '+care.name+'</p>':'')+'</div>'+special+'</article>'+
      reasons+'<section class="td-card rh-details"><h2>ما الذي تغيّر في السماء؟</h2>'+
      (f.changes.length?'<ul class="rh-transits">'+f.changes.map(x=>'<li><span><b>'+E.PLANETS[x.key]+'</b> يدخل '+E.NAMES[x.sg]+' · البيت '+x.house+'</span><time datetime="'+new Date(x.at).toISOString()+'">'+esc(localClock.format(x.at))+'</time></li>').join('')+'</ul>':'<p class="rh-brief">لم يتغيّر برج أحد الكواكب المعروضة خلال هذه الفترة.</p>')+
      '<details class="rh-positions"><summary>مواضع الكواكب التي بُنيت عليها القراءة</summary><p class="rh-brief">'+esc(how)+'</p>'+
      '<table class="rh-table"><thead><tr><th scope="col">الكوكب</th><th scope="col">البرج</th><th scope="col">البيت</th></tr></thead><tbody>'+
      f.positions.map(p=>'<tr><th scope="row">'+E.PLANETS[p.key]+'</th><td>'+E.NAMES[p.sg]+'</td><td>'+p.house+(p.retro?' <span class="rh-pill">راجع</span>':'')+
      (p.combust?' <span class="rh-pill">محترق</span>':'')+(p.dignity?' <span class="rh-pill">'+{exalted:'ارتفاع',debilitated:'هبوط',own:'برجه'}[p.dignity]+'</span>':'')+'</td></tr>').join('')+
      '</tbody></table></details></section>';
  }
  let loadedKey='', sameSections=[];
  function render(move){
    controls();
    const id=++renderId;
    if(state.sign<0){
      loadedKey='';sameSections=[];
      out.setAttribute('aria-busy','false');
      out.innerHTML='<p class="td-card rh-empty">اختر واحدًا من الأبراج القمرية الاثني عشر لعرض قراءته.</p>';
      return;
    }
    const request={...state};
    const nextKey=route(request);
    if(loadedKey===nextKey)return;
    sameSections=$$('.rh-area').map(d=>d.open);
    loadedKey='';
    out.setAttribute('aria-busy','true');
    out.innerHTML='<p class="td-card rh-empty" role="status">جارٍ حساب مواضع الكواكب…</p>';
    setTimeout(()=>{
      if(id!==renderId)return;
      try{
        out.innerHTML=result(E.read(request.sign,E.samples(request.date,request.period,city)));
        $$('.rh-area').forEach((item,i)=>{if(sameSections[i])item.open=true;});
        loadedKey=nextKey;
        if(move){$('#rh-title').focus({preventScroll:true});out.scrollIntoView({block:'start'});}
      }catch(error){console.warn(error);out.innerHTML='<p class="td-card td-err">تعذّر حساب القراءة لهذا التاريخ. جرّب تاريخًا آخر.</p>';}
      out.setAttribute('aria-busy','false');
    },0);
  }
  function go(patch,{move=false}={}){
    state={...state,...patch};
    if(location.pathname+location.search!==route(state)) history.pushState(null,'',route(state));
    render(move);
  }
  function plain(e){return e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey;}
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-rh-period],[data-rh-sign]');
    if(!a||!plain(e))return;
    e.preventDefault();
    if(a.dataset.rhPeriod)go({period:a.dataset.rhPeriod});else go({sign:Number(a.dataset.rhSign)},{move:true});
  });
  $('#rh-date-form').addEventListener('submit',e=>{
    e.preventDefault();
    const key=state.period==='year'?$('#rh-year').value+'-01-01':$('#rh-date').value;
    if(E.fromKey(key))go({date:key,explicit:true},{move:state.sign>=0});
  });
  $('#rh-now').addEventListener('click',()=>go({date:today(),explicit:false}));
  window.addEventListener('popstate',()=>{state=readParams();render(false);});
  function refreshDate(){if(!state.explicit&&state.date!==today()){state={...state,date:today()};render(false);}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDate();});
  setInterval(refreshDate,30000);
  render(false);
})();
