/* One result-only banner; route adapters never implement calculator math. */
(() => {
  'use strict';
  const qs=(n,s)=>n&&s?n.querySelector(s):null;
  const qa=(n,s)=>n&&s?[...n.querySelectorAll(s)]:[];
  const by=id=>document.getElementById(id);
  const el=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t)n.textContent=t;return n};
  const clean=s=>String(s||'').replace(/\s+/gu,' ').trim();
  const shown=n=>n&&!n.hidden&&n.getClientRects().length;
  const text=n=>clean(n?.textContent);
  const event=(n,t)=>n.dispatchEvent(new Event(t,{bubbles:true}));
  const val=(id,label=false)=>{
    const n=by(id);if(!n)return '';
    if(n.matches('select')&&label) return n.value?text(n.selectedOptions[0]):'';
    return clean(n.value);
  };
  const names=(...ids)=>ids.map(id=>val(id)).filter(Boolean);
  const date=id=>{
    const source=by(id);
    if(source&&['m-date','mxc-d1','mxc-d2','mxk-d','lp-date','syn-date-a','syn-date-b'].includes(id)){
      const group=source.parentElement;
      const y=qs(group,'.aq-ds-y,.aq-dsx-y')?.value,m=qs(group,'.aq-ds-m,.aq-dsx-m')?.value,d=qs(group,'.aq-ds-d,.aq-dsx-d')?.value;
      if(y&&m&&d)return [y,m.padStart(2,'0'),d.padStart(2,'0')].join('-');
    }
    return val(id);
  };
  const label=(title,code)=>({title,code});
  const specs={
    chart:{...label('خريطة الميلاد','natal-chart'),form:'cform',out:'result',names:['f-name'],dates:['f-date'],time:'f-time',city:'f-city-search',unknown:'f-unknown',
      legacy:'.nr-result-card,.aq-pcard,.nd-chips,.nd-title',edit:'.nr-result-card [data-nr-action="edit"]',fresh:'.nr-result-card [data-nr-action="add"]',graphic:'.nd-wslot svg,svg.nd-wheel,svg.cw,.chart-wheel svg',intro:'.ntx-head,.center'},
    matrix:{...label('مصفوفة القدر','destiny-matrix'),form:'mform',out:'mresult',names:['m-name'],dates:['m-date'],legacy:'.aqm-header,.aq-reading-action-bar',intro:'.center,.mxp-hero',nativeExport:'#aqm-btn-story',graphic:'svg.aqm-svg',facts:'.aqm-meta-pill'},
    'matrix-child':{...label('مصفوفة الطفل','destiny-matrix-child'),form:'mxk-form',out:'mxk-result',names:['mxk-n'],dates:['mxk-d'],legacy:'.mxc-head',intro:'#mxk-explain,.lpx-head',graphic:'svg.aqm-svg'},
    'matrix-compat':{...label('مصفوفة الشراكة','destiny-matrix-compatibility'),form:'mxc-form',out:'mxc-result',names:['mxc-n1','mxc-n2'],dates:['mxc-d1','mxc-d2'],legacy:'.mxc-head',intro:'#mxc-explain,.lpx-head',graphic:'svg.aqm-svg'},
    lifepath:{...label('مسار الحياة','life-path'),form:'lpform',out:'lpresult',names:['lp-name'],dates:['lp-date'],legacy:'.lpr-head,.chart-summary-card,.lpa-navbar,.aq-reading-action-bar, .aq-lp-edit, [data-lpj-edit], .lpt-dl',intro:'#lp-start,.center,.lpx-head',nativeExport:'.lpt-dl',graphic:'svg.lpt-svg',metrics:'.lph-n,.chart-summary-badge,.lpd-kpi'},
    synastry:{...label('توافق مسارات الحياة','life-path-compatibility'),form:'synastry-form',out:'syn-result',names:['syn-name-a','syn-name-b'],dates:['syn-date-a','syn-date-b'],legacy:'.cph,.mxc-head,.syn-result-header,.syn-headline',edit:'[data-cph=edit]',fresh:'[data-cph=new]',metrics:'.cph-sc,.cph-p'},
    compat:{...label('التوافق الفلكي الغربي','western-compatibility'),form:'cp-form',out:'cp-out',names:['cp1-name','cp2-name'],dates:['cp1-date','cp2-date'],legacy:'.cp-result-head,.cp-out-head,.cp-result-top,.chart-summary-card,.aq-pcard,.result-top-bar',edit:'.btn-edit-cp',intro:'.center',graphic:'#cp-bi-wheel svg,.aq-wheel-host svg,svg.nd-wheel,svg.cw',metrics:'.cp-indicators article'},
    'vedic-match':{...label('توافق الزواج الفيدي','vedic-marriage-match'),form:'vm-form',out:'vm-out',names:['vm1-name','vm2-name','vm-a-name','vm-b-name'],dates:['vm1-date','vm2-date','vm-a-date','vm-b-date'],legacy:'.aqm-header,.vc-head,.aq-reading-action-bar,.aqm-page-title',edit:'#vm-again',metrics:'.aqm-sum-card .aqm-sum-num,.aqm-sum-name'},
    'astro-maps':{...label('الخريطة الفلكية','astrology-chart'),form:'eam-form',out:'eam-result',names:['eam-b-name'],dates:['eam-b-date'],time:'eam-b-time',city:'eam-b-city',unknown:'eam-b-unknown',legacy:'.aq-pcard,.eam-backbar',edit:'.eam-back',graphic:'.nd-wslot svg,.eam-wheel svg,.aq-wheel svg,.vh-diag svg,.vc-card svg,.vc-map svg,.eam-varga svg,svg.nd-wheel,svg.cw,svg[viewBox]',board:'.vc-chart,.vh-chart,.eam-event-list,.eam-table-wrap,.eam-aspects,.ashtaka-grid,.shadbala-chart,.ds-results,.vx-cards,.vh-sade-facts,.vh-steps',metrics:'.eam-summary .eam-pill,.eam-result-head .eam-pill,.eam-result-head h3,.vx-top h4,.vh-sade-now'},
    saju:{...label('خريطة الساجو','saju'),form:'sj-form',out:'sj-result',names:['sj-name'],dates:['sj-date'],time:'sj-time',unknown:'sj-notime',legacy:'.sj-header,.sj-name,.sj-tools,.aq-reading-action-bar,.aqm-header',edit:'[data-sj-edit]',graphic:'svg.aq-saju-profile',board:'.sj-board'},
    kigaku:{...label('خريطة تسع النجوم','nine-star-ki'),form:'kg-form',out:'kg-result',names:['kg-name'],dates:['kg-date'],time:'kg-time',unknown:'kg-notime',legacy:'.aqm-header,.sj-name,.aq-reading-action-bar',graphic:'svg.aq-kg-chart',board:'.kg-grid'},
    ziwei:{...label('خريطة زي وي دو شو','zi-wei-dou-shu'),form:'zw-form',out:'zw-result',names:['zw-name'],dates:['zw-date'],time:'zw-time',unknown:'zw-notime',legacy:'.aqm-header,.sj-name,.aq-reading-action-bar',graphic:'svg.aq-zw-chart',board:'.zw-grid'},
    'gene-keys':{...label('خريطة مفاتيح الجينات','gene-keys'),form:'gk-form',out:'gk-out',names:['gk-f-name'],dates:['gk-f-date'],time:'gk-f-time',unknown:'gk-f-unknown',city:'gk-f-city-search',legacy:'.aqm-header,.aq-reading-action-bar,.aqm-page-title',edit:'[data-mx-edit]',graphic:'svg.aq-gk-profile',board:'.aqm-sum-list',metrics:'.aqm-sum-card'},
    'tree-of-life':{...label('خريطة شجرة الحياة','tree-of-life'),form:'tol-form',out:'tol-out',names:['tol-f-name'],dates:['tol-f-date'],time:'tol-f-time',unknown:'tol-f-unknown',city:'tol-f-city-search',legacy:'.aqm-header,.aq-reading-action-bar,.aqm-page-title',edit:'[data-mx-edit]',graphic:'svg.aq-tol-tree,svg[viewBox="0 0 300 380"]'}
  };
  const savedFields=new WeakMap();
  const views=new WeakMap();
  const vedicChoice=new WeakMap(), vedicMounted=new WeakSet();
  const nativeVedic=()=>new URLSearchParams(location.search).get('vedic') || window.AqNativeRoute?.params?.vedic || '';
  const publicVedic=v=>/^(c:[a-z0-9]+|dasha|sade|yogas|nak|lunar|shadbala|ashtakavarga|pratyantar|varshaphala)$/.test(v||'');
  const eamNames={sidereal:'vedic-chart',solar:'solar-return',lunar:'lunar-return',returns:'planetary-returns',progressions:'secondary-progressions',solararc:'solar-arc',draconic:'draconic-chart',profections:'annual-profections',nodes:'lunar-nodes',transit:'transit',eclipses:'eclipses',year:'annual-chart'};
  const vedicNames={'c:1':'vedic-d1-rashi','c:9':'vedic-d9-navamsa','c:moon':'vedic-moon-chart','c:sun':'vedic-sun-chart',sade:'vedic-sade-sati',nak:'vedic-nakshatra'};

  const inputDisplay=new WeakMap();
  const formToSpec=new Map(Object.values(specs).map(c=>[c.form,c]));
  let queued=false;
  function lookup(){
    const hash=location.hash.slice(1).split(/[/?]/)[0]||'';
    const active={gk:'gene-keys',tol:'tree-of-life','lifepath-compat':'synastry'}[hash]||hash;
    if(specs[active])return specs[active];
    return Object.values(specs).find(c=>{const out=by(c.out);return shown(out)&&out.querySelector('h2,h3,svg,.sj-board')});
  }
  function snap(form,spec){
    const inputs=qa(form,'input:not([type=hidden]):not([type=submit]), select').filter(n=>n.id&&!n.closest('.aqrb'));
    const maybe=inputs.filter(n=>spec.names.includes(n.id)||spec.dates.includes(n.id)||n.matches('input[type=date],input[type=time],input[type=search]')||/name|city|gender|lat|lon|\boff\b|unknown|notime|\btime\b/i.test(n.id)||!!n.closest('.aq-ds,.aq-dsx,.aq-ts'));
    return maybe.map(n=>[n.id,n.type==='checkbox'?n.checked:n.value]);
  }
  document.addEventListener('submit',e=>{
    const f=e.target,c=formToSpec.get(f.id);if(!c)return;
    savedFields.set(f,snap(f,c));
    if(getComputedStyle(f).display!=='none')inputDisplay.set(f,getComputedStyle(f).display);
    if(f.hasAttribute('data-aqrb-reopened')){f.style.removeProperty('display');f.removeAttribute('data-aqrb-reopened');}
  },true);
  function put(n,v){if(!n)return;if(n.type==='checkbox')n.checked=Boolean(v);else n.value=v;event(n,'input');event(n,'change')}
  function resetPersonal(f,c) {
    for(const [id] of snap(f,c)){
      const n=by(id);
      if(!n)continue;
      if(n.type==='checkbox')put(n,false);
      else if(n.tagName==='SELECT'){
        const blank=[...n.options].findIndex(x=>!x.value);
        n.selectedIndex=blank>=0?blank:0;event(n,'input');event(n,'change');
      }else put(n,'');
    }
    for(const id of [...c.names,...c.dates,c.time,c.city]) if(id&&by(id)?.matches('input:not([type=checkbox])'))put(by(id),'');
    if(c.form==='cform')for(const id of ['f-lat','f-lon','f-off'])put(by(id),'');
    if(['mform','mxc-form','mxk-form','lpform','synastry-form'].includes(f.id)){
      for(const id of c.dates){
        const group=by(id)?.parentElement;
        for(const node of qa(group,'select.aq-ds-d,select.aq-ds-m,select.aq-ds-y,select.aq-dsx-d,select.aq-dsx-m,select.aq-dsx-y'))put(node,'');
      }
    }
    if(f.id==='synastry-form'&&by('syn-type'))put(by('syn-type'),by('syn-type').options[0]?.value||'romantic');
    savedFields.delete(f);
  }
  function reveal(c,f,out,sec,fresh) {
    if(compactNumerology(c)){out.setAttribute('data-aq-num-resetting','');out.hidden=true;finishNumPaint(out,sec);out.removeAttribute('data-aq-num-ready');}
    const native=qs(sec,fresh&&c.fresh?c.fresh:c.edit);
    if(c.out==='eam-result'){
      if(publicVedic(out.dataset.vh))vedicChoice.set(f,out.dataset.vh);
      vedicMounted.delete(out);
      sec.classList.remove('eam-view-result','eam-keep-ctl','vh-on');
      qs(sec,'.eam-backbar')?.remove();
      out.__first=null;out.__seen=0;out.classList.remove('vh-ready');delete out.dataset.vh;
    }else if(native&&!native.closest('[data-aqrb]')) native.click();
    out.hidden=true;out.style.removeProperty('display');out.replaceChildren();
    views.get(out)?.card.remove();
    f.hidden=false;f.style.removeProperty('display');
    for(const a of qa(sec,c.intro)){a.hidden=false;a.style.removeProperty('display')}
    if(getComputedStyle(f).display==='none'){f.setAttribute('data-aqrb-reopened','');f.style.setProperty('display',inputDisplay.get(f)||'block','important')}
    if(fresh) resetPersonal(f,c);
    else for(const [id,value] of savedFields.get(f)||[]){const node=by(id);if(node&&(node.type==='checkbox'?node.checked:node.value)!==value)put(node,value);}
    const status=qs(f,'.ferr,[role="alert"]');
    if(status)status.hidden=true;
    const focus=qs(f,'h2,h3,legend')||f;focus.tabIndex=-1;focus.focus({preventScroll:true});
    f.scrollIntoView({block:'start',behavior:'instant'});
  }
  // Input and reading identity are UI metadata only. Never infer one
  // participant's selection from the other or change the chart engine.
  const pairFields={
    'mxc-form':[['mxc-n1','mxc-d1','mxc-gender-1'],['mxc-n2','mxc-d2','mxc-gender-2']],
    'synastry-form':[['syn-name-a','syn-date-a','syn-gender-a'],['syn-name-b','syn-date-b','syn-gender-b']],
    'cp-form':[['cp1-name','cp1-date','cp1-gender'],['cp2-name','cp2-date','cp2-gender']],
    'vm-form':[['vm1-name','vm1-date','vm1-gender'],['vm2-name','vm2-date','vm2-gender']]
  };
  const labelsGender={male:'ذكر',female:'أنثى'};
  const digits=t=>t.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  const goldForms=[...formToSpec.keys(),'y27-form','kt-form','qform','swc-form'];
  const goldSelector=goldForms.map(id=>'#'+id).join(',');
  const dateSelects='.aq-ds select,.aq-dsx select,.aq-ts select,select[id*="-year"],select[id*="-day"],select[id*="-minute"],select[id*="-hour"]';
  const submittedReports=new WeakMap();
  const reportFields=[['y27-form','y27-result','y27-gender','y27-name','y27-date'],['kt-form','kt-result','kt-gender','kt-name','kt-date']];
  function addGender(form,id,anchor,part){
    if(by(id)||!anchor||!form.contains(anchor))return;
    const field=el('div','field aq-form-gender'),label=el('label','','الجنس (اختياري)'), select=el('select');
    select.id=id;label.htmlFor=id;
    if(part)select.setAttribute('aria-label','الجنس: '+part+' (اختياري)');
    for(const [v,t] of [['','بدون تحديد'],...Object.entries(labelsGender)]){
      const o=el('option','',t);o.value=v;select.append(o);
    }
    field.append(label,select);anchor.after(field);
  }
  document.addEventListener('change',e=>{
    const f=e.target.closest?.('#mform,#mxc-form,#mxk-form,#lpform,#synastry-form');
    if(!f||!e.target.matches('select.aq-ds-d,select.aq-ds-m,select.aq-ds-y,select.aq-dsx-d,select.aq-dsx-m,select.aq-dsx-y'))return;
    queueMicrotask(()=>{
      const error=qs(f,'.ferr,[role="alert"]');
      if(!error||error.hidden||!/تاريخ|ميلاد/.test(error.textContent))return;
      const groups=qa(f,'.aq-ds,.aq-dsx-date').filter(g=>qs(g,'select.aq-ds-y,select.aq-dsx-y'));
      if(!groups.length)return;
      const valid=groups.every(g=>{
        const y=+qs(g,'select.aq-ds-y,select.aq-dsx-y')?.value,m=+qs(g,'select.aq-ds-m,select.aq-dsx-m')?.value,d=+qs(g,'select.aq-ds-d,select.aq-dsx-d')?.value;
        const date=new Date(y,m-1,d);
        return y>=1900&&date<=new Date()&&date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d;
      });
      if(valid)error.hidden=true;
    });
  });
  function participantRows(form){
    return (pairFields[form.id]||[]).map(([name,dateId,gender],i)=>{
      const part=i===0?'الطرف الأول':'الطرف الثاني';
      return {part,name:val(name,true),date:date(dateId).split('-').reverse().join('-'),gender:labelsGender[val(gender)]||'غير محدد'};
    });
  }
  function syncFormUI(){
    for(const mark of qa(by('matrix'),'.mxp-axes li > i[aria-hidden=true]')){
      if(mark.textContent.trim()==='✦')mark.remove();
    }
    const pair=by('mxc-form');
    if(pair)pairFields[pair.id].forEach(([,d,g],i)=>addGender(pair,g,by(d)?.closest('.field'),i===0?'الطرف الأول':'الطرف الثاني'));
    for(const [formId,outId,gender,name,d] of reportFields){
      const form=by(formId),out=by(outId);
      if(!form||!out)continue;
      addGender(form,gender,by(d)?.closest('.field'));
      const person=submittedReports.get(form);
      const label=labelsGender[person?.gender];
      const badge=qs(out,':scope > .aq-report-gender');
      if(!label||out.hidden||!out.childElementCount){badge?.remove();continue;}
      const text='بيانات القراءة: '+(person.name?person.name+' · ':'')+label;
      if(!badge)out.prepend(el('p','aq-report-gender',text));
      else if(badge.textContent!==text)badge.textContent=text;
    }
  }
  function normalizeChoices(root){
    const selects=root.matches?.(dateSelects)?[root]:qa(root,dateSelects);
    for(const select of selects){
      if(!select.closest(goldSelector))continue;
      for(const o of select.options){
        const plain=digits(o.text);
        if(plain!==o.text){if(!o.hasAttribute('value'))o.value=o.value;o.text=plain;}
      }
    }
  }
  normalizeChoices(document);
  const numberObserver=new MutationObserver(records=>{
    const dirty=new Set();
    for(const {target,addedNodes} of records){
      const select=target.closest?.('select');
      if(select)dirty.add(select);
      else for(const n of addedNodes)if(n.nodeType===1)dirty.add(n);
    }
    dirty.forEach(normalizeChoices);
  });
  numberObserver.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('submit',e=>{
    const report=reportFields.find(([id])=>id===e.target.id);
    if(report)submittedReports.set(e.target,{gender:val(report[2]),name:val(report[3],true)});
  },true);
  function birthProfile(fields){
    const placeNode=by(fields.citySelect)||by(fields.city);
    const selected=placeNode?.matches('select')&&placeNode.value&&placeNode.value!=='manual'?val(placeNode.id,true):'';
    const search=fields.citySearch?val(fields.citySearch,true):fields.city?.endsWith('-search')?val(fields.city,true):'';
    const city=selected||search||(!placeNode?.matches('select')?val(fields.city,true):'');
    const lat=fields.lat&&val(fields.lat),lon=fields.lon&&val(fields.lon);
    const place=city?city.split('|')[0]:(placeNode?.value==='manual'&&lat&&lon?lat+'°, '+lon+'°':'');
    const time=fields.time?(by(fields.unknown)?.checked?'غير محدد':val(fields.time)||'غير محدد'):'';
    return {part:fields.part||'',name:val(fields.name,true)||'بدون اسم',date:date(fields.birth).split('-').reverse().join('-')||'—',
      time,place,gender:fields.gender?labelsGender[val(fields.gender)]||'':''};
  }
  function data(c,out,sec,f){
    const persons=names(...c.names);
    let list=c.dates.map(date).filter(Boolean);
    if(!list.length)list=qa(f,'input[type=date]').map(n=>n.value).filter(Boolean).slice(0,2);
    if(!persons.length){
      for(const field of qa(f,'input[type=text][id*="name"]')) if(field.value.trim()&&!persons.includes(field.value.trim()))persons.push(field.value.trim());
    }
    const items=list.map((d,i)=>[list.length>1?'الميلاد '+(i+1):'الميلاد',d.split('-').reverse().join('-')]);
    if(c.unknown&&by(c.unknown)?.checked)items.push(['وقت الميلاد','غير محدد']);
    else if(c.time&&val(c.time))items.push(['وقت الميلاد',val(c.time)]);
    const city=c.city&&val(c.city,true);if(city)items.push(['مكان الميلاد',city.split('|')[0]]);
    for(const n of qa(out,c.facts).slice(0,4)){
      const L=text(n),ix=L.indexOf(':');if(ix>0&&!/ميلاد/.test(L.slice(0,ix)))items.push([L.slice(0,ix),L.slice(ix+1).trim()]);
    }
    let type=c.title,code=c.code;
    if(c.out==='eam-result'){
      const h=text(qs(out,'.vh-cur'))||text(qs(sec,'.eam-hero h2,.eam-hero h1,.y27-intro h2'));
      if(h)type=h;
      const hint=String(sec.dataset.eamPage||'');
      const path=location.pathname.split('/').filter(Boolean).pop()||'';
      const chart=out.dataset.vh;
      const native=nativeVedic();
      if(hint==='sidereal'&&publicVedic(chart)&&chart!=='c:1') {
        code=path.startsWith('vedic-')&&native===chart?path:(vedicNames[chart]||'vedic-'+chart.replace('c:','d'));
      }else if(hint==='sidereal'&&chart==='c:1'&&path==='vedic-d1-rashi')code=path;
      else code=eamNames[hint]||(/^[a-z0-9-]+$/.test(path)?path:code);
    }else if(c.out==='lpresult'&&/name-numerology/.test(location.pathname)){type='أرقام الاسم';code='name-numerology'}
    else if(c.out==='cp-out'&&(/composite/.test(location.pathname)||/(تركيب|مركّبة|مركبة)/.test(text(qs(out,'h2,h3'))))){type='الخريطة المركّبة';code='composite-chart'}
    if(c.out==='eam-result'&&(!type||/^(رجوع|عودة|الخلف|عرض التفاصيل)$/.test(type)))type=unifiedResultTitle(c,sec,out,{code});
    const pair=participantRows(f);
    // Build the compact result profile from the actual submitted form fields,
    // never from inferred values or hidden controls belonging to another route.
    const profile=c.out==='cp-out'||c.out==='vm-out'
      ? (c.out==='cp-out'?['cp1','cp2']:['vm1','vm2']).map((prefix,i)=>birthProfile({
          part:i===0?'الطرف الأول':'الطرف الثاني', name:prefix+'-name', birth:prefix+'-date',
          time:prefix+'-time', unknown:prefix+'-unknown', city:prefix+'-city', citySearch:prefix+'-city-search',
          gender:prefix+'-gender', lat:prefix+'-lat', lon:prefix+'-lon'
        }))
      : [birthProfile({name:c.names.find(id=>f.contains(by(id)))||c.names[0],birth:c.dates.find(id=>f.contains(by(id)))||c.dates[0],
          time:c.time,unknown:c.unknown,city:c.city,citySelect:c.city?.replace(/-search$/,''),
          lat:c.city?.replace(/-city(?:-search)?$/,'-lat'),lon:c.city?.replace(/-city(?:-search)?$/,'-lon')})];
    return {name:persons.join(' + '),type,code,pair,items:items.slice(0,4),profile};
  }
  const svgProps=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linecap','stroke-linejoin','font-family','font-size','font-weight','opacity','text-anchor','dominant-baseline','letter-spacing'];
  function svgImage(svg) {
    const vb=svg.viewBox?.baseVal;
    if(!vb?.width||!vb.height)throw Error('تعذّر قراءة مقاس الرسم.');
    const copy=svg.cloneNode(true);
    const original=[svg,...qa(svg,'*')], cloned=[copy,...qa(copy,'*')];
    original.forEach((v,i)=>{
      const copy=cloned[i];const tag=v.localName;
      if(/^(script|foreignObject|image|a)$/i.test(tag)){copy.remove();return}
      for(const attr of [...copy.attributes])if(/^on/i.test(attr.name))copy.removeAttribute(attr.name);
      const cs=getComputedStyle(v);
      for(const prop of svgProps){
        const val=cs.getPropertyValue(prop);
        // Keep authored local gradient and marker references instead of page URLs.
        if(val&&!val.includes('url('))copy.style.setProperty(prop,val);
      }
    });
    copy.removeAttribute('xmlns');
    copy.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns','http://www.w3.org/2000/svg');
    const scale=svg.matches('.aq-tol-tree,.aq-gk-profile,.aq-saju-profile,.aq-kg-chart,.aq-zw-chart')?4:2;
    if(scale===4){copy.style.removeProperty('max-width');copy.style.removeProperty('height');copy.style.removeProperty('margin');}
    copy.setAttribute('width',String(vb.width*scale));copy.setAttribute('height',String(vb.height*scale));
    copy.removeAttribute('hidden');
    const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'});
    return new Promise((ok,fail)=>{
      const url=URL.createObjectURL(blob),im=new Image();
      im.onload=()=>{URL.revokeObjectURL(url);ok(im)};
      im.onerror=()=>{URL.revokeObjectURL(url);fail(Error('تعذّر تجهيز رسم الخريطة.'))};
      im.src=url;
    });
  }
  function wrap(ctx,str,max){
    const words=clean(str).split(' '), lines=[];let line='';
    for(const w of words){const test=line?line+' '+w:w;if(line&&ctx.measureText(test).width>max){lines.push(line);line=w;}else line=test}
    if(line)lines.push(line);return lines;
  }
  function block(ctx,x,y,w,h,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(24,h/4));ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()
  }
  function htmlChart(board){
    if(!board)return null;
    const cells=qa(board,'.zw-c,.zw-mid,.kg-cell,.sj-col,.mx-sm,.aqm-sm,.aqm-sum-card,.eam-event,.vx-card,tbody tr,ol>li');
    if(!cells.length){for(const node of [...board.children])if(!node.matches('p,style,script')&&text(node))cells.push(node);}
    if(!cells.length)return null;
    const list=cells.slice(0,16).filter(n=>text(n)).map(n=>({txt:(/^(TR|ARTICLE|LI)$/.test(n.tagName)?[...n.children].map(text).filter(Boolean).join(' · ')||text(n):text(n)).slice(0,145),bg:getComputedStyle(n).backgroundColor}));
    if(!list.length)return null;
    return {list,columns:board.matches('.zw-grid')?4:board.matches('.kg-grid')?3:board.matches('.sj-board')?Math.min(list.length,4):2};
  }
  // Read only the positions already rendered by the Matrix engine. This
  // supports individual, partnership and child diagrams without recalculating
  // any arcana or guessing from visual coordinates.
  function matrixExportFacts(svg,c) {
    if(!svg||!isMatrix(c))return [];
    const val=key=>{const n=qs(svg,'[data-position="'+key+'"]');const v=n?.getAttribute('data-arcana');return /^\d+$/.test(v||'')?v:''};
    const fact=(label,keys)=>({label,value:keys.map(val).filter(Boolean).join(' · ')});
    const result=[
      fact('المركز',['core']),fact('الشخصية',['personal_A']),
      fact('المواهب',['talents_B']),fact('الذيل الكارمي',['tail_D2','tail_D3','tail_entry']),
      fact('خط الحب',['love']),fact('خط المال',['money']),fact('نقطة التوازن',['balance']),
      fact('خط الأب',['father_top','father_diag_F_outer','father_diag_F_inner','core','father_diag_H_inner','father_diag_H_outer','father_bottom']),
      fact('خط الأم',['mother_top','mother_diag_G_outer','mother_diag_G_inner','core','mother_diag_I_inner','mother_diag_I_outer','mother_bottom'])
    ];
    // The individual card has always included the existing Life Path result.
    if(c.out==='mxc-result')result.splice(1,0,fact('طاقة المادة',['year_C']));
    if(c.out==='mresult'||c.out==='mxk-result'){
      const d=date(c.dates[0]);const lp=window.AqeqLifePathCore?.fromISO?.(d);
      if(/^\d+$/.test(String(lp??'')))result.splice(1,0,{label:'رقم مسار الحياة',value:String(lp)});
    }
    return result.filter(f=>f.value);
  }
  function treeExportFacts(svg) {
    if(!svg?.matches('.aq-tol-tree'))return [];
    const pos=key=>qs(svg,'[data-seph="'+key+'"]')?.dataset.tolPosition||'';
    const safePath=v=>/^\d+$/.test(v||'')?v:'';
    return [
      {label:'موضع الشمس',value:pos('tiphareth')},
      {label:'موضع القمر',value:pos('yesod')},
      {label:'الطالع · ملكوت',value:pos('malkuth')},
      {label:'العمود الغالب',value:svg.dataset.tolDominant||''},
      {label:'طريق الشمس',value:safePath(svg.dataset.tolSunPath)},
      {label:'طريق الطالع',value:safePath(svg.dataset.tolAscPath)}
    ].filter(f=>f.value);
  }
  function geneExportFacts(svg){
    if(!svg?.matches('.aq-gk-profile'))return [];
    return qa(svg,'[data-gk-sphere]').map(n=>({label:n.dataset.gkLabel,value:n.dataset.gkValue})).filter(f=>f.label&&/^\d+\.\d+$/.test(f.value));
  }
  function sajuExportFacts(svg){
    if(!svg?.matches('.aq-saju-profile'))return [];
    return [{label:'سيد يوم الميلاد',value:svg.dataset.sjDayMaster+' · '+svg.dataset.sjElement},{label:'لون المحفظة المقترح',value:svg.dataset.sjWallet},{label:'الحروف الظاهرة',value:svg.dataset.sjTotal}].filter(f=>f.value);
  }
  function kigakuExportFacts(svg){
    if(!svg?.matches('.aq-kg-chart'))return [];
    return [
      {label:'نجمة سنة الميلاد',value:svg.dataset.kgPrincipal},
      {label:'نجمة شهر الميلاد',value:svg.dataset.kgCharacter},
      {label:'مركز العام '+svg.dataset.kgYear,value:svg.dataset.kgCenter},
      {label:'موضع النجمة هذا العام',value:svg.dataset.kgPalace}
    ].filter(f=>f.value);
  }
  function ziweiExportFacts(svg){
    if(!svg?.matches('.aq-zw-chart'))return [];
    return [
      {label:'الدورة العنصرية',value:svg.dataset.zwBureau},
      {label:'الميلاد القمري',value:svg.dataset.zwLunar},
      {label:'بيت النفس',value:svg.dataset.zwMing},
      {label:'بيت الجسد',value:svg.dataset.zwBody},
      {label:'موقع زي وي',value:svg.dataset.zwZiwei},
      {label:'وقت الميلاد',value:svg.dataset.zwTime}
    ].filter(f=>f.value);
  }
  async function exportCard(c,out,model) {
    const chartSelector=model.code==='composite-chart'?'#cp-composite-wheel svg':c.graphic;
    const activeMap=out.dataset.vh==='hub'?'c:1':out.dataset.vh;
    // Timing tools calculate the selected day on demand. Use the existing
    // action when opening a card before the user has displayed that day.
    if((activeMap==='dasha'||activeMap==='year')&&!qs(out,'.vh-tm-dash')){
      const go=qa(out,'.vh-tm-go').find(n=>!n.disabled);
      if(go)go.click();
    }

    const groupFor=n=>n.closest('[data-vh-g]:not([data-vh-g=""])');
    const isActiveGraphic=n=>!n.closest('[data-admin],.vh-ex,.vh-ex-acc,[data-vh-g=expert]')&&
      (!groupFor(n)||!activeMap||groupFor(n).dataset.vhG.split(' ').includes(activeMap));
    const svg=qa(out,chartSelector).filter(n=>!n.closest('[data-admin],.vh-ex,.vh-ex-acc,[data-vh-g=expert]')).sort((a,b)=>{if(!activeMap?.startsWith('c:'))return 0;return Number(!!b.closest('.vc-card,.vc-chart,.vc-map'))-Number(!!a.closest('.vc-card,.vc-chart,.vc-map'));}).find(n=>n.viewBox?.baseVal?.width&&n.viewBox?.baseVal?.width>50&&(n.children.length>8||(n.matches("svg.vc-svg")&&n.querySelectorAll(".vc-house").length===12))&&isActiveGraphic(n));
    const matrixFacts=matrixExportFacts(svg,c),treeFacts=treeExportFacts(svg),geneFacts=geneExportFacts(svg),sajuFacts=sajuExportFacts(svg),kiFacts=kigakuExportFacts(svg),zwFacts=ziweiExportFacts(svg),exportFacts=matrixFacts.length?matrixFacts:treeFacts.length?treeFacts:geneFacts.length?geneFacts:sajuFacts.length?sajuFacts:kiFacts.length?kiFacts:zwFacts;
    const original=svg?await Promise.race([svgImage(svg),new Promise((_,fail)=>setTimeout(()=>fail(Error('تعذّر تجهيز رسم الخريطة الآن.')),4500))]):null;
    const fallback=c.out==='eam-result'
      ?qa(out,'details.eam-acc[data-vh-g] .eam-acc-body').find(n=>isActiveGraphic(n)&&qs(n,'table,ol,ul'))
      :null;
    const specialized={dasha:'.vh-tm-dash,.eam-table-wrap',year:'.vh-tm-dash',shadbala:'.vad-signs,.vsb-parts',ashtakavarga:'.vad-signs,.vad-scroll',pratyantar:'.vpd-list',sade:'.vh-sade-facts,.vh-steps',lunar:'.eam-table-wrap,.vh-steps',nak:'.eam-table-wrap,.vh-steps'}[activeMap];
    const board=original?null:htmlChart(qa(out,specialized).find(isActiveGraphic)||qa(out,c.board).find(isActiveGraphic)||fallback);
    // The compatibility result is structured in the actual engine dataset;
    // concatenating textContent from the three mixed elements joins digits
    // directly to names. Preserve each fact independently in the download.
    const relationData=c.out==='syn-result'&&out.dataset.p1&&out.dataset.p2&&out.dataset.score!==undefined ? {
      p1:out.dataset.p1,p2:out.dataset.p2,na:out.dataset.na||'الطرف الأول',
      nb:out.dataset.nb||'الطرف الثاني',score:out.dataset.score,label:out.dataset.label||'الانسجام'
    }:null;
    const metrics=original||board?[]:qa(out,(c.metrics||'')+(c.out==='eam-result'&&activeMap?', details[data-vh-g] .eam-acc-body p>b,details[data-vh-g] .eam-acc-body p>strong':'')).filter(isActiveGraphic).map(text).filter(Boolean).slice(0,7);
    if(!original&&!board&&!metrics.length&&!relationData)throw Error('لم يظهر رسم أو ملخّص صالح للبطاقة.');
    try{await Promise.race([document.fonts?.ready,new Promise(ok=>setTimeout(ok,600))]);}catch{}
    const tallTree=!!svg?.matches('.aq-tol-tree'),geneChart=!!svg?.matches('.aq-gk-profile'),sajuChart=!!svg?.matches('.aq-saju-profile'),kiChart=!!svg?.matches('.aq-kg-chart'),zwChart=!!svg?.matches('.aq-zw-chart');
    const cv=document.createElement('canvas'),W=geneChart||sajuChart||kiChart||zwChart?1920:tallTree?1680:1320,pad=92,avail=W-2*pad;
    cv.width=W;
    const bodyH=relationData?274:original?Math.min(tallTree||geneChart||sajuChart||kiChart||zwChart?4200:1100,avail*original.naturalHeight/original.naturalWidth):board?Math.ceil(board.list.length/board.columns)*170:Math.max(170,Math.ceil(metrics.length/2)*148);
    const factH=exportFacts.length?Math.ceil(exportFacts.length/2)*126+86:0;
    cv.height=Math.round(390+bodyH+148+factH);
    const ctx=cv.getContext('2d');const grad=ctx.createLinearGradient(0,0,W,cv.height);grad.addColorStop(0,'#FFFDF9');grad.addColorStop(1,'#F5E9D1');ctx.fillStyle=grad;ctx.fillRect(0,0,W,cv.height);
    ctx.strokeStyle='#D3B883';ctx.lineWidth=4;ctx.strokeRect(38,38,W-76,cv.height-76);
    ctx.direction='rtl'; ctx.textAlign='center';ctx.fillStyle='#6A2038';ctx.font='700 63px Amiri, Arial';
    wrap(ctx,model.name||model.type,avail-20).slice(0,2).forEach((l,i)=>ctx.fillText(l,W/2,120+i*60,avail));
    if(model.name){ctx.font='600 35px Cairo, Arial';ctx.fillText(model.type,W/2,251,avail)}
    ctx.font='600 29px Cairo,Arial';ctx.fillStyle='#50353c';
    const meta=matrixFacts.length?c.dates.map((id,i)=>'الميلاد'+(c.dates.length>1?' '+(i+1):'')+': '+ '\u2066'+date(id).split('-').reverse().join('-')+'\u2069').join('  ·  '):model.items.map(([k,v])=>k+': '+v).join('  ·  ');
    ctx.fillText(meta,W/2,308,avail);
    const y=368;
    if(original){
      const w=Math.min(avail,bodyH*original.naturalWidth/original.naturalHeight);ctx.drawImage(original,(W-w)/2,y,w,bodyH);
      ctx.save();ctx.translate(W/2,y+bodyH/2);ctx.rotate(-Math.PI/7);
      ctx.globalAlpha=svg?.matches('.nd-wheel,.aq-wheel-svg,#swc-svg')||svg?.querySelector('g.swc-pl[data-k]')? .015 : .085;ctx.fillStyle='#6A2038';ctx.font='700 136px Amiri,Arial';ctx.fillText('عقيق أسترو',0,0);ctx.restore();
    }else if(relationData){
      const gap=14,tile=(avail-2*gap)/3;
      const cells=[{name:relationData.nb,n:relationData.p2,caption:'رقم المسار'},
        {name:'درجة الانسجام',n:relationData.score+'%',caption:relationData.label,mid:true},
        {name:relationData.na,n:relationData.p1,caption:'رقم المسار'}];
      cells.forEach((v,i)=>{
        const x=pad+i*(tile+gap),cx=x+tile/2;
        block(ctx,x,y,tile,bodyH-10,v.mid?'#F3EEE3':'#FFFDF9','#D3B883');
        ctx.fillStyle='#6A2038';ctx.font='700 31px Cairo,Arial';
        const names=wrap(ctx,v.name,tile-28).slice(0,2);
        names.forEach((l,j)=>ctx.fillText(l,cx,y+54+j*32,tile-28));
        ctx.font='900 72px Cairo,Arial';ctx.fillText(v.n,cx,y+156,tile-24);
        ctx.font='700 29px Cairo,Arial';ctx.fillStyle='#50353c';
        wrap(ctx,v.caption,tile-28).slice(0,2).forEach((l,j)=>ctx.fillText(l,cx,y+218+j*32,tile-28));
      });
    }else{
      const data=board?.list||metrics.map(txt=>({txt})), cols=board?.columns||2, g=12, tile=(avail-(cols-1)*g)/cols, rowH=board?170:148;
      data.forEach((cell,i)=>{
        const x=pad+(cols-1-i%cols)*(tile+g),by=y+Math.floor(i/cols)*rowH;
        const bg=cell.bg&&!/rgba\([^)]*,\s*0\)/.test(cell.bg)?cell.bg:'#FFFDF9';
        block(ctx,x,by,tile,rowH-g,bg,'#D3B883');
        ctx.fillStyle='#2e1f26';ctx.font='700 '+(cols>2?25:33)+'px Cairo,Arial';const lines=wrap(ctx,cell.txt,tile-22).slice(0,4);
        lines.forEach((line,j)=>ctx.fillText(line,x+tile/2,by+(rowH-lines.length*31)/2+23+j*31,tile-18));
      });
    }
    if(exportFacts.length){
      const fy=y+bodyH+36,gap=14,tile=(avail-gap)/2;
      ctx.fillStyle='#6A2038';ctx.font='800 34px Cairo,Arial';ctx.fillText(treeFacts.length?'ملخص شجرة حياتك':geneFacts.length?'مفاتيح خريطتك الشخصية':sajuFacts.length?'ملخص خريطة الساجو':kiFacts.length?'نجومك ودورة العام':zwFacts.length?'ملخص زي وي دو شو':'أهم أرقام الخريطة',W/2,fy,avail);
      exportFacts.forEach((f,i)=>{
        const x=pad+(1-i%2)*(tile+gap),top=fy+26+Math.floor(i/2)*126;
        block(ctx,x,top,tile,112,'#FFFDF9','#D3B883');
        ctx.fillStyle='#6A2038';ctx.font='700 26px Cairo,Arial';ctx.fillText(f.label,x+tile/2,top+38,tile-24);
        ctx.save();ctx.direction=treeFacts.length||sajuFacts.length||kiFacts.length||zwFacts.length?'rtl':'ltr';ctx.font='800 '+(f.value.length>16?33:42)+'px Cairo,Arial';ctx.fillText(f.value,x+tile/2,top+88,tile-26);ctx.restore();
      });
    }
    if(!original){ctx.save();ctx.globalAlpha=.08;ctx.translate(W/2,y+bodyH/2);ctx.rotate(-Math.PI/7);ctx.fillStyle='#6A2038';ctx.font='700 115px Amiri,Arial';ctx.fillText('عقيق أسترو',0,0);ctx.restore();}
    ctx.direction='rtl';ctx.textAlign='center';ctx.fillStyle='#6A2038';ctx.font='700 48px Amiri,Arial';ctx.fillText('عقيق أسترو',W/2,cv.height-84);
    ctx.font='500 24px Arial';ctx.fillText('aqeeqastro.com',W/2,cv.height-52);
    const png=await new Promise(ok=>cv.toBlob(ok,'image/png'));if(!png)throw Error('تعذّر حفظ الصورة الآن.');
    const link=el('a'), url=URL.createObjectURL(png);link.href=url;link.download='aqeeq-'+model.code+'.png';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  const isMatrix=c=>['mresult','mxc-result','mxk-result'].includes(c.out);
  const isLifePath=c=>['lpresult','syn-result'].includes(c.out)&&!location.pathname.includes('name-numerology');
  const compactNumerology=c=>isMatrix(c)||isLifePath(c);
  const matrixMap=out=>qs(out,'#aqm-map,.mxm-map');

  // Results must never paint the legacy shell for a frame while our adapter,
  // the real chart, and its reading cards are being mounted. A small,
  // non-animated status occupies the interim area; no calculation is changed.
  const numPaint=new WeakMap(),numArt=new WeakMap();
  const numFormIds=new Set(['mform','mxc-form','mxk-form','lpform','synastry-form']);
  const paintStyle=el('style');paintStyle.id='aq-numerology-first-paint';
  paintStyle.textContent=`
    @layer aq-calculator-opening {
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result)[data-aq-num-resetting]{display:none!important}
      html body :is(#lifepath,#lifepath-compat),html body :is(#lifepath,#lifepath-compat) :is(.lpx-head,.aqhero-copy,.aqhero-title,.aqhero-hook,.aqhero-lead,.cpm-mode,.cpm-lb,nav.lpm-modes) {
        animation:none!important;transition:none!important;overflow-anchor:none;
      }
      html body section#lifepath-compat [data-aqhero] .aqhero-title {min-block-size:1.5em!important}
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result)[data-aq-num-pending]:not([hidden]) {
        visibility:hidden!important;opacity:1!important;animation:none!important;transition:none!important;
        position:relative!important;min-height:126px!important;max-height:126px!important;overflow:hidden!important;
      }
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result)[data-aq-num-pending] *{visibility:hidden!important}
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result)[data-aq-num-pending]:not([hidden])::before {
        content:"جارٍ تجهيز الخريطة…"!important;visibility:visible!important;position:absolute!important;inset:0!important;
        display:grid!important;place-items:center!important;color:#6a2038!important;background:#faf8f3!important;
        border:1px solid #e6d9c4!important;border-radius:16px!important;font:750 1rem/1.5 Cairo,sans-serif!important;
      }
      html body section[data-aq-num-preparing] :is(.aq-result-banner,.lpr-head,.aq-lp-edit,[data-lpj-edit],.lpa-navbar):not([hidden]){
        visibility:hidden!important;max-height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important;
      }
      html body :is(#mresult,#mxc-result,#mxk-result) .aqm-accordion-container:not([data-aq-matrix-inline]),
      html[data-aq-numerology-stable] body #lpresult .lpg:not([data-aq-life-inline]),html body #syn-result .cpt-list:not([data-aq-life-inline]) {visibility:hidden!important}
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result)[data-aq-num-ready] {
        animation:none!important;transition:none!important;opacity:1!important;transform:none!important;
      }
      html body :is(#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result) [data-aq-matrix-inline] :is(.aqm-acc-title,.aqm-acc-body,.aqm-slot-title,.aqm-g-p,.aqm-g-li,.aqm-slot-p,.mxm-reading) {
        animation:none!important;transition:none!important;
      }
      html body :is(#mresult,#mxc-result,#mxk-result) [data-aq-matrix-inline] .aqm-acc-item.open > .aqm-acc-body[data-aq-reading-pending] > :not(.aqm-inline-footer) {display:none!important}
      html body :is(#mresult,#mxc-result,#mxk-result) [data-aq-matrix-inline] .aqm-acc-item.open > .aqm-acc-body[data-aq-reading-pending]::before {
        content:"جارٍ تجهيز القراءة…";display:block!important;text-align:center;padding:16px 8px;
        font:700 .95rem/1.5 Cairo,sans-serif;color:#806c56;
      }
    }`;
  document.head.append(paintStyle);
  if(!location.pathname.includes('name-numerology'))document.documentElement.setAttribute('data-aq-numerology-stable','');
  let numFontsReady=false,numFontsWarm=null;
  function warmNumFonts(){
    if(numFontsWarm)return numFontsWarm;
    if(!document.fonts?.load){numFontsReady=true;return Promise.resolve()}
    const sample='مسار الحياة عرض التفاصيل 123';
    const jobs=[600,750,850].map(w=>document.fonts.load(w+' 18px Cairo',sample).catch(()=>[]));
    // The form already uses Cairo: this warms the less common weights
    // before showing the result, without holding the form or network open.
    numFontsWarm=Promise.race([Promise.all(jobs),new Promise(resolve=>setTimeout(resolve,900))])
      .then(()=>{numFontsReady=true;schedule()});
    return numFontsWarm;
  }
  function finishNumPaint(out,sec){
    const p=numPaint.get(out);if(p)clearTimeout(p.timer);
    numPaint.delete(out);out.removeAttribute('data-aq-num-pending');sec?.removeAttribute('data-aq-num-preparing');
    if(!out.hidden)out.setAttribute('data-aq-num-ready','');
  }
  function beginNumPaint(out,sec,oldList){
    if(!out||!sec)return;
    out.removeAttribute('data-aq-num-resetting');
    const prev=numPaint.get(out);if(prev)clearTimeout(prev.timer);
    out.removeAttribute('data-aq-num-ready');out.setAttribute('data-aq-num-pending','');sec.setAttribute('data-aq-num-preparing','');
    warmNumFonts();
    // Fail open only if a renderer fails permanently; normal release is
    // driven by real DOM readiness, not a fixed visual delay.
    const job={oldList:oldList||null,timer:setTimeout(()=>{if(numPaint.get(out)===job){if(out.hidden)finishNumPaint(out,sec);else schedule()}},15000)};
    numPaint.set(out,job);
  }
  document.addEventListener('submit',e=>{
    if(!numFormIds.has(e.target.id)||location.pathname.includes('name-numerology'))return;
    const c=formToSpec.get(e.target.id),out=c&&by(c.out);
    if(out)beginNumPaint(out,e.target.closest('section.sec,section[data-matrix-flow]')||out.closest('section'),out.hidden?null:qs(out,'.aqm-accordion-container,.lpg,.cpt-list'));
  },true);
  function treeArtReady(out){
    const art=qs(out,'.lpt-svg image');if(!art)return !!qs(out,'.lpt-svg');
    if(numArt.get(art)==='ready')return true;
    const href=art.getAttribute('href');
    if(href&&performance.getEntriesByName(new URL(href,location.href).href).some(e=>e.responseEnd>0)){numArt.set(art,'ready');return true}
    if(!numArt.has(art)){
      numArt.set(art,'wait');
      const done=()=>{numArt.set(art,'ready');schedule()};
      art.addEventListener('load',done,{once:true});art.addEventListener('error',done,{once:true});
      // Decode the identical already-requested image, even if its SVG load
      // event preceded mounting. The cache prevents a redundant transfer.
      const probe=new Image();probe.onload=done;probe.onerror=done;probe.src=href;
    }
    return false;
  }
  function numResultReady(c,out,card){
    if(!card?.isConnected||!numFontsReady)return false;
    const old=numPaint.get(out)?.oldList;if(old?.isConnected&&out.contains(old))return false;
    if(isMatrix(c))return !!qs(out,'.aqm-accordion-container[data-aq-matrix-inline]')&&!!qs(out,'svg.aqm-svg');
    if(c.out==='lpresult')return !!qs(out,'.lpg[data-aq-life-inline]')&&!!qs(out,'[data-aq-life-guide]')&&treeArtReady(out);
    if(c.out==='syn-result')return !!qs(out,'.cpt-list[data-aq-life-inline]')&&!!qs(out,'.cph');
    return true;
  }

  // Inline reading is a presentation adapter. The original renderer and its
  // eager hydration remain the sole source of all readings and access rules.
  const matrixReadingLists=new WeakSet();
  const matrixHints={mresult:'اضغط على أي قسم لقراءة تفسير مصفوفتك.', 'mxc-result':'اضغط على أي قسم لقراءة تفسير مصفوفة التوافق.', 'mxk-result':'اضغط على أي قسم لقراءة تفسير مصفوفة طفلك.'};
  function prepareMatrixReadings(out){
    const list=qs(out,'.aqm-accordion-container');
    if(!list)return;
    if(!readingRoots.has(out)){readingRoots.add(out);readingObserver.observe(out,{subtree:true,childList:true,attributes:true,attributeFilter:['data-sec-state','data-kt-state','data-loaded','data-addition-loaded']});}
    const hint=qs(out,'.aqm-hint:not([data-aq-matrix-inline-hint])'),own=qs(out,'[data-aq-matrix-inline-hint]');
    if(hint){
      const label=qs(hint,'span')||hint;
      if(label.textContent!==matrixHints[out.id])label.textContent=matrixHints[out.id];
      own?.remove();
    }else if(!own){
      const p=el('p','aqm-inline-hint',matrixHints[out.id]);p.setAttribute('data-aq-matrix-inline-hint','');
      list.before(p);
    }
    if(matrixReadingLists.has(list))return;
    matrixReadingLists.add(list);list.setAttribute('data-aq-matrix-inline','');
    for(const [index,item] of qa(list,'.aqm-acc-item').entries()){
      const header=qs(item,':scope > .aqm-acc-header'),body=qs(item,':scope > .aqm-acc-body');
      if(!header||!body)continue;
      item.classList.remove('open','is-active');header.setAttribute('aria-expanded','false');
      if(!body.id)body.id=out.id+'-reading-'+index;
      header.setAttribute('aria-controls',body.id);
      const old=qs(header,'.aqm-acc-chevron');if(old)old.hidden=true;
      const details=el('span','aqm-inline-details');
      details.append(el('span','aqm-inline-details-text','عرض التفاصيل'));
      const arrow=el('span','aqm-inline-arrow');arrow.setAttribute('aria-hidden','true');details.append(arrow);
      header.append(details);
      const end=el('div','aqm-inline-footer'),close=el('button','aqm-inline-close','إغلاق التبويب');
      close.type='button';close.setAttribute('data-aq-matrix-close','');end.append(close);body.append(end);
      window.AqMatrixEditorial?.watch(item);
    }
  }
  function emphasizeMatrixReading(body){
    // Retain every original word; give leading labels the same emphasis as
    // the previous reading sheet without copying or replacing the content.
    for(const p of qa(body,'p.aqm-g-p,li.aqm-g-li')){
      const f=p.firstChild;if(!f||f.nodeType!==3)continue;
      const m=/^\s*([^:：\n]{2,28})([:：])/.exec(f.nodeValue);if(!m)continue;
      const b=el('b','aqm-inline-key',m[1]+m[2]);
      f.nodeValue=f.nodeValue.slice(m[0].length);p.insertBefore(b,f);
    }
  }

  // The Life Path engine already renders the original material in hidden
  // source cards. Show a short excerpt per section, never the entire reading.
  const lifeRelations={
    romantic:['المسار العاطفي','العلاقات العاطفية','ما الذي يقرّبكما رغم الاختلاف؟\nكيف تعبّران عن الحب؟\nوأين يحتاج كل منكما إلى الآخر؟','تستكشف هذه الخريطة دلالات الانسجام العاطفي والتواصل والاحتياجات المشتركة بينكما وفق رقمَي مسار الحياة.'],
    family:['المسار العائلي','الأسرة والإخوة','ما الذي يجمعكما داخل الأسرة؟\nلماذا تختلف ردود أفعالكما؟\nوكيف يفهم كل منكما الآخر؟','تستكشف هذه الخريطة دلالات التواصل والتفاهم والاختلاف بين أفراد الأسرة والإخوة وفق رقمَي مسار الحياة.'],
    business:['مسار الشراكة','الشراكة المهنية','هل تتفقان بسهولة على الهدف؟\nهل تختلف طريقتكما في الوصول إليه؟\nوكيف تتكامل قدراتكما في العمل؟','تستكشف هذه الخريطة دلالات التعاون وتوزيع المسؤوليات واتخاذ القرارات في العمل والشراكة وفق رقمَي مسار الحياة.']
  };
  function syncLifeRelation(){
    const sec=by('lifepath-compat'),select=qs(sec,'#syn-type');if(!select)return;
    const rel=lifeRelations[select.value]||lifeRelations.romantic;
    for(const option of select.options){const name=lifeRelations[option.value]?.[1];if(name&&option.textContent!==name)option.textContent=name}
    for(const b of qa(sec,'#cpm-modes [data-cpm]')){
      const name=lifeRelations[b.dataset.cpm]?.[1],label=qs(b,'.cpm-lb');
      if(label&&name&&label.textContent!==name)label.textContent=name;
    }
    const block=qs(sec,'.lpx-head > .aqhero-copy');if(!block)return;
    for(const [selector,value] of [['.aqhero-title',rel[0]],['.aqhero-kicker','عقيق أسترو · '+rel[0]],['.aqhero-hook',rel[2]],['.aqhero-lead',rel[3]]]){
      const n=qs(block,selector);if(n&&n.textContent!==value)n.textContent=value;
    }
  }
  document.addEventListener('change',e=>{if(e.target.id==='syn-type')syncLifeRelation()},true);
  window.addEventListener('click',e=>{
    const button=e.target.closest?.('#lifepath-compat #cpm-modes [data-cpm]');
    if(!button)return;
    const select=by('syn-type');if(!select||!lifeRelations[button.dataset.cpm])return;
    e.preventDefault();e.stopImmediatePropagation();
    if(select.value!==button.dataset.cpm){select.value=button.dataset.cpm;event(select,'change')}
    syncLifeRelation();
  },true);
  window.addEventListener('click',e=>{
    const a=e.target.closest?.('nav.lpm-modes a');
    if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||location.pathname.includes('name-numerology'))return;
    const destId=a.hash.slice(1),dest=by(destId);
    if(!['lifepath','lifepath-compat'].includes(destId)||!dest)return;
    const nav=a.closest('nav'),from=nav.closest('section');
    if(!from||!['lifepath','lifepath-compat'].includes(from.id))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(location.hash==='#'+destId)return;
    const desired=nav.getBoundingClientRect().top;
    const align=()=>{
      if(location.hash!=='#'+destId)return;
      const n=qs(dest,'nav.lpm-modes');if(!n?.getClientRects().length)return;
      const delta=n.getBoundingClientRect().top-desired;if(Math.abs(delta)<1)return;
      if(getComputedStyle(dest).position==='fixed')dest.scrollTop+=delta;
      else window.scrollBy({top:delta,behavior:'instant'});
    };
    // This application uses CSS :target, which is not updated by pushState.
    // Keep native fragment navigation, and align once after its hash event.
    window.addEventListener('hashchange',()=>{sync();align()},{once:true});
    location.hash=destId;
    sync();align();
  },true);
  const lpLists=new WeakSet();
  function sampleText(node){
    if(!node)return '';
    const p=qa(node,'p,li').filter(n=>clean(n.textContent).length>65&&!/^\(لمن|^ملاحظة تحريرية/.test(clean(n.textContent)))[0];
    const raw=clean(p?.textContent||node.textContent);
    if(raw.length<=420)return raw;
    const cut=raw.slice(0,420),last=Math.max(cut.lastIndexOf('。'),cut.lastIndexOf('.'),cut.lastIndexOf('؟'),cut.lastIndexOf('!'));
    return (last>160?cut.slice(0,last+1):cut.slice(0,cut.lastIndexOf(' ')))+'…';
  }
  function lpRows(out,kind){
    const cards=qs(out,'#lpj-pc');
    const which=kind==='chal'?qs(cards,'.lpj-card.ch'):qs(cards,'.lpj-card:not(.ch)');
    return qa(which,'.lpj-row').map(r=>[text(qs(r,'.tx > b')),text(qs(r,'.v')),text(qs(r,'.tx > span'))]);
  }
  function lpNumbers(out,kind){
    if(kind==='t:peaks'||kind==='t:chal'||kind==='t:stages')return lpRows(out,kind==='t:chal'?'chal':'peaks');
    if(kind==='t:name'){
      const rows=qa(out,'.aqeq-name-group').map(g=>[text(qs(g,'h4')),text(qs(g,'.aqeq-name-number')).match(/\d+/)?.[0]||'', '']).filter(x=>x[1]);
      return rows.length?rows:qa(out,'.lpt-fpi').map(g=>[text(qs(g,'small')),text(qs(g,'b')), '']).filter(x=>x[1]);
    }
    if(kind==='t:extra')return [
      ['.aqeq-personal-year:not(.aqeq-personal-month):not(.aqeq-personal-day)','السنة الشخصية'],
      ['.aqeq-personal-month','الشهر الشخصي'],['.aqeq-personal-day','اليوم الشخصي'],
      ['.aqeq-extra-birthday','رقم الميلاد'],['.aqeq-extra-maturity','رقم النضج']
    ].map(([selector,label])=>[label,text(qs(qs(out,selector),'.aqeq-extra-number')).match(/\d+/)?.[0]||'', '']).filter(x=>x[1]);
    return [];
  }
  function lpSource(out,key){
    if(out.id==='syn-result')return qa(out,'.cpt-src')[Number(key)];
    if(key==='q')return qs(out,'.lpj-bottom .lpj-reflect');
    if(key==='t:name')return qs(out,'.aqeq-name-readings');
    if(key==='t:extra')return qs(out,'.aqeq-personal-year,.aqeq-extra-birthday');
    if(key==='t:stages'||key==='t:peaks'||key==='t:chal')return qs(out,'#lpj-stage');
    const index=Number(key.split(':')[1]);
    const ds=qa(out,'.panel .lp-sections > details').concat(qa(out,'.aq-lp-blueprint-summary details').filter(x=>!/الجوهر والرسالة|فخ الظل/.test(x.textContent.slice(0,80))));
    return qs(ds[index],'.lp-sec-body,.lpa-body');
  }
  function prepareLifeGuide(out){
    const card=qs(out,'.lptree-root .lpt-card');
    if(!card||qs(card,'[data-aq-life-guide]'))return;
    const foot=qs(card,':scope > .lpt-foot'),details=qs(card,':scope > .lpt-details');
    if(!foot||!details)return;
    const list=el('section','aqm-accordion-container aqm-life-guide');
    list.setAttribute('data-aq-matrix-inline','');list.setAttribute('data-aq-life-guide','');
    const item=el('article','aqm-acc-item'),head=el('button','aqm-acc-header'),body=el('div','aqm-acc-body');
    head.type='button';head.setAttribute('aria-expanded','false');body.id='lp-tree-reading-guide';head.setAttribute('aria-controls',body.id);
    const icon=el('span','aqm-acc-icon');icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></svg>';
    const title=el('span','aqm-acc-title-group');title.append(el('span','aqm-acc-title','دليل قراءة الخريطة'));
    const action=el('span','aqm-inline-details');action.append(el('span','aqm-inline-details-text','عرض التفاصيل'));
    const arrow=el('span','aqm-inline-arrow');arrow.setAttribute('aria-hidden','true');action.append(arrow);
    head.append(icon,title,action);item.append(head,body);list.append(item);foot.before(list);
    // Keep the original data nodes and explanatory text; do not clone
    // or change the values generated by the tree calculator.
    const heading=qs(details,'.lpt-dh');if(heading)heading.textContent='مكوّنات الرسم';
    body.append(foot,details);
    const footer=el('div','aqm-inline-footer'),button=el('button','aqm-inline-close','إغلاق التبويب');
    button.type='button';button.setAttribute('data-aq-matrix-close','');footer.append(button);body.append(footer);
    return true;
  }
  function setLifeBadges(out,head,key){
    const values=lpNumbers(out,key);
    const num=text(qs(out,'.numbadge')).match(/\d+/)?.[0];
    const rows=values.length?values:(!key.startsWith('t:')&&num?[['مسار الحياة',num]]:[]);
    const prior=qs(head,':scope > .aqm-acc-badges');
    if(!rows.length){prior?.remove();return}
    const group=el('span','aqm-acc-badges');
    for(const [label,value] of rows){const badge=el('span','aqm-badge-arcana');badge.append(el('b','aqm-bn',value),el('span','aqm-bl',label));group.append(badge)}
    if(prior)prior.replaceWith(group);else head.append(group);
  }
  function prepareLifeReadings(out){
    const guideNew=out.id==='lpresult'&&prepareLifeGuide(out);
    const individual=out.id==='lpresult',list=qs(out,individual?'.lpg':'.cpt-list');
    if(!list)return;
    if(lpLists.has(list)){
      // The tree is rendered later than the reading list for some names.
      // Refresh only the actual numeric badges when that new tree appears.
      if(guideNew)for(const head of qa(list,'[data-lpg^="t:"]'))setLifeBadges(out,head,head.dataset.lpg);
      return;
    }
    lpLists.add(list);list.setAttribute('data-aq-matrix-inline','');list.setAttribute('data-aq-life-inline','');
    // The individual legacy list deliberately forces block layout. The
    // stylesheet supplies physical spacing for those cards, and grid gap
    // for the partnership list, so no renderer has to fight for display.
    if(!individual){
      list.style.setProperty('grid-template-columns','minmax(0,1fr)','important');
      list.style.setProperty('gap','clamp(13px,3.8vw,19px)','important');
    }
    const note=qs(list,'.lpg-hint span');
    const wording=individual?'اضغط على أي قسم لمعاينة تفسير مسار حياتك.':'اضغط على أي قسم لمعاينة تفسير توافق المسارين.';
    if(note)note.textContent=wording;else list.prepend(el('p','aqm-inline-hint',wording));
    for(const [index,head] of qa(list,individual?':scope > [data-lpg]':':scope > [data-cpt]').entries()){
      const key=head.dataset.lpg??head.dataset.cpt;
      const item=el('article','aqm-acc-item'),body=el('div','aqm-acc-body');
      item.dataset.aqLifeKey=key;head.before(item);item.append(head,body);
      head.classList.remove('lpg-row','cpt-tile','lpg-wide');head.classList.add('aqm-acc-header');head.style.removeProperty('--i');head.removeAttribute('aria-disabled');head.setAttribute('aria-expanded','false');
      body.id=out.id+'-sample-'+index;head.setAttribute('aria-controls',body.id);
      const icon=qs(head,'.lpg-ic,.cpt-ic'),title=qs(head,'.lpg-tx,.cpt-tx'),titleText=qs(title,'b');
      if(icon){icon.className='aqm-acc-icon';icon.setAttribute('aria-hidden','true')}
      if(title){title.className='aqm-acc-title-group';for(const sub of qa(title,':scope > small,:scope > span:not(.cpt-bd),:scope > i'))sub.classList.add('aqm-acc-subtitle')}
      titleText?.classList.add('aqm-acc-title');
      // Replace the disallowed four-point sparkle only; retain meaningful icons.
      const star=qs(icon,'path[d^="M12 3l2.200 6"]');
      if(star)star.setAttribute('d','M12 3l8 5-8 5-8-5 8-5zM4 13l8 5 8-5');
      const badges=qs(title,'.cpt-bd');
      if(badges){
        const group=el('span','aqm-acc-badges');
        for(const old of qa(badges,'.lp-hbadge')){
          const badge=el('span','aqm-badge-arcana');
          badge.append(el('b','aqm-bn',text(qs(old,'b'))),el('span','aqm-bl',text(qs(old,'small'))));group.append(badge);
        }
        badges.remove();if(group.children.length)head.append(group);
      }
      else if(individual)setLifeBadges(out,head,key);
      qs(head,'.lpg-go,.cpt-ch')?.remove();
      const details=el('span','aqm-inline-details');details.append(el('span','aqm-inline-details-text','عرض التفاصيل'));
      const arrow=el('span','aqm-inline-arrow');arrow.setAttribute('aria-hidden','true');details.append(arrow);head.append(details);
      const reading=el('div','aqm-life-sample');body.append(reading);
      const footer=el('div','aqm-inline-footer'),button=el('button','aqm-inline-close','إغلاق التبويب');
      button.type='button';button.setAttribute('data-aq-matrix-close','');footer.append(button);body.append(footer);
    }
  }
  function fillLifeSample(item){
    const out=item.closest('#lpresult,#syn-result'),key=item.dataset.aqLifeKey;
    const area=qs(item,'.aqm-life-sample');if(!out||!area)return;
    const title=text(qs(item,'.aqm-acc-title'));area.replaceChildren(el('h4','aqm-slot-title',title),el('p','aqm-life-sample-note','عينة من القراءة الحالية للمراجعة.'));
    const rows=out.id==='lpresult'?lpNumbers(out,key):[];
    if(rows.length){
      const dl=el('dl','aqm-life-sample-numbers');
      rows.forEach(([label,value,period])=>{const row=el('div');row.append(el('dt','',label),el('dd','',value+(period?' · '+period:'')));dl.append(row)});
      if(key==='t:stages')lpRows(out,'chal').forEach(([label,value,period])=>{const row=el('div');row.append(el('dt','',label),el('dd','',value+(period?' · '+period:'')));dl.append(row)});
      area.append(dl);
    }
    const node=lpSource(out,key),sample=sampleText(node);
    if(sample)area.append(el('p','aqm-g-p',sample));
    else if(!rows.length)area.append(el('p','','تظهر عينة هذا القسم بعد توفر بياناته في القراءة.'));
  }

  function prepareOpenReading(item){
    const body=qs(item,':scope > .aqm-acc-body');
    if(!body)return;
    if(window.AqMatrixEditorial?.prepare(item))return;
    const pending=!!qs(body,'.aqm-xr-loading,.mxm-loading')||
      item.dataset.secState==='loading'||item.dataset.ktState==='loading';
    if(item.closest('#mresult,#mxc-result,#mxk-result')){
      if(pending&&!body.hasAttribute('data-aq-reading-pending'))body.setAttribute('data-aq-reading-pending','');
      if(!pending)body.removeAttribute('data-aq-reading-pending');
    }
    // Normalize freshly hydrated labels synchronously before browser paint.
    if(!pending)emphasizeMatrixReading(body);
  }
  const readingObserver=new MutationObserver(records=>{
    const dirty=new Set();
    for(const record of records){const item=record.target.closest?.('[data-aq-matrix-inline] .aqm-acc-item.open');if(item)dirty.add(item)}
    dirty.forEach(prepareOpenReading);
  });
  const readingRoots=new WeakSet();
  function toggleMatrixReading(item,open,returnFocus){
    const head=qs(item,':scope > .aqm-acc-header'),body=qs(item,':scope > .aqm-acc-body');
    if(!head||!body)return;
    item.classList.toggle('open',open);head.setAttribute('aria-expanded',String(open));
    if(open){if(item.hasAttribute('data-aq-life-key'))fillLifeSample(item);prepareOpenReading(item);}else body.removeAttribute('data-aq-reading-pending');
    if(returnFocus){
      head.focus({preventScroll:true});
      // The partner and child pages scroll their section, while the
      // individual uses document scrolling. Restore the collapsed card below
      // the actual sticky header rather than jumping to the top of the route.
      requestAnimationFrame(()=>{
        if(!head.isConnected)return;
        const clearance=(qs(document,'body > header.aqh-header')?.getBoundingClientRect().bottom||142)+12;
        const rect=head.getBoundingClientRect();
        if(rect.top>=clearance&&rect.bottom<=innerHeight)return;
        const section=item.closest('section.sec');
        const delta=rect.top-clearance;
        if(section&&/auto|scroll/.test(getComputedStyle(section).overflowY)&&section.scrollHeight>section.clientHeight)
          section.scrollTop+=delta;
        else window.scrollBy({top:delta,behavior:'instant'});
      });
    }
  }
  // The legacy document-capture listener opens a mobile reading sheet.
  // Handle only these prepared Matrix headers at window capture, before it.
  // Do not touch the graph, other tab links, purchase controls or retry actions.
  window.addEventListener('click',e=>{
    const button=e.target.closest?.('[data-aq-matrix-inline] .aqm-acc-header,[data-aq-matrix-inline] [data-aq-matrix-close]');
    if(!button)return;
    const item=button.closest('.aqm-acc-item');
    if(!item||!item.closest('#mresult,#mxc-result,#mxk-result,#lpresult,#syn-result'))return;
    e.preventDefault();e.stopImmediatePropagation();
    const close=button.hasAttribute('data-aq-matrix-close');
    toggleMatrixReading(item,!close&&!item.classList.contains('open'),close);
  },true);
  document.addEventListener('aq-matrix-reading-ready',e=>{
    const item=e.target.closest?.('[data-aq-matrix-inline] .aqm-acc-item.open');
    if(item)prepareOpenReading(item);
  });

  // The Matrix editor uses the same birth inputs and submit
  // handler as a fresh chart. The visible result stays intact until save.
  function openMatrixEdit(form,model,opener,person=0) {
    if(by('aqrb-matrix-edit'))return;
    const config=form.id==='mform'?['m-name','m-date','m-gender']:form.id==='mxk-form'?['mxk-n','mxk-d']:form.id==='lpform'?['lp-name','lp-date','lp-gender']:pairFields[form.id]?.[person];
    if(!config)return;
    const [nameId,birthId,genderId]=config;
    const sourceName=by(nameId),sourceGender=by(genderId),sourceBirth=by(birthId),sourceRelation=form.id==='synastry-form'?by('syn-type'):null;
    if(!sourceName||!sourceBirth)return;
    const dialog=el('dialog','aqrb-matrix-edit-dialog');
    dialog.id='aqrb-matrix-edit';dialog.dir='rtl';
    dialog.setAttribute('aria-labelledby','aqrb-matrix-edit-title');
    const sheet=el('form','aqrb-matrix-edit-form');
    const title=el('h3','',(form.id==='mxc-form'||form.id==='synastry-form')?'تعديل بيانات '+(person===0?'الطرف الأول':'الطرف الثاني'):'تعديل بيانات الميلاد');title.id='aqrb-matrix-edit-title';
    title.style.setProperty('font-family','Cairo, IBM Plex Sans Arabic, sans-serif','important');
    title.tabIndex=-1;title.setAttribute('autofocus','');
    const intro=el('p','','عدّل البيانات الحالية، ثم حدّث الخريطة.');
    function field(label,id,input){
      const row=el('div','aqrb-matrix-edit-field'),caption=el('label','',label);
      caption.htmlFor=id;input.id=id;row.append(caption,input);return row;
    }
    const name=el('input');name.type='text';name.autocomplete='off';name.maxLength=sourceName.maxLength>0?sourceName.maxLength:40;
    name.value=sourceName.value||'';
    const gender=el('select');
    for(const option of sourceGender?.options||[]){const copy=el('option','',option.textContent);copy.value=option.value;gender.append(copy)}
    gender.value=sourceGender?.value||'';
    const relation=el('select');
    for(const option of sourceRelation?.options||[]){const copy=el('option','',option.textContent);copy.value=option.value;relation.append(copy)}
    relation.value=sourceRelation?.value||'';
    const birth=el('fieldset','aqrb-matrix-edit-birth'),legend=el('legend','','تاريخ الميلاد'),group=el('div','aqrb-matrix-edit-dates');
    function select(label,values){
      const node=el('select');node.required=true;node.setAttribute('aria-label',label);
      const empty=el('option','',label);empty.value='';node.append(empty);
      for(const [v,t] of values){const option=el('option','',String(t));option.value=String(v);node.append(option)}
      return node;
    }
    const now=new Date(),months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    const day=select('اليوم',Array.from({length:31},(_,i)=>[i+1,i+1]));
    const month=select('الشهر',months.map((t,i)=>[i+1,t]));
    const year=select('السنة',Array.from({length:now.getFullYear()-1899},(_,i)=>[now.getFullYear()-i,now.getFullYear()-i]));
    const current=date(birthId).match(/^(\d{4})-(\d{2})-(\d{2})$/u);
    if(current){day.value=String(+current[3]);month.value=String(+current[2]);year.value=current[1]}
    group.append(day,month,year);birth.append(legend,group);
    const error=el('p','aqrb-matrix-edit-error');error.setAttribute('role','alert');error.hidden=true;
    const actions=el('div','aqrb-matrix-edit-actions'),cancel=el('button','','إلغاء'),save=el('button','','تحديث الخريطة');
    cancel.type='button';save.type='submit';save.className='aqrb-matrix-edit-save';actions.append(cancel,save);
    sheet.append(title,intro,field('الاسم (اختياري)','aqrb-matrix-edit-name',name));
    if(sourceGender)sheet.append(field('الجنس (اختياري)','aqrb-matrix-edit-gender',gender));
    sheet.append(birth);if(sourceRelation)sheet.append(field('نوع العلاقة','aqrb-matrix-edit-relation',relation));sheet.append(error,actions);
    dialog.append(sheet);document.body.append(dialog);
    const close=()=>dialog.close();
    const route=location.hash;const onRoute=()=>{if(location.hash!==route)close()};
    dialog.addEventListener('close',()=>{window.removeEventListener('hashchange',onRoute);dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true})},{once:true});
    window.addEventListener('hashchange',onRoute);
    cancel.addEventListener('click',close);
    for(const input of [day,month,year])input.addEventListener('change',()=>{error.hidden=true});
    sheet.addEventListener('submit',e=>{
      e.preventDefault();
      const y=+year.value,m=+month.value,d=+day.value,chosen=new Date(y,m-1,d);
      if(!y||!m||!d||chosen.getFullYear()!==y||chosen.getMonth()!==m-1||chosen.getDate()!==d||chosen>now||y<1900){
        error.textContent='تأكد من صحة تاريخ الميلاد.';error.hidden=false;return;
      }
      const iso=[String(y),String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
      const oldISO=date(birthId);
      if(name.value.trim()===sourceName.value.trim()&&gender.value===(sourceGender?.value||'')&&iso===oldISO&&relation.value===(sourceRelation?.value||'')){close();return}
      // Use the real date picker if present; its own validation/normalisation
      // updates the date source. No parallel chart calculation is introduced.
      const dateGroup=sourceBirth.parentElement;
      const yy=qs(dateGroup,'.aq-ds-y,.aq-dsx-y'),mm=qs(dateGroup,'.aq-ds-m,.aq-dsx-m'),dd=qs(dateGroup,'.aq-ds-d,.aq-dsx-d');
      if(yy&&mm&&dd){put(yy,String(y));put(mm,String(m));put(dd,String(d))}
      else put(sourceBirth,iso);
      put(sourceName,name.value.trim());put(sourceGender,gender.value);if(sourceRelation)put(sourceRelation,relation.value);
      close();
      form.requestSubmit();
    });
    dialog.showModal();title.focus({preventScroll:true});
  }
  function unifiedResultTitle(c,sec,out,model){
    if(c.out==='lpresult'&&model.code==='name-numerology')return 'خريطة أرقام اسمك';
    if(c.out==='cp-out')return model.code==='composite-chart'?'خريطتكما المركّبة':'خريطة توافقكما الفلكي';
    const titles={'vm-out':'خريطة توافق الزواج الفيدي','sj-result':'خريطتك للساجو','kg-result':'خريطة تسع نجومك','zw-result':'خريطتك زي وي دو شو','gk-out':'خريطة مفاتيح جيناتك','tol-out':'خريطة شجرة حياتك'};
    if(titles[c.out])return titles[c.out];
    const maps={'solar-return':'خريطة العودة الشمسية','lunar-return':'خريطة العودة القمرية','planetary-returns':'خريطة عودة الكواكب','secondary-progressions':'خريطة التقدمات الثانوية','solar-arc':'خريطة القوس الشمسي','draconic-chart':'الخريطة الدراكونية','annual-profections':'خريطة التسيير السنوي','lunar-nodes':'خريطة العقد القمرية','transit':'خريطة العبور الفلكي','astrological-transit':'خريطة العبور الفلكي','eclipses':'خريطة الكسوف والخسوف','annual-return':'خريطتك السنوية','annual-chart':'خريطتك السنوية','vedic-chart':'خريطتك الفيدية','vedic-sade-sati':'خريطة سادي ساتي','vedic-nakshatra':'خريطة الناكشاترا'};
    if(c.out==='eam-result'){
      const actual=text(qs(out,'.vh-cur')),usableActual=actual&&!/^(رجوع|عودة|الخلف|عرض التفاصيل|عرض كل الخرائط)$/.test(actual);
      const map=out.dataset.vh;
      if(/^c:\d+$/.test(map||''))return usableActual?actual:'خريطتك الفيدية D'+map.slice(2);
      const vedic={dasha:'خريطة فترات الداشا',ashtakavarga:'خريطة أشتاكافارغا',shadbala:'خريطة شادبالا',pratyantar:'خريطة البراتيانتار داشا',sade:'خريطة سادي ساتي',nak:'خريطة الناكشاترا',lunar:'خريطة الناكشاترا',varshaphala:'خريطة فارشافالا السنوية',year:'الخريطة الفيدية السنوية','c:moon':'خريطة القمر الفيدية','c:sun':'خريطة الشمس الفيدية',hub:'خريطتك الفيدية'};
      return vedic[map]||maps[model.code]||(usableActual?actual:'')||maps[eamNames[sec.dataset.eamPage]]||'خريطتك الفلكية';
    }
    return c.title;
  }
  function build(c,form,out,sec,model){
    const card=el('header','aq-result-banner');card.dataset.aqrb=c.out;
    const heading=el('h2','',model.name||model.type);heading.dir='auto';card.append(heading);
    const facts=el('dl','aqrb-facts');
    for(const [k,v] of model.items){const pill=el('div'), label=el('dt','',k),vtag=el('dd','',v);vtag.dir='auto';pill.append(label,vtag);facts.append(pill)}
    const ctrl=el('div','aqrb-actions'),status=el('p','aqrb-status');status.setAttribute('role','status');
    const action=(id,label,fn)=>{const b=el('button','aqrb-action',label);b.type='button';b.dataset.aqrbAction=id;b.addEventListener('click',fn);ctrl.append(b);return b};
    const editAction=action('edit','تعديل البيانات',()=>compactNumerology(c)?openMatrixEdit(form,model,editAction):reveal(c,form,out,sec,false));
    action('new','خريطة جديدة',()=>reveal(c,form,out,sec,true));
    const btn=action('download','استخراج بطاقة '+model.type,async()=>{
      if(btn.disabled)return;
      const native=qs(out,c.nativeExport);
      // All three Matrix downloads now use the same high-resolution renderer
      // and the same factual summary. Keep the native fallback for a missing
      // individual graphic, and preserve the specialized Life Path PNG.
      if(native&&!(c.out==='mresult'&&qs(out,'svg.aqm-svg'))){native.click();return}
      btn.disabled=true;status.textContent='جارٍ تجهيز البطاقة…';
      try{await exportCard(c,out,model);status.textContent='تم تنزيل البطاقة.'}catch(e){status.textContent=e.message||'تعذّر تنزيل البطاقة.'}
      finally{btn.disabled=false}
    });
    const natalCompact=c.form==='cform'&&c.out==='result';
    if(compactNumerology(c)||natalCompact){
      // Compact result presentation; natal keeps its native form and calculation. Keep the existing action handlers and
      // complete model for the native image export; the chart engine is untouched.
      card.classList.add('aqrb-matrix-compact');
      heading.textContent=natalCompact?'خريطتك الفلكية':c.out==='mresult'?'مصفوفة قدرك':c.out==='mxc-result'?'مصفوفة توافقكما':c.out==='mxk-result'?'مصفوفة طفلك':c.out==='lpresult'?'خريطة مسار حياتك':'توافق مسارات حياتكما';
      heading.dir='rtl';
      heading.style.setProperty('font-family','Cairo, IBM Plex Sans Arabic, sans-serif','important');
      const intro=el('p','aqrb-matrix-intro',natalCompact?'تعرّف على مواقع الكواكب والبيوت والزوايا في خريطة ميلادك، واستكشف تفسيراتها في الأقسام التالية.':c.out==='mxc-result'?'تعرّفا على معاني الأرقام في خريطتكما المشتركة، واستكشفا تفسيراتها في الأقسام التالية.':c.out==='mxk-result'?'تعرّف على معاني الأرقام في خريطة طفلك، واستكشف تفسيراتها في الأقسام التالية.':c.out==='lpresult'?'تعرّف على رقم مسارك ومراحله، واستكشف معاني القمم والتحديات في الأقسام التالية.':c.out==='syn-result'?'تعرّفا على مسار كل منكما، واستكشفا دلالات الانسجام والاختلاف في الأقسام التالية.':'تعرّف على معاني الأرقام في خريطتك، واستكشف تفسيراتها بالتفصيل في الأقسام التالية.');
      const profile=el('div','aqrb-matrix-profile'), details=el('dl','aqrb-matrix-details');
      const edit=qs(ctrl,'[data-aqrb-action="edit"]'), fresh=qs(ctrl,'[data-aqrb-action="new"]');
      function icon(button,label,path){
        button.textContent='';
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
        svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
        svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
        const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);svg.append(line);
        button.append(svg,el('span','',label));
      }
      icon(fresh,'إضافة خريطة جديدة','M12 5v14M5 12h14');
      icon(btn,c.out==='syn-result'?'حفظ النتيجة':'حفظ الخريطة','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');
      c.names.forEach((nameId,i)=>{
        if(c.names.length>1){const group=el('div','aqrb-matrix-person-title');group.append(el('dt','',i===0?'الطرف الأول':'الطرف الثاني'),el('dd','',''));details.append(group);}
        const nameRow=el('div','aqrb-matrix-row'),name=el('dd','',val(nameId)||'بدون اسم');
        name.dir='auto';nameRow.append(el('dt','','الاسم'),name);
        const birthday=el('div','aqrb-matrix-row'),value=el('dd');
        const birth=el('bdi','',date(c.dates[i]).split('-').reverse().join('-')||'—');birth.dir='ltr';
        const editPerson=i===0?edit:action('edit','تعديل البيانات',()=>openMatrixEdit(form,model,editPerson,i));
        icon(editPerson,'تعديل','M14 5l5 5M4 20l4-1 12-12a2.1 2.1 0 0 0-3-3L5 16l-1 4Z');
        editPerson.setAttribute('aria-label',c.names.length>1?'تعديل بيانات '+(i===0?'الطرف الأول':'الطرف الثاني'):'تعديل بيانات الميلاد');
        value.append(birth,editPerson);birthday.append(el('dt','','تاريخ الميلاد'),value);
        details.append(nameRow,birthday);
        if(natalCompact){
          const info=window.AqeeqChartContext?.getNatal?.();
          const birthTime=by(c.unknown)?.checked?'غير محدد':val(c.time)||'غير محدد';
          const place=info?.placeName||val(c.city,true)||'غير محدد';
          for(const [label,value] of [['وقت الميلاد',birthTime],['مكان الميلاد',place]]){
            const row=el('div','aqrb-matrix-row'),dd=el('dd');dd.dir='rtl';const v=el('bdi','',value);v.dir=label==='وقت الميلاد'&&/^\d/.test(value)?'ltr':'auto';dd.append(v);row.append(el('dt','',label),dd);details.append(row);
          }
        }
      });
      profile.append(details,ctrl,status);
      card.append(intro,profile);
      const map=matrixMap(out);
      if(map){
        qs(map,'.aqrb-matrix-chart-actions')?.remove();
        // The old layered Matrix skin forces a raised card with !important.
        // Flatten this generated result's frame without touching the SVG.
        for(const [prop,value] of [['box-shadow','none'],['border','0'],['background','transparent'],['padding','0']])
          map.style.setProperty(prop,value,'important');
        map.setAttribute('data-aqrb-matrix-flat','');
      }
      return card;
    }
    // All other chart families use the same flat profile as Matrix. Keep
    // native edit/reveal and export handlers, especially paired chart forms.
    card.classList.add('aqrb-matrix-compact','aqrb-unified-compact');
    heading.textContent=unifiedResultTitle(c,sec,out,model);
    heading.dir='rtl';
    heading.style.setProperty('font-family','Cairo, IBM Plex Sans Arabic, sans-serif','important');
    const intro=el('p','aqrb-matrix-intro',c.out==='cp-out'||c.out==='vm-out'?'تعرّفا على بيانات خريطتيكما، واستكشفا المعاني والتفاصيل في الأقسام التالية.':'تعرّف على تفاصيل خريطتك وقراءة كل قسم من الأقسام التالية.');
    const profile=el('div','aqrb-matrix-profile'),details=el('dl','aqrb-matrix-details');
    const edit=qs(ctrl,'[data-aqrb-action="edit"]'),fresh=qs(ctrl,'[data-aqrb-action="new"]');
    const icon=(button,label,path)=>{
      button.textContent='';
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      for(const [k,v] of Object.entries({viewBox:'0 0 24 24','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v);
      const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);svg.append(line);button.append(svg,el('span','',label));
    };
    icon(fresh,'إضافة خريطة جديدة','M12 5v14M5 12h14');
    icon(btn,'حفظ الخريطة','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');
    icon(edit,'تعديل','M14 5l5 5M4 20l4-1 12-12a2.1 2.1 0 0 0-3-3L5 16l-1 4Z');
    edit.setAttribute('aria-label','تعديل بيانات الميلاد');
    function row(label,value,button){
      const r=el('div','aqrb-matrix-row'),dd=el('dd'),v=el('bdi','',value);v.dir=/^(تاريخ الميلاد|وقت الميلاد)$/.test(label)&&/^\d/.test(value)?'ltr':'auto';
      dd.append(v);if(button)dd.append(button);r.append(el('dt','',label),dd);details.append(r);
    }
    for(const [i,p] of model.profile.entries()){
      if(p.part){const group=el('div','aqrb-matrix-person-title');group.append(el('dt','',p.part),el('dd','',''));details.append(group);}
      row('الاسم',p.name);
      row('تاريخ الميلاد',p.date,i===0?edit:null);
      if(p.time)row('وقت الميلاد',p.time);
      if(p.place)row('مكان الميلاد',p.place);
      if(p.gender)row('الجنس',p.gender);
    }
    profile.append(details,ctrl,status);card.append(intro,profile);
    return card;
  }
  // Existing native-page copy is the source of truth. This registry mirrors
  // the approved public descriptions for in-page routes with no native block.
  const PRECALC_GUIDES={"natal-chart":["chart","كيف تقرأ خريطة ميلادك؟","تبدأ الخريطة من لحظة ميلادك. يبيّن الطالع بداية البيت الأول، وتوزّع البيوت مجالات الحياة، وتوضح الزوايا العلاقة بين مواضع الكواكب. أدخل وقت الميلاد إن كنت تعرفه، لأن دقة الطالع والبيوت تعتمد عليه.",{"file":"aqeeq-natal-example.svg","alt":"عجلة خريطة ميلاد غربية تُظهر الأبراج والبيوت ومواضع الكواكب والزوايا"},null],"life-path":["lifepath","من تاريخ الميلاد إلى رقم مسار الحياة","يُستخرج رقم المسار من تاريخ الميلاد. ابدأ به لفهم الميل العام، ثم قارن ما تقرؤه باختياراتك الفعلية. أرقام الاسم قراءة منفصلة تظهر عند إدخال الاسم مع بيانات الميلاد.",{"file":"life-path-number-example.webp","alt":"مثال لحساب رقم مسار الحياة: جمع أرقام يوم وشهر وسنة ميلاد افتراضية للوصول إلى الرقم ٣","width":960,"height":640},null],"destiny-matrix":["matrix","ما الذي تعرضه مصفوفة القدر؟","توزّع مصفوفة القدر أرقامًا مشتقة من تاريخ الميلاد على مواضع ثابتة. للرقم المركزي وظيفة تختلف عن الأرقام على خط العمر أو المحاور. اقرأ الرقم مع موضعه، لا وحده.",{"file":"destiny-matrix-diagram.webp","alt":"رسم مصفوفة القدر يبيّن الرقم المركزي والمحاور ونقاط الأعمار"},null],"vedic-chart":["astro-maps","من خريطة الميلاد إلى القراءة الفيدية","تعرض خريطة الميلاد الفيدية الأساسية (D1) الطالع والكواكب في البيوت. يُقرأ معها منزل القمر (النكشاترا) وتسلسل الفترات الكوكبية (الداشا). وقد يتغير الطالع وبعض الخرائط الفرعية عند اختلاف وقت الميلاد.",{"file":"vedic-d1-north-indian.webp","alt":"خريطة فيدية D1 بالنمط الشمالي الهندي تُظهر الطالع والكواكب في البيوت"},null],"saju":["saju","الساجو","الساجو (ويُسمى في الصين «باتسي») نظام قديم لقراءة الشخصية من وقت الميلاد. يأخذ سنتك وشهرك ويومك وساعتك، ويحول كل واحدة إلى عمود من رمزين: جذع سماوي وفرع أرضي. من الأعمدة الأربعة تظهر ثمانية رموز، ويُنظر في ميزان العناصر الخمسة بينها: الخشب والنار والأرض والمعدن والماء.",{"file":"saju-wallet-colors.webp","alt":"جدول ألوان المحفظة في الساجو بحسب عنصر الميلاد: الخشب والنار والأرض والمعدن والماء","width":960,"height":640},null],"nine-star-ki":["kigaku","تسع النجوم (كيغاكو)","كيو سي كيغاكو نظام ياباني أصله صيني. يضع تسع نجوم على لوح من تسع خانات، لكل نجمة عنصر من الخمسة ولون واتجاه. نجمة سنة ميلادك تقول كيف تظهر للناس، ونجمة شهرك تقول كيف تتصرف من الداخل.",null,null],"zi-wei-dou-shu":["ziwei","زي وي دو شو","«علم النجمة البنفسجية» نظام صيني قديم. يحول تاريخ ميلادك بالتقويم القمري وساعتك إلى اثني عشر بيتًا، وفي كل بيت نجوم تشرح مجالًا من حياتك: النفس والمال والعمل والحب والأسرة وغيرها. أهم ما فيها بيت النفس.",null,null],"destiny-matrix-child":["matrix-child","مصفوفة الطفل","هي مصفوفة القدر لطفلك. تُحسب من يوم الميلاد وشهره وسنته، وتتحول إلى طاقات المصفوفة الاثنتين والعشرين، ومنها تُقرأ طباعه الظاهرة وما يختبئ خلفها، وما يتقنه بسهولة، وما يحتاج فيه إلى دعمك.",null,null],"destiny-matrix-compatibility":["matrix-compat","توافق مصفوفة القدر","هو مقارنة بين مصفوفتي شخصين، حبيبين أو زوجين أو أخوين أو شريكين في عمل. تظهر مصفوفة الشراكة: أين تلتقي طاقاتكما بسهولة، وأين تتكرر الخلافات ولماذا.",null,null],"life-path-compatibility":["lifepath-compat","توافق مسار الحياة","لكل شخص رقم مسار حياة. حين تضع رقمين جنب بعض ترى أين يتقاربان وأين يحتاجان صبرًا. المقارنة تصلح للعلاقات العاطفية والعائلية والمهنية.",null,null],"solar-return":["astro-maps","العودة الشمسية","هي خريطة اللحظة الدقيقة التي ترجع فيها الشمس إلى درجتها الأصلية في خريطة ميلادك. قد تكون قبل عيد ميلادك أو بعده بيوم. تُقرأ كخريطة للسنة التي تبدأ من تلك اللحظة حتى عيد ميلادك التالي.",null,null],"lunar-return":["astro-maps","العودة القمرية","هي خريطة اللحظة التي يعود فيها القمر إلى نفس برجه ودرجته في خريطة ميلادك. تتكرر كل شهر تقريبًا. القمر يمثل المشاعر والبيت والحاجات، فخريطة العودة القمرية تشير إلى ما يبرز فيها خلال الشهر.",null,null],"vedic-d1-rashi":["astro-maps","الخريطة الميلادية الفيدية","الخريطة الميلادية الفيدية: الخريطة الأم لجسدك وشخصيتك ومسار حياتك. هي الخريطة الأساسية التي تُبنى عليها كل الخرائط الفرعية. تحوي الطالع والكواكب في أبراجها وبيوتها الاثني عشر بحسب الأبراج النجمية.",{"file":"vedic-d1-north-indian.webp","alt":"خريطة فيدية D1 بالنمط الشمالي الهندي تُظهر الطالع والكواكب في البيوت"},"c:1"],"vedic-d9-navamsa":["astro-maps","خريطة الارتباط والنضج (نافامشا)","خريطة الارتباط والنضج (نافامشا): الارتباط والدارما وحال الكواكب بجانب D1. أشهر الخرائط الفرعية. تقسم كل برج إلى تسعة أقسام وتدل على الزواج والدارما ونضج الكواكب.",null,"c:9"],"vedic-dasha":["astro-maps","الداشا الفيمشوتاري","الفلك الفيدي يرى حياتك فترات متتالية يحكم كل منها كوكب. الداشا تخبرك أي كوكب يقود مرحلتك الآن. داشا فيمشوتاري نظام يقسم العمر (مائة وعشرين سنة نظريًا) إلى فترات كبرى لكل كوكب مدة محددة. نقطة البداية هي المنزل القمري الذي وُلد فيه قمرك. داخل كل فترة كبرى فترات صغرى، ولكل كوكب لون مختلف.",null,"dasha"],"vedic-ashtakavarga":["astro-maps","أشتاكافارغا","نظام نقاط يقيس قوة كل برج في خريطتك الفيدية بالأرقام. هي طريقة فيدية تعطي كل كوكب نقاطًا في كل برج بحسب موضعه من الكواكب الأخرى. تُجمع في جداول سبعة ومجموع عام، وتدل على أي الأبراج في خريطتك مسنودة بالنقاط وأيها أضعف.",null,"ashtakavarga"],"vedic-d10-dashamsha":["astro-maps","خريطة المهنة (داشامشا)","خريطة المهنة (داشامشا): طريقك المهني وما تُعرف به. تقسم كل برج إلى عشرة أقسام وتدل على المهنة والإنجاز والسمعة.",null,"c:10"],"vedic-d11-ekadashamsha":["astro-maps","خريطة المكاسب والدوائر (إيكاداشامشا)","خريطة المكاسب والدوائر (إيكاداشامشا): عدسة إضافية بقاعدة عد عكسي معلنة. تقسم كل برج إلى أحد عشر قسمًا بطريقة رامان ويدل على المكاسب والدوائر الاجتماعية.",null,"c:11"],"vedic-d12-dvadashamsha":["astro-maps","خريطة الوالدين (دوادشامشا)","خريطة الوالدين (دوادشامشا): ما ورثته من والديك وأصلك. تقسم كل برج إلى اثني عشر قسمًا وتدل على الوالدين والأصل.",null,"c:12"],"vedic-d16-shodashamsha":["astro-maps","خريطة الراحة (شوداشامشا)","خريطة الراحة (شوداشامشا): الرفاهية والمركبات والمتع المادية. تقسم كل برج إلى ستة عشر قسمًا وتدل على الرفاهية والمركبات.",null,"c:16"],"vedic-d2-hora":["astro-maps","خريطة المال (هورا)","خريطة المال (هورا): ما تجمعه بجهدك وما يأتيك بالدعم. تقسم كل برج إلى نصفين لتبيّن مصدر المال: ما تكسبه بجهدك وما يأتيك من دعم الآخرين.",null,"c:2"],"vedic-d20-vimshamsha":["astro-maps","خريطة الروح (فيمشامشا)","خريطة الروح (فيمشامشا): نموك الروحي وصفاؤك الداخلي. تقسم كل برج إلى عشرين قسمًا وتدل على النمو الروحي.",null,"c:20"],"vedic-d24-siddhamsha":["astro-maps","خريطة التعليم (سيدهامشا)","خريطة التعليم (سيدهامشا): الدراسة والمعرفة والنجاح فيها. تقسم كل برج إلى أربعة وعشرين قسمًا وتدل على التعليم والمعرفة.",null,"c:24"],"vedic-d27-bhamsha":["astro-maps","خريطة القوة (بهامشا)","خريطة القوة (بهامشا): تأمل في الطاقة والتحمل ضمن حدود الوقت. تقسم كل برج إلى سبعة وعشرين قسمًا وتدل على القوة والتحمل.",null,"c:27"],"vedic-d3-drekkana":["astro-maps","خريطة الإخوة والشجاعة (دريكانا)","خريطة الإخوة والشجاعة (دريكانا): إخوتك ومبادراتك ومهاراتك العملية. تقسم كل برج إلى ثلاثة أقسام وتدل على الإخوة والشجاعة والمبادرة.",null,"c:3"],"vedic-d30-trimshamsha":["astro-maps","خريطة التحديات (تريمشامشا)","خريطة التحديات (تريمشامشا): الاختبارات الخفية وما يتعبك دون أن يظهر. تقسم كل برج إلى ثلاثين قسمًا وتدل على الاختبارات الخفية.",null,"c:30"],"vedic-d4-chaturthamsha":["astro-maps","خريطة البيت والاستقرار (تشاتورثامشا)","خريطة البيت والاستقرار (تشاتورثامشا): السكن والعقار وما يمنحك الأمان. تقسم كل برج إلى أربعة وتدل على السكن والعقار والاستقرار.",null,"c:4"],"vedic-d40-khavedamsha":["astro-maps","خريطة التيسير والتعقيد (خافيدامشا)","خريطة التيسير والتعقيد (خافيدامشا): ما يساند المسار وما يعطله. تقسم كل برج إلى أربعين قسمًا وتدل على ما يساند مسارك وما يعطله.",null,"c:40"],"vedic-d45-akshavedamsha":["astro-maps","خريطة اتساق الاختيارات (أكشافيدامشا)","خريطة اتساق الاختيارات (أكشافيدامشا): عدسة واسعة للاختيارات. تقسم كل برج إلى خمسة وأربعين قسمًا وتدل على اتساق اختياراتك.",null,"c:45"],"vedic-d5-panchamsha":["astro-maps","خريطة النفوذ (بانتشامشا)","خريطة النفوذ (بانتشامشا): مكانتك وتأثيرك بين الناس. تقسم كل برج إلى خمسة أقسام وتدل على المكانة والنفوذ.",null,"c:5"],"vedic-d6-shashthamsha":["astro-maps","خريطة الضغوط (شاشثامشا)","خريطة الضغوط (شاشثامشا): ما يرهقك وكيف تتعامل معه. تقسم كل برج إلى ستة أقسام وتدل على الضغوط والتحديات اليومية.",null,"c:6"],"vedic-d60-shashtiamsha":["astro-maps","خريطة الأنماط العميقة (شاشتيامشا)","خريطة الأنماط العميقة (شاشتيامشا): قراءة تحتاج وقتًا معلومًا وفحص عينات الدقة. أدق الخرائط المقسمة. تقسم كل برج إلى ستين قسمًا وتدل على الأنماط العميقة.",null,"c:60"],"vedic-d7-saptamsha":["astro-maps","خريطة الأبناء (سابتامشا)","خريطة الأبناء (سابتامشا): الأبناء والإبداع وما تتركه بعدك. تقسم كل برج إلى سبعة أقسام وتدل على الأبناء والإبداع وما تتركه.",null,"c:7"],"vedic-d8-ashtamsha":["astro-maps","خريطة التحولات (أشتامشا)","خريطة التحولات (أشتامشا): المفاجآت وما يتغير في حياتك دفعة واحدة. تقسم كل برج إلى ثمانية أقسام وتدل على التحولات المفاجئة.",null,"c:8"],"vedic-moon-chart":["astro-maps","خريطة القمر (تشاندرا لاغنا)","خريطة تعتبر القمر هو الطالع، وتقرأ الحياة من مشاعرك. في الفلك الفيدي نضع القمر في البيت الأول بدل الطالع ونقرأ بقية الكواكب منه. نحصل على صورة لمشاعرك وعقلك وما يشعرك بالأمان.",null,"c:moon"],"vedic-nakshatra":["astro-maps","المنزل القمري (النكشاترا)","ما هو المنزل النجمي الذي كان قمرك فيه لحظة ولادتك؟ الفلك الفيدي يقسم الفلك إلى سبعة وعشرين منزلًا قمريًا تسمى نكشاترا. المنزل الذي كان القمر فيه لحظة ولادتك يحدد طابعك الداخلي ومزاجك، ومنه يبدأ حساب فترات الداشا.",null,"lunar"],"vedic-pratyantar":["astro-maps","براتيانتر داشا","داخل كل فترة صغرى تسع فترات أدق. هذه هي براتيانتر داشا. هي المستوى الثالث من نظام داشا فيمشوتاري بعد الكبرى والصغرى. كل فترة صغرى تتجزأ إلى تسع فترات دقيقة بترتيب الكواكب. تفيد في معرفة التوقيت الدقيق للأسابيع والأشهر.",null,"pratyantar"],"vedic-sade-sati":["astro-maps","ساتي ساتي (اختبار زحل)","فترة طويلة يمر فيها زحل حول قمرك الفيدي ويختبر ثباتك. هي فترة نحو سبع سنين ونصف حين يمر زحل في البرج قبل قمرك ثم عليه ثم بعده. تعتبر في الفلك الفيدي فترة اختبار ومسؤولية.",null,"sade"],"vedic-shadbala":["astro-maps","شادبالا","أي كوكب في خريطتك قوي وأيها يحتاج دعمًا؟ شادبالا تقيس. في الفلك الفيدي «شادبالا» ستة مصادر لقوة الكوكب: قوة الموضع والاتجاه والزمن والحركة والطبيعة والنظرة. تُجمع لتعطي رقمًا لكل كوكب، ثم يقارن بالحد المطلوب.",null,"shadbala"],"vedic-sun-chart":["astro-maps","خريطة الشمس (سوريا لاغنا)","خريطة تقرأ الحياة بالشمس كطالع: جوهرك وإرادتك. نضع الشمس في البيت الأول ونقرأ بقية الكواكب منها. تعبر عن الجوهر والإرادة والحضور وما يمنحك شعورًا بالقيمة.",null,"c:sun"],"vedic-varshaphala":["astro-maps","فارشافالا","الفارشافالا هي خريطة سنتك بحسب الفلك الفيدي. هي العودة الشمسية في الفلك الفيدي. تُحسب لحظة رجوع الشمس إلى موضعها النجمي في ميلادك، ومنها طالع السنة ونقطة مونثا وسيد السنة والقوى الخمسة.",null,"varshaphala"],"synastry":["compat","التوافق الفلكي","هو مقارنة خريطتي ميلاد شخصين. نقيس الزوايا بين كواكب الأول وكواكب الثاني، ونقرأ ما يظهر: انسجام، أو شدّ، أو انجذاب يصعب تفسيره. هو أدق من مقارنة برجين فقط.",null,null],"planetary-returns":["astro-maps","عودات الكواكب","حين يكمل كوكب دورته كاملة ويرجع إلى موضعه في خريطة ميلادك نسميها عودة. زحل يعود بعد نحو تسع وعشرين سنة، والمشتري بعد نحو اثنتي عشرة. هذه نقاط مراجعة في الحياة: ما بنيته وما تغيّر.",null,null],"secondary-progressions":["astro-maps","التقدم الثانوي","هو طريقة: نأخذ كل يوم بعد ميلادك ونعتبره سنة من عمرك. فمواضع الكواكب بعد ثلاثين يومًا من الميلاد تصف سن الثلاثين. القمر المتقدم يغيّر برجه كل سنتين ونصف تقريبًا، ويعكس تحول حاجاتك ومزاجك.",null,null],"solar-arc":["astro-maps","القوس الشمسي","نأخذ المسافة التي قطعتها الشمس المتقدمة منذ ميلادك ونضيفها إلى كل كوكب ونقطة في خريطتك. هكذا تتحرك الخريطة كلها بدرجة واحدة تقريبًا كل سنة، وحين تلمس نقطة قديمة نقطة جديدة يحدث التحول.",null,null],"draconic-chart":["astro-maps","الخريطة الدراكونية","هي خريطة تُبنى بوضع العقدة الشمالية عند أول برج الحمل، ثم تحرك كل الكواكب بنفس المقدار. تُنظر إليها كخريطة للروح: ما تريده في العمق، لا ما تظهره.",null,null],"annual-profections":["astro-maps","التوجيهات السنوية","في الفلك التقليدي، حين تولد تبدأ من البيت الأول. في عيد ميلادك الأول تنتقل إلى الثاني، وهكذا كل سنة إلى بيت جديد حتى الثاني عشر، ثم تعود. البيت الذي أنت فيه هذه السنة يحدد مجال اهتمامك، وحاكمه يسمى سيد السنة.",null,null],"eclipses":["astro-maps","الكسوف والخسوف","يحدثان قرب العقدتين القمريتين. الكسوف الشمسي يرتبط ببدايات جديدة، والخسوف القمري بنهايات ونتائج تظهر. تأثير كل واحد يظهر في البيت والكوكب الذي يلمسه في خريطتك.",null,null],"lunar-nodes":["astro-maps","العقد القمرية","هما نقطتان لا كوكبان: تقاطع مدار القمر مع مدار الشمس. العقدة الشمالية تشير إلى اتجاه النمو، والجنوبية إلى ما تتقنه وتعتاد عليه من الماضي. تسمى في الفلك الفيدي الراهو والكيتو.",null,null],"vedic-marriage-match":["vedic-match","توافق الزواج الفيدي","يقارن نظام الأشتاكوتا موضعي القمر في الخريطتين عبر ثمانية محاور، بإجمالي 36 نقطة. تعرض الأداة النقاط لكل محور على حدة، إلى جانب قراءة التوافق الفيدي.",null,null],"gene-keys":["gk","كيف تقرأ خريطة مفاتيح الجينات؟","تتوزع الخريطة على ١١ موضعًا ضمن ثلاثة مسارات: التفعيل والزهرة واللؤلؤة. الرقم قبل النقطة يحدد المفتاح، والرقم بعدها يحدد الخط الذي تُقرأ من خلاله دلالة المفتاح.",{"file":"gene-keys-sequences.webp","alt":"خريطة مفاتيح الجينات: إحدى عشرة نقطة موزّعة على مسارات التفعيل والزهرة واللؤلؤة في مثال افتراضي","width":960,"height":640},null],"tree-of-life":["tol","كيف تقرأ خريطة شجرة الحياة؟","توزّع الخريطة مواضع الكواكب والطالع على إحدى عشرة دائرة وثلاثة أعمدة. يمكنك بعدها قراءة طريق الشمس وطريق الطالع، والنظر في توزيع المواضع بين العمود الأوسط والعمودين الجانبيين.",null,null],"composite-chart":["compat","كيف تختلف الخريطة المركّبة عن السيناستري؟","السيناستري يقارن مواضع الكواكب بين خريطتين. أما الخريطة المركّبة فتُنشئ خريطة واحدة من نقاط المنتصف بينهما. بعد إدخال بيانات الشخصين تظهر العجلة والاتصالات داخل الخريطة المركّبة.",null,null],"name-numerology":["lifepath","أرقام الاسم: التعبير والرغبة والشخصية","كي تظهر قراءة الاسم، اكتب اسمك في الحقل المخصّص له مع تاريخ ميلادك. هذه القراءة منفصلة عن رقم مسار الحياة، الذي يُستخرج من تاريخ الميلاد وحده.",null,null],"vedic-varga-charts":["astro-maps","الخرائط الفيدية المقسَّمة","ابدأ بخريطة الميلاد D1، ثم افتح الخريطة الفرعية المناسبة لما تريد قراءته، مثل D9 للارتباط أو D10 للمهنة. تعتمد الخرائط المقسّمة على دقة وقت الميلاد.",null,null],"astrological-transit":["astro-maps","كيف تقرأ خريطة العبور؟","تعرض الخريطة مواقع الكواكب في التاريخ الذي تختاره فوق خريطة ميلادك. ابدأ بمقارنة بيوت الميلاد مع مواضع الكواكب العابرة، ثم انتقل إلى الزوايا بينهما.",null,null],"annual-return":["astro-maps","ما خريطة العودة السنوية؟","تعرض خريطة العودة مواقع الكواكب عند عودة الشمس إلى موضعها وقت ميلادك. ابدأ بقراءة طالع السنة وموقع الشمس فيها، ثم قارنها بخريطة الميلاد.",null,null]};
  const guidePath=location.pathname.replace(/\/index\.html$/,'/').split('/').filter(Boolean).join('/');
  const nativeIntro=document.querySelector('section.aq-native-context[aria-labelledby="aq-native-context-title"]');
  const nativeEntry=PRECALC_GUIDES[guidePath];
  const manualVedicGuide=new WeakMap();
  const exampleDone=new WeakSet();
  let activeGuide, activeKey, generatedGuide;
  const modeKeys={solar:'solar-return',lunar:'lunar-return',returns:'planetary-returns',progressions:'secondary-progressions',solararc:'solar-arc',draconic:'draconic-chart',profections:'annual-profections',nodes:'lunar-nodes',transit:'astrological-transit',eclipses:'eclipses',year:'annual-return',sidereal:'vedic-chart'};
  const defaultGuides={result:'natal-chart',mresult:'destiny-matrix','mxk-result':'destiny-matrix-child','mxc-result':'destiny-matrix-compatibility',lpresult:'life-path','syn-result':'life-path-compatibility','cp-out':'synastry','vm-out':'vedic-marriage-match','sj-result':'saju','kg-result':'nine-star-ki','zw-result':'zi-wei-dou-shu','gk-out':'gene-keys','tol-out':'tree-of-life'};
  const vedicGuides=Object.fromEntries(Object.entries(PRECALC_GUIDES).filter(([,v])=>v[4]).map(([k,v])=>[v[4],k]));
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('#astro-maps .vh-pre [data-g]');
    if(button&&vedicGuides[button.dataset.g]){
      manualVedicGuide.set(button.closest('#astro-maps'),button.dataset.g);schedule();
    }
  },true);
  function guideKey(c,sec){
    if(c.out==='eam-result'){
      const mode=sec.dataset.eamPage||location.hash.split('/')[1]||'';
      if(mode==='sidereal'){
        const v=manualVedicGuide.get(sec)||nativeVedic();
        if(vedicGuides[v])return vedicGuides[v];
        if(guidePath==='vedic-varga-charts')return guidePath;
      }
      return modeKeys[mode]||null;
    }
    const def=defaultGuides[c.out];
    if(def&&nativeEntry&&nativeEntry[0]===PRECALC_GUIDES[def]?.[0])return guidePath;
    return def||null;
  }
  // Match the approved natal hierarchy without moving or rebuilding a form.
  const FORM_PROMPTS={"life-path":["لماذا ترتاح إلى بعض الطرق حتى لو كانت أصعب من غيرها؟\nما الدرس الذي يعيدك إلى نقطة البداية؟\nوأين تكمن قوتك التي لم تستثمرها بعد؟","يُحسب رقم مسار الحياة من تاريخ ميلادك، وتعرض الخريطة دلالات شخصيتك ومواهبك والقمم والتحديات في مراحل عمرك."],"name-numerology":["ما الفرق بين ما تريده في داخلك وما يظهر للناس من اسمك؟","أدخل اسمك وتاريخ ميلادك. تعرض القراءة ثلاثة أرقام من الاسم: التعبير والرغبة والشخصية، وتفصلها عن رقم مسار الحياة المحسوب من الميلاد."],"destiny-matrix":["ما هو الدرس الصعب الذي يتكرر في حياتك دائماً؟\nلماذا تعود إلى نفس الدائرة؟\nوما الموهبة التي لم تدرك قيمتها بعد؟","تُبنى المصفوفة من تاريخ ميلادك، وتعرض دلالات شخصيتك ومواهبك وعلاقاتك وأنماط حياتك."],"destiny-matrix-child":["متى يبادر طفلك من تلقاء نفسه، ومتى يحتاج إلى وقت أو تشجيع؟\nما الذي يوقظ فضوله؟\nوكيف تدعمه دون أن تطفئ شخصيته؟","تُبنى المصفوفة من تاريخ ميلاد الطفل، وتعرض دلالات طباعه ومواهبه وطرق الدعم المناسبة له."],"destiny-matrix-compatibility":["هل تتفقان بسهولة على الهدف وتختلفان في طريقة الوصول إليه؟\nما الذي يجذبكما إلى بعضكما؟\nولماذا يعود الخلاف نفسه بينكما؟","تجمع المصفوفة تاريخَي ميلادكما، وتعرض دلالات الانسجام والتحديات في العلاقة والمال والتواصل."],"life-path-compatibility":["ما الذي يقرّبكما رغم الاختلاف؟\nكيف تعبّران عن الحب؟\nوأين يحتاج كل منكما إلى الآخر؟","تستكشف هذه الخريطة دلالات الانسجام العاطفي والتواصل والاحتياجات المشتركة بينكما وفق رقمَي مسار الحياة."],"synastry":["لماذا يكون الكلام سهلًا بينكما، بينما يحتاج الاتفاق على بعض الأمور إلى جهد؟","تضع خريطة التوافق خريطتي الميلاد جنبًا إلى جنب، وتقارن زوايا كواكب كل شخص مع كواكب الآخر. مثلًا، تشرح اتصال زهرة أحدكما بزحل الآخر، مع بقاء مواضع كل خريطة مستقلة."],"composite-chart":["ما الطابع الذي يظهر للعلاقة عندما تكونان معًا؟","نأخذ نقطة المنتصف بين موضعَي الشمس، ثم القمر وبقية الكواكب، ونرسم منها خريطة واحدة للعلاقة. ابدأ بقراءة شمسها وقمرها وبيوتها بدل مقارنة كواكبكما واحدًا بواحد."],"vedic-marriage-match":["أين تتقاربان في الطبع والإيقاع، وأين تختلفان؟","يقارن نظام الأشتاكوتا منزلَي القمر في خريطتيكما عبر ثمانية محاور من أصل 36 نقطة. تعرض النتيجة كل محور على حدة، إلى جانب قراءة موضع المريخ في كل خريطة."],"saju":["أي عنصر يصف نقطة البداية في خريطتك: الخشب أم النار أم الأرض أم المعدن أم الماء؟","يرتّب الساجو سنة الميلاد وشهره ويومه وساعته في أربعة أعمدة. ابدأ بعنصر الذات المستخرج من عمود اليوم، ثم انظر إلى توزيع العناصر الخمسة حوله."],"nine-star-ki":["ما نجمتك الأساسية، وما الذي يختلف بين نجمتي السنة والشهر؟","يحوّل نظام تسع النجوم الياباني تاريخ ميلادك إلى أرقام مرتبطة بالعناصر الخمسة. ابدأ بنجمة السنة، ثم قارنها بنجمة الشهر وموقعها في الدورة السنوية."],"zi-wei-dou-shu":["كيف يبدو بيت النفس في خريطتك، وأين تظهر المهنة والشراكة؟","يعرض زي وي دو شو مواقع النجوم في اثني عشر بيتًا وفق بيانات الميلاد. ابدأ ببيت النفس ثم انتقل إلى البيت الذي تريد فهمه، بدل قراءة النجوم كلها منفصلة عن مواضعها."],"gene-keys":["لماذا يظهر نفس المفتاح في موضعين ولا تُقرأ دلالته بالطريقة نفسها؟","توزّع الخريطة أحد عشر موضعًا على مسارات التفعيل والزهرة واللؤلؤة. اقرأ رقم المفتاح والخط معًا، ثم انظر إلى اسم الموضع لتعرف أي جانب تستكشفه."],"tree-of-life":["أين تقع الشمس والطالع على شجرة حياتك، وماذا يربط بين الدوائر؟","تضع الخريطة مواضع الميلاد على دوائر موزّعة على ثلاثة أعمدة. ابدأ بطريق الشمس أو طريق الطالع، ثم تتبّع الدوائر التي يمر بها كل مسار."],"vedic-chart":["أي برج كان يصعد في الأفق لحظة ميلادك، وفي أي منزل نجمي كان قمرك؟","أدخل تاريخ الميلاد ووقته ومكانه لرؤية خريطتك الفيدية. ابدأ بالطالع والبيوت، ثم انظر إلى منزل القمر «النكشاترا» قبل الانتقال إلى الخرائط المقسّمة أو الفترات الكوكبية."],"vedic-d1-rashi":["أين تبدأ قراءة خريطتك الفيدية قبل التفرّع إلى خرائط الزواج والمهنة؟","راشي D1 هي خريطة الميلاد الأساسية. فيها ترى الطالع وحاكمه وتوزيع الكواكب على الأبراج والبيوت، وهي المرجع الذي تعود إليه عند قراءة أي خريطة فرعية."],"vedic-varga-charts":["إذا كان سؤالك عن الارتباط أو المهنة، فأي خريطة تفتح أولًا؟","انطلق من خريطة راشي D1، ثم اختر الخريطة المخصّصة لسؤالك: نافامشا D9 للارتباط أو داشامشا D10 للمهنة مثلًا. يُستخدم وقت الميلاد في حساب هذه التقسيمات."],"vedic-d9-navamsa":["كيف تُقرأ الشراكة في خريطتك حين تنظر إليها من زاوية مختلفة عن خريطة الميلاد؟","تقسم نافامشا D9 كل برج إلى تسعة أجزاء. اقرأ فيها مواضع الكواكب المرتبطة بالزواج والالتزام، ثم قارن حال الكوكب نفسه في راشي D1 ونافامشا D9."],"vedic-d2-hora":["ماذا تضيف خريطة هورا إلى قراءة المال والموارد في خريطة الميلاد؟","تقسم هورا D2 كل برج إلى جزأين، وتعيد توزيع الكواكب وفق هذا التقسيم. انظر إلى مواضعها بجانب بيت المال في راشي D1 لتقرأ طريقة التعامل مع الموارد."],"vedic-d3-drekkana":["كيف تبادر عندما يكون عليك أن تتصرّف، وأين يظهر دور الإخوة؟","تقسم دريكانا D3 كل برج إلى ثلاثة أجزاء. اقرأ مواضع الكواكب فيها إلى جانب البيت الثالث في D1 عندما تريد استكشاف الإخوة أو المبادرة والمهارات العملية."],"vedic-d4-chaturthamsha":["ما الفرق بين قراءة البيت في خريطة الميلاد وقراءته في خريطة الاستقرار؟","تقسم تشاتورثامشا D4 كل برج إلى أربعة أجزاء. تفتح قراءة أضيق للسكن والعقار والاستقرار، وتُقارن مع البيت الرابع في خريطة راشي."],"vedic-d5-panchamsha":["إذا برز دورك وسط مجموعة، فمن أين يبدأ تأثيرك فيها؟","تعيد بانتشامشا D5 ترتيب مواضع الكواكب بتقسيم البرج إلى خمسة أجزاء. تُقرأ فيها موضوعات النفوذ والحضور إلى جانب الخريطة الأساسية."],"vedic-d6-shashthamsha":["عندما تتكرر ضغوط اليوم، ما الجزء الذي يستحق أن تبدأ منه القراءة؟","تقسم شاشثامشا D6 البرج إلى ستة أجزاء. تنظر المدرسة من خلالها إلى أنماط الضغط والتحديات اليومية، مع الرجوع إلى مواضعها في خريطة الميلاد."],"vedic-d7-saptamsha":["كيف تُقرأ موضوعات الأبناء والرعاية في خريطة مستقلة؟","تقسم سابتامشا D7 البرج إلى سبعة أجزاء. ابدأ بمواضعها المرتبطة بالأبناء والرعاية ثم ارجع إلى البيت الخامس في خريطة راشي."],"vedic-d8-ashtamsha":["ما الذي تضيفه أشتامشا إلى قراءة الفترات التي يتغير فيها اتجاه الأمور؟","تستخدم أشتامشا D8 ثمانية أجزاء لكل برج لتكوين خريطة فرعية. قارن مواضعها بخريطة الميلاد عند قراءة التحوّلات وما يظهر خلالها."],"vedic-d10-dashamsha":["كيف يُقرأ العمل الذي تؤديه، وما الذي تُعرف به في مجالك؟","تقسم داشامشا D10 كل برج إلى عشرة أجزاء. تُقرأ فيها المهنة والمسؤولية والسمعة، وتُقارن مع البيت العاشر وحاكمه في راشي D1."],"vedic-d11-ekadashamsha":["من أين تأتي الفرص: من عملك المباشر أم من الدوائر التي تنتمي إليها؟","تقرأ إيكاداشامشا D11 المكاسب والدوائر المساندة، وتستخدم هذه الأداة طريقة رامان في التقسيم. قارنها بالبيت الحادي عشر في خريطة الميلاد."],"vedic-d12-dvadashamsha":["ما الذي يختلف حين تقرأ علاقة الوالدين والجذور في خريطة مخصّصة؟","تقسم دوادشامشا D12 كل برج إلى اثني عشر جزءًا. اعرضها إلى جانب راشي D1 لقراءة مواضع الوالدين والأصل العائلي بتفصيل أكبر."],"vedic-d16-shodashamsha":["أين تظهر موضوعات الراحة والتنقّل خارج القراءة العامة لخريطة الميلاد؟","تقسم شوداشامشا D16 كل برج إلى ستة عشر جزءًا. تُستخدم لقراءة المركبات والراحة المادية وما يرتبط بهما من مواضع في خريطتك."],"vedic-d20-vimshamsha":["أين تبدأ قراءة الممارسة الروحية في الفلك الفيدي؟","تعيد فيمشامشا D20 حساب المواضع بتقسيم البرج إلى عشرين جزءًا. ابدأ بالمواضع المرتبطة بالممارسة والالتزام، واقرأها إلى جانب الخريطة الأساسية."],"vedic-d24-siddhamsha":["هل يظهر التعلّم في خريطتك العامة بالطريقة نفسها في خريطة التعليم؟","تقسم سيدهامشا D24 كل برج إلى أربعة وعشرين جزءًا. تُقرأ فيها الدراسة والمعرفة، ثم تُقارن مواضعها بما يظهر في راشي D1."],"vedic-d27-bhamsha":["ماذا تعرض خريطة القوة حين تُقرأ بعيدًا عن عنوان البرج وحده؟","تعرض بهامشا D27 مواضع الكواكب بعد تقسيم الأبراج إلى سبعة وعشرين جزءًا. تستخدمها المدرسة لقراءة موضوعات القوة والتحمّل إلى جانب راشي."],"vedic-d30-trimshamsha":["أين تبحث عن تفاصيل التحديات التي لا تظهر من النظرة الأولى؟","تستخدم تريمشامشا D30 تقسيمًا خاصًا للأبراج في القراءة الفيدية. تُقرأ فيها مواضع التحديات والأعباء إلى جانب دلالاتها في خريطة الميلاد."],"vedic-d40-khavedamsha":["ما المواضع التي تُقرأ من خلالها عوامل التيسير والتعقيد؟","تعرض خافيدامشا D40 طبقة فرعية من تقسيم الأبراج إلى أربعين جزءًا. قارن مواضعها براشي، واستخدم وقت الميلاد الأقرب إلى الدقة عند الحساب."],"vedic-d45-akshavedamsha":["كيف تضيف خريطة أكشافيدامشا طبقة أخرى إلى قراءة الاختيارات؟","تعيد D45 تحديد المواضع بتقسيم كل برج إلى خمسة وأربعين جزءًا. اقرأها إلى جانب D1، لأن تغيير وقت الميلاد قد يغيّر بعض المواضع التي تراها هنا."],"vedic-d60-shashtiamsha":["لماذا يمكن أن يتغيّر شكل خريطتين بفارق دقائق في وقت الميلاد؟","تقسم شاشتيامشا D60 كل برج إلى ستين جزءًا. تُستخدم لقراءة الأنماط العميقة بجانب راشي، ولهذا تهم دقة وقت الميلاد قبل مقارنة المواضع."],"vedic-moon-chart":["ماذا يتغيّر في قراءة البيوت إذا بدأت من القمر بدل الطالع؟","تضع تشاندرا لاغنا برج القمر في البيت الأول وتعيد ترتيب البيوت انطلاقًا منه. قارنها بخريطة راشي لتقرأ ما يبرز عند البدء من القمر."],"vedic-sun-chart":["ماذا ترى في البيوت عندما يكون برج الشمس هو نقطة البداية؟","تضع سوريا لاغنا برج الشمس في البيت الأول. الكواكب لا تنتقل من أبراجها؛ الذي يتغيّر هو ترتيب البيوت وطريقة قراءة الحضور والإرادة فيها."],"vedic-dasha":["أي كوكب يحكم الفترة الحالية، ومتى تتبدّل إلى الفترة التالية؟","يبدأ حساب داشا فيمشوتاري من موضع القمر عند الميلاد. سترى تواريخ الفترات الكبرى والصغرى، ويمكنك قراءة الكوكب الذي تبدأ وتنتهي عنده كل فترة."],"vedic-pratyantar":["إذا كنت تعرف فترة الداشا الصغرى، فما الذي يوضحه المستوى التالي؟","تقسّم براتيانتر داشا كل فترة صغرى إلى فترات أقصر. تُظهر الأداة اسم كوكب كل فترة وتواريخها داخل ترتيب الداشا الأكبر."],"vedic-nakshatra":["في أي منزل نجمي كان القمر، وفي أي ربع منه تحديدًا؟","تعرض الأداة نكشاترا القمر والبادا، أي ربع ذلك المنزل. ابدأ بموقع القمر نفسه، ثم اقرأ اسم المنزل وحاكمه وصلته بحساب الداشا."],"vedic-shadbala":["لماذا يحصل كوكبان على درجتي قوة مختلفتين رغم أن كليهما في موضع بارز؟","تجمع شادبالا ستة مقاييس لقوة الكواكب، منها قوة الموضع والاتجاه والزمن. اقرأ المجموع لكل كوكب ثم انظر إلى البنود التي رفعت درجته أو خفّضتها."],"vedic-ashtakavarga":["أي برج يجمع نقاطًا أكثر، وهل تأتي من الكواكب نفسها؟","تُظهر أشتاكافارغا النقاط بحسب البرج والكوكب، ثم تجمعها في جدول عام. ابدأ بالمجموع لتعرف كيف تتوزع النقاط، ثم افتح جدول الكوكب الذي تريد مقارنته."],"vedic-sade-sati":["متى يدخل زحل البرج السابق لقمر ميلادك، ومتى يخرج من البرج التالي؟","يعرض الحساب مراحل سادِه ساتي الثلاث بحسب عبور زحل حول برج قمر الميلاد الفيدي. يمكنك مقارنة حدود كل مرحلة بدل قراءة الفترة كلها كتوقيت واحد."],"vedic-varshaphala":["ماذا يتغيّر في خريطتك السنوية الفيدية عندما تعود الشمس إلى موضعها؟","اختر السنة بعد إدخال بيانات الميلاد. تُحسب عودة الشمس إلى موضعها النجمي، وتعرض الخريطة طالع السنة ونقطة المونثا وسيد السنة."],"astrological-transit":["أي بيت في خريطة ميلادك تمرّ به الكواكب الآن، وما الزوايا التي تصنعها؟","أدخل بيانات ميلادك واختر يوم العبور. ستقارن مواضع الكواكب في ذلك اليوم بخريطة ميلادك، وتقرأ كل زاوية بين كوكب عابر وموضع ميلادي."],"annual-return":["ما الفرق بين طالع ميلادك وطالع السنة التي تختارها؟","أدخل بيانات الميلاد واختر سنة القراءة. تعرض الأداة خريطة عودة الشمس وبيوتها، لتقارن طالع السنة وموضع الشمس بطالعك ومواضعك الأصلية."],"solar-return":["حين تعود الشمس إلى درجتها وقت ميلادك، في أي بيت تقع هذه المرة؟","اختر سنة العودة بعد إدخال بيانات الميلاد. تُرسم خريطة اللحظة التي تعود فيها الشمس إلى درجتها الأصلية، فتقرأ طالع تلك السنة ومواضع الكواكب فيها."],"lunar-return":["عندما يعود القمر إلى موضعه، ماذا يتغيّر في بيوت الخريطة؟","تُحسب العودة القمرية عند رجوع القمر إلى درجة ميلاده، كل شهر تقريبًا. قارن بيت القمر والطالع في خريطة العودة بمواضعهما في خريطة الميلاد."],"planetary-returns":["متى يصل الكوكب مرة أخرى إلى الدرجة التي كان فيها يوم ولادتك؟","أدخل بيانات الميلاد وحدد الكوكب والفترة التي تريد فحصها. تأتي النتيجة بتاريخ العودة وخريطة توقيتها، لتقارنها بخريطتك الأساسية."],"secondary-progressions":["كيف تُقرأ تغيّرات خريطتك إذا قابل كل يوم بعد الولادة سنة من عمرك؟","يعتمد التقدّم الثانوي على قاعدة يوم مقابل سنة. اختر تاريخ القراءة لترى المواقع المتقدّمة، ثم قارن القمر المتقدّم والاتصالات بخريطة الميلاد."],"solar-arc":["ما الزوايا التي تظهر عندما تتحرك خريطتك كلها بالمقدار نفسه؟","يُحسب القوس من حركة الشمس المتقدّمة ثم يضاف إلى مواضع الخريطة. اختر تاريخ القراءة لترى الاتصالات بين المواضع الموجّهة والمواضع الأصلية."],"draconic-chart":["كيف يبدو ترتيب الكواكب عندما تبدأ القياس من العقدة الشمالية؟","تُعاد معايرة درجات الخريطة بحيث تصبح العقدة الشمالية عند بداية الحمل. قارن المواضع الناتجة بأبراج خريطة الميلاد الأصلية لترى الفرق بين المرجعين."],"annual-profections":["أي بيت يتقدّم في سنة عمرك، ومن الكوكب الذي يحكمه؟","ينتقل التوجيه السنوي بيتًا واحدًا في كل عيد ميلاد. حدّد السنة لتعرف البيت النشط وبرجه وحاكمه، ثم ارجع إلى موضع ذلك الحاكم في خريطة الميلاد."],"eclipses":["في أي بيت من خريطتك تقع درجة هذا الكسوف أو الخسوف؟","بعد إدخال بيانات الميلاد، تُقارن درجة الكسوف أو الخسوف ببيوتك ومواضع كواكبك. ابدأ بالبيت، ثم انظر إن كانت الدرجة قريبة من نقطة ميلادية."],"lunar-nodes":["في أي برج وبيت تقع كل من العقدتين في خريطة ميلادك؟","تعرض الحاسبة درجتي العقدتين الشمالية والجنوبية، وهما نقطتا تقاطع مدار القمر مع مسار الشمس الظاهري. اقرأ البرج والبيت معًا لتتبّع المحور في الخريطة."]};
  const heroSelectors={mform:'.mxp-head',lpform:'.lpx-head','mxk-form':'.lpx-head','mxc-form':'.lpx-head',
    'synastry-form':'.lpx-head','cp-form':'.cpx-head','vm-form':'.cpx-head','eam-form':'.eam-hero',
    'sj-form':'.mxp-head','kg-form':'.mxp-head','zw-form':'.mxp-head','gk-form':'.mxp-head','tol-form':'.mxp-head'};
  const specialHeroTitles={'vedic-chart':'الخريطة الميلادية الفيدية','astrological-transit':'خريطة العبور الفلكي',
    'annual-return':'خريطة السنة','composite-chart':'الخريطة المركّبة','name-numerology':'أرقام الاسم'};
  let heroView;
  function clearHero(){
    if(!heroView)return;
    heroView.host.removeAttribute('data-aqhero');
    heroView.host.removeAttribute('data-aqhero-title');
    for(const [n,value,priority] of heroView.old) n.style.setProperty('display',value,priority);
    heroView.host.querySelector(':scope > .aqhero-copy')?.remove();
    heroView=null;
  }
  const matrixHeroEntries=[
    ['matrix','destiny-matrix','mform','.mxp-head','مصفوفة القدر'],
    ['matrix-compat','destiny-matrix-compatibility','mxc-form','.lpx-head','توافق مصفوفة القدر'],
    ['matrix-child','destiny-matrix-child','mxk-form','.lpx-head','مصفوفة الطفل'],
    ['lifepath','life-path','lpform','.lpx-head','مسار الحياة'],
    ['lifepath-compat','life-path-compatibility','synastry-form','.lpx-head','توافق مسارات الحياة']
  ];
  const matrixHeroIds=new Set(matrixHeroEntries.map(x=>x[0]));
  const matrixPrepared=new WeakSet();
  function prepareMatrixHeroes(){
    // Mount every mode before a tap, instead of tearing down one intro and
    // building the next on a later animation frame. Keep the three forms intact.
    if(window.__aqEarlyOpening&&matrixHeroIds.has(window.__aqEarlyOpening.host.closest('section.sec')?.id))
      delete window.__aqEarlyOpening;
    if(heroView)clearHero();
    for(const [id,key,formId,selector,title] of matrixHeroEntries){
      const section=by(id),host=qs(section,selector);
      if(!section||!host||!by(formId)||matrixPrepared.has(host))continue;
      let block=qs(host,':scope > .aqhero-copy');
      const [hook,lead]=FORM_PROMPTS[key];
      if(!block){
        block=el('div','aqhero-copy');
        const kicker=el('p','aqhero-kicker','عقيق أسترو · '+title);kicker.dir='rtl';
        const rule=el('span','aqhero-rule');rule.setAttribute('aria-hidden','true');
        block.append(kicker,el('h2','aqhero-title',title),el('p','aqhero-hook',hook),rule,el('p','aqhero-lead',lead));
        const legacy=qa(host,':scope > :is(.eyebrow,.intro,.mxp-sub,.lpx-sub,.lpx-orn,.mx-natal-divider,.mxp-titlerow,h1,h2)');
        legacy.forEach(n=>n.style.setProperty('display','none','important'));
        host.append(block);
      }
      host.setAttribute('data-aqhero','');host.setAttribute('data-aqhero-title','');
      const heading=qs(block,'.aqhero-title');
      heading.textContent=title;
      heading.style.setProperty('font','800 clamp(1.35rem,6.93vw,2.4rem)/1.5 AqCairo,Cairo,IBM Plex Sans Arabic,sans-serif','important');
      heading.style.setProperty('padding','0','important');
      qs(block,'.aqhero-kicker').textContent='عقيق أسترو · '+title;
      const hookNode=qs(block,'.aqhero-hook'),leadNode=qs(block,'.aqhero-lead');
      hookNode.textContent=hook;leadNode.textContent=lead;
      hookNode.style.setProperty('font','750 clamp(1.02rem,3.9vw,1.42rem)/1.55 IBM Plex Sans Arabic,Cairo,sans-serif','important');
      hookNode.style.setProperty('margin','0 auto 10px','important');
      leadNode.style.setProperty('font','500 clamp(.93rem,3.7vw,1.08rem)/1.83 IBM Plex Sans Arabic,Cairo,sans-serif','important');
      leadNode.style.setProperty('margin','0 auto','important');
      matrixPrepared.add(host);
    }
  }
  function syncHero(c,f,out,sec){
    if(sec&&matrixHeroIds.has(sec.id)&&guidePath!=='name-numerology'){prepareMatrixHeroes();syncLifeRelation();return;}
    const key=c&&sec&&guideKey(c,sec), info=key&&PRECALC_GUIDES[key];
    const copy=key&&FORM_PROMPTS[key];
    const host=c&&sec&&qs(sec,heroSelectors[c.form]);
    const early=window.__aqEarlyOpening;
    if(!copy||!info||!host||!shown(f)||shown(out)){
      // The parser-time intro is already correct; native forms can still be
      // hidden briefly while their route initializes. Don't flash the old title.
      if(early&&(!c||!sec||(!shown(f)&&!shown(out))))return;
      if(early){heroView=early;delete window.__aqEarlyOpening;}
      clearHero();return;
    }
    const current=qs(host,':scope > .aqhero-copy');
    if(early){
      heroView=early;delete window.__aqEarlyOpening;
      if(early.host===host&&early.key===key&&current)return;
    }
    if(heroView?.host===host&&heroView.key===key&&current)return;
    clearHero();
    const block=el('div','aqhero-copy');
    const title=specialHeroTitles[key]||(c.form==='eam-form'?info[1]:qs(host,'h1,h2')?.textContent.trim())||info[1];
    const division=info[4]?.match(/^c:(\d+)$/)?.[1];
    const kicker=el('p','aqhero-kicker',division?'عقيق أسترو · الخرائط الفيدية · D'+division:'عقيق أسترو · '+title);
    kicker.dir='rtl';
    const rule=el('span','aqhero-rule');rule.setAttribute('aria-hidden','true');
    block.append(kicker,el('h2','aqhero-title',title),el('p','aqhero-hook',copy[0]),rule,el('p','aqhero-lead',copy[1]));
    const legacy=qa(host,':scope > :is(.eyebrow,.intro,.mxp-sub,.lpx-sub,.lpx-orn,.cpx-orn,.y27-orn,.mx-natal-divider,.mxp-titlerow,h1,h2,.cpx-art)');
    const old=legacy.map(n=>[n,n.style.display,n.style.getPropertyPriority('display')]);
    for(const n of legacy)n.style.setProperty('display','none','important');
    host.setAttribute('data-aqhero','');
    host.setAttribute('data-aqhero-title','');
    host.append(block);heroView={host,key,old};
  }
  function hideGuide(n){
    if(n&&!n.hidden)n.hidden=true;
  }
  function collapsibleGuideExamples(n) {
    if(exampleDone.has(n))return;
    for(const f of qa(n,':scope > figure')){
      const img=qs(f,'img');
      if(!img)continue;
      img.loading='lazy';img.decoding='async';
      const box=el('details','mx-guide-preview'),toggle=el('summary','','شاهد مثالًا توضيحيًا');
      f.before(box);box.append(toggle,f);
    }
    exampleDone.add(n);
  }
  function makeGuide(key,info){
    const n=el('aside','aqpg-guide'), title=el('h2','',info[1]);
    title.id='aqpg-active-guide-title';n.setAttribute('aria-labelledby',title.id);
    n.append(title,el('p','',info[2]));
    const sample=info[3];
    if(sample){
      const f=el('figure'),img=el('img');img.src='/assets/images/chart-examples/'+sample.file;
      img.alt=sample.alt;img.width=sample.width||720;img.height=sample.height||720;
      img.loading='lazy';img.decoding='async';
      f.append(img,el('figcaption','','مثال توضيحي من عقيق أسترو.'));
      n.append(f);collapsibleGuideExamples(n);
    }
    n.dataset.aqpg=key;return n;
  }

  // Explain the inputs and give an entry point for reading each distinct chart.
  const PRECALC_DETAILS={
  "natal-chart": [
    "نحسب مواضع الكواكب من تاريخ الميلاد، ونستخدم الساعة والمدينة لتحديد الأفق المحلي: منه يُحسب الطالع وتُرسم البيوت بحسب النظام المختار.",
    "ابدأ بها لو كنت تعرف برج الشمس فقط وتريد فهم بقية الخريطة. قارن بين الشمس والقمر والطالع، ثم افتح البيت الذي يهمّك واقرأ الكواكب الموجودة فيه."
  ],
  "life-path": [
    "نجمع أرقام تاريخ الميلاد ونختزل المجموع وفق قواعد علم الأرقام. وتُحسب القمم والتحدّيات من أجزاء التاريخ لتظهر مراحل المسار؛ الاسم يُستخدم فقط عند قراءة أرقامه.",
    "تناسبك إذا أردت قراءة المسار والمراحل العمرية من التاريخ وحده. ابدأ برقم المسار، ثم قارن القمة الحالية بالتحدي الذي يظهر في الفترة نفسها."
  ],
  "name-numerology": [
    "تُحوَّل حروف الاسم إلى قيم رقمية بحسب جدول الطريقة المستخدمة. يُستخرج رقم التعبير من الاسم، وتعرض الأداة معه رقمَي الرغبة والشخصية، كلٌّ من مجموعة حروفه.",
    "اخترها إذا أردت قراءة الرقم المرتبط باسمك لا بتاريخ ميلادك وحده. اقرأ الأرقام الثلاثة على حدة، ثم قارنها برقم مسار الحياة."
  ],
  "destiny-matrix": [
    "نحوّل يوم الميلاد وشهره وسنته إلى قيم، ثم نجمعها وفق ترتيب المصفوفة ونُعيد القيم إلى نطاق الطاقات الـ22. تُوزّع القيم الناتجة على مواضع ثابتة في الرسم.",
    "ابدأ بالمصفوفة الفردية إذا كان سؤالك عن مواهبك أو المال أو العلاقات أو عن تكرار نمط في حياتك. اقرأ الرقم المركزي ثم اتبع المحور المناسب."
  ],
  "destiny-matrix-child": [
    "تُحسب من يوم ميلاد الطفل وشهره وسنته وفق قواعد المصفوفة نفسها. تُقرأ المواضع بصيغة تركّز على طباع الطفل ومواهبه وطريقة دعمه.",
    "للأهل الذين يريدون أسئلة عملية تساعدهم على ملاحظة ما يشجّع الطفل. قارن موضع الموهبة بنشاط يختاره بنفسه، ثم اقرأ مواضع الدعم في سياق يومه المعتاد."
  ],
  "destiny-matrix-compatibility": [
    "تُحسب مصفوفة لكل تاريخ ميلاد أولًا، ثم تُجمع القيم المناظرة في مواضع الشراكة وتُعاد إلى نطاق الطاقات الـ22 وفق القاعدة نفسها.",
    "تناسب من يريد قراءة نمط الشراكة بين شخصين، في علاقة عاطفية أو أسرية أو مهنية. اقرأ المركز، ثم انتقل إلى المحور الأقرب للسؤال الذي جئت من أجله."
  ],
  "life-path-compatibility": [
    "يُستخرج رقم مسار كل طرف من تاريخ ميلاده مستقلًا. بعد ذلك تقارن الأداة الرقمين بحسب طريقة توافق مسارات الحياة.",
    "لمن يريد مقارنة بسيطة لا تحتاج ساعة الميلاد أو مدينته. اقرأ أولًا أين يتفق الإيقاع، ثم أين يحتاج أحدكما إلى وقت أو مساحة لا يحتاجهما الآخر بالقدر نفسه."
  ],
  "synastry": [
    "تُحسب خريطتا الميلاد كلٌّ على حدة، ثم تُقاس الزوايا بين كواكب الأولى والثانية، ويُقرأ تداخل البيوت إذا كانت بيانات الوقت معروفة.",
    "ابدأ هنا إذا كان سؤالك: كيف يؤثّر كل واحد في الآخر؟ اختر الخريطة المركّبة بدلًا منها إذا أردت قراءة طابع العلاقة نفسها في عجلة واحدة."
  ],
  "composite-chart": [
    "بعد حساب الخريطتين، نأخذ نقطة المنتصف على دائرة الأبراج بين شمسَي الميلاد، ثم بين القمرين وسائر المواضع المتناظرة. تُحسب المحاور والبيوت المركّبة عندما تتوفر بياناتها.",
    "اخترها إذا أردت قراءة العلاقة كوحدة واحدة: ما الذي يجمع طريقتكما في التعبير أو في اتخاذ القرار؟ ولرؤية تأثير كل شخص على الآخر، ابدأ بخريطة التوافق."
  ],
  "vedic-marriage-match": [
    "نحسب موضع القمر ومنزله النجمي عند ميلاد كل طرف، ثم نطبّق محاور الأشتاكوتا الثمانية، بمجموع يصل إلى 36 نقطة. قراءة المريخ منفصلة عن النقاط الثماني.",
    "لمن يريد قراءة توافق الزواج بالطريقة الفيدية. راجع توزيع النقاط: المحور الذي نقصت فيه الدرجة يخبرك بمكان الاختلاف أكثر مما يخبرك به المجموع وحده."
  ],
  "saju": [
    "يُحوّل نظام الساجو سنة الميلاد وشهره ويومه وساعته إلى أربعة أعمدة؛ في كل واحد جذع سماوي وفرع أرضي. جذع اليوم هو نقطة البداية لقراءة عنصر الذات.",
    "اختره إذا أردت استكشاف الأعمدة الأربعة والعناصر الخمسة في المدرسة الصينية. قارن عنصر الذات بتوزيع العناصر في بقية الأعمدة."
  ],
  "nine-star-ki": [
    "يُحوّل تاريخ الميلاد إلى نجوم رقمية وفق دورات نظام كيغاكو. تراعي الحاسبة حدود السنة والشهور في طريقة الحساب، لذلك لا يكفي النظر إلى رقم السنة وحده.",
    "مناسب إذا أردت بداية مع المدرسة اليابانية. ابدأ بنجمة السنة ثم انظر إلى نجمة الشهر، ولا تخلط بين أرقام كيغاكو ورقم مسار الحياة."
  ],
  "zi-wei-dou-shu": [
    "تستخدم الأداة تاريخ الميلاد ووقتَه لتحديد التقويم القمريّ وتوزيع النجوم على اثني عشر قصرًا في النظام الصيني.",
    "ابدأ ببيت النفس لتتعرف إلى بنية الخريطة، ثم افتح بيتًا واحدًا يخص سؤالك، مثل المهنة أو الشراكة، واقرأ النجوم في سياق ذلك البيت."
  ],
  "gene-keys": [
    "تُستخرج المواضع الفلكية اللازمة من بيانات الميلاد، ثم يُطابَق كل موضع مع مفتاح وخط. يظهر الرقم قبل النقطة للمفتاح، وبعدها للخط.",
    "لمن يريد قراءة مسار محدد بدل أحد عشر موضعًا دفعة واحدة. ابدأ بالتفعيل للمواهب والاتجاه، ثم انتقل إلى الزهرة للعلاقات أو اللؤلؤة للمساهمة."
  ],
  "tree-of-life": [
    "تحسب الحاسبة مواضع الميلاد ثم تُسقطها على دوائر شجرة الحياة وفق مفاتيح هذه الأداة؛ موضع الكوكب في العجلة هو ما يحدد نقطة القراءة.",
    "اخترها إذا كنت تعرف بعض مواضع خريطتك وتريد رؤيتها في ترتيب آخر. تتبّع طريق الشمس أو الطالع أولًا بدل القفز بين جميع الدوائر."
  ],
  "astrological-transit": [
    "نحسب مواضع ميلادك مرة، ومواضع السماء في التاريخ المحدد مرة أخرى. بعدها نقيس الزوايا بين المجموعتين ونضع الكواكب العابرة على بيوت الميلاد إذا عُرفت الساعة.",
    "لمن يريد قراءة يوم أو فترة محددة. ابدأ بالبيت الذي يستقبل العبور، ثم اقرأ أقرب زاوية بدل الاكتفاء ببرج الكوكب العابر."
  ],
  "annual-return": [
    "نبحث قرب عيد الميلاد في السنة المختارة عن لحظة وصول الشمس إلى طولها في خريطة الميلاد، ثم تُرسم خريطة لتلك اللحظة.",
    "اخترها إذا كان سؤالك عن مواضيع سنة بين عودتين، لا عن يوم بعينه. قارن طالع العودة وبيت الشمس بخريطتك الأساسية."
  ],
  "solar-return": [
    "تُحسب لحظة رجوع الشمس إلى درجتها الميلادية ثم يُرسم الطالع والبيوت والكواكب لتلك اللحظة. قد تقع العودة في يوم مختلف عن تاريخ عيد الميلاد.",
    "لمن يريد مقارنة خريطة سنة محددة بميلاده. افتح بيت الشمس وطالع العودة أولًا، ثم قارنهما بالبيت والطالع في الخريطة الأصلية."
  ],
  "lunar-return": [
    "تبحث الأداة عن لحظة وصول القمر إلى درجته الأصلية في النطاق المختار. تُرسم الخريطة للوقت المحسوب؛ وتتكرر العودة كل نحو 27 يومًا.",
    "إذا أردت قراءة دورة أقصر من السنة، ابدأ ببيت القمر في العودة القمرية ثم قارن طالعها وطبيعة البيوت التي تبرز فيها."
  ],
  "planetary-returns": [
    "تختار كوكبًا وتبحث الأداة في الفترة المحددة عن رجوعه إلى طول الميلاد. قد يظهر أكثر من وقت للعودة إذا أعاد التراجع المرور بالدرجة.",
    "مناسبة لمن يتتبع دورة كوكب بعينه، مثل زحل أو المشتري. قارِن موضع الكوكب في خريطة العودة بما حوله في ميلادك."
  ],
  "secondary-progressions": [
    "نحوّل العمر في تاريخ القراءة إلى أيام تُضاف إلى لحظة الميلاد بمقياس يوم مقابل سنة. تُحسب مواقع الكواكب لذلك التاريخ التمثيلي.",
    "اختره إذا كان اهتمامك بالتغيّر على مدى سنوات. لاحظ برج القمر المتقدّم ودرجته، ثم قارن اتصاله بأحد مواضع الميلاد."
  ],
  "solar-arc": [
    "يُحسب الفرق بين الشمس المتقدّمة والشمس عند الولادة، ثم تُحرَّك مواضع الخريطة بالمقدار نفسه. تُقارن المواضع الجديدة بالقديمة لرصد الزوايا.",
    "لمن يعرف خريطته ويريد تتبّع الاتصالات الدقيقة لسنة معيّنة. ابدأ بأقرب زاوية إلى درجة ميلادية واضحة، مثل الطالع أو الشمس."
  ],
  "draconic-chart": [
    "نطرح درجة العقدة الشمالية من المواضع مع الالتفاف حول 360 درجة. تصبح العقدة الشمالية عند بداية الحمل وتتغيّر أسماء الأبراج؛ الزوايا بين الكواكب تبقى كما هي.",
    "تصلح لمن عنده خريطة الميلاد ويريد المقارنة بين مرجعين للدرجات. انظر إلى الكوكب نفسه في الخريطتين قبل قراءة أي فرق."
  ],
  "annual-profections": [
    "نبدأ بالبيت الأول عند الولادة ونتحرك بيتًا لكل سنة مكتملة، ثم نعود إلى البداية كل 12 سنة. حاكم برج البيت المفعّل يُقرأ بوصفه سيد السنة.",
    "لمن يريد طريقة تبدأ من عيد الميلاد وتركّز على بيت واحد. اعرف البيت المفعّل ثم ارجع إلى موضع حاكمه في خريطة الميلاد."
  ],
  "eclipses": [
    "نحسب مواقع الكسوف والخسوف في الفترة المختارة ونقارن درجتها بمواضع الميلاد. يتحدد البيت من مكان الدرجة داخل حدود بيوت الخريطة.",
    "لمن يتابع كسوفًا أو خسوفًا معيّنًا ويبحث عن موضعه في خريطته. ابدأ بالبيت، ثم لاحظ القرب من كوكب أو محور ميلادي."
  ],
  "lunar-nodes": [
    "تُحسب العقدتان من تقاطع مدار القمر مع مسار الشمس الظاهري؛ تقع إحداهما مقابل الأخرى بفارق 180 درجة. يُعرض البرج والبيت عند توفر بياناته.",
    "ابدأ بها إذا أردت فهم محور العقدتين بدل قراءة الشمالية والجنوبية كموضوعين منفصلين. قارِن البيتين المقابلين، ثم انظر إلى أي كوكب قريب."
  ],
  "vedic-chart": [
    "نحسب مواقع الكواكب والطالع من تاريخ الميلاد وساعته ومدينته وفق نظام الأبراج النجمية المستخدم. موقع القمر يحدد النكشاترا، والطالع نقطة ترتيب البيوت.",
    "ابدأ بالخريطة الفيدية إذا كنت تريد قراءة الطالع ومنزل القمر في هذا النظام. بعد راشي، اختر فرعًا مثل نافامشا للارتباط أو الداشا للفترات."
  ],
  "vedic-d1-rashi": [
    "تُحسب مواقع الكواكب والطالع وقت الميلاد في الأبراج النجمية وتظهر في خريطة راشي D1. وهذا الترتيب هو الأساس الذي تُبنى عليه الخرائط المقسّمة.",
    "أول محطة لمن يستخدم الفلك الفيدي. افتح البيت الذي يهمّك واقرأ حاكمه، ثم قارن موضع الحاكم في خريطة فرعية مرتبطة بسؤالك."
  ],
  "vedic-varga-charts": [
    "تُستخدم درجات الميلاد النجمية نفسها، لكن لكل خريطة فرعية قاعدة لتوزيعها على الأبراج بحسب الجزء الذي تقع فيه الدرجة.",
    "مناسبة بعد قراءة راشي D1. اختر خريطة متخصّصة لسؤال محدد، ولا تبدأ بجمع كل الخرائط في قراءة واحدة."
  ],
  "vedic-d2-hora": [
    "يُقسَّم البرج إلى نصفين، وتُسند المواضع إلى الهورا بحسب درجة الكوكب وقاعدة التقسيم الفيدية المستخدمة.",
    "اختر هورا إذا كان سؤالك عن تكوين الموارد والمال، وقارنها أولًا بما يظهر في بيت المال وحاكمه بخريطة راشي."
  ],
  "vedic-d3-drekkana": [
    "تُقسَّم درجات كل برج إلى ثلاثة أجزاء، وتُعاد مواضع الكواكب إلى أبراج الدريكانا بحسب موقعها في هذا التقسيم.",
    "لمن يريد تفصيلًا عن الإخوة أو الجرأة والمبادرة. ابدأ ببيت الإخوة وحاكمه في راشي ثم قارنهما بمواضع D3."
  ],
  "vedic-d4-chaturthamsha": [
    "يُقسَّم البرج إلى أربعة أجزاء ويُحدَّد البرج الفرعي من درجة الكوكب أو الطالع وقاعدة تشاتورثامشا.",
    "اخترها إذا كان سؤالك عن السكن أو العقار أو معنى الاستقرار عندك. اربط قراءتها بالبيت الرابع في خريطة الميلاد الفيدية."
  ],
  "vedic-d5-panchamsha": [
    "يُقسّم كل برج إلى خمسة أجزاء؛ تُنقل مواقع الميلاد إلى خريطة بانتشامشا وفق التقسيم الذي تقع فيه درجاتها.",
    "لمن يتأمل الحضور والنفوذ في مجال أو مجموعة. ابدأ بمقارنة كواكب D5 بالكواكب البارزة في خريطة راشي."
  ],
  "vedic-d6-shashthamsha": [
    "تُسند الدرجات النجمية إلى مواضع جديدة بعد تقسيم الأبراج إلى ستة أجزاء وفق قاعدة شاشثامشا.",
    "اخترها لقراءة ضغوط الحياة اليومية والموضوعات التي تتكرر فيها المقاومة. قارِنها بالمواضع المتصلة بالبيت السادس في راشي."
  ],
  "vedic-d7-saptamsha": [
    "تقسم سابتامشا البرج إلى سبعة أجزاء. يُحدد موضع كل كوكب في الخريطة من الجزء الذي تقع فيه درجته عند الميلاد.",
    "لمن يريد التعمّق في موضوع الأبناء والرعاية. ابدأ بقراءة البيت الخامس في راشي قبل الانتقال إلى خريطة D7."
  ],
  "vedic-d8-ashtamsha": [
    "تستخدم أشتامشا ثمانية أجزاء لكل برج لتعيد ترتيب مواقع الميلاد وفق قاعدة التقسيم.",
    "مناسبة لمن يقرأ التحوّلات ويعرف توزيع الكواكب في خريطته الأساسية. قارن موضع كوكب واحد بين أشتامشا وراشي قبل جمع الدلالات."
  ],
  "vedic-d9-navamsa": [
    "يُقسَّم كل برج إلى تسعة أجزاء، طول الواحد 3 درجات و20 دقيقة. تحدد درجة كل كوكب أو الطالع الجزء الذي يُسند منه إلى موضعه في نافامشا.",
    "ابدأ بها بعد راشي إذا كنت تسأل عن الشراكة أو حال كوكب معين. قارن موضع كوكب الارتباط في D1 وD9 بدل قراءة نافامشا بمعزل عن الأصل."
  ],
  "vedic-d10-dashamsha": [
    "يُقسَّم كل برج إلى عشرة أجزاء، ويُحسب البرج الفرعي لكل كوكب بحسب درجته وقواعد داشامشا.",
    "لمن يريد تفصيلًا في المهنة والمسؤولية والسمعة. قارن حاكم العاشر في راشي بموضعه في D10، بدل البحث عن اسم مهنة في رمز واحد."
  ],
  "vedic-d11-ekadashamsha": [
    "تُحوّل درجات الميلاد إلى أحد عشر جزءًا لكل برج باستخدام طريقة التقسيم المحددة في الأداة.",
    "مناسبة إذا أردت النظر إلى المكاسب ودوائر الدعم. ابدأ بالبيت الحادي عشر في راشي وخذ D11 بوصفها قراءة إضافية له."
  ],
  "vedic-d12-dvadashamsha": [
    "تقسم دوادشامشا كل برج إلى اثني عشر جزءًا، وتعيد توزيع الكواكب من درجات ميلادها.",
    "للقراءة المرتبطة بالوالدين والأصل العائلي. ابدأ بمقارنة المواضع الأساسية في راشي، ثم لاحظ اختلاف توزيعها في D12."
  ],
  "vedic-d16-shodashamsha": [
    "تُقسّم درجات كل برج إلى ستة عشر جزءًا، ثم يُحدَّد موضع كل كوكب بحسب جزء درجته وقاعدة شوداشامشا.",
    "لمن يريد قراءة موضوعات الراحة والتنقل والمركبات. قارنها بمؤشرات السكن والموارد في راشي بدل الاكتفاء بقراءة الخريطة الفرعية وحدها."
  ],
  "vedic-d20-vimshamsha": [
    "تُقسم درجات كل برج إلى عشرين جزءًا وتُوزَّع وفق قاعدة فيمشامشا على خريطة D20.",
    "تناسب من يريد التعمق في موضوع الممارسة الروحية والالتزام بها. اختر موضعًا من راشي تقارن حاله في D20."
  ],
  "vedic-d24-siddhamsha": [
    "يُحدَّد موضع الكوكب من الجزء الذي تقع فيه درجته بعد تقسيم كل برج إلى أربعة وعشرين قسمًا.",
    "لمن يسأل عن التعلّم والبحث أو التعليم. ابدأ بمقارنة المؤشرات المرتبطة بالمعرفة في خريطة راشي وسيدهامشا."
  ],
  "vedic-d27-bhamsha": [
    "تُقسم درجات الأبراج إلى سبعة وعشرين جزءًا للبرج الواحد، وتُحسب خريطة القوة بإسناد كل موضع إلى الجزء المناسب.",
    "تفيد من يريد متابعة قراءة القوة والتحمّل. اقرأها إلى جانب راشي وابدأ بمقارنة أحد الكواكب البارزة في الخريطتين."
  ],
  "vedic-d30-trimshamsha": [
    "تُسند الدرجة إلى قطاع من قطاعات تريمشامشا وفق قاعدة التقسيم التي تستخدمها الأداة. لا تُقرأ من رقم D30 وحده.",
    "لمن يعرف خريطته الأساسية ويريد تفصيلًا عن التحديات المتكررة. قارِن موضع الكوكب في راشي وتريمشامشا قبل بناء القراءة."
  ],
  "vedic-d40-khavedamsha": [
    "يُقسّم البرج إلى أربعين جزءًا دقيقًا وتُسند إليه الدرجات النجمية وفق قاعدة خافيدامشا.",
    "لمن بدأ بالفعل بقراءة راشي ويريد فحص أي مواضع التيسير أو التعقيد تبرز. استخدم وقت ميلاد دقيقًا قبل المقارنة."
  ],
  "vedic-d45-akshavedamsha": [
    "تُحدّد خريطة أكشافيدامشا موضع الكوكب عبر الجزء الناتج من تقسيم كل برج إلى خمسة وأربعين قسمًا.",
    "اخترها لقراءة إضافية عن الاختيارات واتساقها بعد قراءة راشي. دقة ساعة الميلاد أهم هنا من الاكتفاء بمعرفة يوم الميلاد."
  ],
  "vedic-d60-shashtiamsha": [
    "تُقسّم كل 30 درجة في البرج إلى ستين جزءًا؛ طول كل جزء نصف درجة. من هذه الأجزاء تُحسب مواضع شاشتيامشا.",
    "للقارئ الذي يعرف راشي ووقت ميلاده بدقة ويريد قراءة الأنماط العميقة. ابدأ بمقارنة موضع فلكي محدد، لأن التقسيم الدقيق حساس لتغيّر الدرجات."
  ],
  "vedic-moon-chart": [
    "يصبح برج القمر البيت الأول، ثم تُرتّب البيوت التالية على ترتيب الأبراج. لا تعيد الأداة حساب مواقع الكواكب في الأبراج.",
    "جرّبها إذا كنت تريد أن ترى منطلق قراءة القمر بجانب خريطة الطالع. قارن رقم البيت الذي يقع فيه كوكب واحد عند تغيير منطلق القراءة."
  ],
  "vedic-sun-chart": [
    "تجعل الأداة برج الشمس نقطة بدء البيوت ثم تعيد ترتيبها؛ تبقى درجات الكواكب وأبراجها كما في بيانات الميلاد.",
    "مناسبة إذا كنت تتعمق في موضوعات الحضور والإرادة. قارِن بيت الكوكب من الشمس ببيته من الطالع لمعرفة أين تغيّرت زاوية القراءة."
  ],
  "vedic-nakshatra": [
    "نحدّد طول القمر النجمي عند الميلاد ونقيس في أي منزل من 27 يقع. وينقسم كل منزل إلى أربعة أرباع يُسمّى الواحد منها بادا.",
    "ابدأ بها إذا كنت ترغب في دلالة القمر بتفصيل أدق من البرج وحده، أو تريد معرفة من أين يبدأ حساب داشا فيمشوتاري."
  ],
  "vedic-dasha": [
    "يُحدد منزل القمر عند الميلاد أول كوكب في دورة فيمشوتاري. ويحدد موقع القمر داخل المنزل مقدار ما تبقّى من الفترة الأولى قبل متابعة ترتيب الفترات.",
    "اخترها إذا كان سؤالك عن توقيت مرحلة. ابدأ بالفترة الكبرى والفترة الصغرى الواقعتين في التاريخ الذي تريده، ثم قارنهما بمواضع حاكميهما في راشي."
  ],
  "vedic-pratyantar": [
    "تُقسَّم الفترة الصغرى إلى فترات أدق وفق ترتيب كواكب فيمشوتاري ونِسب مددها. هذه هي الطبقة الثالثة بعد الكبرى والصغرى.",
    "مناسبة بعد أن تعرف داشا الكبرى والصغرى وتريد تضييق نافذة زمنية. اقرأ الفترة الدقيقة داخل سياق الفترتين اللتين تحتويانها."
  ],
  "vedic-shadbala": [
    "تُجمع درجات ست فئات من القوة للكوكب: الموضع والاتجاه والزمن والحركة والطبيعة والنظرة. تعرض الأداة المجموع والفئات التي كوّنته.",
    "لمن يريد مقارنة قوة كوكب بين عدة مقاييس. افحص البنود منفردة؛ قد يتفوّق كوكب في قوة الموضع ولا يتفوّق في قوة الاتجاه."
  ],
  "vedic-ashtakavarga": [
    "تُحسب مساهمات الكواكب في كل برج طبقًا لقواعد الأشتاكافارغا، ثم تُجمع درجات الجداول الفردية في جدول عام.",
    "مناسبة لمن يريد معرفة توزيع الدعم الرقمي على الأبراج. استخدم المجموع للفرز، ثم افتح جدول كوكب معيّن لمعرفة مصدر الفرق."
  ],
  "vedic-sade-sati": [
    "تتتبّع الأداة عبور زحل في البرج السابق لبرج قمر الميلاد ثم في برج القمر ثم في البرج التالي. كل برج يمثّل مرحلة من ساتي ساتي.",
    "لمن يعرف برج قمره الفيدي ويريد تحديد بداية كل مرحلة ونهايتها. اقرأ حدود المراحل بدل التعامل مع السنوات كلها كفترة واحدة."
  ],
  "vedic-varshaphala": [
    "تُرسم الخريطة للحظة عودة الشمس إلى موضعها النجمي في سنة الاختيار. تُستخرج منها عناصر القراءة السنوية الفيدية مثل المونثا وطالع السنة.",
    "اخترها لقراءة سنة بعينها بالمنهج الفيدي. ابدأ بطالع السنة والمونثا ثم قارن موضعهما بما تعرفه عن خريطة الميلاد."
  ]
};
  const writtenDetails=new WeakMap();
  function extendPrecalcGuide(guide,key){
    const copy=PRECALC_DETAILS[key];
    if(!guide||!copy||writtenDetails.get(guide)===key)return;
    qs(guide,':scope > .aqpg-details')?.remove();
    const parts=el('div','aqpg-details');
    const line=(head,body)=>{
      const p=el('p','aqpg-detail');
      p.append(el('strong','aqpg-detail-title',head),document.createTextNode(' '+body));
      return p;
    };
    parts.append(line('كيف تُحسب؟',copy[0]),line('لِمَن تناسب، ومن أين تبدأ؟',copy[1]));
    const opening=qs(guide,':scope > p');
    if(opening)opening.after(parts);
    else guide.append(parts);
    writtenDetails.set(guide,key);
  }
  function syncPrecalc(c,form,out,sec) {
    if(!c||!form||!sec){hideGuide(activeGuide);return;}
    const key=guideKey(c,sec), info=PRECALC_GUIDES[key];
    // The four already-approved guides are independent of the shared card.
    // Expand their existing guide rather than duplicating it.
    const existing = (Object.hasOwn(defaultGuides,c.out)&&/^(mresult|mxk-result|mxc-result)$/.test(c.out)&&qs(sec,'.mx-route-guide'))
      || (c.out==='result'&&qs(sec,'.nr-guide'));
    if(!key||!info||existing){
      hideGuide(activeGuide);if(nativeIntro&&nativeEntry)hideGuide(nativeIntro);
      if(existing&&shown(form)&&!shown(out))extendPrecalcGuide(existing,key);
      return;
    }
    if(nativeIntro&&nativeEntry&&!nativeIntro.hasAttribute('data-aqpg'))nativeIntro.dataset.aqpg=guidePath;
    const useNative=nativeIntro&&nativeEntry&&key===guidePath;
    if(!useNative&&nativeIntro&&nativeEntry)hideGuide(nativeIntro);
    const show=!!shown(form)&&(!shown(out)||out.hidden);
    if(!show){hideGuide(activeGuide);if(useNative)hideGuide(nativeIntro);return;}
    if(activeGuide&&activeKey!==key)hideGuide(activeGuide);
    let next;
    if(useNative){next=nativeIntro;next.classList.add('aqpg-guide');collapsibleGuideExamples(next);}
    else if(generatedGuide?.dataset.aqpg===key){next=generatedGuide;}
    else{
      generatedGuide?.remove();next=generatedGuide=makeGuide(key,info);
    }
    extendPrecalcGuide(next,key);
    if(next.parentElement!==sec)sec.append(next);
    activeGuide=next;activeKey=key;
    if(next.hidden)next.hidden=false;
  }

  // Some older route layers force the original UI visible with !important.
  // Override only the duplicate nodes, leaving their native export handlers
  // callable and keeping enough state to restore their original inline style.
  const legacyDisplay=new WeakMap();
  function suppressLegacy(n,c){
    n.setAttribute('data-aqrb-legacy','');
    // Inline important wins over older per-tool !important skins. Restore the exact display value on returning to the form.
    if(!legacyDisplay.has(n))legacyDisplay.set(n,[n.style.display,n.style.getPropertyPriority('display')]);
    if(n.style.display!=='none'||n.style.getPropertyPriority('display')!=='important')n.style.setProperty('display','none','important');
  }
  function restoreLegacy(n){
    n.removeAttribute('data-aqrb-legacy');
    const old=legacyDisplay.get(n);
    if(!old)return;
    n.style.setProperty('display',old[0],old[1]);legacyDisplay.delete(n);
  }
  function syncIndependentReportProfiles(){
    // These two paid-reading products have their own controls and delivery
    // flows. Only make their existing result header/data legible; never
    // call reveal(), exportCard() or install a second payment/report handler.
    const tail=by('kt-result'),banner=qs(tail,'.kt-banner');
    if(shown(tail)&&banner&&!banner.hasAttribute('data-aqrb-report-profile')){
      banner.setAttribute('data-aqrb-report-profile','');
      const heading=qs(banner,'.kt-bk'),name=qs(banner,'.kt-bn'),numbers=qs(banner,'.b3-kt-tri');
      if(heading){heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');}
      if(name&&numbers){
        const facts=el('dl','aqrb-report-facts');
        const nr=el('div'),nameValue=el('dd');name.textContent=val('kt-name',true)||'بدون اسم';nameValue.append(name);nr.append(el('dt','','الاسم'),nameValue);
        const dr=el('div'),dateValue=el('dd'),birth=el('bdi','',date('kt-date').split('-').reverse().join('-')||'—');birth.dir='ltr';dateValue.append(birth);dr.append(el('dt','','تاريخ الميلاد'),dateValue);
        facts.append(nr,dr);numbers.before(facts);
      }
    }
    const year=by('y27-result'),yearBanner=qs(year,'.y27-banner');
    if(shown(year)&&yearBanner&&!yearBanner.hasAttribute('data-aqrb-report-profile')){
      yearBanner.setAttribute('data-aqrb-report-profile','');
      const labels=['تاريخ الميلاد','مكان الميلاد','وقت الميلاد'];
      qa(yearBanner,'.y27b-m > span').forEach((n,i)=>{if(labels[i]){n.dataset.aqrbReportLabel=labels[i];n.setAttribute('aria-label',labels[i]+': '+text(n));}});
    }
  }
  function sync(){
    syncFormUI();
    syncIndependentReportProfiles();
    const c=lookup();
    for(const pending of qa(document,'[data-aq-num-pending]')){
      if(pending.id!==c?.out&&pending.hidden){finishNumPaint(pending,pending.closest('section.sec,section[data-matrix-flow]')||pending.closest('section'));pending.removeAttribute('data-aq-num-ready')}
    }
    for(const card of qa(document,'.aq-result-banner[data-aqrb]')){
      if(card.dataset.aqrb!==c?.out||!shown(by(c.out)))card.remove();
    }
    if(!c){syncHero();syncPrecalc();return;}
    const out=by(c.out),f=by(c.form),sec=(out||f)?.closest('section.sec, section[data-matrix-flow]')||out?.closest('section');
    syncHero(c,f,out,sec);
    syncPrecalc(c,f,out,sec);
    if(compactNumerology(c))warmNumFonts();
    if(!out||!f||!sec)return;
    if(!out.hasAttribute('data-aqrb-result'))out.setAttribute('data-aqrb-result','');
    if(c.out==='eam-result'&&!by('eam-b-name')){
      const date=by('eam-b-date'),label=el('label','field');label.append(el('span','','الاسم (اختياري)'));
      const input=el('input');input.id='eam-b-name';input.type='text';input.maxLength=60;input.autocomplete='off';label.append(input);
      const anchor=date?.closest('.field');if(anchor&&f.contains(anchor))anchor.before(label);
    }
    const mount=views.get(out);
    const partialOnly=c.out==='result'&&!!qs(out,'.pd-root')&&!qs(out,c.graphic);
    if(out.hasAttribute('data-aq-num-resetting')&&!out.hidden)out.hidden=true;
    if(out.hasAttribute('data-aq-num-resetting')||partialOnly||!shown(out)||!qs(out,'h2,h3,svg,.sj-board,.aqm-dash,.nd-root')){
      mount?.card.remove();views.delete(out);
      for(const n of qa(sec,'[data-aqrb-legacy]'))restoreLegacy(n);
      return;
    }
    if(c.out==='eam-result'&&sec.dataset.eamPage==='sidereal'){
      const target=vedicChoice.get(f)||nativeVedic();
      if(publicVedic(target)&&!out.__show) {
        // The birth engine initially produces its base chart. Wait for the
        // Vedic route controller to mount the requested division.
        mount?.card.remove();return;
      }
      if(out.__show&&!vedicMounted.has(out)){
        vedicMounted.add(out);vedicChoice.delete(f);
        if(publicVedic(target)&&out.dataset.vh!==target)out.__show(target);
      }
      if(out.dataset.vh==='expert'){mount?.card.remove();views.delete(out);return;}
    }
    if(compactNumerology(c)&&!out.hasAttribute('data-aq-num-ready')&&!numPaint.has(out))beginNumPaint(out,sec);
    if(isMatrix(c)){prepareMatrixReadings(out);if(c.out==='mresult')window.AqMatrixWorkspace?.prepare(out);}
    if(isLifePath(c))prepareLifeReadings(out);
    const model=data(c,out,sec,f),key=JSON.stringify(model);
    let card=mount?.card;
    if(!card?.isConnected||mount.key!==key||(isMatrix(c)&&matrixMap(out)&&!matrixMap(out).hasAttribute('data-aqrb-matrix-flat'))){
      card?.remove();card=build(c,f,out,sec,model);out.before(card);views.set(out,{key,card});
      // The native calculator scrolls to its result before the adapter inserts
      // the summary. Reveal the new heading once, not on later reading changes.
      if(!mount&&card.classList.contains('aqrb-unified-compact'))requestAnimationFrame(()=>{
        if(card.isConnected&&shown(out)&&views.get(out)?.card===card)card.scrollIntoView({block:'start',behavior:'instant'});
      });
    }
    for(const x of qa(sec,c.legacy)){
      // Existing controls retain their handlers for the legacy form and native image export.
      if(x!==card&&!x.contains(card))suppressLegacy(x,c);
    }
    if(compactNumerology(c)&&out.hasAttribute('data-aq-num-pending')&&numResultReady(c,out,card))finishNumPaint(out,sec);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;sync()})}}
  new MutationObserver(list=>{
    if(list.some(x=>!x.target.closest?.('[data-aqrb]'))){
      for(const x of list){if(x.type==='attributes'&&x.target.hasAttribute?.('data-aq-num-resetting')&&!x.target.hidden)x.target.hidden=true;}
      if(list.some(x=>x.target.closest?.('#lifepath-compat'))&&by('cpm-modes'))syncLifeRelation();
      schedule();
    }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-vh','data-eam-page']});
  window.addEventListener('hashchange',schedule);
  window.addEventListener('aqeeq:chart-rendered',schedule);
  schedule();
})();
