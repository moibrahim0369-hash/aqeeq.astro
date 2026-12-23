/* Public Life Path reading layer. Replaces only the existing inline sample
   with section-specific authored prose; retains original calculator state,
   native result numbers, routes, chart downloads, and accordion controls. */
(function(root){
  'use strict';
  const plan=root.AqLifeEditorialPlan;if(!plan)return;
  const doc=root.document,selector='#lpresult,#syn-result',states=new WeakMap(),shards=new Map();
  const q=(n,s)=>n?.querySelector(s),qa=(n,s)=>n?[...n.querySelectorAll(s)]:[];
  const node=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
  const version='life-path-editorial-v1';
  function shardKey(key){const parts=String(key).split('/');return parts[0]==='individual'?parts.slice(0,2).join('/'):parts[0]==='compat'?parts.slice(0,3).join('/'):'';}
  function load(key){
    const shard=shardKey(key);if(!shard||!/^[a-z0-9_/-]+$/.test(shard))return Promise.reject(new Error('invalid reading key'));
    if(!shards.has(shard))shards.set(shard,fetch('/assets/data/life-path-editorial/v1/'+shard+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('reading data unavailable');return r.json()}).then(data=>{if(data.version!==version||!data.records)throw new Error('reading version mismatch');return data.records}).catch(e=>{shards.delete(shard);throw e}));
    return shards.get(shard).then(data=>{const r=data[key];if(!r||!r.title||!Array.isArray(r.blocks)||!r.blocks.length||!Array.isArray(r.questions))throw new Error('missing authored reading: '+key);return r});
  }
  function wrapper(area){const w=node('div','aq-life-public-content');area.replaceChildren(w);return w}
  function appendReading(parent,record,reading){
    const card=node('section','aq-life-reading-block');
    if(record.label){const label=node('p','aq-life-reading-label',record.label);if(record.value!=null)label.append(node('b','aq-life-reading-number',String(record.value)));card.append(label)}
    card.append(node('h4','aqm-slot-title',reading.title));
    for(const block of reading.blocks){const s=node('section','aq-life-reading-part');if(block.heading)s.append(node('h5','aqm-g-h2',block.heading));for(const v of block.paragraphs||[]){if(typeof v==='string'&&v.trim())s.append(node('p','aqm-g-p',v))}card.append(s)}
    if(reading.questions.length){const box=node('section','aq-life-reading-questions');box.append(node('h5','aqm-g-h2','أسئلة تكشف النمط'));const ul=node('ul','aq-life-question-list');for(const question of reading.questions)if(typeof question==='string'&&question.trim())ul.append(node('li','aqm-g-li',question));box.append(ul);card.append(box)}
    parent.append(card);
  }
  // Restore native long-form prose within the new reading card. The older
  // markup remains hidden; only text from the selected native reading enters.
  const legacyData=new Map(),legacyLoads=new Map();
  const legacyKinds=new Set(['core','mirror','blockers','love','money','practice','childhood','light','body','comparison','transformation','pinnacle','challenge','karmic_debt','birthday','maturity','personal_year']);
  let nativeNameData=null,compatOmittedData=null,compatOmittedLoad=null;
  function fetchLegacy(p){
    const kinds=new Set(p.records.filter(r=>r.key.startsWith('individual/')).map(r=>r.key.split('/')[1]).filter(k=>legacyKinds.has(k)));
    for(const kind of kinds)if(!legacyLoads.has(kind)){
      legacyLoads.set(kind,fetch('/assets/data/life-path-editorial/v1/legacy-detail/'+kind+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('legacy detail unavailable');return r.json()}).then(d=>{if(d.version!=='life-path-legacy-v1'||!d.records)throw Error('legacy version mismatch');for(const [k,v] of Object.entries(d.records))legacyData.set(k,v)}).catch(()=>{legacyLoads.delete(kind)}));
    }
    const requests=[...kinds].map(k=>legacyLoads.get(k));
    if(p.records.some(r=>r.key.startsWith('compat/'))){
      if(!compatOmittedLoad)compatOmittedLoad=fetch('/assets/data/life-path-editorial/v1/legacy-detail/compat-omitted.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('supplement unavailable');return r.json()}).then(d=>{if(d.version==='life-path-legacy-compat-v1')compatOmittedData=d.records}).catch(()=>{compatOmittedLoad=null});
      requests.push(compatOmittedLoad);
    }
    if(p.records.some(r=>/^individual\/(?:name_|personal_|maturity\/)/.test(r.key))&&root.AqeqNameReadings?.loadData){requests.push(root.AqeqNameReadings.loadData().then(data=>{nativeNameData=data}).catch(()=>{}))}
    return Promise.all(requests);
  }
  const cleanLegacy=(s)=>String(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim()
    .replace(/^\(لمن مجموع تاريخ ميلاده الكامل[^)]*\)\s*/,'')
    .replace(/^لو (?:كان )?مسار حياتك (?:هو )?الرقم\s*\(?\d+\)?[،,:]?\s*(?:فاعرف إنك\s*)?/,'')
    .replace(/^في مسار الحياة رقم\s*\(?\d+\)?[،,:]?\s*/,'')
    .replace(/انتحار بطيء/g,'استنزاف شديد')
    .replace(/القلق المرضي/g,'القلق الشديد');
  const written=(s)=>cleanLegacy(s).replace(/^الروشتة\s*:?/,'خطوات عملية:');
  const legacyHeading=(s)=>written(s)
    .replace(/^ليه ممكن تفضلوا مع بعض؟$/,'ما الذي يدعم استمرار العلاقة؟')
    .replace(/^إيه اللي الطرف الآخر يقدر (يقدمه|يعمله)؟$/,'كيف يستطيع الطرف الآخر المساندة؟')
    .replace(/^الجملة المشتركة اللي تفتح باب الإصلاح$/,'العبارة المشتركة التي تفتح باب الإصلاح')
    .replace(/^اللي بيفرق مع /,'ما يصنع الفرق لدى ');
  function extract(el,heading){
    if(!el)return [];
    let blocks=[],current={heading:heading||'',paragraphs:[]};
    const flush=()=>{if(current.paragraphs.length)blocks.push(current)};
    function add(s){s=written(s);if(s&&!/^\(لمن مجموع تاريخ ميلاده/.test(s)&&!current.paragraphs.includes(s))current.paragraphs.push(s)}
    function visit(e){
      if(e.nodeType===3){if(e.textContent.trim())add(e.textContent);return}
      if(e.nodeType!==1||e.matches('button,script,style,svg,summary,header,.aqeq-extra-card-head,.aqeq-card-index,.aqeq-name-kicker,.aqeq-pc-card-head,.aqeq-pc-period,[aria-hidden="true"]'))return;
      if(e.matches('h2,h3,h4,h5,h6,.lpm-h')){const h=legacyHeading(e.textContent);if(h){flush();current={heading:h,paragraphs:[]}}return}
      if(e.matches('p,li,blockquote,td,th')){add(e.textContent);return}
      if(e.matches('ul,ol')){for(const c of e.children)visit(c);return}
      if(e.matches('table')){for(const tr of e.querySelectorAll('tr'))add([...tr.cells].map(c=>written(c.textContent)).filter(Boolean).join(' · '));return}
      if(e.children.length===0){add(e.textContent);return}
      for(const c of e.childNodes)visit(c);
    }
    for(const c of el.childNodes)visit(c);flush();return blocks;
  }
  const bSelectors={core:0,light:1,blockers:2,body:3,comparison:4,transformation:5};
  const mSelectors={core:0,mirror:1,blockers:2,love:3,money:4,practice:5,childhood:6};
  const extraSelectors={personal_year:'.aqeq-personal-year:not(.aqeq-personal-month):not(.aqeq-personal-day)',personal_month:'.aqeq-personal-month',personal_day:'.aqeq-personal-day',birthday:'.aqeq-extra-birthday',maturity:'.aqeq-extra-maturity'};
  const groupFor=t=>/رغبة/.test(t)?'name_soul_urge':/الشخصية/.test(t)?'name_personality':/التعبير|القدر/.test(t)?'name_expression':'';
  function recordLegacy(out,record){
    const [,kind,value]=record.key.split('/'),v=Number(value),curated=nativeNameData?.life_legacy_fusha?.[record.key]||legacyData.get(record.key);let blocks=[],questions=[];
    if(curated){blocks.push(...curated.blocks);questions.push(...(curated.questions||[]))}
    // The blueprint adds distinct short sections not included in the
    // seven long source chapters, so do not hide them when curated exists.
    if(kind in mSelectors&&!curated){
      const e=qa(out,'.panel .lp-sections > details')[mSelectors[kind]];
      blocks.push(...extract(q(e,'.lp-sec-body,.lpa-body')));
    }
    if(curated?.blueprintBlocks){blocks.push(...curated.blueprintBlocks)}else if(kind in bSelectors){
      const e=qa(out,'.aq-lp-blueprint-summary details')[bSelectors[kind]];
      blocks.push(...extract(q(e,'.lp-sec-body,.lpa-body')||e));
    }
    if(kind.startsWith('name_')&&!curated){
      const g=qa(out,'.aqeq-name-group').find(el=>groupFor(q(el,'h4')?.textContent||'')===kind&&plan.num(q(el,'.aqeq-name-number')?.textContent)===v);
      for(const c of qa(g,'.aqeq-reading-card'))blocks.push(...extract(q(c,'.aqeq-reading-content'),written(q(c,'h5')?.textContent)));
      if(!blocks.length){const key={name_soul_urge:'soul_urge',name_personality:'personality',name_expression:'expression'}[kind];const entry=nativeNameData?.groups?.[key]?.numbers?.[String(v)];for(const c of entry?.cards||[]){const paras=String(c.content||'').split(/\n{2,}/).map(written).filter(Boolean);if(paras.length)blocks.push({heading:written(c.title),paragraphs:paras})}}
    }
    if(kind in extraSelectors&&!curated){
      const el=q(out,extraSelectors[kind]);
      if(plan.num(q(el,'.aqeq-extra-number')?.textContent)===v)blocks.push(...extract(el));
      if(!blocks.length){const group={personal_year:'personal_years',personal_month:'personal_months',personal_day:'personal_days',maturity:'maturity_extra'}[kind];const entry=nativeNameData?.[group]?.numbers?.[String(v)];for(const part of entry?.sections||[]){const paras=String(part.content||'').split(/\n{2,}/).map(written).filter(Boolean);if(paras.length)blocks.push({heading:written(part.title),paragraphs:paras})}}
    }
    if(!curated&&['pinnacle','challenge','karmic_debt'].includes(kind)){
      const n=root.AqeqPinnaclesChallenges;
      const getter={pinnacle:'getPinnacleReading',challenge:'getChallengeReading',karmic_debt:'getKarmicDebtReading'}[kind];
      const r=n?.[getter]?.(v);
      const titles={essence:'المعنى الجوهري',energy:'طاقة القمة والفرص',psyche:'النبض النفسي والعاطفي',invest:'طريقة الاستثمار والعمل',shadow:'الظل الطاقي',light:'قطب النور',reallife:'في حياتك اليومية',root:'جذر التحدي',lesson:'الدرس النفسي والروحي',skills:'المهارات التي تحتاج إلى بناء',practice:'خطوات تجاوز التحدي',origin:'أصل الدرس الكرمي',pattern:'نمط التكرار',release:'مسار التحرر'};
      if(r){for(const [k,h] of Object.entries(titles))if(r[k])blocks.push({heading:h,paragraphs:[written(r[k])]});if(r.reflection)questions.push(written(r.reflection));}
    }
    return {blocks,questions};
  }
  function collectLegacy(out,item,p){
    if(out.id==='syn-result'){
      const rows=p.records.map((r,index)=>({index,blocks:index===0?extract(qa(out,'.cpt-src')[Number(item.dataset.aqLifeKey)]):[],questions:[]}));
      const mode=out.dataset.rel==='romantic'?'love':out.dataset.rel;
      const add=(index,key)=>{const d=compatOmittedData?.[key],r=rows[index];if(d&&r){r.blocks.push(...d.blocks);r.questions.push(...(d.questions||[]));}};
      const family=n=>n===9?'universal':[1,5,7].includes(n)?'mental':[2,3,6].includes(n)?'emotional':[4,8].includes(n)?'practical':null;
      if(['personA','personB','person'].includes(p.section)){
        p.records.forEach((r,i)=>{const n=r.value;add(i,'legacy/compat/hook/'+mode+'/'+n);add(i,'legacy/compat/path/'+n)});
      }
      if(p.section==='core'){
        const a=family(plan.base(Number(out.dataset.p1))),b=family(plan.base(Number(out.dataset.p2))),order={mental:1,emotional:2,practical:3};
        if(a&&b){const k=a==='universal'||b==='universal'?'universal':[a,b].sort((x,y)=>order[x]-order[y]).join('_');const i=p.records.findIndex(r=>r.key.includes('/core/'));if(i>=0)add(i,'legacy/compat/family_chemistry/'+k)}
      }
      if(p.section==='karmic'){const keys={13:'13_4',14:'14_5',16:'16_7',19:'19_1'};p.records.forEach((r,i)=>{if(keys[r.value])add(i,'legacy/compat/karmic_omitted/'+keys[r.value])})}
      return rows;
    }
    const rows=p.records.map((r,index)=>({index,...recordLegacy(out,r)}));
    if(p.section==='reflection'){
      const a=extract(q(out,'.lpj-bottom .lpj-reflect'));
      if(rows.length)rows[0].blocks.push(...a);
    }
    return rows;
  }
  function applyLegacy(out,item,p,token){
    if(!token.done||!token.w.isConnected)return;
    const rows=collectLegacy(out,item,p),signature=JSON.stringify(rows);
    if(signature===token.legacySignature)return;token.legacySignature=signature;
    const cards=qa(token.w,':scope > .aq-life-reading-block');
    for(const card of cards)q(card,':scope > .aq-life-legacy-detail')?.remove();
    for(const r of rows){
      const parent=cards[r.index];if(!parent||(!r.blocks.length&&!r.questions.length))continue;
      const detail=node('section','aq-life-legacy-detail');
      detail.append(node('h5','aqm-g-h2','أبعاد أعمق للقراءة'));
      const seen=new Set(qa(parent,'p,li').map(x=>written(x.textContent)));
      for(const b of r.blocks){
        const s=node('section','aq-life-reading-part');let count=0;
        if(b.heading)s.append(node('h5','aqm-g-h2',legacyHeading(b.heading)));
        for(const v of b.paragraphs||[]){const t=written(v);if(!t||seen.has(t))continue;seen.add(t);s.append(node('p','aqm-g-p',t));count++}
        if(count)detail.append(s);
      }
      const qs=(r.questions||[]).filter(t=>t&&!seen.has(written(t)));
      if(qs.length){const s=node('section','aq-life-reading-questions');s.append(node('h5','aqm-g-h2','أسئلة للتأمل'));const ul=node('ul','aq-life-question-list');for(const t of qs)ul.append(node('li','aqm-g-li',written(t)));s.append(ul);detail.append(s)}
      if(detail.children.length>1)parent.append(detail);
    }
  }

  function paint(item,area,p,signature){
    const w=wrapper(area),token={signature,w,done:false};states.set(item,token);
    w.setAttribute('aria-busy','true');w.append(node('p','aq-life-reading-loading','جاري تحميل القراءة…'));
    const valid=()=>item.isConnected&&states.get(item)===token&&w.isConnected&&item.classList.contains('open');
    Promise.all([Promise.all(p.records.map(r=>load(r.key))),fetchLegacy(p)]).then(([readings])=>{
      if(!valid())return;
      w.replaceChildren();token.done=true;w.setAttribute('aria-busy','false');
      for(let i=0;i<readings.length;i++)appendReading(w,p.records[i],readings[i]);
      const out=item.closest(selector);if(out)applyLegacy(out,item,p,token)
      for(const notice of p.notices||[])w.append(node('p','aq-life-reading-notice',notice));
      if(!w.children.length)w.append(node('p','aq-life-reading-notice','لا توجد قيمة محسوبة لهذا الموضع في خريطتك.'));
    }).catch(()=>{
      if(!valid())return;token.done=true;w.replaceChildren(node('p','aq-life-reading-notice','تعذّر تحميل هذه القراءة. يمكنك إعادة المحاولة.'));
      w.setAttribute('aria-busy','false');const b=node('button','aqm-inline-close aq-life-retry','إعادة المحاولة');b.type='button';b.addEventListener('click',()=>paint(item,area,p,signature),{once:true});w.append(b);
    });
  }
  function scan(out){
    if(!out||out.hidden)return;
    const list=q(out,'[data-aq-life-inline]');if(!list)return;
    const hint=q(list,'.lpg-hint span,.aqm-inline-hint');const wording=out.id==='lpresult'?'اضغط على أي قسم لقراءة تفسير مسار حياتك.':'اضغط على أي قسم لقراءة تفسير توافق مساريكما.';
    if(hint&&hint.textContent!==wording)hint.textContent=wording;
    for(const item of qa(list,'.aqm-acc-item[data-aq-life-key]')){
      const title=q(item,'.aqm-acc-title');if(!title)continue;
      if(!item.hasAttribute('data-aq-life-native-title'))item.setAttribute('data-aq-life-native-title',title.textContent.trim());
      const p=plan.collect(out,item);if(!p)continue;
      if(title.textContent!==p.title)title.textContent=p.title;
      if(out.id==='syn-result'){
        const captions={attraction:'بداية التقارب من منظور كل طرف',dynamics:'الدوافع والاحتياجات المتبادلة',clash:'المحفزات التي تثير الخلاف',fix:'خطوات صغيرة تعزز التفاهم',master:'إمكانات الأرقام الرئيسية داخل العلاقة',karmic:'أنماط متكررة وطرق التعامل معها'};
        const caption=q(item,'.aqm-acc-subtitle');if(caption&&captions[p.section]&&caption.textContent!==captions[p.section])caption.textContent=captions[p.section];
      }
      if(!item.classList.contains('open')){if(!states.get(item)?.done)states.delete(item);continue;}
      const area=q(item,'.aqm-life-sample');if(!area)continue;
      const signature=JSON.stringify([p.section,p.records,p.notices,p.title]);const prior=states.get(item);
      if(prior?.signature===signature&&prior.w.isConnected&&area.contains(prior.w)){if(prior.done)applyLegacy(out,item,p,prior);continue;}
      paint(item,area,p,signature);
    }
  }
  function init(){
    if(!/\/life-path(?:-compatibility)?\/?$/.test(root.location.pathname))return;
    doc.documentElement.setAttribute('data-aq-life-editorial','');
    // Keep every guide in static HTML for indexing; place the selected
    // relationship mode first within the three guide sections.
    const arrangeGuide=()=>{const guide=q(doc,'.aq-life-compat-new-guide'),mode=q(doc,'#syn-type')?.value,sections=qa(guide,'[data-life-guide-mode]');const choice=sections.find(x=>x.dataset.lifeGuideMode===mode);if(choice&&choice!==sections[0])sections[0].before(choice);};
    arrangeGuide();doc.addEventListener('change',e=>{if(e.target?.id==='syn-type')arrangeGuide()});
    for(const out of qa(doc,selector)){
      let pending=false;
      const run=()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;scan(out)})};
      const observer=new MutationObserver(run);observer.observe(out,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','data-aq-life-key']});
      run();
    }
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
