/* One searchable place chooser. GeoNames supplies coordinates and time zones;
   the existing form bridges continue to own chart calculation and validation. */
(() => {
  'use strict';
  let atlasPromise;
  const source = '/assets/data/live-sky-places.v1.json';
  const aliases = {2487134:['مستغانم']};
  const norm = text => String(text || '').normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase()
    .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const digits = text => text.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15));
  const dialOf = text => /^\s*(?:\+|00)?\s*\d[\d\s-]*$/.test(digits(text))
    ? digits(text).replace(/\D/g,'').replace(/^00/,'') : '';
  const validPlace = p => Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 &&
    Number.isFinite(p.lon) && Math.abs(p.lon) <= 180 && typeof p.zone === 'string' && p.zone;
  const preferred = ['EG','SA','DZ','MA','TN','AE','IQ','JO','KW','QA','OM','BH','LB','LY','SD','PS','SY','YE','MR','SO','DJ','KM'];
  function load() {
    if (atlasPromise) return atlasPromise;
    atlasPromise = fetch(source).then(r=>{
      if (!r.ok) throw Error('Place atlas unavailable');
      return r.json();
    }).then(data=>{
      const countries = new Map(Object.entries(data.countries).map(([code,row])=>[code,{
        code, name:row[0], en:row[1], cap:norm(row[2]), terms:[row[0],row[1],code].map(norm),
        dials:String(row[3]||'').split(/[,;/]/).map(x=>x.replace(/\D/g,'')).filter(Boolean), cities:[]
      }]));
      const cities = [];
      for (const row of data.cities) {
        const [id,en,ar,alt,code,lat,lon,zone,pop,cap]=row;
        const country=countries.get(code), alias=aliases[id]||[];
        const place={id,en,name:alias[0]||ar||en,terms:[en,ar,alt,...alias].filter(Boolean).map(norm),
          country,lat,lon,zone:data.zones[zone],population:pop||0,cap:!!cap};
        if (!country || !validPlace(place)) continue;
        place.cap=place.cap || place.terms.includes(country.cap);
        cities.push(place);
        country.cities.push(place);
      }
      const countriesList=[...countries.values()].filter(x=>x.cities.length).sort((a,b)=>{
        const key=x=>preferred.includes(x.code)?preferred.indexOf(x.code):1000;
        return key(a)-key(b) || a.name.localeCompare(b.name,'ar');
      });
      for (const country of countriesList) country.cities.sort((a,b)=>Number(b.cap)-Number(a.cap)||b.population-a.population);
      return {countries:countriesList,cities};
    }).catch(e=>{atlasPromise=null;throw e});
    return atlasPromise;
  }
  const make=(tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value)el.textContent=value;
    return el;
  };
  const searchMark='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M19.5 10.5c0 5.2-7.5 10.3-7.5 10.3s-7.5-5.1-7.5-10.3a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10.5" r="2.4"/></svg>';
  function mount(selector,natal) {
    const field=natal?selector.parentElement:selector.closest('.swc-city');
    if(!field || field.dataset.aqAtlasPicker==='1')return;
    field.dataset.aqAtlasPicker='1';
    const locate=natal?()=>window.__aqCITIES?.()[+selector.value]:()=>window.AqeeqLiveSkyCities?.list().find(c=>String(c.index)===selector.value);
    const box=make('div','aq-place');
    const label=make('div','aq-place-label',natal?'مكان الميلاد':'المدينة');
    const trigger=make('button','aq-place-trigger');
    trigger.type='button';
    trigger.innerHTML=searchMark+'<span></span><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7 5 5 5-5"/></svg>';
    const toggleLabel=trigger.querySelector('span');
    const panel=make('div','aq-place-panel');panel.hidden=true;
    const id='aq-place-'+selector.id;
    panel.id=id;trigger.setAttribute('aria-controls',id);trigger.setAttribute('aria-expanded','false');
    const input=make('input','aq-place-input');input.type='text';input.dir='auto';
    input.autocomplete='off';input.spellcheck=false;
    input.placeholder='اسم المدينة أو الدولة أو مفتاحها (+20)';
    input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
    input.setAttribute('aria-label','ابحث باسم المدينة أو الدولة أو مفتاح الاتصال');
    input.setAttribute('aria-controls',id+'-matches');input.setAttribute('aria-expanded','false');
    const crumb=make('button','aq-place-crumb');crumb.type='button';crumb.hidden=true;
    const results=make('ul','aq-place-list');results.id=id+'-matches';
    results.setAttribute('role','listbox');results.setAttribute('aria-label','الدول والمدن');
    const more=make('button','aq-place-more','عرض المزيد');more.type='button';more.hidden=true;
    const status=make('p','aq-place-status');status.setAttribute('role','status');
    const fallback=make('button','aq-place-fallback','استخدم القائمة الأساسية');fallback.type='button';fallback.hidden=true;
    fallback.addEventListener('click',()=>{
      close();
      box.remove();delete field.dataset.aqAtlasPicker;
      if(!natal){field.hidden=false;field.removeAttribute('aria-hidden');}
    },{once:true});
    const sourceLine=make('small','aq-place-source','بيانات الأماكن: ');
    const credit=make('a','', 'GeoNames');credit.href='https://www.geonames.org/';credit.target='_blank';credit.rel='noopener';sourceLine.append(credit);
    panel.append(input,crumb,status,results,more,fallback);
    if(natal){
      const manual=make('button','aq-place-manual','إدخال الإحداثيات يدويًا');manual.type='button';
      manual.addEventListener('click',()=>{
        const old=field.querySelector('.geo-c');
        if(old && [...old.options].some(o=>o.value==='manual')){
          old.value='manual';old.dispatchEvent(new Event('change',{bubbles:true}));
        }else{
          selector.value='manual';selector.dispatchEvent(new Event('change',{bubbles:true}));
        }
        update();close();
        document.getElementById('f-lat')?.focus({preventScroll:true});
      });
      panel.append(manual);
    }
    panel.append(sourceLine);
    box.append(label,trigger,panel);
    if(natal)field.prepend(box);else {
      field.before(box);field.hidden=true;field.setAttribute('aria-hidden','true');
    }
    let data, country, rows=[], active=-1, limit=24, ticket=0, timer, changed=false, filtered;
    function update(){
      const selected=selector.value ? locate() : null;
      toggleLabel.textContent=selector.value==='manual'?'إدخال الإحداثيات يدويًا':selected?.name||selected?.n||'اختر مدينة';
      trigger.setAttribute('aria-label',label.textContent+': '+toggleLabel.textContent);
    }
    selector.addEventListener('change',update);update();
    function close(){
      ticket++;clearTimeout(timer);panel.hidden=true;changed=false;
      trigger.setAttribute('aria-expanded','false');
      input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
    }
    function rank(items,q) {
      const ranked=[];
      for(const item of items){
        const k=item.terms.includes(q)?0:item.terms.some(t=>t.startsWith(q))?1:
          q.length>=3&&item.terms.some(t=>t.includes(q))?2:99;
        if(k<99)ranked.push({item,k});
      }
      return ranked.sort((a,b)=>a.k-b.k||(b.item.population||0)-(a.item.population||0)).map(v=>v.item);
    }
    function refresh(){
      const raw=input.value.trim(), q=norm(raw), dial=dialOf(raw);
      crumb.hidden=!country;crumb.textContent=country?'الرجوع إلى الدول · '+country.name:'';
      if(!raw) filtered=country?country.cities:data.countries;
      else if(dial && !country) filtered=data.countries.filter(c=>c.dials.some(x=>x===dial||x.startsWith(dial)));
      else if(!q)filtered=[];
      else if(country)filtered=rank(country.cities,q);
      else {
        const [first,second]=raw.split(/[,،]/,2).map(norm);
        const matched=second?data.countries.filter(c=>c.terms.includes(second)):[];
        filtered=matched.length?rank(matched.flatMap(c=>c.cities),first):
          [...rank(data.countries,q),...(q.length>1?rank(data.cities,q):[])];
      }
      draw();
    }
    function draw(){
      rows=filtered.slice(0,limit);active=-1;results.replaceChildren();
      input.removeAttribute('aria-activedescendant');
      input.setAttribute('aria-expanded',String(!!rows.length));
      more.hidden=filtered.length<=limit;
      status.textContent=rows.length?(country?'اختر مدينة في '+country.name+'.':'اختر دولة لتظهر مدنها أو اختر المدينة مباشرة.'):
        'لم نجد مكانًا مطابقًا. جرّب اسمًا آخر أو ابحث بالإنجليزية.';
      for(const [i,row] of rows.entries()){
        const node=make('li','aq-place-option');node.id=id+'-item-'+i;node.dataset.index=i;
        node.setAttribute('role','option');node.setAttribute('aria-selected','false');
        const title=make('strong','',row.name);
        const secondary=make('small','',row.country?row.country.name+(row.cap?' · العاصمة':''):row.en);
        const extension=row.country?(row.en!==row.name?row.en:''):(row.dials[0]?'+'+row.dials[0]:'');
        if(extension){
          const latin=make('bdi','',extension);latin.dir='ltr';secondary.append(document.createTextNode(' · '),latin);
        }
        node.append(title,secondary);results.append(node);
      }
    }
    function find(){
      const token=++ticket;clearTimeout(timer);
      input.removeAttribute('aria-activedescendant');
      if(data){refresh();return}
      results.replaceChildren();rows=[];active=-1;
      status.textContent='جارٍ تحميل دليل الأماكن…';fallback.hidden=true;
      load().then(value=>{
        if(token!==ticket || panel.hidden)return;
        data=value;refresh();
      }).catch(()=>{
        if(token!==ticket || panel.hidden)return;
        status.textContent='تعذّر تحميل دليل الأماكن. جرّب مرة أخرى أو استخدم القائمة الأساسية.';
        fallback.hidden=false;
      });
    }
    function enter(i){
      const p=rows[i];if(!p)return;
      if(!p.country){
        country=p;input.value='';changed=true;limit=24;refresh();
        results.scrollTop=0;input.focus({preventScroll:true});return;
      }
      try{new Intl.DateTimeFormat('en',{timeZone:p.zone});}catch{
        status.textContent='المنطقة الزمنية لهذا المكان غير متاحة.';return;
      }
      if(natal){
        const cities=window.__aqCITIES?.();
        if(!cities){status.textContent='نموذج الميلاد لم يجهز بعد. أعد المحاولة.';return;}
        let idx=cities.findIndex(x=>x.tz===p.zone&&Math.abs(x.lat-p.lat)<.035&&Math.abs(x.lon-p.lon)<.035&&p.terms.includes(norm(x.n)));
        if(idx<0)idx=cities.push({n:p.name,lat:p.lat,lon:p.lon,tz:p.zone,g:p.country.name,__aqAtlasId:p.id})-1;
        if(![...selector.options].some(x=>x.value===String(idx)))selector.add(new Option(p.name,String(idx)));
        selector.value=String(idx);selector.dispatchEvent(new Event('change',{bubbles:true}));
      }else if(!window.AqeeqLiveSkyCities?.choose(p)){
        status.textContent='تعذّر اختيار هذه المدينة الآن. جرّب مدينة أخرى.';return;
      }
      update();close();trigger.focus({preventScroll:true});
    }
    trigger.addEventListener('click',()=>{
      if(!panel.hidden){close();return;}
      input.value='';country=null;limit=24;changed=false;
      panel.hidden=false;trigger.setAttribute('aria-expanded','true');find();
    });
    input.addEventListener('input',()=>{
      changed=true;limit=24;rows=[];active=-1;
      results.replaceChildren();input.removeAttribute('aria-activedescendant');
      input.setAttribute('aria-expanded','false');more.hidden=true;
      clearTimeout(timer);timer=setTimeout(find,100);
    });
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();close();trigger.focus();return;}
      if(e.key==='Enter'){e.preventDefault();if(active>=0)enter(active);return;}
      if(!rows.length||!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      active=active<0?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
      for(const [i,opt] of [...results.children].entries())opt.setAttribute('aria-selected',String(i===active));
      input.setAttribute('aria-activedescendant',results.children[active].id);
      results.children[active].scrollIntoView({block:'nearest'});
    });
    results.addEventListener('click',e=>{const node=e.target.closest('[data-index]');if(node)enter(+node.dataset.index);});
    crumb.addEventListener('click',()=>{country=null;input.value='';limit=24;refresh();results.scrollTop=0;});
    more.addEventListener('click',()=>{const scroll=results.scrollTop;limit+=24;draw();results.scrollTop=scroll;});
    if(natal)selector.closest('form')?.addEventListener('submit',e=>{
      if(!panel.hidden && changed){
        e.preventDefault();e.stopImmediatePropagation();status.textContent='اختر مدينة من النتائج أولًا أو أغلق البحث للإبقاء على المدينة المختارة.';
        input.focus({preventScroll:true});
      }
    },true);
  }
  const natal=/^\/natal-chart\/(?:index\.html)?$/.test(location.pathname);
  const sky=document.body.classList.contains('aq-live-sky-tabs');
  const selector=document.getElementById(natal?'f-city':sky?'swc-city':'');
  if(selector)mount(selector,natal);
})();
