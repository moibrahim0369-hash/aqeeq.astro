/* Public Life Path reading layer. Replaces only the existing inline sample
   with section-specific authored prose; retains original calculator state,
   native result numbers, routes, chart downloads, and accordion controls. */
(function(root){
  'use strict';
  const plan=root.AqLifeEditorialPlan;if(!plan)return;
  const groupedLists=new WeakMap();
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
    if(p.section==='reflection'||p.section==='main'){
      const a=extract(q(out,'.lpj-bottom .lpj-reflect'),p.section==='main'?'سؤال للتأمل في مرحلتك الحالية':undefined);
      if(rows.length)rows[p.section==='main'?rows.length-1:0].blocks.push(...a);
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

  // The seven original, complete Egyptian chapters already exist as approved
  // public per-number shards. Load only the calculated number, and only when
  // its single comprehensive accordion is opened. Never touch compatibility,
  // calculations, profile data, or the existing authored and legacy readings.
  const egyptianPaths=new Set([1,2,3,4,5,6,7,8,9,11,22,33]);
  const egyptianChapters=['core','love','money','body','karma','spirit','growth'];
  const egyptianCache=new Map();
  function loadEgyptian(n){
    if(!egyptianPaths.has(n))return Promise.reject(Error('invalid life path'));
    if(!egyptianCache.has(n)){
      const version='numerology-studio-direct-v2';
      egyptianCache.set(n,fetch('/numerology-studio/readings/'+n+'.json',{credentials:'same-origin'}).then(r=>{
        if(!r.ok)throw Error('Egyptian reading unavailable');return r.json();
      }).then(data=>{
        if(!Array.isArray(data.records)||data.records.length!==egyptianChapters.length)throw Error('Egyptian reading incomplete');
        return egyptianChapters.map(chapter=>{
          const key='individual/studio-direct/'+n+'/'+chapter;
          const matches=data.records.filter(r=>r.reading_key===key),r=matches[0],x=r?.payload;
          if(matches.length!==1||r.source_version!==version||x?.schemaVersion!==1||x.locale!=='ar-EG'||x.status!=='approved'||x.readingKey!==key||x.sourceVersion!==version||typeof x.title!=='string'||!Array.isArray(x.blocks)||x.blocks.length<3||!x.blocks.every(b=>typeof b.heading==='string'&&Array.isArray(b.paragraphs)&&b.paragraphs.every(t=>typeof t==='string'&&t.trim()))||!Array.isArray(x.questions)||!x.questions.every(t=>typeof t==='string'))throw Error('invalid Egyptian chapter '+key);
          return {chapter,...x};
        });
      }).catch(e=>{egyptianCache.delete(n);throw e}));
    }
    return egyptianCache.get(n);
  }
  function attachEgyptian(item,p,token){
    if(p.section!=='main'||item.closest(selector)?.id!=='lpresult')return;
    const out=item.closest(selector),n=plan.num(q(out,'.numbadge')?.textContent);
    if(!egyptianPaths.has(n))return;
    const valid=()=>states.get(item)===token&&token.w.isConnected&&plan.num(q(item.closest(selector),'.numbadge')?.textContent)===n;
    const section=node('section','aq-life-eg-reading');section.dataset.lifePathEgyptian=String(n);
    const heading=node('h3','aqm-g-h2','التشريح العميق بالعامية المصرية');heading.tabIndex=-1;heading.style.scrollMarginTop='160px';
    const jump=node('button','aqm-inline-close','التشريح المصري ↓');jump.type='button';
    jump.addEventListener('click',()=>{heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});});
    const note=node('p','aq-life-reading-notice','قراءة تطبيقية لمسار حياتك تساعدك تفهم الأنماط والاختيارات، من غير أحكام ثابتة على حياتك.');
    token.w.prepend(jump);token.w.append(section);
    const render=()=>{
      section.setAttribute('aria-busy','true');section.replaceChildren(heading,note,node('p','aq-life-reading-loading','جاري تحميل التشريح المصري…'));
      loadEgyptian(n).then(chapters=>{
        if(!valid())return;
        section.replaceChildren(heading,note);
        const norm=t=>String(t).replace(/\s+/g,' ').trim();
        const seen=new Set(qa(token.w,'.aq-life-reading-block p:not(.aq-life-reading-label),.aq-life-reading-block li').map(t=>norm(t.textContent)));
        for(const x of chapters){
          const card=node('section','aq-life-reading-part');card.dataset.lifePathEgyptianChapter=x.chapter;
          card.append(node('h4','aqm-slot-title',x.title));
          for(const b of x.blocks){
            const part=node('section','aq-life-reading-part');
            if(b.heading)part.append(node('h5','aqm-g-h2',b.heading));
            let count=0;
            for(const t of b.paragraphs){const k=norm(t);if(!k||seen.has(k))continue;seen.add(k);part.append(node('p','aqm-g-p',t));count++}
            if(count)card.append(part);
          }
          const questions=x.questions.filter(t=>{const k=norm(t);if(!k||seen.has(k))return false;seen.add(k);return true});
          if(questions.length){const box=node('section','aq-life-reading-questions');box.append(node('h5','aqm-g-h2','أسئلة تراجع بيها نفسك'));const ul=node('ul','aq-life-question-list');for(const t of questions)ul.append(node('li','aqm-g-li',t));box.append(ul);card.append(box)}
          section.append(card);
        }
        section.setAttribute('aria-busy','false');
      }).catch(()=>{
        if(!valid())return;
        section.replaceChildren(heading,note,node('p','aq-life-reading-notice','تعذر تحميل التشريح المصري. القراءة الأساسية متاحة بالأعلى.'));
        const retry=node('button','aqm-inline-close','إعادة تحميل التشريح المصري');retry.type='button';retry.addEventListener('click',render,{once:true});section.append(retry);section.setAttribute('aria-busy','false');
      });
    };
    render();
  }

  function paint(item,area,p,signature){
    const w=wrapper(area),token={signature,w,done:false};states.set(item,token);
    w.setAttribute('aria-busy','true');w.append(node('p','aq-life-reading-loading','جاري تحميل القراءة…'));
    const valid=()=>item.isConnected&&states.get(item)===token&&w.isConnected&&item.classList.contains('open');
    Promise.all([Promise.all(p.records.map(r=>load(r.key))),fetchLegacy(p)]).then(([readings])=>{
      if(!valid())return;
      w.replaceChildren();token.done=true;w.setAttribute('aria-busy','false');
      if(item.closest(selector)?.id==='lpresult'&&WHAT[p.section]){const intro=node('aside','aq-life-reading-definition aqm-g-p');intro.dataset.aqLpDefinition=p.section;intro.append(node('strong','','ببساطة: ماذا يعني هذا القسم؟'),node('p','',WHAT[p.section]));
      if(p.section==='name'||p.section==='date-basic'){const jump=node('button','aqm-inline-close',p.section==='name'?'إدخال الاسم اللاتيني والأرقام المكملة ↓':'رقم الموقف وتفاصيل يوم الميلاد ↓');jump.type='button';jump.addEventListener('click',()=>q(item,p.section==='name'?'#aq-lpi-results':'#aq-lpi-date-results')?.scrollIntoView({block:'start'}));intro.append(jump);}w.append(intro);}
      if(p.method)w.append(node('p','aq-life-reading-notice',p.method));
      for(let i=0;i<readings.length;i++)appendReading(w,p.records[i],readings[i]);
      const out=item.closest(selector);if(out)applyLegacy(out,item,p,token)
      for(const notice of p.notices||[])w.append(node('p','aq-life-reading-notice',notice));
      if(!w.children.length)w.append(node('p','aq-life-reading-notice','لا توجد قيمة محسوبة لهذا الموضع في خريطتك.'));
      attachEgyptian(item,p,token);
    }).catch(()=>{
      if(!valid())return;token.done=true;w.replaceChildren(node('p','aq-life-reading-notice','تعذّر تحميل هذه القراءة. يمكنك إعادة المحاولة.'));
      w.setAttribute('aria-busy','false');const b=node('button','aqm-inline-close aq-life-retry','إعادة المحاولة');b.type='button';b.addEventListener('click',()=>paint(item,area,p,signature),{once:true});w.append(b);
    });
  }
  // Canonical individual results only. Group navigation, never regenerate
  // calculation values or shorten any authored/legacy source paragraphs.
  const WHAT={
    main:'مسار الحياة هو الرقم الرئيسي المستخرج من تاريخ ميلادك بالكامل. يصف في هذا المنهج اتجاه الرحلة والدروس التي تستكشفها، لا مهارة منفردة أو مصيرًا ثابتًا. الأعداد المركبة التي تسمى ديونًا في هذه المدرسة (13/4 و14/5 و16/7 و19/1) لا تضيف مسارات جديدة، وتُذكر عند تحققها حسابيًا؛ ليست القيم المفقودة من الاسم.',
    name:'بصمة الاسم مجموعة مؤشرات مستقلة من الاسم الكامل عند الميلاد. رقم التعبير (المصير) هو مجموع الحروف كلها ويُقرأ كطريقة استخدام الإمكانات؛ رغبة الروح من المتحركة وتتناول الدوافع الداخلية؛ الشخصية الظاهرة من الساكنة وتتناول الانطباع الأول. رقم النضج يجمع مسار الحياة والتعبير ويضيف سؤال تكامل الإمكانات مع الخبرة. اسمك المتداول يحسب بصورة ثانوية ولا يغيّر اسم الميلاد. الفيثاغوري يستخدم A–Z؛ القراءة العربية السابقة من جدول عقيق الدوري، لا تحويلًا فيثاغوريًا ولا حساب الجُمّل. أدخل تهجئتك اللاتينية بنفسك أدناه.',
    'date-basic':'رقم يوم الميلاد هو اليوم الأصلي من 1 إلى 31، ويُعرض مسار اختزاله مع الجذر لتأمل موهبة محددة. رقم الموقف (التوجه) من جمع اليوم والشهر إلى جذر مفرد، ويخص طريقة بدء المواقف. كلاهما ثابت من التاريخ فقط، لا من الاسم أو السنة الحالية.',
    'date-personal':'السنة الشخصية تضع موضوعًا للتأمل في السنة التقويمية: يوم الميلاد + شهر الميلاد + أرقام السنة التقويمية الحالية، ثم الاختزال إلى 1–9. الشهر الشخصي = السنة الشخصية + رقم الشهر التقويمي؛ اليوم الشخصي = الشهر الشخصي + يوم الشهر؛ يحتفظ الحساب الحالي بـ 11 و22 في الشهر واليوم. كلمة «الرقم الشخصي» عامة؛ هنا لكل من السنة والشهر واليوم تعريفه المحدد. لا تختلط هذه الدورات مع القمم أو جوهر الاسم.',
    'date-cycles':'دورات الحياة الثلاث أدوار عمرية ممتدة: الأولى من شهر الميلاد، والثانية من يوم الميلاد، والثالثة من سنة الميلاد، وكل قيمة تختزل وفق القاعدة المعتمدة. الأولى من الميلاد إلى بلوغ 36 ناقص الجذر المفرد لمسار الحياة، ثم 27 عامًا للدورة الثانية، والثالثة تستمر لبقية العمر. هذه ثلاث دورات مستقلة، وليست القمم الأربع أو التحديات.',
    'date-grid':'الشبكة العددية تحصي وجود أرقام 1 إلى 9 وتكرارها في تاريخ الميلاد دون الأصفار. تُعرض شبكة فيليبس وشكل لو شو الصيني بوصفهما نظامين هندسيين مستقلين، لا مدرسة واحدة. غياب رقم من تاريخ الميلاد ليس الدرس الكرمي المشتق من حروف الاسم، ولا هو عدد الدين المركب 13 أو 14 أو 16 أو 19 قبل الاختزال؛ ولكل منها طريقة مختلفة.',
    extra:'رقم يوم الميلاد من تاريخ الميلاد وحده، ورقم النضج يجمع مسار الحياة والتعبير. السنة والشهر واليوم الشخصي دورات تقويمية مستقلة.',
    pinnacle:'القمة مرحلة عمرية تصف موضوع الفرص والنمو في ذلك الفصل وفق المدرسة الفيثاغورية الحديثة. الأولى من الميلاد إلى بلوغ 36 ناقص الجذر المفرد للمسار، ثم مرحلتان كل منهما 9 سنوات، والأخيرة تستمر بعدها.',
    challenge:'التحدي رقم مستخرج بالطرح، ويُستخدم لتأمل مهارة أو نمط يحتاج إلى الانتباه. تقترن فتراته بالقمم هنا للتنظيم، مع أن التحديات قد تتداخل، والثالث يوصف عادةً بالتحدي الرئيسي.'
  };
  const METHODS={pinnacle:['جمع الجذر العددي لشهر الميلاد ويومه، ثم الاختزال مع إبقاء الأرقام الرئيسية المعتمدة.','جمع جذر يوم الميلاد وجذر سنة الميلاد، ثم الاختزال مع إبقاء الأرقام الرئيسية المعتمدة.','جمع جذري القمتين الأولى والثانية، ثم الاختزال مع إبقاء الأرقام الرئيسية المعتمدة.','جمع جذر شهر الميلاد وجذر سنة الميلاد، ثم الاختزال مع إبقاء الأرقام الرئيسية المعتمدة.'],challenge:['الفرق المطلق بين جذر الشهر وجذر اليوم.','الفرق المطلق بين جذر اليوم وجذر السنة.','الفرق المطلق بين رقمي التحديين الأول والثاني.','الفرق المطلق بين جذر الشهر وجذر السنة.']};
  const ORD=['الأولى','الثانية','الثالثة','الرابعة'];
  const CE=['الأول','الثاني','الثالث','الرابع'];
  const groupKey=item=>item.getAttribute('data-aq-life-group');
  function nativePlan(out,key,title=''){
    return plan.collect(out,{getAttribute:k=>k==='data-aq-life-key'?key:k==='data-aq-life-native-title'?title:null,querySelector:()=>null});
  }
  function groupedPlan(out,item,group){
    if(!group)return plan.collect(out,item);
    const k=groupKey(item);
    if(k==='main'){
      const plans=group.sources.map(x=>nativePlan(out,x.key,x.title)).filter(Boolean);
      const records=[],notices=[],seen=new Set();
      for(const p of plans){
        for(const r of p.records)if(!(p.section==='reflection'&&r.key.startsWith('individual/pinnacle/'))&&!seen.has(r.key)){seen.add(r.key);records.push(r);}
        for(const n of p.notices||[])if(!notices.includes(n))notices.push(n);
      }
      const number=plan.num(q(out,'.numbadge')?.textContent);
      return {section:'main',title:'مسار الحياة رقم '+number+' · القراءة الشاملة',records,notices,method:'المنهج الفيثاغوري الحديث المعتمد في عقيق أسترو: جمع أرقام تاريخ الميلاد كله ثم الاختزال مع حفظ 11 و22 و33 عند ظهورها وفق طريقة الحاسبة. هذه قراءة للتأمل وليست حكمًا حتميًا على حياتك.',version};
    }
    const extraPlan=()=>nativePlan(out,'t:extra');
    const kinds=r=>r.key.split('/')[1];
    if(item.dataset.aqLifeKey==='t:name'){
      const original=nativePlan(out,'t:name'),extra=extraPlan();
      const maturity=(extra?.records||[]).filter(r=>kinds(r)==='maturity');
      const notices=[...(original?.notices||[])];if(!maturity.length&&!notices.length)notices.push('إضافة اسم الميلاد تتيح حساب رقم النضج.');
      return {section:'name',title:'بصمة الاسم ورقم النضج',subtitle:'الدوافع والتعبير والشخصية ومؤشرات الاسم',records:[...(original?.records||[]),...maturity],notices,version};
    }
    const dateKinds={
      'date:basic':{section:'date-basic',title:'يوم الميلاد ورقم الموقف',subtitle:'مؤشرات ثابتة من اليوم والشهر',keys:['birthday']},
      'date:personal':{section:'date-personal',title:'الدورات الشخصية · السنة والشهر واليوم',subtitle:'التوقيت التقويمي الحالي',keys:['personal_year','personal_month','personal_day']},
      'date:cycles':{section:'date-cycles',title:'دورات الحياة الثلاث',subtitle:'التكوين والنضج والحصاد',keys:[]},
      'date:grid':{section:'date-grid',title:'الشبكة العددية والتكرارات',subtitle:'توزيع الأرقام في تاريخ الميلاد',keys:[]}
    };
    if(k in dateKinds){const d=dateKinds[k],extra=extraPlan(),records=(extra?.records||[]).filter(r=>d.keys.includes(kinds(r)));return {section:d.section,title:d.title,subtitle:d.subtitle,records,notices:[],version};}
    const match=/^(pinnacle|challenge):(\d)$/.exec(k||'');
    if(!match)return plan.collect(out,item);
    const kind=match[1],i=Number(match[2]),p=nativePlan(out,kind==='pinnacle'?'t:peaks':'t:chal'),r=p?.records[i];
    if(!r)return null;
    const label=kind==='pinnacle'?'القمة '+ORD[i]:'التحدي '+CE[i];
    const counterpart=nativePlan(out,kind==='pinnacle'?'t:chal':'t:peaks')?.records[i];
    const link=counterpart?' '+(kind==='pinnacle'?'التحدي '+CE[i]:'القمة '+ORD[i])+' المقابل'+(kind==='challenge'?'ة':'')+': رقم '+counterpart.value+'. اقرأه في قسمه المستقل لاستكشاف العلاقة بين الفرصة والمهارة المطلوبة.':'';
    return {section:kind,title:label+' · رقم '+r.value,records:[{...r,label:r.label.replace(/^القمة \d+|^التحدي \d+/,label)}],notices:[],method:'طريقة الحساب: '+METHODS[kind][i]+link,version};
  }
  function setText(el,value){if(el&&el.textContent!==value)el.textContent=value}
  function groupIndividual(out,list){
    if(out.id!=='lpresult'||!/^\/life-path(?:\/(?:index\.html)?)?$/.test(root.location.pathname))return null;
    if(groupedLists.has(list))return groupedLists.get(list);
    const items=qa(list,':scope > .aqm-acc-item[data-aq-life-key]'),by=k=>items.find(x=>x.dataset.aqLifeKey===k);
    const peak=by('t:peaks'),chal=by('t:chal'),stage=by('t:stages'),name=by('t:name'),extra=by('t:extra');
    if(!peak||!chal||!stage||!name||!extra)return null;
    if(nativePlan(out,'t:peaks')?.records.length!==4||nativePlan(out,'t:chal')?.records.length!==4)return null;
    const sources=items.filter(x=>/^d:\d+$/.test(x.dataset.aqLifeKey)).map(x=>({item:x,key:x.dataset.aqLifeKey,title:x.getAttribute('data-aq-life-native-title')||q(x,'.aqm-acc-title')?.textContent||''})).filter(x=>nativePlan(out,x.key,x.title)?.records.length);
    const main=sources.find(x=>nativePlan(out,x.key,x.title)?.section==='core')?.item;
    if(!main)return null;
    const group={sources:sources.map(({key,title})=>({key,title}))};
    if(by('q'))group.sources.push({key:'q',title:'سؤال للتأمل'});
    groupedLists.set(list,group);
    main.dataset.aqLifeGroup='main';
    main.dataset.aqLifeKey='group:main';
    const groupHead=q(main,'.aqm-acc-header');groupHead?.removeAttribute('data-lpg');
    for(const x of qa(groupHead,'.aqm-acc-subtitle,.lpg-chip'))x.remove();
    q(groupHead,'.aqm-acc-title-group')?.append(node('small','aqm-acc-subtitle','الصفات والنور والظل والحب والمال والأسرة والتوازن'));
    q(groupHead,'.aqm-acc-badges')?.remove();main.classList.remove('b3-ai-g','b3-ai-s');groupHead?.classList.remove('b3-ai-g','b3-ai-s');
    const section=(title,sub)=>{const h=node('h4','lpg-h',title);h.append(node('small','',sub));return h};
    const cloneStage=(source,kind,i)=>{
      const item=source.cloneNode(true),key=kind+':'+i;
      item.dataset.aqLifeGroup=key;item.dataset.aqLifeKey='group:'+key;item.removeAttribute('data-aq-life-native-title');item.classList.remove('open');
      const head=q(item,'.aqm-acc-header'),body=q(item,'.aqm-acc-body');
      head.removeAttribute('data-lpg');head.setAttribute('aria-expanded','false');body.id='lpresult-group-'+kind+'-'+i;head.setAttribute('aria-controls',body.id);
      for(const x of qa(head,'.aqm-acc-subtitle'))x.remove();
      q(head,'.aqm-acc-title-group').append(node('small','aqm-acc-subtitle',''));
      q(head,'.aqm-acc-badges')?.remove();q(item,'.aqm-life-sample').replaceChildren();
      return item;
    };
    const hint=q(list,'.lpg-hint,.aqm-inline-hint');
    const consumed=new Set([...sources.map(x=>x.item),peak,chal,stage,name,extra,by('q')]);
    const rest=items.filter(x=>!consumed.has(x));
    const fragment=doc.createDocumentFragment();
    if(hint)fragment.append(hint);
    fragment.append(section('أساس شخصيتك','قراءة الرقم كاملة'),main,name,...rest,section('الأرقام من تاريخ الميلاد','الموهبة والتوقيت والدورات والشبكة'));
    for(const family of ['basic','personal','cycles','grid'])fragment.append(cloneStage(extra,'date',family));
    fragment.append(section('القمم الأربع','كل قمة ومرحلتها الزمنية'));
    for(let i=0;i<4;i++)fragment.append(cloneStage(peak,'pinnacle',i));
    fragment.append(section('التحديات الأربعة','كل تحدٍ ومرحلتُه الزمنية'));
    for(let i=0;i<4;i++)fragment.append(cloneStage(chal,'challenge',i));
    list.replaceChildren(fragment);
    return group;
  }

  function wireNext(list){
    const cards=qa(list,':scope > .aqm-acc-item[data-aq-life-key]');
    for(let i=0;i<cards.length-1;i++){
      const item=cards[i],next=cards[i+1],head=q(next,'.aqm-acc-header'),close=q(item,'[data-aq-matrix-close]'),footer=close?.parentElement;
      if(!footer||!head)continue;
      let button=q(footer,'[data-aq-life-next]');
      if(!button){button=node('button','aqm-inline-close');button.type='button';button.dataset.aqLifeNext='';button.addEventListener('click',()=>{close.click();requestAnimationFrame(()=>{if(!head.isConnected)return;if(!next.classList.contains('open'))head.click();head.focus({preventScroll:true});head.scrollIntoView({block:'start'});});});footer.append(button);}
      setText(button,'التالي: '+(q(next,'.aqm-acc-title')?.textContent||'القسم التالي'));
    }
  }
  function scan(out){
    if(!out||out.hidden)return;
    const list=q(out,'[data-aq-life-inline]');if(!list)return;
    const group=groupIndividual(out,list);
    const hint=q(list,'.lpg-hint span,.aqm-inline-hint');const wording=out.id==='lpresult'?'اضغط على أي قسم لقراءة تفسير مسار حياتك.':'اضغط على أي قسم لقراءة تفسير توافق مساريكما.';
    if(hint&&hint.textContent!==wording)hint.textContent=wording;
    for(const item of qa(list,'.aqm-acc-item[data-aq-life-key]')){
      const title=q(item,'.aqm-acc-title');if(!title)continue;
      if(!item.hasAttribute('data-aq-life-native-title'))item.setAttribute('data-aq-life-native-title',title.textContent.trim());
      const p=groupedPlan(out,item,group);if(!p)continue;
      setText(title,p.title);
      if((groupKey(item)||p.subtitle)&&p.section!=='main')setText(q(item,'.aqm-acc-subtitle'),p.subtitle||p.records[0]?.label.split(' · ').slice(1).join(' · ')||'');
      if(out.id==='syn-result'){
        const captions={attraction:'بداية التقارب من منظور كل طرف',dynamics:'الدوافع والاحتياجات المتبادلة',clash:'المحفزات التي تثير الخلاف',fix:'خطوات صغيرة تعزز التفاهم',master:'إمكانات الأرقام الرئيسية داخل العلاقة',karmic:'أنماط متكررة وطرق التعامل معها'};
        const caption=q(item,'.aqm-acc-subtitle');if(caption&&captions[p.section]&&caption.textContent!==captions[p.section])caption.textContent=captions[p.section];
      }
      if(!item.classList.contains('open')){if(!states.get(item)?.done)states.delete(item);continue;}
      const area=q(item,'.aqm-life-sample');if(!area)continue;
      const signature=JSON.stringify([p.section,p.records,p.notices,p.title,p.method]);const prior=states.get(item);
      if(prior?.signature===signature&&prior.w.isConnected&&area.contains(prior.w)){if(prior.done)applyLegacy(out,item,p,prior);continue;}
      paint(item,area,p,signature);
    }
    if(group)wireNext(list);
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
