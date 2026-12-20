(() => {
  'use strict';
  const main = document.querySelector('.aq-e');
  if (!main) return;
  const slug = document.querySelector('meta[name="aq-traits-sign"]')?.content;
  if (slug !== 'gemini') return;
  const nav = [...main.querySelectorAll('.aq-e-nav a')];
  const oldKeys = {
    personality:'trait-personality', identity:'trait-personality', childhood:'trait-childhood',
    life:'trait-life-stages', adolescence:'trait-life-stages', wounds:'trait-wounds',
    gender:'trait-man-woman', love:'trait-love', work:'trait-career', career:'trait-career',
    shadow:'trait-shadow', growth:'trait-growth', mythology:'trait-myths', myths:'trait-myths',
    esoteric:'trait-traditions', traditions:'trait-traditions'
  };
  const panels = new Map(nav.filter(a=>a.getAttribute('href')?.startsWith('#'))
    .map(a=>[a.hash.slice(1),document.getElementById(a.hash.slice(1))])
    .filter(([,section])=>section?.classList.contains('aq-e-section')));

  function activate(id) {
    const active=panels.has(id)?id:'personality';
    for(const [key,section] of panels) section.hidden=key!==active;
    for(const a of nav) {
      if(a.getAttribute('href')==='#'+active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  function syncAnchor({scroll=true}={}) {
    const hash=location.hash.slice(1);
    const legacy=new URL(location.href).searchParams.get('section');
    const id=(!hash||hash==='signs')&&Object.hasOwn(oldKeys,legacy)?oldKeys[legacy]:hash;
    const target=id?document.getElementById(id):null;
    activate(target?.closest('.aq-e-section')?.id);
    if(target instanceof HTMLDetailsElement)target.open=true;
    if(scroll&&target&&target.id!=='signs')requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }

  // Section links remain shareable; normal clicks only replace the visible panel.
  for(const a of nav) {
    const href=a.getAttribute('href');
    if(!href?.startsWith('#')||!panels.has(href.slice(1)))continue;
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const url=new URL(location.href);
      url.hash=href;
      url.searchParams.delete('section');
      if(url.href!==location.href)history.pushState(history.state,'',url);
      syncAnchor({scroll:false});
    });
  }
  addEventListener('hashchange',()=>syncAnchor());
  syncAnchor();

  const names=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const elements=['ناري','ترابي','هوائي','مائي'];
  const prompts=[
    'ابدأ من الفرق بين من يبادر بسرعة ومن يريد أن يناقش الاحتمالات أولًا.',
    'قارن بين الحاجة إلى خطة ثابتة والرغبة في إبقاء الخيارات مفتوحة.',
    'لاحظ كيف تساعد سرعة الحوار على التقارب، ومتى تحتاج الأفكار إلى اتفاق واضح.',
    'ابدأ من طريقة كلٍّ منهما في طلب القرب أو المساحة أثناء الخلاف.'
  ];
  const pair=main.querySelector('#aq-e-pair');
  const pairResult=main.querySelector('#aq-e-pair-result');
  pair.addEventListener('change',()=>{
    const i=Number(pair.value);
    if(!Number.isInteger(i)||!names[i])return;
    pairResult.querySelector('h3').textContent='الجوزاء مع '+names[i];
    pairResult.querySelector('p').textContent=i===2
      ?'البرجان هوائيان. '+prompts[2]
      :'الجوزاء هوائي، و'+names[i]+' '+elements[i%4]+'. '+prompts[i%4];
  });

  // Load the existing site's permission-aware reader only on demand. No raw-file
  // fallback or restricted text is included in the generated HTML.
  function script(src) {
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script'); s.src=src;
      s.onload=resolve; s.onerror=reject; document.head.append(s);
    });
  }
  let readingJob;
  function originalReadings() {
    if(!readingJob)readingJob=(async()=>{
      if(!window.AqLockFile) {
        if(!window.supabase)await script('/assets/js/vendor/supabase-umd.js');
        await import('/supabase-client.js');
        await script('/assets/js/astro-lock-v1.js');
      }
      const data=await window.AqLockFile('sign-traits/'+slug+'.json');
      if(!Array.isArray(data))throw Error('Reading unavailable');
      return data;
    })().catch(e=>{readingJob=null;throw e;});
    return readingJob;
  }
  const allowed=new Set(['DIV','P','SECTION','ARTICLE','H2','H3','H4','H5','H6','STRONG','B','EM','I','UL','OL','LI','DL','DT','DD','SPAN','BLOCKQUOTE','TABLE','THEAD','TBODY','TR','TH','TD','BR','HR']);
  const blocked=new Set(['SCRIPT','STYLE','SVG','IFRAME','TEMPLATE','OBJECT']);
  function copy(from,to) {
    for(const n of from.childNodes) {
      if(n.nodeType===Node.TEXT_NODE){to.append(document.createTextNode(n.textContent));continue;}
      if(n.nodeType!==Node.ELEMENT_NODE||blocked.has(n.tagName))continue;
      if(!allowed.has(n.tagName)){copy(n,to);continue;}
      const node=document.createElement(n.tagName.toLowerCase());
      for(const c of n.classList)if(/^(?:sg|sx)-[a-z0-9-]+$/.test(c))node.classList.add(c);
      copy(n,node);to.append(node);
    }
  }
  const articleLoads=new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      articleLoads.get(entry.target)?.();
    }
  },{rootMargin:'90px 0px'}) : null;
  for(const row of main.querySelectorAll('details[data-reading], article.aq-e-chapter[data-reading]')) {
    const isChapter=row.classList.contains('aq-e-chapter');
    const target=row.querySelector('[data-protected-reading]');
    const load=async()=>{
      if((!isChapter&&!row.open)||row.dataset.loaded||target.getAttribute('aria-busy')==='true')return;
      target.setAttribute('aria-busy','true');
      const status=document.createElement('p'); status.setAttribute('role','status');
      status.textContent='جارٍ تحميل القراءة…';target.replaceChildren(status);
      try {
        const readings=await originalReadings();
        const raw=readings[Number(row.dataset.reading)];
        if(typeof raw!=='string'||!raw.trim())throw Error('Section unavailable');
        const out=document.createDocumentFragment();
        copy(new DOMParser().parseFromString(raw,'text/html').body,out);
        target.replaceChildren(out); row.dataset.loaded='true';
      }catch(_) {
        status.textContent=isChapter?'القراءة الكاملة غير متاحة الآن.':'القراءة الأصلية غير متاحة الآن. يمكنك إعادة فتح هذا القسم للمحاولة مرة أخرى.';
        if(isChapter){
          const retry=document.createElement('button');
          retry.type='button'; retry.className='aq-e-reading-retry';
          retry.textContent='حاول مرة أخرى';
          retry.addEventListener('click',load);
          target.append(retry);
        }
      } finally {target.removeAttribute('aria-busy');}
    };
    if(isChapter){
      if(observer){articleLoads.set(row,load);observer.observe(row);}
      else load();
    }else{
      row.addEventListener('toggle',load);
      load();
    }
  }
})();
