/* One public catalogue; no reordering after the page has rendered. */
(() => {
  'use strict';
  const host=document.getElementById('libRoot');
  if(!host||!window.AQ_FC)return;
  const config={"topics": [{"id": "all", "title": "كل المقالات", "description": "تصفّح المكتبة حسب الموضوع.", "accent": "#6f3651", "categories": []}, {"id": "bold", "title": "مقالات لا يقولها أحد", "description": "قراءات في الحنين والقرب وما نسكت عنه.", "accent": "#7b2c4a", "categories": []}, {"id": "zodiac", "title": "الأبراج", "description": "الصفات والطالع وطريقة قراءة الأبراج.", "accent": "#5e476f", "categories": ["الأبراج", "أساسيات الأبراج"]}, {"id": "energy", "title": "الروح والطاقة", "description": "الحدس والتأمل والأحلام وعلاقتنا بالمكان.", "accent": "#386655", "categories": ["الروح والطاقة", "علوم الطاقة", "الطاقة والتأمل", "الذبذبة والترددات", "العلوم الباطنية", "فنغ شوي", "الأصوات", "النوم", "اليقظة", "الأحلام", "الهدوء والنوم"]}, {"id": "relationships", "title": "الحب والعلاقات", "description": "القرب والحدود والتفاهم بين شخصين.", "accent": "#923f55", "categories": ["الحب والعلاقات", "العلاقات"]}, {"id": "planets", "title": "الكواكب والعبورات", "description": "الكواكب والقمر والزوايا والتراجعات.", "accent": "#3e6574", "categories": ["الكواكب", "القمر", "العبور", "التراجعات"]}, {"id": "western", "title": "الفلك الغربي", "description": "الخريطة الغربية والبيوت والزوايا الفلكية.", "accent": "#4d5f82", "categories": ["الفلك الغربي"]}, {"id": "vedic", "title": "الفلك الفيدي", "description": "الخرائط النجمية والمنازل القمرية والداشا.", "accent": "#79522d", "categories": ["الفلك الفيدي"]}, {"id": "numbers", "title": "مصفوفة القدر والأرقام", "description": "مسار الحياة والأسماء ومصفوفة القدر.", "accent": "#86602e", "categories": ["مسار الحياة", "مصفوفة القدر", "الأسماء"]}, {"id": "diary", "title": "يوميات وهوية", "description": "قراءات في الشخصية والعادات وقرارات الحياة.", "accent": "#7a5349", "categories": ["يوميات وهوية", "الشخصية والسمات", "الشخصية", "حياة"]}, {"id": "family", "title": "العائلة والأصدقاء", "description": "العلاقات القريبة والصداقة وما نتعلمه داخل البيت.", "accent": "#42634e", "categories": ["العائلة والأصدقاء", "الصداقة والناس"]}, {"id": "money", "title": "المال والعمل", "description": "المهنة والطموح وعلاقتنا بالمال.", "accent": "#506843", "categories": ["المال والجذب", "المال والمهنة", "العمل والمال", "المال", "المال والوفرة"]}, {"id": "secrets", "title": "الرموز والأسرار", "description": "الرموز والقصص القديمة وما وراءها.", "accent": "#694d7b", "categories": ["الرموز", "حياة وأسرار", "الأسرار"]}, {"id": "seasons", "title": "التوقعات والمواسم", "description": "القراءات الموسمية وفترات التخطيط.", "accent": "#526689", "categories": ["التوقعات والمواسم", "التخطيط والمواسم"]}, {"id": "other", "title": "مدارس وقراءات أخرى", "description": "الساجو وقراءة الكف وموضوعات أخرى.", "accent": "#795646", "categories": ["ساجو", "قراءة الكف"]}], "bold": [{"id": "اشتياق", "title": "حنين آخر الليل"}, {"id": "انجذاب", "title": "جاذبية لا تُفسَّر"}, {"id": "قرب", "title": "قرب بلا كلام"}, {"id": "رغبة", "title": "ما نخفيه عن أنفسنا"}, {"id": "الدورة", "title": "شهر كامل في الجسد"}, {"id": "الماضي", "title": "ما يزال يسكننا"}, {"id": "صمت", "title": "ما قيل بالصمت"}, {"id": "تخاطر", "title": "شعور يسبق الخبر"}, {"id": "مال", "title": "بيني وبين المال"}, {"id": "طاقة", "title": "ثقل لا نعرف مصدره"}, {"id": "تأمل", "title": "حين يهدأ الضجيج"}], "groupOf": {"bold-unsaid": "اشتياق", "bold-bodymem": "اشتياق", "bold-midweek": "اشتياق", "bold-winterold": "اشتياق", "bold-habit": "اشتياق", "bold-unsent": "اشتياق", "bold-latenight": "اشتياق", "bold-ex-voice": "اشتياق", "bold-dream": "اشتياق", "bold-obsession-text": "اشتياق", "bold-lastlook": "اشتياق", "bold-firstlaugh": "اشتياق", "bold-vanish": "اشتياق", "bold-return2": "اشتياق", "bold-cantstay": "اشتياق", "bold-safehouse": "اشتياق", "bold-pull": "انجذاب", "bold-secret": "انجذاب", "bold-eyes-closed": "انجذاب", "bold-mystery": "انجذاب", "bold-pushpull": "انجذاب", "bold-friendlove": "انجذاب", "bold-notideal": "انجذاب", "bold-unspoken": "انجذاب", "bold-darkroom": "انجذاب", "bold-touch": "انجذاب", "bold-unavail": "انجذاب", "bold-fast": "انجذاب", "bold-karma": "الماضي", "bold-pastlover": "الماضي", "bold-comparing-ex": "الماضي", "bold-inherited": "الماضي", "bold-selfdesire": "الماضي", "bold-trust": "صمت", "bold-jealousy": "صمت", "bold-quietfight": "صمت", "bold-hidden": "صمت", "bold-calm": "صمت", "bold-smallbetray": "صمت", "bold-sayno": "صمت", "bold-silent-treatment": "صمت", "bold-silent-car": "صمت", "bold-body-resentment": "صمت", "bold-mind-reading-couples": "صمت", "bold-intim": "قرب", "bold-shame": "قرب", "bold-touchnotwords": "قرب", "bold-first-night-after": "قرب", "bold-lovebody": "قرب", "bold-heat-after-fight": "قرب", "bold-skin-memory": "قرب", "bold-love-language-sleep": "قرب", "bold-after-passion-sadness": "قرب", "bold-hands-trembling-first": "قرب", "bold-body-knows-before": "قرب", "bold-desire-morning-after-talk": "قرب", "bold-bed-two-sides": "قرب", "bold-love-after-quiet": "قرب", "bold-desire-after-no": "قرب", "bold-desire-routine": "قرب", "bold-kitchen-love": "قرب", "bold-period-desire": "رغبة", "bold-desire-names": "رغبة", "bold-desire-after-anger": "رغبة", "bold-desire-travel-self": "رغبة", "bold-desire-compliment-shy": "رغبة", "bold-wanting-to-be-chased": "رغبة", "bold-desire-low-weeks": "رغبة", "bold-fert": "الدورة", "bold-period": "الدورة", "bold-cycleup": "الدورة", "bold-wait": "الدورة", "bold-newmoon": "الدورة", "bold-cycle-friend-moods": "الدورة", "bold-cycle-before-fight": "الدورة", "bold-period-first-day-freedom": "الدورة", "bold-cycle-tears-no-reason": "الدورة", "bold-cycle-mood-partner": "الدورة", "bold-cycle-plan-month": "الدورة", "bold-money-body": "مال", "bold-abundance-guilt": "مال", "bold-telepathy-call": "تخاطر", "bold-meditation-restless": "تأمل", "bold-energy-drainers": "طاقة", "bold-money-first-salary": "مال", "bold-energy-cords": "طاقة", "bold-money-chest-envy": "مال", "bold-manifest-quiet": "مال", "bold-night-dreams-body": "طاقة", "bold-money-debt-shame": "مال", "bold-money-yes-no": "مال", "bold-telepathy-silence": "تخاطر", "bold-meditation-body": "تأمل", "bold-abundance-receive": "مال", "bold-money-wasting-rituals": "مال", "bold-energy-room": "طاقة", "bold-trust-body-signal": "طاقة", "bold-abundance-home": "مال", "bold-meditation-night": "تأمل", "bold-energy-after-crowd": "طاقة", "bold-money-lost-opportunity": "مال", "bold-telepathy-dream-call": "تخاطر", "bold-abundance-cheap-guilt": "مال", "bold-silence-meditation-fear": "تأمل", "bold-energy-gifts-given": "طاقة", "bold-money-lent-friend": "مال", "bold-energy-new-house": "طاقة", "bold-money-first-expensive": "مال", "bold-energy-silence-two": "طاقة", "bold-abundance-asking-raise": "مال", "bold-telepathy-pet-knows": "تخاطر", "bold-money-invisible-work": "مال", "bold-energy-after-argument-room": "طاقة", "bold-money-silence": "مال", "bold-telepathy-text-same-time": "تخاطر", "bold-abundance-first-no": "مال", "bold-meditation-first-tears": "تأمل", "bold-money-partner-secret": "مال", "bold-telepathy-sibling-feeling": "تخاطر", "bold-meditation-breath-memory": "تأمل", "bold-money-celebrate-win": "مال", "bold-energy-sunday-dread": "طاقة", "bold-wanting-what-you-should-not": "رغبة", "bold-desire-as-a-question": "رغبة", "bold-desire-after-years": "رغبة", "bold-mind-body-heat": "رغبة", "bold-overthinking-kills-desire": "رغبة", "bold-desire-and-self-image": "رغبة", "bold-betrayal-without-touch": "صمت", "bold-betrayal-of-the-self": "صمت", "bold-after-discovery-first-hour": "صمت", "bold-envy-of-close-circle": "طاقة", "bold-being-the-envied": "طاقة", "bold-envying-someone-you-love": "طاقة", "bold-money-and-worth-mirror": "مال", "bold-attracting-by-lack": "مال", "bold-spending-to-feel-loved": "مال", "bold-telepathy-shared-mood": "تخاطر", "bold-telepathy-mother-knows": "تخاطر", "bold-telepathy-thinking-of-the-gone": "تخاطر", "bold-gaslight-small": "الماضي", "bold-love-bombing-to-silence": "الماضي", "bold-guilt-as-leash": "الماضي", "bold-karmic-same-pattern": "الماضي", "bold-karmic-cannot-leave": "الماضي", "bold-karmic-teacher-lover": "الماضي", "bold-shadow-what-you-judge": "تأمل", "bold-shadow-niceness-mask": "تأمل", "bold-shadow-envy-of-the-free": "تأمل", "bold-jealousy-old-friend": "صمت", "bold-jealousy-scroll": "صمت", "bold-jealousy-mirror": "صمت", "bold-loss-objects-remain": "اشتياق", "bold-loss-date-body-remembers": "اشتياق", "bold-loss-relief-guilt": "اشتياق", "bold-control-checking-phone": "انجذاب", "bold-control-planning-everything": "انجذاب", "bold-control-caretaking-that-chokes": "انجذاب", "bold-love-scares-when-safe": "قرب", "bold-love-fear-of-being-known": "قرب", "bold-love-first-without-acting": "قرب", "bold-drain-only-calls-when-sad": "طاقة", "bold-drain-family-gathering": "طاقة", "bold-drain-people-pleaser": "طاقة", "bold-attraction-scent": "انجذاب", "bold-attraction-voice": "انجذاب", "bold-attraction-wrong-person-body": "انجذاب", "bold-gut-stomach-before-meeting": "طاقة", "bold-gut-goosebumps-truth": "طاقة", "bold-gut-ignored-signal": "طاقة", "bold-wrong-bed-morning-after": "قرب", "bold-wrong-bed-stay-for-morning": "قرب", "bold-wrong-bed-closeness-before-knowing": "قرب", "bold-lie-im-on-my-way": "صمت", "bold-lie-pretending-to-like": "صمت", "bold-lie-omission": "صمت", "bold-need-ask-without-asking": "اشتياق", "bold-need-fear-of-burden": "اشتياق", "bold-need-need-to-be-needed": "اشتياق", "bold-lonely-in-wedding-hall": "اشتياق", "bold-lonely-inside-marriage": "اشتياق", "bold-lonely-group-chat": "اشتياق"}};
  const result=document.getElementById('library-results');
  const heading=document.getElementById('library-result-title');
  const description=document.getElementById('library-description');
  const count=document.getElementById('library-count');
  const view=document.getElementById('library-items');
  const banners=document.getElementById('library-topics');
  const input=document.getElementById('library-search');
  const tabs=host.querySelector('.lb-tabs');
  const path=location.pathname;
  const topics=new Map(config.topics.map(t=>[t.id,t]));
  const byCategory=new Map(config.topics.flatMap(t=>t.categories.map(cat=>[cat,t.id])));
  const chapterOrder=config.bold.concat({id:'other',title:'قراءات أخرى من السلسلة'});
  const PAGE=12;
  const iconPath={
    bold:'M4 5h6a2 2 0 0 1 2 2v13l-3-2H4zM20 5h-6a2 2 0 0 0-2 2v13l3-2h5z',
    zodiac:'M12 3l2.3 5.7L20 11l-5.7 2.3L12 19l-2.3-5.7L4 11l5.7-2.3z',
    energy:'M3 13c4 0 4-4 9-4s5 4 9 4M4 17c4 0 4-3 8-3s4 3 8 3M8 5h8',
    relationships:'M12 20 4.7 13a4.4 4.4 0 0 1 6.2-6.2l1.1 1.1 1.1-1.1a4.4 4.4 0 0 1 6.2 6.2z',
    planets:'M20 4a8 8 0 1 1-9.5 12.6A7 7 0 0 0 20 4zM6 6v5M3.5 8.5h5',
    default:'M5 6h14M5 12h14M5 18h10'
  };
  const fmt=new Intl.NumberFormat('ar-EG');
  const label=n=>fmt.format(n)+' مقال';
  const node=(type,cls,text)=>{
    const el=document.createElement(type);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    return el;
  };
  const tabURL=(topic)=>topic==='all'?'/library/':'/library/?topic='+encodeURIComponent(topic);
  const approvedTopic=key=>topics.has(key)?key:null;
  function fromURL(){
    return approvedTopic(new URLSearchParams(location.search).get('topic'))||
      approvedTopic(document.body.dataset.libraryDefault)||'all';
  }
  let active=fromURL(), chapter='all', catalogue=[], groups=new Map(), chapters=new Map(), loaded=false;
  const normalize=value=>String(value||'').normalize('NFKC').replace(/[\u0640\u064B-\u065F\u0670]/g,'')
    .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase().trim();
  // Public article routes only, even if a future catalogue entry contains an arbitrary URL.
  function coverURL(raw){
    if(!raw)return null;
    try{
      const u=new URL(raw,location.origin+'/');
      return u.origin===location.origin&&u.pathname.startsWith('/assets/images/')&&!u.pathname.includes('placeholder')?u.href:null;
    }catch(_){return null;}
  }
  function article(a,level){
    const item=node('article','lb-article');
    const link=node('a');link.href='/articles/'+a.slug+'/';
    const image=node('span','lb-cover');
    const src=coverURL(a.coverImage);
    if(src){
      const img=node('img');img.alt=a.coverAlt||'';img.width=320;img.height=200;
      img.loading='lazy';img.decoding='async';img.src=src;
      img.addEventListener('error',()=>img.remove(),{once:true});
      image.append(img);
    }
    const copy=node('div','lb-copy');
    if(a.category)copy.append(node('span','lb-eyebrow',a.category));
    copy.append(node(level,'',a.title));
    if(Number(a.readingTime)>0)copy.append(node('small','lb-minutes',fmt.format(a.readingTime)+' د قراءة'));
    link.append(image,copy);item.append(link);
    return item;
  }
  function topicLink(topic,text,cls){
    const link=node('a',cls,text);link.href=tabURL(topic);link.dataset.libraryTopic=topic;return link;
  }
  function drawBanners(){
    banners.replaceChildren(...config.topics.filter(t=>t.id!=='all'&&groups.get(t.id)?.length).map(t=>{
      const link=topicLink(t.id,'','lb-topic');link.style.setProperty('--accent',t.accent);
      const badge=node('span','lb-topic-mark');
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');
      svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');
      svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
      const glyph=document.createElementNS(ns,'path');glyph.setAttribute('d',iconPath[t.id]||iconPath.default);svg.append(glyph);badge.append(svg);
      const copy=node('span');
      copy.append(node('strong','',t.title),node('small','',t.description),node('small','lb-topic-count',label(groups.get(t.id).length)));
      link.append(badge,copy);return link;
    }));
  }
  function updateNav(align){
    for(const tab of tabs.querySelectorAll('[data-library-topic]')){
      if(tab.dataset.libraryTopic===active){
        tab.setAttribute('aria-current','true');
        if(align){
          const a=tab.getBoundingClientRect(), r=tabs.getBoundingClientRect();
          if(a.left<r.left||a.right>r.right)tabs.scrollBy({left:(a.left+a.right-r.left-r.right)/2,behavior:'instant'});
        }
      } else tab.removeAttribute('aria-current');
    }
    const t=topics.get(active);
    heading.textContent=t.title;
    description.textContent=t.description;
  }
  function cards(list,level){
    const panel=node('div');
    const grid=node('div','lb-grid');
    panel.append(grid);
    const more=node('button','lb-more');more.type='button';
    let shown=0;
    function next(n){
      const additions=list.slice(shown,shown+n).map(a=>article(a,level));
      grid.append(...additions);
      shown+=additions.length;
      if(shown<list.length){
        more.textContent='عرض المزيد ('+fmt.format(list.length-shown)+')';
        if(!more.isConnected&&!more.parentNode)panel.append(more);
      }else if(more.parentNode){
        if(document.activeElement===more)additions[0]?.querySelector('a')?.focus({preventScroll:true});
        more.remove();
      }
    }
    next(PAGE);
    more.addEventListener('click',()=>next(PAGE));
    return panel;
  }
  function render(){
    if(!loaded)return;
    const query=normalize(input.value);
    banners.hidden=active!=='all'||!!query;
    const pool=active==='all'?catalogue:groups.get(active)||[];
    const list=query?pool.filter(a=>a.search.includes(query)):pool;
    count.textContent=label(list.length);
    const children=[];
    if(active==='bold'&&!query){
      const row=node('div','lb-bold-sections');row.setAttribute('role','group');row.setAttribute('aria-label','موضوعات مقالات لا يقولها أحد');
      const choices=[{id:'all',title:'كل القراءات'},...chapterOrder.filter(c=>chapters.get(c.id)?.length)];
      for(const c of choices){
        const b=node('button','',c.title);b.type='button';b.dataset.chapter=c.id;
        b.setAttribute('aria-pressed',String(c.id===chapter));row.append(b);
      }
      children.push(row);
      const items=chapter==='all'?list:chapters.get(chapter)||[];
      count.textContent=label(items.length);
      if(items.length)children.push(cards(items,'h3'));
    } else if(list.length)children.push(cards(list,'h3'));
    view.replaceChildren(...(children.length?children:[node('p','lb-status','لا توجد مقالات تطابق هذا البحث.')]));
  }
  function switchTo(k,focus){
    active=k;chapter='all';input.value='';
    updateNav(true);render();
    if(focus){
      heading.focus({preventScroll:true});
      result.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  host.addEventListener('click',e=>{
    const link=e.target.closest('[data-library-topic]');
    if(link&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented){
      const t=approvedTopic(link.dataset.libraryTopic);
      if(!t)return;
      e.preventDefault();
      if(active!==t||location.pathname!== '/library/')history.pushState(null,'',tabURL(t));
      switchTo(t,true);
      return;
    }
    const button=e.target.closest('[data-chapter]');
    if(button){
      chapter=button.dataset.chapter;
      render();
      view.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    }
  });
  addEventListener('popstate',()=>switchTo(location.pathname===path?fromURL():
    approvedTopic(new URLSearchParams(location.search).get('topic'))||'all',false));
  let debounce=0;
  input.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(render,120)});
  updateNav(true);
  window.AQ_FC().then(data=>{
    const seen=new Set();
    catalogue=(Array.isArray(data?.articles)?data.articles:[]).filter(a=>{
      if(!a||!a.title||!/^[-a-z0-9]+$/.test(a.slug||'')||seen.has(a.slug))return false;
      seen.add(a.slug);return true;
    }).sort((a,b)=>String(b.publishedAt||'').localeCompare(String(a.publishedAt||''))||
        a.slug.localeCompare(b.slug)).map(a=>({...a,search:normalize(a.title+' '+(a.category||''))}));
    for(const a of catalogue){
      const bold=a.slug.startsWith('bold-');
      const primary=bold?'bold':byCategory.get(a.category)||'other';
      if(!groups.has(primary))groups.set(primary,[]);
      groups.get(primary).push(a);
      if(bold){
        const chapterId=config.groupOf[a.slug]||'other';
        if(!chapters.has(chapterId))chapters.set(chapterId,[]);
        chapters.get(chapterId).push(a);
      }
    }
    loaded=true;drawBanners();render();
  }).catch(()=>{
    view.replaceChildren(node('p','lb-status','تعذّر تحميل فهرس المقالات. حدّث الصفحة وحاول مرة أخرى.'));
  });
})();


/* Shared public footer; leave unrelated app routes untouched. */
(() => {
  if (!/^\/library\/(?:[a-z0-9-]+\/)?(?:index\.html)?$/.test(location.pathname) || document.querySelector('script[data-aq-site-footer-rollout]')) return;
  const script = document.createElement('script');
  script.defer = true; script.dataset.aqSiteFooterRollout = '';
  script.src = '/assets/js/public-guide-footer.js?v=1';
  document.head.append(script);
})();
