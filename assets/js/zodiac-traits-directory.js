(() => {
  'use strict';
  const root = document.querySelector('.aq-tp-directory');
  const board = root?.querySelector('.aq-tp-board');
  if (!board) return;
  const tiles = [...board.querySelectorAll('a.aq-tp-tile')];
  if (tiles.length !== 12) return;
  const signs = tiles.map(a => a.pathname.split('/')[2]);
  const names = tiles.map(a => a.querySelector('span').textContent.trim());
  const sections = ['شخصية البرج','الطفولة','المراهقة ومراحل العمر','الجروح والاحتياجات النفسية','الرجل والمرأة','الحب والعلاقات','العمل والطموح والإبداع','المخاوف والتناقضات والجانب الخفي','النمو والتطور الشخصي','التاريخ والأساطير والرموز','التقاليد الروحية والباطنية'];
  const groups = [
    ['الشخصية',[0]], ['الطفولة',[1,2]], ['العلاقات',[5,4]],
    ['العمل والنمو',[6,8]], ['الجانب الخفي',[7,3]], ['الأساطير والتقاليد',[9,10]]
  ];
  const dates = ['21 مارس|19 أبريل','20 أبريل|20 مايو','21 مايو|20 يونيو','21 يونيو|22 يوليو','23 يوليو|22 أغسطس','23 أغسطس|22 سبتمبر','23 سبتمبر|22 أكتوبر','23 أكتوبر|21 نوفمبر','22 نوفمبر|21 ديسمبر','22 ديسمبر|19 يناير','20 يناير|18 فبراير','19 فبراير|20 مارس'];
  const rulers = ['المريخ','الزهرة','عطارد','القمر','الشمس','عطارد','الزهرة','بلوتو','المشتري','زحل','أورانوس','نبتون'];
  const elements = ['ناري','ترابي','هوائي','مائي'];
  const elementKeys = ['fire','earth','air','water'];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const outlineIcon = d => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const p = document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    p.setAttribute('d',d);
    svg.append(p);
    return svg;
  };
  const arrows = (double = false) => outlineIcon(double ? 'm6 6 6 6 6-6m-12 6 6 6 6-6' : 'm6 9 6 6 6-6');
  const tabIcons = [
    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    'M12 3l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.2 5.9-.9Z',
    'M12 20S4 15 4 10a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 10c0 5-8 10-8 10Z',
    'M4 7h16v13H4zM8 7V4h8v3M4 13h16m-9 0v2h2v-2',
    'M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z',
    'M12 6v14M12 6C9.5 4.5 6.4 4.2 3 5v13c3.4-.8 6.5-.5 9 1 2.5-1.5 5.6-1.8 9-1V5c-3.4-.8-6.5-.5-9 1Z'
  ];
  const profile = el('section','tp-preview-profile');
  profile.setAttribute('aria-labelledby','tp-preview-title');
  const artwork = el('div','tp-preview-art');
  const copy = el('div','tp-preview-profile-copy');
  const title = el('h2','tp-preview-title'); title.id = 'tp-preview-title';
  const name = el('span','tp-preview-name');
  title.append(el('span','tp-preview-prefix','برج'),' ',name);
  const birthday = el('p','tp-preview-birthday');
  const facts = el('div','tp-preview-facts');
  const element = el('span','tp-preview-element');
  const ruler = el('span','tp-preview-ruler');
  facts.append(element,ruler);
  copy.append(title,birthday,facts);
  const jump = el('button','tp-preview-jump','تعرّف على كل صفات برجك');
  jump.type = 'button'; jump.append(arrows(true));
  profile.append(artwork,copy,jump);

  const traits = el('section','tp-preview-traits');
  const heading = el('h2','tp-preview-traits-title');
  heading.id = 'tp-preview-traits-title';
  traits.setAttribute('aria-labelledby',heading.id);
  const tablist = el('div','tp-preview-tabs');
  tablist.setAttribute('role','tablist'); tablist.setAttribute('aria-label','أقسام صفات البرج');
  const panel = el('section','tp-preview-panel'); panel.id = 'tp-preview-panel';
  panel.setAttribute('role','tabpanel'); panel.tabIndex = 0;
  const buttons = groups.map(([label],i) => {
    const b = el('button','tp-preview-tab');
    b.append(outlineIcon(tabIcons[i]),el('span','',label));
    b.type = 'button'; b.id = 'tp-preview-tab-'+i;
    b.setAttribute('role','tab'); b.setAttribute('aria-controls',panel.id);
    b.addEventListener('click', () => chooseGroup(i));
    tablist.append(b);
    return b;
  });
  jump.addEventListener('click', () => {
    traits.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'start'});
    buttons[group].focus({preventScroll:true});
  });
  tablist.addEventListener('keydown', e => {
    if (!['Home','End','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const n=groups.length;
    const i=e.key==='Home'?0:e.key==='End'?n-1:(group+(e.key==='ArrowLeft'?1:n-1))%n;
    chooseGroup(i); buttons[i].focus();
  });
  traits.append(heading,tablist,panel);
  board.before(profile); board.after(traits);
  const illustrations = tiles.map(a => {
    const img = a.querySelector('img').cloneNode();
    img.className = 'tp-preview-illustration';
    return img;
  });
  let selection=-1,group=0,source=null,loading=false,epoch=0;
  const cache=new Map();
  function render() {
    buttons.forEach((b,i) => {b.setAttribute('aria-selected',String(i===group)); b.tabIndex=i===group?0:-1;});
    panel.setAttribute('aria-labelledby',buttons[group].id);
    panel.setAttribute('aria-busy',String(loading));
    panel.replaceChildren();
    if (!source) {
      const state=el('p','tp-preview-state',loading?'جارٍ تحميل الصفات…':'تعذّر تحميل الصفات هنا.');
      state.setAttribute('role','status'); panel.append(state);
      if (!loading) {
        const fallback=el('a','tp-preview-fallback','اقرأ صفات برج '+names[selection]);
        fallback.href=tiles[selection].href; panel.append(fallback);
      }
      return;
    }
    for (const j of groups[group][1]) {
      const item=el('details','tp-preview-accordion'); item.name='tp-preview-reading';
      const row=el('summary','tp-preview-row');
      const action=el('span','tp-preview-action');
      action.append(el('span','tp-preview-open','عرض التفاصيل'),el('span','tp-preview-close','إخفاء التفاصيل'),arrows());
      row.append(el('strong','',sections[j]),action);
      const content=el('div','tp-preview-reading aq-tp-reading');
      item.append(row,content); panel.append(item);
      item.addEventListener('toggle', () => {
        if (!item.open || content.hasChildNodes()) return;
        const doc=new DOMParser().parseFromString(source[j],'text/html');
        safeCopy(doc.body,content);
      });
    }
  }
  function chooseGroup(i) { if (group!==i) {group=i;render();} }
  function safeCopy(from,to){
    const allowed=new Set(['DIV','P','SECTION','ARTICLE','H2','H3','H4','H5','H6','STRONG','B','EM','I','UL','OL','LI','DL','DT','DD','SPAN','BLOCKQUOTE','TABLE','THEAD','TBODY','TR','TH','TD','BR','HR']);
    for(const n of from.childNodes){
      if(n.nodeType===Node.TEXT_NODE){to.append(document.createTextNode(n.textContent));continue;}
      if(n.nodeType!==Node.ELEMENT_NODE||['SCRIPT','STYLE','SVG','IFRAME','TEMPLATE','OBJECT'].includes(n.tagName))continue;
      if(!allowed.has(n.tagName)){safeCopy(n,to);continue;}
      const child=el(n.tagName.toLowerCase());
      for(const c of n.classList)if(/^(?:sg|sx)-[a-z0-9-]+$/.test(c))child.classList.add(c);
      safeCopy(n,child);to.append(child);
    }
  }
  async function select(i,remember=true) {
    if (i===selection) return;
    const current=++epoch; selection=i; loading=true; source=null;
    tiles.forEach((a,k) => {if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    const [from,to]=dates[i].split('|');
    name.textContent=names[i];
    heading.textContent='صفات برج '+names[i];
    birthday.textContent='مواليد برج '+names[i]+' من '+from+' إلى '+to;
    element.textContent='الطابع: '+elements[i%4];
    element.dataset.element=elementKeys[i%4];
    ruler.textContent='الحاكم: '+rulers[i];
    artwork.replaceChildren(illustrations[i]);
    if (remember) {
      const u=new URL(location.href);u.searchParams.set('sign',signs[i]);history.replaceState(history.state,'',u);
    }
    render();
    try {
      let job=cache.get(i);
      if (!job) {
        job=fetch('/assets/data/sign-traits/'+signs[i]+'.json').then(async r=>{
          if(!r.ok)throw Error('Reading offline');
          const a=await r.json();
          if(!Array.isArray(a)||a.length!==sections.length||a.some(x=>typeof x!=='string'||!x.trim()))throw Error('Incomplete reading');
          return a;
        }).catch(e=>{cache.delete(i);throw e;});
        cache.set(i,job);
      }
      const data=await job;
      if(current===epoch)source=data;
    } catch (_) {}
    if(current===epoch){loading=false;render();}
  }
  tiles.forEach((a,i) => {
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();select(i);
    });
  });
  root.classList.add('tp-preview-ready');
  const requested=signs.indexOf(new URLSearchParams(location.search).get('sign'));
  select(requested>=0?requested:0,false);
})();
