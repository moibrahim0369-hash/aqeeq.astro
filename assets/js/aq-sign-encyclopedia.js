(() => {
  'use strict';
  const main = document.querySelector('.aq-e');
  if (!main) return;
  const slug = document.querySelector('meta[name="aq-traits-sign"]')?.content;
  if (!['gemini','taurus'].includes(slug)) return;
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
  let handleDetailAnchor;
  function syncAnchor({scroll=true}={}) {
    const hash=location.hash.slice(1);
    const legacy=new URL(location.href).searchParams.get('section');
    const id=(!hash||hash==='signs')&&Object.hasOwn(oldKeys,legacy)?oldKeys[legacy]:hash;
    const target=id?document.getElementById(id):null;
    activate(target?.closest('.aq-e-section')?.id);
    if(target instanceof HTMLDetailsElement&&!handleDetailAnchor)target.open=true;
    if(scroll&&target&&target.id!=='signs')requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    if(handleDetailAnchor)requestAnimationFrame(()=>handleDetailAnchor(target));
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
  pair?.addEventListener('change',()=>{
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
  for(const row of main.querySelectorAll('details[data-reading]')) {
    const target=row.querySelector('[data-protected-reading]');
    const load=async()=>{
      if(!row.open||row.dataset.loaded||target.getAttribute('aria-busy')==='true')return;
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
        status.textContent='القراءة الأصلية غير متاحة الآن. يمكنك إعادة فتح هذا القسم للمحاولة مرة أخرى.';
      } finally {target.removeAttribute('aria-busy');}
    };
    row.addEventListener('toggle',load);
    load();
  }
  if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
  const drawer=document.createElement('dialog');
  drawer.className='aq-e-modal';
  drawer.setAttribute('aria-labelledby','aq-e-modal-heading');
  // Fixed chrome only. Reading markup is moved from the already permission-aware card.
  drawer.innerHTML='<header class="aq-e-modal-head"><div><p>موسوعة الأبراج</p><h2 id="aq-e-modal-heading"></h2></div><button type="button" class="aq-e-modal-x" aria-label="إغلاق النافذة">×</button></header><div class="aq-e-modal-scroll"><p class="aq-e-modal-intro"></p><div class="aq-e-modal-content"></div></div><footer class="aq-e-modal-foot"><button type="button">إغلاق</button></footer>';
  drawer.querySelector('.aq-e-modal-head p').textContent='موسوعة برج '+(slug==='taurus'?'الثور':'الجوزاء');
  const title=drawer.querySelector('h2');
  const intro=drawer.querySelector('.aq-e-modal-intro');
  const scroll=drawer.querySelector('.aq-e-modal-scroll');
  const host=drawer.querySelector('.aq-e-modal-content');
  const close=drawer.querySelector('.aq-e-modal-x');
  const rows=[...main.querySelectorAll('details.aq-e-fold')];
  let active=null, next=null;
  main.append(drawer);
  main.classList.add('aq-e-has-modal');

  function show(row) {
    if(!rows.includes(row)||row.closest('.aq-e-section').hidden)return;
    if(active?.row===row)return;
    if(active){next=row;drawer.close();return;}
    const summary=row.querySelector('summary');
    const body=row.querySelector('.aq-e-body');
    if(!summary||!body)return;
    title.textContent=summary.querySelector('strong').textContent;
    intro.textContent=summary.querySelector('.aq-e-fold-preview').textContent;
    active={row,summary,body};
    host.append(body);
    row.open=true;
    summary.setAttribute('aria-expanded','true');
    drawer.showModal();
    scroll.scrollTop=0;
    close.focus({preventScroll:true});
  }
  rows.forEach(row=>{
    const summary=row.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0)return;e.preventDefault();show(row);});
  });
  drawer.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>drawer.close()));
  drawer.addEventListener('click',e=>{
    if(e.target!==drawer)return;
    const r=drawer.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)drawer.close();
  });
  drawer.addEventListener('close',()=>{
    if(!active)return;
    const {row,summary,body}=active;
    row.open=false;
    row.append(body);
    summary.removeAttribute('aria-expanded');
    active=null;
    if(next){const queued=next;next=null;show(queued);}
    else if(!row.closest('.aq-e-section').hidden)summary.focus({preventScroll:true});
  });
  handleDetailAnchor=row=>{
    if(row&&rows.includes(row)){show(row);return;}
    if(active){next=null;drawer.close();}
  };
  const first=rows.find(row=>row.open&&!row.closest('.aq-e-section').hidden);
  if(first)requestAnimationFrame(()=>show(first));
})();


/* Shared public footer; leave unrelated app routes untouched. */
(() => {
  if (!/^\/signs\/[a-z]+\/(?:index\.html)?$/.test(location.pathname) || document.querySelector('script[data-aq-site-footer-rollout]')) return;
  const script = document.createElement('script');
  script.defer = true; script.dataset.aqSiteFooterRollout = '';
  script.src = '/assets/js/public-guide-footer.js?v=1';
  document.head.append(script);
})();
