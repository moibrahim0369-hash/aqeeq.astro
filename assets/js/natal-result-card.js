(() => {
  'use strict';
  const root = document.querySelector('#chart #result');
  const form = document.querySelector('#chart #cform');
  if (!root || !form) return;
  const make = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value != null) n.textContent = value;
    return n;
  };
  const pad = n => String(n).padStart(2, '0');
  const icons = {
    edit:'<path d="M4 20h4L20 8l-4-4L4 16zM13 7l4 4"/>',
    add:'<path d="M12 5v14M5 12h14"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-4 3 3 4-5 4 5"/>',
    file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h6"/>'
  };
  function button(label, id, cls) {
    const b = make('button', cls);
    b.type = 'button'; b.dataset.nrAction = id;
    if (icons[id]) b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[id] + '</svg>');
    b.append(make('span', '', label)); return b;
  }
  function dates(s) {
    const d = s.y + '/' + pad(s.m) + '/' + pad(s.d);
    const t = s.known ? pad(s.hh % 12 || 12) + ':' + pad(s.mm) + (s.hh >= 12 ? ' مساءً' : ' صباحًا') : 'غير محدد';
    return [d, t];
  }
  function event(n) {
    n.dispatchEvent(new Event('input',{bubbles:true}));
    n.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function set(id, v) {
    const n = form.querySelector('#'+id);
    if (!n) return;
    if (n.type === 'checkbox') n.checked = Boolean(v);
    else n.value = v;
    event(n);
  }
  function clearPerson() {
    const level = form.querySelector('#f-datelevel');
    if (level && level.options.length) { level.selectedIndex=0; event(level); }
    ['f-name','f-gender','f-date','f-time','f-lat','f-lon','f-off'].forEach(id=>set(id,''));
    set('f-unknown', false);
    form.querySelectorAll('.aq-ds select,.aq-dsx select').forEach(n=>{ n.selectedIndex=0; });
    const g = form.querySelector('#f-city-search');
    if (g) { g.value=''; g.dispatchEvent(new Event('input',{bubbles:true})); }
  }
  function readRows(box, panel) {
    return Array.from(box.querySelectorAll('[data-nd-panel="'+panel+'"] .nd-row'))
      .filter(row => row.children.length===4)
      .map(row => Array.from(row.children).slice(1).map(cell=>cell.textContent.trim().replace(/\s+/g,' ')));
  }
  function docFor(box, s) {
    const doc = make('article','nr-doc-content');
    doc.setAttribute('dir','rtl');
    const [d,t] = dates(s);
    doc.append(make('p','nr-doc-brand','عقيق أسترو  ·  المرجع الفلكي'),make('h2','','بيانات خريطة الميلاد'));
    if(s.name) doc.append(make('p','nr-doc-name',s.name));
    const hs=box.querySelector('.nd-wcard header small')?.textContent.trim();
    doc.append(make('p','nr-doc-meta',[d,t,s.placeName,hs].filter(Boolean).join('  ·  ')));
    for(const [key,title,headers] of [
      ['planets','مواضع الكواكب',['الكوكب','البرج والدرجة','البيت']],
      ['houses','حدود البيوت',['البيت','البرج والدرجة','المجال']],
      ['aspects','الزوايا بين الكواكب',['المواضع','الزاوية','الفارق عن الزاوية الدقيقة']]
    ]) {
      const rows=readRows(box,key);
      if (!rows.length) continue;
      const table=make('table'), tr=make('tr'), thead=make('thead'), tbody=make('tbody');
      for(const text of headers){const th=make('th','',text);th.scope='col';tr.append(th);}
      thead.append(tr); table.append(thead);
      for(const row of rows){const r=make('tr'); for(const text of row){
          const td=make('td'); const parts=text.split(/([0-9]+(?:\.[0-9]+)?°(?:[0-9]+[′’])?)/u);
          parts.forEach((part,i)=>{
            if(i%2){const iso=make('bdi','',part);iso.dir='ltr';td.append(iso);}
            else td.append(document.createTextNode(part));
          });
          r.append(td);
        }tbody.append(r);}
      table.append(tbody);doc.append(make('h3','',title),table);
    }
    if(!s.known)doc.append(make('p','','وقت الميلاد غير محدد؛ لذلك لا تظهر حدود البيوت.'));
    doc.append(make('p','nr-doc-foot','عقيق أسترو  ·  aqeeqastro.com'));
    return doc;
  }
  function openDoc(box, s) {
    const dialog=make('dialog','nr-preview-doc'); dialog.setAttribute('dir','rtl');
    dialog.setAttribute('aria-label','معاينة بيانات الخريطة');
    const controls=make('div','nr-doc-controls'), print=button('حفظ كملف PDF','print','nr-primary'), close=button('إغلاق','close');
    const content=docFor(box,s);
    controls.append(print,close);dialog.append(controls,content);document.body.append(dialog);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    print.addEventListener('click',()=>{
      const paper=content.cloneNode(true);
      paper.className='nr-print-doc';
      document.body.append(paper);document.documentElement.classList.add('nr-printing');
      const clean=()=>{paper.remove();document.documentElement.classList.remove('nr-printing');};
      window.addEventListener('afterprint',clean,{once:true});
      try { window.print(); } catch { clean(); }
    });
    dialog.showModal();
  }
  const page=root.closest('#chart');
  const anchor=page.querySelector('.ntx-wrap');
  function organizeTabs(box) {
    const bar=box.querySelector('.nd-tabs');
    if(!bar || !bar.querySelector('[data-nd-tab=overview]') || bar.dataset.nrTabOrder) return;
    bar.dataset.nrTabOrder='1';
    bar.setAttribute('aria-label','تفاصيل خريطة الميلاد');
    const order=['overview','planets','houses','aspects','dist'];
    const tabs=order.map(key=>bar.querySelector('[data-nd-tab="'+key+'"]')).filter(Boolean);
    const sync=()=>tabs.forEach(t=>{t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;});
    for(const tab of tabs){
      const key=tab.dataset.ndTab, panel=box.querySelector('[data-nd-panel="'+key+'"]');
      tab.id='nr-tab-'+key;
      if(panel){
        panel.id='nr-panel-'+key;
        panel.setAttribute('role','tabpanel');
        panel.setAttribute('aria-labelledby',tab.id);
        tab.setAttribute('aria-controls',panel.id);
      }
      bar.append(tab);
      tab.addEventListener('click',sync);
    }
    tabs[0].click();
    sync();
    bar.addEventListener('keydown',e=>{
      const pos=tabs.indexOf(e.target);
      if(pos<0)return;
      const rtl=getComputedStyle(bar).direction==='rtl';
      const shift=e.key==='ArrowLeft'?(rtl?1:-1):e.key==='ArrowRight'?(rtl?-1:1):0;
      const dest=e.key==='Home'?0:e.key==='End'?tabs.length-1:shift?(pos+shift+tabs.length)%tabs.length:-1;
      if(dest<0)return;
      e.preventDefault();
      tabs[dest].click();
      tabs[dest].focus();
    });
    let picked;
    box.addEventListener('click',e=>{
      const row=e.target.closest('.nd-list .nd-row');
      if(!row)return;
      picked?.classList.remove('nr-row-picked');
      row.classList.add('nr-row-picked');picked=row;
    });
  }
  let current, activeCard;
  function mount() {
    const box=root.querySelector(':scope > .nd-root');
    if(root.hidden){
      if(activeCard){activeCard.remove();activeCard=null;}
      page.classList.remove('aq-has-pcard');
      return;
    }
    if(!current?.ch || !box || box.classList.contains('nr-reworked') || !box.querySelector('.nd-wheel') || !anchor)return;
    activeCard?.remove();
    organizeTabs(box);
    const s=current;
    const card=make('header','nr-result-card');
    const cardTop=make('div','nr-card-top'), cardHeading=make('div','nr-heading');
    const heading=make('h2','',s.name?'خريطة '+s.name:'خريطة الميلاد');
    heading.id='nr-result-title';
    card.setAttribute('aria-labelledby',heading.id);
    cardHeading.append(make('p','nr-kicker',s.name?'خريطة الميلاد':'بيانات الميلاد'),heading);
    const info=make('dl','nr-card-facts'),[d,t]=dates(s);
    for(const [k,v] of [['تاريخ الميلاد',d],['وقت الميلاد',t],['مكان الميلاد',s.placeName || 'غير محدد']]){
      const fact=make('div'), dd=make('dd','',v);dd.dir='auto';
      fact.append(make('dt','',k),dd);info.append(fact);
    }
    const actions=make('div','nr-actions'), exports=make('div','nr-actions nr-export-actions'), status=make('p','nr-card-status');
    status.setAttribute('role','status');
    const edit=button('تعديل البيانات','edit','btn-edit-chart nr-primary'), fresh=button('حساب خريطة جديدة','add','btn-edit-chart');
    fresh.addEventListener('click',clearPerson);
    actions.append(edit,fresh);
    const img=button('تنزيل صورة الخريطة','image'), pdf=button('بيانات الخريطة PDF','file');
    img.addEventListener('click',()=>{
      const source=box.querySelector('[data-nd-extract]');
      if(!source || source.disabled)return;
      source.click();
      status.textContent='جارٍ تجهيز الصورة…';
      const monitor=new MutationObserver(()=>{
        const text=source.querySelector('span')?.textContent || '';
        if(/تم تنزيل|تعذر/.test(text)){status.textContent=text;monitor.disconnect();}
      });
      monitor.observe(source,{childList:true,characterData:true,subtree:true});
      setTimeout(()=>monitor.disconnect(),15000);
    });
    pdf.addEventListener('click',()=>openDoc(box,s));
    exports.append(img,pdf);
    cardTop.append(cardHeading,info);
    const toolbar=make('div','nr-toolbar');
    toolbar.append(actions,exports);
    card.append(cardTop,toolbar,status);
    box.classList.add('nr-reworked');
    // Use exactly the legacy personal-card slot, outside and before the wheel/result wrapper.
    page.querySelector('.aq-pcard')?.remove();
    anchor.parentNode.insertBefore(card,anchor);
    activeCard=card;
    page.classList.add('aq-has-pcard');
    box.querySelectorAll(':scope > .nd-chips, :scope > .nd-title').forEach(n=>n.remove());
    // Give the mounted summary the first screen, after the base calculator's own scroll.
    // Cancel the delayed correction as soon as the visitor starts interacting.
    let interrupted=false;
    const inputTypes=['pointerdown','touchstart','wheel','keydown'];
    const cancel=()=>{interrupted=true;};
    inputTypes.forEach(type=>window.addEventListener(type,cancel,{once:true,passive:true}));
    const align=()=>{
      if(!interrupted && card.isConnected && !root.hidden){
        const header=document.querySelector('.aqh')?.getBoundingClientRect();
        const top=Math.max(104, header?.bottom || 0)+12;
        const delta=card.getBoundingClientRect().top-top;
        const styles=getComputedStyle(page);
        if (/auto|scroll/.test(styles.overflowY) && page.scrollHeight>page.clientHeight+4) {
          page.scrollTo({top:Math.max(0,page.scrollTop+delta),behavior:'instant'});
        } else {
          window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:'instant'});
        }
      }
    };
    requestAnimationFrame(()=>requestAnimationFrame(align));
    setTimeout(()=>{
      if(card.getBoundingClientRect().top<88)align();
      inputTypes.forEach(type=>window.removeEventListener(type,cancel));
    },650);
  }
  window.addEventListener('aqeeq:chart-rendered',e=>{current=e.detail;requestAnimationFrame(mount);});
  new MutationObserver(mount).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
})();
