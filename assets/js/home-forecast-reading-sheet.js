(() => {
  'use strict';
  const icons={
    love:'M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11Z',
    career:'M3 8h18v12H3zM8 8V5h8v3M3 13h18m-11 0v2h4v-2',
    money:'M3 6h18v12H3zM7 9H6v2m11 4h1v-2m-3-1a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    social:'M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm6 13v-2a4 4 0 0 0-3-4m0-11a4 4 0 0 1 0 8',
    family:'M3 11l9-7 9 7M5 10v10h14V10m-7 8s-3-1.9-3-4a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 2.1-3 4-3 4Z',
    other:'M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z'
  };
  const featured=new Map([
    ['الرومانسية',['الحب والعلاقات','love']],
    ['المهنة',['العمل والمهنة','career']],
    ['الاجتماعية',['الأصدقاء والحياة الاجتماعية','social']]
  ]);
  const fromHTML=(html)=>{const node=document.createElement('template');node.innerHTML=html||'';return node.content;};
  function node(tag,cls,value){
    const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e;
  }
  function icon(kind,original){
    const box=node('span','aq-hrs-icon');box.setAttribute('aria-hidden','true');
    if(original&&!icons[kind])box.append(original.cloneNode(true));
    else{
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('focusable','false');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',icons[kind]||icons.other);svg.append(path);box.append(svg);
    }
    return box;
  }
  let nextAreaDetailId=0;
  function area(title,kind,summary,paras,original,score,inlinePreview=true){
    const distinct=paras.filter(p=>p.trim()&&p.trim()!==summary?.trim());
    const preview=inlinePreview?(distinct[0]||''):'';
    const rest=distinct.slice(preview?1:0);
    const card=node('article','aq-hrs-area');card.dataset.area=kind;
    const top=node('div','aq-hrs-area-head');
    const about=node('div','aq-hrs-area-copy');
    const name=node('span','aq-hrs-area-name');
    name.append(node('strong','',title));
    if(/^[0-9٠-٩]{1,3}[٪%]$/.test(score||'')){
      const amount=Number(score.slice(0,-1).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      if(amount>=0&&amount<=100){
        const badge=node('span','aq-hrs-score');
        badge.style.setProperty('--aq-score',amount+'%');
        badge.setAttribute('aria-label','مؤشر القراءة: '+score);
        badge.append(node('span','aq-hrs-score-caption',score));
        name.append(badge);
      }
    }
    about.append(name,node('span','aq-hrs-area-summary',summary));
    if(preview&&preview!==summary)about.append(node('span','aq-hrs-area-preview',preview));
    top.append(icon(kind,original),about);card.append(top);
    if(rest.length){
      const body=node('div','aq-hrs-area-detail');
      body.id='aq-hrs-area-detail-'+(++nextAreaDetailId);
      body.hidden=true;
      rest.forEach(p=>body.append(node('p','',p)));
      const more='عرض المزيد من القراءة';
      const button=node('button','aq-hrs-expand',more);
      button.type='button';
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls',body.id);
      button.addEventListener('click',()=>{
        const open=body.hidden;
        body.hidden=!open;
        button.setAttribute('aria-expanded',String(open));
        button.textContent=open?'عرض أقل':more;
      });
      about.append(body,button);
    }
    return card;
  }
  function paintReading(scroll, model){
    scroll.replaceChildren();
    const data=fromHTML(model.html);
    const sentences=model.lead.split(/(?<=[.!؟])\s+/);
    for(let i=0;i<sentences.length;i+=2){
      scroll.append(node('p','aq-hrs-lead',sentences.slice(i,i+2).join(' ')));
    }
    const advice=data.querySelector('.dfx-adv p');
    if(advice)scroll.append(node('p','aq-hrs-advice',advice.textContent));
    if(model.more?.length){
      const deeper=node('section','aq-hrs-deeper');
      for(const line of model.more){
        if(line.startsWith('# '))deeper.append(node('h4','',line.slice(2)));
        else deeper.append(node('p','',line));
      }
      if(deeper.childElementCount)scroll.append(deeper);
    }
    if(model.event)return;
    const areas=node('div','aq-hrs-areas'), extras=[], leading=new Map();
    for(const entry of data.querySelectorAll('.dfx-acc:not(.dfx-en) .dfx-ac')){
      const name=entry.querySelector('.dfx-ac-t b')?.textContent;
      if(!name)continue;
      const [label,kind]=featured.get(name)||[name,'other'];
      const preview=entry.querySelector('.dfx-ac-t i')?.textContent;
      const paras=Array.from(entry.querySelectorAll('.dfx-ac-b p'),p=>p.textContent);
      const card=area(label,kind,preview,paras,entry.querySelector('.dfx-ac-i svg'),entry.querySelector('.dfx-ac-p')?.textContent.trim());
      if(kind==='other')extras.push(card);else leading.set(kind,card);
    }
    if(!model.week){
      const note=model.money||'لا تتضمن قراءة هذا اليوم توقعًا ماليًا منفصلًا.';
      leading.set('money',area('المال','money',model.money?'الموارد والالتزامات في خريطة اليوم.':note,
        model.money?[note]:[]));
    }
    // Work, love and health already have their detailed cards. Family is the
    // only distinct domain in the older energy summary; bring just that one in.
    const family=Array.from(data.querySelectorAll('.dfx-en .dfx-ac')).find(
      entry=>entry.querySelector('.dfx-ac-t b')?.textContent.trim()==='طاقتك في العائلة');
    if(family){
      const summary=family.querySelector('.dfx-ac-t i')?.textContent;
      const paras=Array.from(family.querySelectorAll('.dfx-ac-b p'),p=>p.textContent);
      const score=family.querySelector('.dfx-rgc b')?.textContent.trim();
      leading.set('family',area('العائلة','family',summary,paras,null,score,false));
    }
    for(const key of ['love','career','money','social','family'])if(leading.has(key))areas.append(leading.get(key));
    areas.append(...extras);
    if(areas.childElementCount)scroll.append(node('h3','aq-hrs-section-title','جوانب القراءة'),areas);
    const tips=data.querySelector('.dfx-yes');
    if(tips){
      const checks=node('section','aq-hrs-checks'), list=node('ul');
      for(const tip of tips.children){
        const row=node('li'), tick=node('span','aq-hrs-checkmark','✓');tick.setAttribute('aria-hidden','true');
        row.append(tick,node('span','',tip.textContent));list.append(row);
      }
      checks.append(node('h3','aq-hrs-section-title',model.week?'نعم للأسبوع':'نعم لليوم'),list);
      scroll.append(checks);
    }
    if(model.question){
      const question=node('section','aq-hrs-question');
      question.append(node('h3','aq-hrs-section-title',model.week?'سؤال للتأمل':'سؤال اليوم'),node('p','',model.question));scroll.append(question);
    }
  }
  function showForecast(origin, model){
    if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal||!(model?.lead||model?.load))return false;
    const sheet=node('dialog','aq-hrs-sheet');sheet.setAttribute('aria-labelledby','aq-hrs-heading');
    const header=node('header','aq-hrs-header'), title=node('div');
    const h=node('h2');h.id='aq-hrs-heading';h.tabIndex=-1;
    const date=node('p','aq-hrs-date');
    const kicker=node('p','aq-hrs-kicker');
    title.append(kicker,h,date);
    header.append(node('span','aq-hrs-grip'),title);
    const scroll=node('div','aq-hrs-scroll');scroll.tabIndex=0;
    const footer=node('footer','aq-hrs-footer'), close=node('button','aq-hrs-foot-close','إغلاق'), next=node('button','aq-hrs-next');
    close.type=next.type='button';
    const nextCopy=node('span','aq-hrs-next-label'), nextTitle=node('strong');
    nextCopy.append(node('small','','القراءة التالية'),nextTitle);
    const chevron=node('span','aq-hrs-next-arrow','‹');chevron.setAttribute('aria-hidden','true');
    next.append(nextCopy,chevron);footer.append(next,close);
    sheet.append(header,scroll,footer);
    function paint(){
      kicker.textContent=model.kicker||'عقيق أسترو · توقعات برجك';
      h.textContent=model.title;date.textContent=model.label;nextTitle.textContent=model.nextTitle||'';
      next.hidden=typeof model.next!=='function';
      scroll.scrollTop=0;
      if(!model.load){scroll.removeAttribute('aria-busy');paintReading(scroll,model);return;}
      const current=model;
      const status=node('p','aq-hrs-loading','جارٍ تحميل القراءة…');status.setAttribute('role','status');
      scroll.setAttribute('aria-busy','true');scroll.replaceChildren(status);
      function unavailable(){
        if(model!==current||!sheet.open)return;
        scroll.removeAttribute('aria-busy');
        const fallback=node('a','','افتح صفحة القراءة');fallback.href=origin.href;
        scroll.replaceChildren(node('p','aq-hrs-lead','تعذّر تحميل النص هنا.'),fallback);
      }
      Promise.resolve().then(()=>current.load()).then(content=>{
        if(model!==current||!sheet.open)return;
        if(!content?.lead){unavailable();return;}
        scroll.removeAttribute('aria-busy');
        paintReading(scroll,{...current,...content});
      }).catch(unavailable);
    }
    paint();document.body.append(sheet);
    close.addEventListener('click',()=>sheet.close());
    next.addEventListener('click',()=>{
      if(!model.next)return;
      const following=model.next();if(!following)return;
      model=following;paint();h.focus({preventScroll:true});
    });
    sheet.addEventListener('close',()=>{sheet.remove();if(origin.isConnected)origin.focus({preventScroll:true});},{once:true});
    sheet.addEventListener('click',e=>{
      if(e.target!==sheet)return;const b=sheet.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close();
    });
    sheet.showModal();h.focus({preventScroll:true});return true;
  }
  window.AqOpenHomeForecastSheet=showForecast;
})();
