/* Present the existing planet buttons as full-width rows. Keep their native reader and chart events. */
(function () {
  'use strict';
  const root=document.querySelector('body.aq-live-sky-tabs #sky');
  const grid=root?.querySelector('#swc-pgrid'), houses=root?.querySelector('#swc-houses');
  const cap=root?.querySelector('#swc-cap'), form=root?.querySelector('#swc-form');
  const moon=root?.querySelector('#swc-moon');
  if(!grid||!houses||!cap||!form) return;
  const zones={"القاهرة":"Africa/Cairo","الإسكندرية":"Africa/Cairo","الرياض":"Asia/Riyadh","مكة المكرمة":"Asia/Riyadh","جدة":"Asia/Riyadh","دبي":"Asia/Dubai","أبوظبي":"Asia/Dubai","الدوحة":"Asia/Qatar","الكويت":"Asia/Kuwait","المنامة":"Asia/Bahrain","مسقط":"Asia/Muscat","بغداد":"Asia/Baghdad","عمّان":"Asia/Amman","بيروت":"Asia/Beirut","دمشق":"Asia/Damascus","القدس":"Asia/Jerusalem","طهران":"Asia/Tehran","إسطنبول":"Europe/Istanbul","الخرطوم":"Africa/Khartoum","طرابلس":"Africa/Tripoli","تونس":"Africa/Tunis","الجزائر":"Africa/Algiers","الرباط":"Africa/Casablanca","لاغوس":"Africa/Lagos","نيروبي":"Africa/Nairobi","أديس أبابا":"Africa/Addis_Ababa","جوهانسبرغ":"Africa/Johannesburg","لندن":"Europe/London","باريس":"Europe/Paris","برلين":"Europe/Berlin","مدريد":"Europe/Madrid","روما":"Europe/Rome","أمستردام":"Europe/Amsterdam","موسكو":"Europe/Moscow","أثينا":"Europe/Athens","كراتشي":"Asia/Karachi","نيودلهي":"Asia/Kolkata","مومباي":"Asia/Kolkata","دكا":"Asia/Dhaka","بانكوك":"Asia/Bangkok","جاكرتا":"Asia/Jakarta","سنغافورة":"Asia/Singapore","بكين":"Asia/Shanghai","هونغ كونغ":"Asia/Hong_Kong","سيول":"Asia/Seoul","طوكيو":"Asia/Tokyo","نيويورك":"America/New_York","واشنطن":"America/New_York","شيكاغو":"America/Chicago","دنفر":"America/Denver","لوس أنجلوس":"America/Los_Angeles","تورنتو":"America/Toronto","مكسيكو سيتي":"America/Mexico_City","بوغوتا":"America/Bogota","ساو باولو":"America/Sao_Paulo","بوينس آيرس":"America/Argentina/Buenos_Aires","سيدني":"Australia/Sydney","أوكلاند":"Pacific/Auckland"};
  const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const hour=3600000, day=24*hour;
  // Limit sampling to the same fast/common bodies and horizons used by Live Sky's transit reader.
  const bounds={moon:[3,5],sun:[12,40],mercury:[12,60],venus:[18,75],mars:[24,95],jupiter:[72,455],saturn:[168,1120]};
  // Slow bodies intentionally avoid thousands of synchronous ephemeris calls on the main thread.
  // The reader provides the dated next ingress; these are typical whole-sign stays, not countdowns.
  const slowStay={uranus:'نحو 7 سنوات',neptune:'نحو 14 سنة',pluto:'12–31 سنة'};
  const digits=new Intl.NumberFormat('ar-EG-u-nu-latn',{useGrouping:false});
  const western=value=>value.replace(/[٠-٩۰-۹]/g,n=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(n)%10));
  let snapshot=null, queued=false, lastFirst=null, lastPaintMs=null, lastHouseFirst=null;
  const work=new Map(), cache=new Map();
  const node=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
  const signOf=(lon)=>Number.isFinite(lon)?Math.floor(((lon%360+360)%360)/30):-1;
  function moment() {
    const a=cap.textContent.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\s*·\s*(\d{2}):(\d{2})\s*·\s*([^·]+?)(?:\s*·|$)/);
    const tz=a&&zones[a[6].trim()];
    if(!tz||!root.querySelector('#swc-err')?.hidden) return null;
    try { const ms=window.Astro.localToUtcMs(+a[3],+a[2],+a[1],+a[4],+a[5],tz); return Number.isFinite(ms)?{ms,tz}:null; } catch {return null;}
  }
  function coat(button, map, time, phase) {
    const k=button.dataset.k, local=map.get(k), isMoon=k==='moon';
    if(!button.classList.contains('aq-sky-planet-row')){
      button.classList.add('aq-sky-planet-row');
      button.setAttribute('aria-haspopup','dialog');
      // The shared renderer assigns a per-icon inline accent; use the reference palette only in this row.
      button.querySelector('.swc-pc-m')?.style.setProperty('color','var(--aq-sky-glyph-ink, #641c36)','important');
      const data=node('span','aq-sky-planet-data');
      const status=button.querySelector('.swc-pc-st');
      if(status){
        data.append(status);
        if(button.classList.contains('is-retro')){
          const mark=node('bdi','aq-sky-retro-mark','℞');
          mark.setAttribute('aria-hidden','true');
          status.append(' ',mark);
        }
      }
      button.append(data);
      const name=button.querySelector('.swc-pc-t > b');
      if(name){
        const heading=node('span','aq-sky-planet-heading');
        name.before(heading);
        heading.append(name);
      }
      const action=button.querySelector('.swc-pc-go');
      if(action){
        const cta=node('span','aq-sky-row-cta');
        cta.append(node('span','aq-sky-row-action-label','عرض التفاصيل'));
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');
        const arrow=document.createElementNS('http://www.w3.org/2000/svg','path');
        arrow.setAttribute('d','M10 3.5 5.5 8l4.5 4.5');
        arrow.setAttribute('fill','none');arrow.setAttribute('stroke','currentColor');
        arrow.setAttribute('stroke-width','1.55');arrow.setAttribute('stroke-linecap','round');arrow.setAttribute('stroke-linejoin','round');
        svg.append(arrow);cta.append(svg);action.replaceWith(cta);
      }
    }
    const data=button.querySelector('.aq-sky-planet-data');
    const houseBox=button.querySelector('.aq-sky-planet-heading')||data;
    let house=houseBox.querySelector('.aq-sky-house-chip');
    if(local){if(!house){house=node('span','aq-sky-house-chip');houseBox.append(house);}
      house.textContent='البيت '+digits.format(local);house.title='البيت في خريطة السماء حسب الوقت والمدينة';
    }else house?.remove();
    if(isMoon){
      let label=data.querySelector('.aq-sky-moon-phase');
      if(phase){
        if(!label){label=node('span','aq-sky-moon-phase');data.append(label);}
        if(label.textContent!=='الطور: '+phase)label.textContent='الطور: '+phase;
      }else label?.remove();
    }
    const line=button.querySelector('.swc-pc-t small');
    const position=western(line?.textContent.trim()||'');
    const idx=signs.findIndex(name=>position.startsWith(name+' ')||position.startsWith('في '+name+' ·'));
    if(line&&idx>=0&&!line.querySelector('.aq-sky-degree-value')){
      const degree=position.slice(signs[idx].length).trim();
      if(/^[0-9]+\s*°/.test(degree)){
        const value=node('bdi','aq-sky-degree-value',degree);
        value.dir='ltr';
        line.replaceChildren(node('span','aq-sky-position-sign','في '+signs[idx]+' ·'),' ',node('span','aq-sky-degree','الدرجة '));
        line.lastElementChild.append(value);
      }
    }
    if(k==='sun'){
      // Each sign has three ten-degree parts. Use the position already displayed by the chart.
      const degree=Number(line?.querySelector('.aq-sky-degree-value')?.textContent.match(/^[0-9]+/)?.[0]);
      const decan=Number.isFinite(degree)?['الأولى','الثانية','الثالثة'][Math.min(2,Math.floor(degree/10))]:null;
      let label=data.querySelector('.aq-sky-solar-decan');
      if(decan){
        if(!label){label=node('span','aq-sky-solar-decan');data.append(label);}
        const words='العشرية: '+decan;
        if(label.textContent!==words)label.textContent=words;
      }else label?.remove();
    }
    let chip=button.querySelector('.aq-sky-stay-chip');
    if(!chip){chip=node('span','aq-sky-stay-chip');button.append(chip);}
    if(slowStay[k]){
      const label='متوسط البقاء: '+slowStay[k];
      if(chip.textContent!==label)chip.textContent=label;
      chip.dataset.state='ready';chip.classList.remove('is-near-exit');
      chip.title='متوسط مدة العبور في البرج، وليس الوقت المتبقي. افتح التفاصيل لموعد الانتقال.';
      return;
    }
    if(!time||!bounds[k]||idx<0||typeof window.AqTransit?.bodies!=='function'){
      showDuration(chip,time?.ms,null);
      return;
    }
    const {ms}=time;
    const key=k+'|'+idx+'|'+Math.floor(ms/(3*hour));
    const entry=cache.get(key);
    if(entry && ((entry.exit>ms && entry.from<=ms)||(!entry.exit && entry.from===ms))){
      showDuration(chip,ms,entry.exit);
      return;
    }
    showDuration(chip,ms,undefined);
    work.set(k,{button,chip,idx,k,ms,key});
  }
  function showDuration(chip,ms,exit){
    let label='المدة غير متاحة', state='unavailable', delta=0;
    if(exit===undefined){
      label='جارٍ تقدير المدة…';state='pending';
    }else if(exit>ms){
      delta=exit-ms;state='ready';
      const inHours=delta<2*day;
      const count=Math.max(1,Math.round(delta/(inHours?hour:day)));
      const plural=count>=3&&count<=10;
      const unit=inHours?(plural?'ساعات':'ساعة'):(plural?'أيام':'يومًا');
      label='متبقٍ نحو '+digits.format(count)+' '+unit;
    }
    if(chip.textContent!==label)chip.textContent=label;
    chip.dataset.state=state;
    chip.classList.toggle('is-near-exit',delta>0&&delta<=day);
    chip.title=state==='ready'?'تقدير من وقت الخريطة المختار':'';
  }
  function computeExit(k, idx, ms) {
    const read=window.AqTransit?.bodies;
    if(typeof read!=='function')return null;
    const [step,horizon]=bounds[k], stride=step*hour;
    const astro=window.Astro;
    const fn=t=>{
      if(astro?.lonOf&&astro.jdFromMs&&astro.deltaT&&astro.yearOf){
        const jd=astro.jdFromMs(t);
        return signOf(astro.lonOf(k,jd+astro.deltaT(astro.yearOf(jd))/86400));
      }
      return signOf(read(t)?.[k]?.lon);
    };
    if(fn(ms)!==idx)return null;
    let lo=ms,hi=0;
    for(let at=Math.floor(ms/stride)*stride+stride; at<=ms+horizon*day;at+=stride) {
      const sign=fn(at);
      if(sign<0)return null;
      if(sign!==idx){hi=at;break;}
      lo=at;
    }
    if(!hi)return null;
    while(hi-lo>10*60000){const mid=Math.round((hi+lo)/2);if(fn(mid)===idx)lo=mid;else hi=mid;}
    return hi;
  }
  function idle(fn) {
    if(window.requestIdleCallback)window.requestIdleCallback(fn,{timeout:750});
    else setTimeout(fn,30);
  }
  let working=false;
  function next() {
    if(working||!work.size)return;
    working=true;idle(()=>{
      working=false;
      const value=work.values().next().value;
      if(!value)return;
      const {k,idx,ms,chip,button,key}=value;
      work.delete(k);
      if(button.isConnected && snapshot?.ms===ms){
        let exit=null;
        try{exit=computeExit(k,idx,ms);}catch{}
        if(cache.size>=210)cache.clear();
        cache.set(key,{exit,from:ms});
        showDuration(chip,ms,exit);
      }
      next();
    });
  }
  function paint(){
    queued=false;const time=moment(), first=grid.firstElementChild, houseFirst=houses.firstElementChild;
    if(first&&first===lastFirst&&houseFirst===lastHouseFirst&&time?.ms===lastPaintMs)return;
    snapshot=time;lastFirst=first;lastPaintMs=time?.ms;lastHouseFirst=houseFirst;
    const map=new Map();
    houses.querySelectorAll('.swt-h').forEach(row=>{
      const n=Number(row.querySelector('.swt-hn')?.textContent.trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      if(n>0&&n<13)row.querySelectorAll('[data-house-planet]').forEach(x=>map.set(x.dataset.housePlanet,n));
    });
    work.clear();
    const phase=moon?.querySelector('.swc-moon-txt > b')?.textContent.trim();
    grid.querySelectorAll('.swc-pc[data-k]').forEach(button=>coat(button,map,snapshot,phase));
    // Keep queued work through tab switches; no scroll listeners or polling.
    next();
  }
  const refresh=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{if(queued)paint();});}};
  window.AqSkyPaintPlanetRows=paint;
  const watch=new MutationObserver(refresh);
  watch.observe(grid,{childList:true});watch.observe(houses,{childList:true});watch.observe(cap,{childList:true});
  if(moon)watch.observe(moon,{childList:true});
  watch.observe(grid.parentElement,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('aq:chart-data',refresh);
  window.addEventListener('load',refresh,{once:true});
  refresh();
})();
