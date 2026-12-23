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
      .filter(row => row.children.length>=4)
      .map(row => Array.from(row.children).slice(1,4).map(cell=>cell.textContent.trim().replace(/\s+/g,' ')));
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
  // Enrich only the original Western natal reading sheet; no recalculation.
  const sheetSpec={
    houses:{kind:'البيوت الفلكية',next:'البيت التالي'},
    planets:{kind:'مواضع الكواكب',next:'الكوكب التالي'},
    aspects:{kind:'الجوانب الفلكية',next:'الجانب التالي'},
    overview:{kind:'نظرة عامة',next:'التفصيل التالي'}
  };
  const bodyKeys={'الشمس':'sun','القمر':'moon','عطارد':'mercury','الزهرة':'venus','المريخ':'mars','المشتري':'jupiter','زحل':'saturn','أورانوس':'uranus','نبتون':'neptune','بلوتو':'pluto','كيرون':'chiron'};
  const signKeys={'الحمل':'aries','الثور':'taurus','الجوزاء':'gemini','السرطان':'cancer','الأسد':'leo','العذراء':'virgo','الميزان':'libra','العقرب':'scorpio','القوس':'sagittarius','الجدي':'capricorn','الدلو':'aquarius','الحوت':'pisces'};
  const aspectKeys={'اقتران':'conjunction','تسديس':'sextile','سداسي':'sextile','تربيع':'square','تثليث':'trine','مقابلة':'opposition'};
  const houseNames=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  const articleAspects=new Set(["west-aspect-conjunction-jupiter-saturn", "west-aspect-conjunction-mercury-saturn", "west-aspect-conjunction-moon-pluto", "west-aspect-conjunction-moon-saturn", "west-aspect-conjunction-sun-moon", "west-aspect-conjunction-sun-saturn", "west-aspect-conjunction-venus-mars", "west-aspect-opposition-jupiter-saturn", "west-aspect-opposition-mercury-saturn", "west-aspect-opposition-moon-pluto", "west-aspect-opposition-moon-saturn", "west-aspect-opposition-sun-moon", "west-aspect-opposition-sun-saturn", "west-aspect-opposition-venus-mars", "west-aspect-sextile-jupiter-saturn", "west-aspect-sextile-mercury-saturn", "west-aspect-sextile-moon-pluto", "west-aspect-sextile-moon-saturn", "west-aspect-sextile-sun-moon", "west-aspect-sextile-sun-saturn", "west-aspect-sextile-venus-mars", "west-aspect-square-jupiter-saturn", "west-aspect-square-mercury-saturn", "west-aspect-square-moon-pluto", "west-aspect-square-moon-saturn", "west-aspect-square-sun-moon", "west-aspect-square-sun-saturn", "west-aspect-square-venus-mars", "west-aspect-trine-jupiter-saturn", "west-aspect-trine-mercury-saturn", "west-aspect-trine-moon-pluto", "west-aspect-trine-moon-saturn", "west-aspect-trine-sun-moon", "west-aspect-trine-sun-saturn", "west-aspect-trine-venus-mars"]);
  const textOf=(x)=>x?.textContent.trim() || '';
  const numeric=(s)=>String(s).replace(/[٠-٩۰-۹]/g,n=>String(Math.max('٠١٢٣٤٥٦٧٨٩'.indexOf(n),'۰۱۲۳۴۵۶۷۸۹'.indexOf(n))));
  const simpleNumber=(s)=>numeric(s).match(/\d+/)?.[0]||'';
  const strippedName=(s)=>s.replace(/\s+R$/,'').trim();
  const articleCache=new Map();
  function articleFor(key,title,pos,topic,house) {
    const sign=Object.keys(signKeys).find(s=>pos.includes(s));
    const name=strippedName(title);
    if(key==='planets' && bodyKeys[name] && name!=='كيرون'){
      const b=bodyKeys[name];
      return house?'west-'+b+'-in-house-'+house:sign?'west-'+b+'-in-'+signKeys[sign]:'';
    }
    if(key==='houses'){
      if(house==='1'&&sign)return 'west-ascendant-'+signKeys[sign];
      return {'7':'west-seventh-house','8':'west-eighth-house','12':'west-twelfth-house'}[house]||'';
    }
    if(key==='aspects'&&aspectKeys[pos]){
      const pair=title.split('·').map(x=>bodyKeys[x.trim()]);
      if(pair.length!==2||pair.some(x=>!x))return '';
      const prefix='west-aspect-'+aspectKeys[pos]+'-';
      return [prefix+pair.join('-'),prefix+pair.reverse().join('-')].find(x=>articleAspects.has(x))||'';
    }
    return '';
  }
  // The shared legacy modal theme uses important selectors with many ID guards.
  // Limit the inline theme overrides to Western natal reading chrome.
  const readerStyle=(node,properties)=>{
    if(!node)return;
    for(const [name,value] of Object.entries(properties))node.style.setProperty(name,value,'important');
    if(properties.color)node.style.setProperty('-webkit-text-fill-color','currentColor','important');
  };
  function appendFact(parent,label,value) {
    if(!value || value==='—')return;
    const ch=make('div','nr-reading-fact'), dd=make('dd');
    for(const [i,p] of numeric(value).split(/(\d+(?:[.٫]\d+)?\s*°(?:\s*\d+\s*[′’'″])?)/u).entries()){
      if(!p)continue;
      if(i%2){const iso=make('bdi','',p);iso.dir='ltr';dd.append(iso);}
      else dd.append(document.createTextNode(p));
    }
    const dt=make('dt','',label);
    readerStyle(dt,{color:'var(--nr-label,#66513d)'});
    readerStyle(dd,{color:'var(--nr-ink,#382b21)'});
    for(const iso of dd.querySelectorAll('bdi'))readerStyle(iso,{color:'inherit'});
    ch.append(dt,dd); parent.append(ch);
  }
  const tidyReadingText=s=>String(s||'').normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[إأآ]/g,'ا').replace(/[\s\u200b]+/g,' ').trim();
  // Scope to the natal sheet. Keep the source corpus unmodified and ordinary life/routine advice intact.
  const medicalHeading=/(?:الاعراض (?:الجسدي|المرضي|الصحي|السيكو|النفس.?جسدي)|الفيزيولوجيا|السيكوسومات|التشريح (?:الجسدي|العضوي|المرضي)|المسار البيولوجي|الامراض|تشخيص طبي|المؤشرات الصحية)/;
  const medicalClaim=/(?:الصداع(?: النصفي)?|ضغط الدم|الغدة الدرقية|القولون العصبي|خفقان القلب|اضطراب(?:ات)? (?:النوم|الاكل|الهضم|القلق|هرموني|مناعي|عصبي|الامعاء)|امراض|(?:^|[\s،])(?:ال)?مرض(?:ا|ى|ي|ية|ه|ها)?(?=$|[\s،.])|السكري|الصرع|الربو|اكتئاب|اكزيما|البواسير|عرق النسا|عصب النسا|تقرحات|قرح(?:ة|ا)? (?:عصبي|المعدة)|التهاب|حصوات|هشاشة العظام|جلطات|سرطان (?:الثدي|الجلد|الرئة|الدم|القولون|البروستاتا|الكبد)|فرط (?:نشاط|خمول) الغدة|تساقط الشعر|تشنجات|(?:اعراض|اعراضك) (?:نفس.?جسدي|جسدي|نفسي|مرضي|صحي)|تشخيص|العلاج الطبي|تسكين (?:الام|الالتهاب)|متلازمة النفق الرسغي|ارتجاع (?:المعدة|المريء|في المعدة)|تمزق الاربطة|حساسية (?:موسمي|مناعي)|امراض القلب)/;
  function pruneMedicalBlocks(scope){
    const header=/^H[2-6]$/;
    for(const h of [...scope.querySelectorAll('h2,h3,h4,h5,h6,summary')]){
      if(!scope.contains(h)||!medicalHeading.test(tidyReadingText(h.textContent)))continue;
      if(h.tagName==='SUMMARY'){h.closest('details')?.remove();continue;}
      if(h.parentElement?.classList.contains('il-sub')){h.parentElement.remove();continue;}
      let n=h.nextElementSibling;
      while(n&&!header.test(n.tagName)){const next=n.nextElementSibling;n.remove();n=next;}
      h.remove();
    }
    for(const node of [...scope.querySelectorAll('p,li,.il-entry-title')]){
      const text=tidyReadingText(node.textContent);
      if(medicalHeading.test(text)||medicalClaim.test(text))node.remove();
    }
    for(const node of [...scope.querySelectorAll('ul,ol,.il-sum,.il-text')])if(!textOf(node))node.remove();
    for(const node of [...scope.querySelectorAll('.il-entry')])if(!node.querySelector('.il-text,.il-sum'))node.remove();
    for(const node of [...scope.querySelectorAll('.il-sub,.il-blend')].reverse())if(!node.querySelector('.il-entry,.ce-reading'))node.remove();
  }
  function readingIdentity(row,panel){
    const title=strippedName(textOf(row.children[1]));
    if(panel==='aspects'){
      const pair=title.split('·').map(x=>x.trim()).sort().join('·');
      const type=textOf(row.children[2]);
      return pair+'|'+(aspectKeys[type]||(type==='اتصال'?'conjunction':type));
    }
    return panel+'|'+(row.dataset.nrAxis||title);
  }
  let currentReading;
  function refreshOpenReading(box){
    const state=currentReading;
    if(!state||state.box!==box||!box.isConnected)return;
    const sheet=document.querySelector('.ndr-sheet.nr-reading-sheet:not([hidden]):not(.is-closing)');
    if(!sheet)return;
    const panel=box.querySelector('[data-nd-panel="'+state.panel+'"]');
    const row=state.row.isConnected?state.row:[...panel?.querySelectorAll('.nd-row')||[]]
      .find(candidate=>readingIdentity(candidate,state.panel)===state.id);
    const template=row?.querySelector('template.il-content');
    if(!template||template===state.template)return;
    const body=sheet.querySelector('.aqm-sheet-body');
    if(!body)return;
    const offset=body.scrollTop;
    const nextFocused=document.activeElement?.classList.contains('nr-reading-next');
    body.replaceChildren(template.content.cloneNode(true));
    showReading(row,false,offset);
    if(nextFocused)sheet.querySelector('.nr-reading-next')?.focus({preventScroll:true});
  }
  function arrangeReading(body,key,topic){
    const il=body.querySelector('.il');
    if(!il)return false;
    const entries=[...il.querySelectorAll('.il-entry:has(.il-text)')];
    const isExact=e=>/^natal\.(core|sign_only|angle|aspect|house_cusp|stellium)\./.test(e.dataset.ilId||'');
    const primary=entries.find(isExact)||entries.find(e=>e.dataset.ilId&&!e.dataset.ilId.startsWith('natal.reference.'));
    if(!primary){
      il.remove();
      return false;
    }
    primary.classList.add('nr-reading-main');
    // Keep source/reference records out of the public interface; don't modify their storage.
    il.replaceChildren(primary);
    primary.querySelector(':scope > .il-entry-title')?.remove();
    const sum=primary.querySelector('.il-sum'), first=primary.querySelector('.il-text p');
    if(sum&&first&&tidyReadingText(first.textContent).startsWith(tidyReadingText(sum.textContent)))sum.remove();
    const seen=new Set();
    for(const n of primary.querySelectorAll('.il-text p,.il-text h5')){
      const normalized=tidyReadingText(n.textContent);
      if(!normalized||/^(?:\[|\()?\s*(?:النص السردي التأسيسي|النبرة المعتمدة|النسخة البديلة|قراءة ثانية|قراءة اخرى|مراجعة داخلية|ملاحظات تحريرية)/.test(normalized)||(normalized.length>75&&seen.has(normalized)))n.remove();
      else seen.add(normalized);
    }
    if(key==='houses'&&topic)primary.dataset.nrHouseTopic=topic;
    return !!primary.querySelector('.il-text:not(:empty),.il-sum:not(:empty)');
  }
  function removeInternalReferences(){
    for(const list of root.querySelectorAll('.il-reference-list')){
      const wrapper=list.closest('.il-wrap');
      (wrapper||list).remove();
    }
  }
  const flowIntro=page.querySelector('.ntx-head');
  let submitBusy=false, resumeSubmit=false, waitingForFull=false, submitTimer, statusNode;
  let submitLabel, originalSubmitText;
  function showFormLayout(){
    root.hidden=true;root.style.display='none';
    form.hidden=false;form.style.display='';
    if(flowIntro){flowIntro.hidden=false;flowIntro.style.display='';}
  }
  function showResultLayout(){
    form.hidden=true;form.style.display='none';
    if(flowIntro){flowIntro.hidden=true;flowIntro.style.display='none';}
    root.hidden=false;root.style.display='block';
  }
  function alignNatal(target){
    const header=document.querySelector('.aqh')?.getBoundingClientRect();
    const offset=Math.max(104,header?.bottom||0)+12;
    const top=target.getBoundingClientRect().top-offset;
    if(/auto|scroll/.test(getComputedStyle(page).overflowY)&&page.scrollHeight>page.clientHeight+4)
      page.scrollTo({top:Math.max(0,page.scrollTop+top),behavior:'instant'});
    else window.scrollTo({top:Math.max(0,window.scrollY+top),behavior:'instant'});
  }
  const ferr=document.getElementById('ferr');
  function stopSubmit(message=''){
    if(message&&waitingForFull)showFormLayout();
    waitingForFull=false;submitBusy=false;clearTimeout(submitTimer);
    page.removeAttribute('data-nr-preparing');
    if(submitLabel)submitLabel.textContent=originalSubmitText;
    submitLabel=null;originalSubmitText=null;
    form.querySelector('[data-nr-submit-busy]')?.removeAttribute('aria-disabled');
    form.querySelector('[data-nr-submit-busy]')?.removeAttribute('data-nr-submit-busy');
    if(statusNode){statusNode.classList.remove('nr-submit-announcement');statusNode.textContent=message;statusNode.hidden=!message;}
  }
  if(page.hasAttribute('data-nr-compact')){
    statusNode=make('p','nr-submit-status');statusNode.hidden=true;statusNode.setAttribute('role','status');
    form.append(statusNode);
    document.addEventListener('submit',e=>{
      if(e.target!==form||resumeSubmit)return;
      e.preventDefault();e.stopImmediatePropagation();
      if(submitBusy)return;
      submitBusy=true;
      page.setAttribute('data-nr-preparing','');
      const control=e.submitter||form.querySelector('button[type=submit]');
      if(control){control.dataset.nrSubmitBusy='1';control.setAttribute('aria-disabled','true');}
      if(ferr)ferr.hidden=true;
      submitLabel=control?.querySelector('span')||null;
      originalSubmitText=submitLabel?.textContent;
      if(submitLabel)submitLabel.textContent='جارٍ تجهيز الخريطة…';
      statusNode.textContent='جارٍ تجهيز الخريطة…';
      statusNode.classList.toggle('nr-submit-announcement',!!submitLabel);
      statusNode.hidden=false;
      submitTimer=setTimeout(()=>stopSubmit('تعذّر تجهيز الخريطة الآن. حاول مرة أخرى.'),20000);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!submitBusy||!form.isConnected||form.hidden){stopSubmit();return;}
        resumeSubmit=true;
        try{
          form.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:control||null}));
        }finally{
          resumeSubmit=false;
          if(ferr&&!ferr.hidden)stopSubmit();
          else if(!waitingForFull&&!form.hidden&&root.hidden&&!['ym','y'].includes(document.getElementById('f-datelevel')?.value))stopSubmit();
        }
      }));
    },true);
    if(ferr)new MutationObserver(()=>{if(!ferr.hidden&&submitBusy)stopSubmit();}).observe(ferr,{attributes:true,attributeFilter:['hidden']});
  }
  let sheetEpoch=0, lastReadingRow;
  const readingSheets=new WeakSet();
  function setupReadingSheet(sheet,body,head){
    if(readingSheets.has(sheet))return;
    readingSheets.add(sheet);
    body.addEventListener('scroll',()=>head.classList.toggle('nr-reading-scrolled',body.scrollTop>3),{passive:true});
    new MutationObserver(()=>{
      if(!sheet.hidden)return;
      sheetEpoch++;
      sheet.classList.remove('nr-reading-sheet');
      head.classList.remove('nr-reading-scrolled');
      const r=lastReadingRow;
      lastReadingRow=null;currentReading=null;
      if(r?.isConnected && r.getClientRects().length)r.focus({preventScroll:true});
    }).observe(sheet,{attributes:true,attributeFilter:['hidden']});
    sheet.addEventListener('keydown',e=>{
      if(e.key!=='Tab'||sheet.hidden)return;
      const nodes=[...sheet.querySelectorAll('button:not([disabled]),a[href],summary')].filter(n=>n.getClientRects().length);
      if(!nodes.length)return;
      if(e.shiftKey && (document.activeElement===nodes[0]||document.activeElement.id==='ndr-t')){
        e.preventDefault();nodes[nodes.length-1].focus();
      }else if(!e.shiftKey&&document.activeElement===nodes[nodes.length-1]){
        e.preventDefault();nodes[0].focus();
      }
    });
  }
  function showReading(row, via, restoreScroll) {
    const sheet=document.querySelector('.ndr-sheet:not([hidden])');
    if(!sheet || !row.isConnected || sheet.classList.contains('is-closing'))return;
    const panel=row.closest('[data-nd-panel]');
    const key=panel?.dataset.ndPanel;
    if(!sheetSpec[key])return;
    const head=sheet.querySelector('.aqm-sheet-head'), titleNode=head?.querySelector('#ndr-t');
    const body=sheet.querySelector('.aqm-sheet-body'), foot=sheet.querySelector('.aqm-sheet-foot');
    if(!head||!titleNode||!body||!foot)return;
    setupReadingSheet(sheet,body,head);
    const panelBox=sheet.querySelector('.aqm-sheet-panel');
    readerStyle(panelBox,{'max-block-size':'min(90dvh, 830px)','box-sizing':'border-box','display':'flex','flex-direction':'column','overflow':'hidden'});
    readerStyle(head,{flex:'0 0 auto','max-block-size':'none','min-block-size':'min-content',position:'relative',inset:'auto',transform:'none',overflow:'visible','z-index':'1','padding-block':'8px','margin-block':'0'});
    readerStyle(body,{flex:'1 1 auto','min-block-size':'0','max-block-size':'none',position:'relative',inset:'auto',transform:'none','overflow-y':'auto'});
    readerStyle(foot,{flex:'0 0 auto',transform:'none'});
    readerStyle(sheet.querySelector('.aqm-sheet-grip'),{display:'none'});
    lastReadingRow=row;
    currentReading={row,panel:key,box:row.closest('.nr-reworked'),id:readingIdentity(row,key),template:row.querySelector('template.il-content')};
    const epoch=++sheetEpoch, original=textOf(row.children[1]), position=textOf(row.children[2]), topic=textOf(row.children[3]);
    const houseRaw=key==='houses'?simpleNumber(original):key==='planets'&&/البيت/.test(topic)?simpleNumber(topic):'';
    const house=Number(houseRaw)>=1&&Number(houseRaw)<=12?houseRaw:'';
    const isPoint=key==='planets'&&!bodyKeys[strippedName(original)];
    titleNode.textContent=key==='houses'&&house?'البيت '+houseNames[Number(house)-1]:strippedName(original);
    titleNode.tabIndex=-1;
    const h=titleNode.parentElement;
    h.querySelector('.nr-reading-kicker')?.remove();
    const kicker=make('p','nr-reading-kicker',isPoint?'النقاط الفلكية':sheetSpec[key].kind);
    h.prepend(kicker);
    readerStyle(head,{background:'var(--nr-head-surface,#faf0df)','box-shadow':'var(--nr-head-shadow,none)'});
    readerStyle(kicker,{color:'var(--nr-label,#66513d)'});
    readerStyle(titleNode,{color:'var(--nr-ink,#382b21)','font-size':'clamp(1.08rem,4vw,1.45rem)','text-shadow':'none'});
    const icon=head.querySelector('.aqm-sheet-ic');
    readerStyle(icon,{color:'var(--nr-label,#66513d)'});
    for(const glyph of icon?.querySelectorAll('*')||[])readerStyle(glyph,{color:'inherit'});
    head.querySelector('.nr-reading-facts')?.remove();
    const facts=make('dl','nr-reading-facts');
    const rawDeg=numeric(position).match(/\d+(?:[.٫]\d+)?\s*°(?:\s*\d+\s*[′’'″])?/u)?.[0]||'';
    const sign=Object.keys(signKeys).find(s=>position.includes(s));
    if(key==='houses'||key==='planets'){
      if(sign)appendFact(facts,key==='houses'?'برج بداية البيت':'البرج',sign);
      if(rawDeg)appendFact(facts,'الدرجة',rawDeg);
      if(!sign&&position)appendFact(facts,'الموضع',position);
      if(key==='houses')appendFact(facts,'المجال',topic);
      if(key==='planets'&&house)appendFact(facts,'البيت','البيت '+houseNames[Number(house)-1]);
      if(key==='planets'&&/\sR$/.test(original))appendFact(facts,'الحركة','متراجع');
    }else if(key==='aspects'){
      appendFact(facts,'نوع الزاوية',position);
      appendFact(facts,'الفارق عن الزاوية الدقيقة',topic.replace(/^فارق\s*/,''));
    }else if(row.dataset.nrAxis){
      appendFact(facts,'البرج',position);
      appendFact(facts,'الدرجة',topic);
    }else{
      appendFact(facts,'الموضع',position);
      appendFact(facts,'التفصيل',topic);
    }
    if(facts.children.length)head.append(facts);
    foot.querySelector('.nr-reading-next')?.remove();
    const group=row.closest('.nd-rows')||panel;
    const groupRows=[...group.querySelectorAll('.nd-row')];
    const next=groupRows[groupRows.indexOf(row)+1];
    if(next){
      const nextOriginal=strippedName(textOf(next.children[1]));
      const n=Number(simpleNumber(nextOriginal));
      const nextTitle=key==='houses'&&n>=1&&n<=12?'البيت '+houseNames[n-1]:nextOriginal;
      const nextLabel=isPoint?'النقطة التالية':sheetSpec[key].next;
      const btn=make('button','nr-reading-next');
      btn.type='button';
      const label=make('span','nr-next-copy');
      label.append(make('span','nr-next-label',nextLabel),make('strong','nr-next-title',nextTitle));
      const arrow=make('span','nr-next-arrow','←');
      arrow.setAttribute('aria-hidden','true');
      btn.append(label,arrow);
      btn.onclick=()=>{if(next.isConnected&&!sheet.classList.contains('is-closing'))next.click();};
      foot.prepend(btn);
    }
    // Don't announce a missing text while the matching interpretation is still on its way.
    body.querySelectorAll('.il-slot,.ndr-soon').forEach(n=>n.remove());
    pruneMedicalBlocks(body);
    const exact=arrangeReading(body,key,topic);
    const primary=exact||!!body.querySelector('.ce-reading,.il-text:not(:empty)');
    const awaiting=!currentReading.template && ['houses','planets','aspects'].includes(key);
    const sourceSlug=!primary&&articleFor(key,original,position,topic,house);
    if(sourceSlug){
      const article=make('section','nr-article-reading');
      article.setAttribute('aria-busy','true');
      const pending=make('p','nr-reading-note','جارٍ تحميل القراءة من مكتبة عقيق…');
      article.append(pending);body.prepend(article);
      if(!articleCache.has(sourceSlug)){
        const job=fetch('/assets/data/articles-west/'+sourceSlug+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('unavailable');return r.json();}).then(v=>{if(v.slug!==sourceSlug||!Array.isArray(v.body))throw Error('unavailable');return v.body;}).catch(()=>{articleCache.delete(sourceSlug);return null;});
        articleCache.set(sourceSlug,job);
      }
      articleCache.get(sourceSlug).then(parts=>{
        if(epoch!==sheetEpoch||!article.isConnected)return;
        article.removeAttribute('aria-busy');
        const p=parts?.find(z=>z.t==='p'&&typeof z.x==='string'&&z.x.trim().length>30&&!medicalHeading.test(tidyReadingText(z.x))&&!medicalClaim.test(tidyReadingText(z.x)));
        if(!p){pending.textContent='لم تتوفر القراءة لهذا الموضع الآن.';return;}
        const link=make('a','','اقرأ المقال الكامل');link.href='/articles/'+sourceSlug+'/';
        article.replaceChildren(make('p','nr-reading-source','من مكتبة عقيق'),make('p','',p.x),link);
      });
    }else if(!primary && !body.querySelector('.nr-reading-note')){
      const n=make('p','nr-reading-note',awaiting?'جارٍ تجهيز القراءة…':'لا يوجد تفسير خاص بهذا الموضع ضمن النصوص المنشورة حاليًا.');
      if(awaiting){
        n.setAttribute('role','status');
        setTimeout(()=>{if(epoch===sheetEpoch&&n.isConnected)n.textContent='لم تكتمل قراءة هذا الموضع الآن.';},12000);
      }
      body.append(n);
    }
    if(restoreScroll==null){
      body.classList.remove('nr-reading-enter');
      void body.offsetWidth;
      body.classList.add('nr-reading-enter');
    }
    body.scrollTop=restoreScroll??0;
    head.classList.remove('nr-reading-scrolled');
    sheet.classList.add('nr-reading-sheet');
    if(via)titleNode.focus({preventScroll:true});
  }
  const inlineAllowed=()=>/^\/natal-chart(?:\/(?:index\.html)?)?$/.test(location.pathname)||(/^\/(?:index\.html)?$/.test(location.pathname)&&/^#chart(?:$|[?\/])/.test(location.hash));
  const inlinePlanets = {
    'الشمس': 'جوهر الهوية والإرادة الواعية؛ ما تسعى إلى أن تكونه وتُعرَف به.',
    'القمر': 'عالمك العاطفي وحاجتك إلى الأمان؛ طريقتك في الشعور والاستجابة.',
    'عطارد': 'العقل واللغة؛ كيف تفكر وتتعلم وتنقل أفكارك إلى الآخرين.',
    'الزهرة': 'القيمة والحب والجمال؛ ما تنجذب إليه وكيف تحب وتُقدّر.',
    'المريخ': 'الدافع والطاقة والمبادرة؛ كيف تسعى إلى ما تريد وتدافع عن نفسك.',
    'المشتري': 'التوسع والمعنى والحظ الواعي؛ أين تنمو وتتفاءل وتبحث عن الحكمة.',
    'زحل': 'البنية والمسؤولية والحدود؛ الدروس التي تنضج بالصبر والانضباط.',
    'أورانوس': 'التجديد والاستقلال والتغيير المفاجئ؛ ما يدفعك إلى كسر المألوف.',
    'نبتون': 'الخيال والحدس والروحانية؛ ما يذيب الحدود ويحتاج إلى وضوح.',
    'بلوتو': 'التحول العميق والقوة الخفية؛ ما يُهدم ليُبنى من جديد.'
  };
  const inlineAspects = {
    'اتصال': ['دمج الطاقتين', 'تمتزج الطاقتان في نقطة واحدة فتتضاعف قوتهما، وقد تحتاج إلى وعي بحدّتهما معًا.'],
    'اقتران': ['دمج الطاقتين', 'تمتزج الطاقتان في نقطة واحدة فتتضاعف قوتهما، وقد تحتاج إلى وعي بحدّتهما معًا.'],
    'تثليث': ['اتصال متناغم', 'تتدفق الطاقتان بانسجام وسهولة، وتعطيان موهبة فطرية تحتاج إلى استخدام واعٍ.'],
    'سداسي': ['اتصال داعم', 'فرصة مفتوحة بين الطاقتين، تثمر حين تبادر إلى استثمارها.'],
    'تسديس': ['اتصال داعم', 'فرصة مفتوحة بين الطاقتين، تثمر حين تبادر إلى استثمارها.'],
    'تربيع': ['اتصال ضاغط', 'توتر محرّك بين الطاقتين يدفعك إلى الفعل والتطور عبر الاحتكاك الداخلي.'],
    'مقابلة': ['اتصال مواجهة', 'قطبان يطلبان التوازن؛ تتعلم عبرهما أن تجمع بين الجانبين بدل الاختيار بينهما.']
  };
  let inlineState=null,inlineSequence=0;
  function decorateInlineRows(box){
    if(!inlineAllowed())return;
    page.setAttribute('data-nr-inline-enabled','');
    for(const row of box.querySelectorAll('.nd-list .nd-row')){
      const key=row.closest('[data-nd-panel]')?.dataset.ndPanel,cell=row.children[2];
      if(!sheetSpec[key]||!cell||row.closest('.il-reference-list'))continue;
      if(!row.hasAttribute('aria-expanded'))row.setAttribute('aria-expanded','false');
      if(!row.hasAttribute('role'))row.setAttribute('role','button');
      if(!row.hasAttribute('tabindex'))row.tabIndex=0;
      if(!['houses','planets'].includes(key)||cell.dataset.nrDecorated)continue;
      const raw=cell.textContent,match=raw.match(/\d+(?:[.٫]\d+)?\s*°(?:\s*\d+\s*[′’'″])?/u);
      if(!match)continue;
      cell.dataset.nrDecorated='1';
      const text=raw.slice(0,match.index),rest=raw.slice(match.index+match[0].length);
      const sign=make('span','nr-row-sign',text),deg=make('bdi','nr-row-degree',match[0]);deg.dir='ltr';
      cell.replaceChildren(sign,document.createTextNode(' '),deg,document.createTextNode(rest));
    }
  }
  function closeInline(focus=false){
    const state=inlineState;if(!state)return;inlineState=null;inlineSequence++;
    state.panelNode.remove();state.row.setAttribute('aria-expanded','false');state.row.removeAttribute('aria-controls');state.row.classList.remove('nr-row-picked');
    if(focus&&state.row.isConnected){
      state.row.focus({preventScroll:true});
      const rect=state.row.getBoundingClientRect(),clearance=(document.querySelector('body > header.aqh-header')?.getBoundingClientRect().bottom||116)+12;
      if(rect.top<clearance||rect.bottom>innerHeight)alignNatal(state.row);
    }
  }
  function fillInline(state){
    const {row,body,key}=state,epoch=++inlineSequence;
    const template=row.querySelector('template.il-content');state.template=template;body.replaceChildren();
    if(template)body.append(template.content.cloneNode(true));
    body.querySelectorAll('.il-slot,.ndr-soon').forEach(n=>n.remove());pruneMedicalBlocks(body);
    const original=textOf(row.children[1]),position=textOf(row.children[2]),topic=textOf(row.children[3]);
    const houseRaw=key==='houses'?simpleNumber(original):key==='planets'&&/البيت/.test(topic)?simpleNumber(topic):'';
    const house=Number(houseRaw)>=1&&Number(houseRaw)<=12?houseRaw:'';
    const exact=body.querySelector('.ce-reading')?true:arrangeReading(body,key,topic);
    const primary=exact||!!body.querySelector('.ce-reading,.il-text:not(:empty)');
    if(primary)return;
    const sourceSlug=articleFor(key,original,position,topic,house);
    if(sourceSlug){
      const article=make('section','nr-article-reading'),pending=make('p','nr-reading-note','جارٍ تحميل القراءة من مكتبة عقيق…');
      article.setAttribute('aria-busy','true');article.append(pending);body.append(article);
      if(!articleCache.has(sourceSlug)){
        articleCache.set(sourceSlug,fetch('/assets/data/articles-west/'+sourceSlug+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('unavailable');return r.json()}).then(v=>{if(v.slug!==sourceSlug||!Array.isArray(v.body))throw Error('unavailable');return v.body}).catch(()=>{articleCache.delete(sourceSlug);return null}));
      }
      articleCache.get(sourceSlug).then(parts=>{
        if(inlineState!==state||epoch!==inlineSequence||!article.isConnected)return;
        article.removeAttribute('aria-busy');
        const p=parts?.find(z=>z.t==='p'&&typeof z.x==='string'&&z.x.trim().length>30&&!medicalHeading.test(tidyReadingText(z.x))&&!medicalClaim.test(tidyReadingText(z.x)));
        if(!p){pending.textContent='لم تتوفر القراءة لهذا الموضع الآن.';return}
        const link=make('a','','اقرأ المقال الكامل');link.href='/articles/'+sourceSlug+'/';article.replaceChildren(make('p','nr-reading-source','من مكتبة عقيق'),make('p','',p.x),link);
      });return;
    }
    const awaiting=!template&&['houses','planets','aspects'].includes(key);
    const fallback=key==='planets'?inlinePlanets[strippedName(original)]:key==='aspects'?inlineAspects[position]?.[1]:'';
    if(fallback)body.append(make('p','nr-reading-note',fallback));
    const note=make('p','nr-reading-note',awaiting?'جارٍ تجهيز القراءة…':'لا يوجد تفسير خاص بهذا الموضع ضمن النصوص المنشورة حاليًا.');
    if(awaiting){note.setAttribute('role','status');setTimeout(()=>{if(inlineState===state&&epoch===inlineSequence&&note.isConnected)note.textContent='لم تكتمل قراءة هذا الموضع الآن.'},12000)}
    body.append(note);
  }
  function refreshInline(box){
    decorateInlineRows(box);
    const state=inlineState;if(!state||state.box!==box)return;
    if(!state.row.isConnected){
      const pnl=box.querySelector('[data-nd-panel="'+state.key+'"]');
      const replacement=[...pnl?.querySelectorAll('.nd-row')||[]].find(r=>readingIdentity(r,state.key)===state.id);
      if(!replacement){closeInline();return}
      state.row=replacement;replacement.after(state.panelNode);replacement.setAttribute('aria-expanded','true');replacement.setAttribute('aria-controls',state.panelNode.id);replacement.classList.add('nr-row-picked');
    }
    if(state.row.querySelector('template.il-content')!==state.template)fillInline(state);
  }
  function openInline(row){
    if(inlineState?.row===row){closeInline(true);return}
    closeInline();
    const key=row.closest('[data-nd-panel]')?.dataset.ndPanel,box=row.closest('.nr-reworked');
    const panelNode=make('section','nr-inline-reading');panelNode.dir='rtl';panelNode.id='nr-inline-reading';
    panelNode.setAttribute('role','region');panelNode.setAttribute('aria-label','تفسير '+textOf(row.children[1]));
    const header=make('h4','nr-inline-title',textOf(row.children[1])),facts=make('div','nr-inline-facts'),body=make('div','nr-inline-body');
    const original=textOf(row.children[1]),position=textOf(row.children[2]),topic=textOf(row.children[3]);
    if(position)facts.append(make('span','nr-inline-fact',position));if(topic&&topic!=='—')facts.append(make('span','nr-inline-fact',topic));
    const close=button('إغلاق التبويب','close','nr-inline-close');close.addEventListener('click',()=>closeInline(true));
    panelNode.append(header,facts,body,close);row.after(panelNode);row.setAttribute('aria-expanded','true');row.setAttribute('aria-controls',panelNode.id);row.classList.add('nr-row-picked');
    inlineState={row,key,id:readingIdentity(row,key),box,panelNode,body,template:null};fillInline(inlineState);
  }
  window.addEventListener('click',event=>{
    if(!inlineAllowed())return;
    const row=event.target.closest?.('#chart #result .nr-reworked .nd-list .nd-row');
    if(!row||row.closest('.il-reference-list')||!sheetSpec[row.closest('[data-nd-panel]')?.dataset.ndPanel])return;
    event.preventDefault();event.stopImmediatePropagation();openInline(row);
  },true);
  window.addEventListener('keydown',event=>{
    if(!inlineAllowed()||!['Enter',' '].includes(event.key))return;
    const row=event.target.closest?.('#chart #result .nr-reworked .nd-list .nd-row');
    if(!row||event.target!==row||!sheetSpec[row.closest('[data-nd-panel]')?.dataset.ndPanel])return;
    event.preventDefault();event.stopImmediatePropagation();openInline(row);
  },true);
  if(root){
    root.addEventListener('keydown',e=>{
      const row=e.target.closest?.(':is(.nr-reworked,.pd-root) .nd-list .nd-row');
      if(row && e.target===row && !row.classList.contains('ce-row') && (e.key==='Enter'||e.key===' ')){
        e.preventDefault();row.click();
      }
    });
    root.addEventListener('click',event=>{
      const row=event.target.closest?.(':is(.nr-reworked,.pd-root) .nd-list .nd-row');
      if(!row || row.closest('.il-reference-list')||!sheetSpec[row.closest('[data-nd-panel]')?.dataset.ndPanel])return;
      document.querySelector('.ndr-sheet:not([hidden]):not(.is-closing)')?.classList.remove('nr-reading-sheet');
      requestAnimationFrame(()=>showReading(row,true));
    },true);
  }

  const axesNames={ASC:['AC','الطالع'],DSC:['DC','الهابط'],MC:['MC','وسط السماء'],IC:['IC','قاع السماء']};
  function mountOverviewAxes(box) {
    const panel=box.querySelector('[data-nd-panel=overview]');
    const legacy=panel?.querySelector('.nd-axrow')?.closest('.nd-card');
    if(!legacy)return;
    const byAxis=new Map();
    const section=make('section','nd-list');section.dataset.nrAxes='1';
    section.append(make('h4','il-gt','محاور الخريطة'));
    const rows=make('div','nd-rows');
    for(const old of legacy.querySelectorAll('.nd-axrow')){
      const meta=axesNames[textOf(old.querySelector('.nd-axb'))];
      if(!meta)continue;
      const [code,title]=meta;
      const signText=textOf(old.querySelector('.nd-axt b'));
      const sign=Object.keys(signKeys).find(s=>signText.includes(s))||signText;
      const degree=textOf(old.querySelector('.nd-axd'));
      const row=make('div','nd-row il-row');row.dataset.nrAxis=code;
      row.setAttribute('role','button');row.tabIndex=0;
      // The same card stays in place after the interpretation service responds.
      row.append(make('span','nd-rg nd-hnum',code),make('b','',title),make('span','',sign),make('span','nd-rh',degree));
      const stub=make('template','il-content');
      const loading=make('p','nr-reading-note nr-axis-loading','جارٍ تحميل قراءة المحور…');
      loading.setAttribute('role','status');stub.content.append(loading);row.append(stub);
      byAxis.set(code,row);
    }
    for(const code of ['AC','DC','MC','IC'])if(byAxis.has(code))rows.append(byAxis.get(code));
    if(!rows.childElementCount)return;
    section.append(rows);legacy.replaceWith(section);
    const adopt=()=>{
      for(const list of panel.querySelectorAll(':scope > .il-wrap')){
        const sourceRows=[...list.querySelectorAll(':scope > .nd-rows > .il-row')];
        if(!sourceRows.length || sourceRows.some(r=>!byAxis.has(textOf(r.querySelector(':scope > .nd-hnum')))))continue;
        for(const source of sourceRows){
          const row=byAxis.get(textOf(source.querySelector(':scope > .nd-hnum')));
          const template=source.querySelector('template.il-content');
          if(!template)continue;
          row.querySelector('template.il-content')?.remove();
          row.append(template);
        }
        list.remove();
      }
    };
    // The legacy library supplies approved text asynchronously, not a second visual layout.
    new MutationObserver(adopt).observe(panel,{childList:true});
    adopt();
  }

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
      tab.addEventListener('click',()=>{if(inlineAllowed())closeInline();sync()});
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
  let current=window.AqeeqChartContext?.getNatal?.(), activeCard;
  function mount() {
    const box=root.querySelector(':scope > .nd-root');
    if(root.hidden&&!waitingForFull){
      if(activeCard){activeCard.remove();activeCard=null;}
      page.classList.remove('aq-has-pcard');
      return;
    }
    if(box?.classList.contains('pd-root')){if(submitBusy)stopSubmit();return;}
    if(!current?.ch || !box || box.classList.contains('nr-reworked') || !box.querySelector('.nd-wheel') || !anchor)return;
    activeCard?.remove();
    mountOverviewAxes(box);
    organizeTabs(box);
    if(inlineAllowed()){closeInline();page.setAttribute('data-nr-inline-enabled','');}
    const s=current;
    const houseLabel=box.querySelector('.nd-wcard header small');
    if(houseLabel && (!s.ch.known || s.ch.cusps?.length!==12)){
      houseLabel.textContent='الطالع والبيوت غير محسوبين لعدم توفر وقت الميلاد.';
    }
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
    function openForm(clear){
      stopSubmit();
      if(clear)clearPerson();
      showFormLayout();
      card.remove();activeCard=null;
      page.querySelector('.aq-pcard')?.remove();
      page.classList.remove('aq-has-pcard');
      const target=flowIntro?.querySelector('.nr-title')||form;
      target.tabIndex=-1;
      // Do not focus a text input and trigger the mobile keyboard or browser zoom.
      target.focus({preventScroll:true});
      alignNatal(flowIntro||form);
    }
    edit.addEventListener('click',e=>{e.stopPropagation();openForm(false);});
    fresh.addEventListener('click',e=>{e.stopPropagation();openForm(true);});
    actions.append(edit,fresh);
    const img=button('تنزيل صورة الخريطة','image'), pdf=button('حفظ البيانات PDF','file');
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
    // Use exactly the legacy personal-card slot, outside and before the wheel/result wrapper.
    page.querySelector('.aq-pcard')?.remove();
    anchor.parentNode.insertBefore(card,anchor);
    activeCard=card;
    page.classList.add('aq-has-pcard');
    box.querySelectorAll(':scope > .nd-chips, :scope > .nd-title').forEach(n=>n.remove());
    box.classList.add('nr-reworked');
    decorateInlineRows(box);
    root.classList.remove('nd-busy');
    if(waitingForFull)showResultLayout();
    if(submitBusy)stopSubmit();
    removeInternalReferences();
    new MutationObserver(()=>{removeInternalReferences();refreshOpenReading(box);if(inlineAllowed())refreshInline(box);}).observe(box,{childList:true,subtree:true});
    alignNatal(card);
  }
  window.addEventListener('aqeeq:chart-rendered',e=>{
    current=e.detail;
    if(submitBusy&&page.hasAttribute('data-nr-compact')){
      waitingForFull=true;
      // The base calculator returns after setting result.hidden=false. Reset it
      // before paint so the approved form selectors stay active until dashboard commit.
      queueMicrotask(()=>{
        if(!waitingForFull)return;
        showFormLayout();
        mount();
      });
    }else mount();
  });
  new MutationObserver(mount).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  mount();
})();
