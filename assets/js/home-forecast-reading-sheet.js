(() => {
  'use strict';
  const icons={
    love:'M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11Z',
    career:'M3 8h18v12H3zM8 8V5h8v3M3 13h18m-11 0v2h4v-2',
    money:'M3 6h18v12H3zM7 9H6v2m11 4h1v-2m-3-1a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    social:'M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm6 13v-2a4 4 0 0 0-3-4m0-11a4 4 0 0 1 0 8',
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
  function area(title,kind,summary,paras,original){
    const card=node('details','aq-hrs-area');card.dataset.area=kind;
    const top=node('summary','aq-hrs-area-head');
    const about=node('span','aq-hrs-area-copy');
    about.append(node('strong','',title),node('span','',summary));
    top.append(icon(kind,original),about,node('span','aq-hrs-expand','عرض التفاصيل'));
    const body=node('div','aq-hrs-area-detail');
    paras.forEach(p=>body.append(node('p','',p)));
    card.append(top,body);return card;
  }
  function showForecast(origin, model){
    if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal||!model?.lead)return false;
    const sheet=node('dialog','aq-hrs-sheet');sheet.setAttribute('aria-labelledby','aq-hrs-heading');
    const header=node('header','aq-hrs-header'), title=node('div');
    const h=node('h2','',model.title);h.id='aq-hrs-heading';
    title.append(node('p','aq-hrs-kicker','عقيق أسترو · توقعات برجك'),h,node('p','aq-hrs-date',model.label));
    const x=node('button','aq-hrs-close','×');x.type='button';x.setAttribute('aria-label','إغلاق القراءة');
    header.append(title,x);
    const scroll=node('div','aq-hrs-scroll');scroll.tabIndex=0;
    const data=fromHTML(model.html), facts=fromHTML(model.pre).querySelector('.dfx-facts');
    if(facts){
      const list=node('dl','aq-hrs-facts');
      for(const item of facts.children){const fact=node('div');fact.append(node('dt','',item.querySelector('small')?.textContent),node('dd','',item.querySelector('b')?.textContent));list.append(fact);}
      scroll.append(list);
    }
    scroll.append(node('h3','aq-hrs-section-title',model.week?'خلاصة الأسبوع':'خلاصة القراءة'),node('p','aq-hrs-lead',model.lead));
    const advice=data.querySelector('.dfx-adv p');
    if(advice)scroll.append(node('p','aq-hrs-advice',advice.textContent));
    const areas=node('div','aq-hrs-areas'), extras=[], leading=new Map();
    for(const entry of data.querySelectorAll('.dfx-acc:not(.dfx-en) .dfx-ac')){
      const name=entry.querySelector('.dfx-ac-t b')?.textContent;
      if(!name)continue;
      const [label,kind]=featured.get(name)||[name,'other'];
      const preview=entry.querySelector('.dfx-ac-t i')?.textContent;
      const paras=Array.from(entry.querySelectorAll('.dfx-ac-b p'),p=>p.textContent);
      const card=area(label,kind,preview,paras,entry.querySelector('.dfx-ac-i svg'));
      if(kind==='other')extras.push(card);else leading.set(kind,card);
    }
    if(!model.week){
      const note=model.money||'لا تتضمن قراءة هذا اليوم توقعًا ماليًا منفصلًا.';
      leading.set('money',area('المال','money',model.money?'الموارد والالتزامات في خريطة اليوم.':note,
        model.money?[note]:['ترتبط هذه البطاقة فقط بما تتناوله القراءة الحالية عن المال أو الالتزامات المشتركة.']));
    }
    for(const key of ['love','career','money','social'])if(leading.has(key))areas.append(leading.get(key));
    areas.append(...extras);
    if(areas.childElementCount)scroll.append(node('h3','aq-hrs-section-title','جوانب القراءة'),areas);
    const deeper=node('section','aq-hrs-deeper');
    deeper.append(node('h3','aq-hrs-section-title','التفاصيل الفلكية'));
    for(const line of model.more||[]){if(line.startsWith('# '))deeper.append(node('h4','',line.slice(2)));else deeper.append(node('p','',line));}
    const tips=data.querySelector('.dfx-yes');
    if(tips){const list=node('ul');for(const tip of tips.children)list.append(node('li','',tip.textContent));deeper.append(node('h4','',model.week?'نعم للأسبوع':'نعم لليوم'),list);}
    scroll.append(deeper);
    const footer=node('footer','aq-hrs-footer'), close=node('button','','إغلاق'), page=node('a','','افتح صفحة التوقع');
    close.type='button'; page.href=origin.href;footer.append(close,page);sheet.append(header,scroll,footer);
    document.body.append(sheet);
    for(const button of [x,close])button.addEventListener('click',()=>sheet.close());
    sheet.addEventListener('close',()=>{sheet.remove();if(origin.isConnected)origin.focus({preventScroll:true});},{once:true});
    sheet.addEventListener('click',e=>{
      if(e.target!==sheet)return;const b=sheet.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close();
    });
    sheet.showModal();x.focus({preventScroll:true});return true;
  }
  window.AqOpenHomeForecastSheet=showForecast;
})();
