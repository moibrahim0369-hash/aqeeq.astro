(() => {
  'use strict';
  const root = document.querySelector('.aq-tp-directory');
  const board = root?.querySelector('.aq-tp-board');
  if (!board || !HTMLDialogElement.prototype.showModal) return;
  const tiles = [...board.querySelectorAll('a.aq-tp-tile')];
  if (tiles.length !== 12) return;
  const signs = tiles.map(a=>a.pathname.split('/')[2]);
  const names = tiles.map(a=>a.querySelector('span').textContent.trim());
  const sections = ['شخصية البرج','الطفولة','المراهقة ومراحل العمر','الجروح والاحتياجات النفسية','الرجل والمرأة','الحب والعلاقات','العمل والطموح والإبداع','المخاوف والتناقضات والجانب الخفي','النمو والتطور الشخصي','التاريخ والأساطير والرموز','التقاليد الروحية والباطنية'];
  const groups = [
    ['الشخصية',[0,1,2]],['العلاقات',[5,4]],['العمل والنمو',[6,8]],['الجانب الخفي',[7,3,9,10]]
  ];
  const icons=['M12 3l2.2 5.3 5.8.7-4.3 3.8 1.3 5.7-5-3-5 3 1.3-5.7L4 9l5.8-.7Z','M12 20S4 15.4 4 10a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 10c0 5.4-8 10-8 10Z','M4 7h16v13H4zM8 7V4h8v3M4 13h16','M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z'];
  const glyphs = ["M12 21V9M12 9C12 5.5 9.5 3.5 7 3.5S3.5 6 3.5 8M12 9C12 5.5 14.5 3.5 17 3.5S20.5 6 20.5 8", "M5 3.5C5 7.5 8 9 12 9S19 7.5 19 3.5M12 9.5a5.2 5.2 0 1 0 .01 0", "M6 4.5C9 6.2 15 6.2 18 4.5M6 19.5C9 17.8 15 17.8 18 19.5M9.5 5.5v13M14.5 5.5v13", "M4 11.5C4.5 7 9 5 13 5.5c3 .4 5.5 2 7 4M20 12.5C19.5 17 15 19 11 18.5c-3-.4-5.5-2-7-4M6.5 9.5a2.2 2.2 0 1 0 .01 0M17.5 14.5a2.2 2.2 0 1 0 .01 0", "M7.5 14.5a3 3 0 1 0 .01 0M10.5 14.5C10.5 9 10.5 5 14 5s4 4 2 7.500c-1.500 2.800-2 5.500.8 6.500 1.500.5 2.700-.3 3.200-1.500", "M3.500 5v12M3.500 8.500c0-4 5-4 5 0V17M8.500 8.500c0-4 5-4 5 0V17M13.500 8.500c0-4 5-4 5 2v5.500c0 3.500-2.500 5-5.500 4.500M13 18c1 2.500 5 3 7 .5", "M3.500 19.500h17M3.500 15h6C7.800 13.800 6.500 12 6.500 9.800 6.500 6.500 9 4.500 12 4.500s5.500 2 5.500 5.300c0 2.200-1.300 4-3 5.200h6", "M3.500 5v11M3.500 8.500c0-4 5-4 5 0V16M8.500 8.500c0-4 5-4 5 0V16c0 2.800 1.500 3.500 3.500 3.500h3M18 16.800l2.800 2.700L18 22.200", "M5 19L19 5M10 5h9v9M7 12.500l4.500 4.500", "M3.500 5.500c2.200 0 3.500 1.800 3.500 5V17M7 9C7 5 12.500 4.500 12.500 9v8c0 3 4 3.500 5.200.8.800-2-1-3.200-2.700-2.200-1.200.8-1 3 .8 4.200 1.500 1 3.500.8 4.700-.8", "M3.500 9l3.500-3 3.500 3 3.500-3 3.500 3 2-1.500M3.500 17l3.500-3 3.500 3 3.500-3 3.500 3 2-1.500", "M5 3.500C9.500 7 9.500 17 5 20.500M19 3.500C14.500 7 14.500 17 19 20.500M4 12h16"];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  function icon(d,extra=[]) {
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    for(const [tag,values] of [['path',{d}],...extra]){
      const n=document.createElementNS(ns,tag); for(const [k,v] of Object.entries(values))n.setAttribute(k,v); svg.append(n);
    }
    return svg;
  }
  const profile=el('section','tp-preview-profile');
  const art=el('img','tp-preview-art');art.alt='';art.width=72;art.height=72;
  const title=el('h2','tp-preview-title');
  const profileCopy=el('div','tp-preview-profile-copy');
  const openPage=el('a','tp-preview-direct','صفحة البرج كاملة');
  profileCopy.append(el('p','tp-preview-kicker','موسوعة عقيق أسترو'),title,openPage);profile.append(art,profileCopy);
  const tablist=el('div','tp-preview-tabs');tablist.setAttribute('role','tablist');tablist.setAttribute('aria-label','أقسام صفات البرج');
  const panel=el('section','tp-preview-panel');panel.id='tp-preview-panel';panel.setAttribute('role','tabpanel');panel.tabIndex=0;
  const buttons=groups.map(([name],i)=>{
    const b=el('button','tp-preview-tab');b.type='button';b.id='tp-preview-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);
    b.append(icon(icons[i]),el('span','',name));b.addEventListener('click',()=>chooseGroup(i));tablist.append(b);return b;
  });
  tablist.addEventListener('keydown',e=>{
    if(!['Home','End','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const i=e.key==='Home'?0:e.key==='End'?3:(group+(e.key==='ArrowLeft'?1:3))%4;
    chooseGroup(i);buttons[i].focus();
  });
  const sheet=el('dialog','tp-preview-sheet');sheet.setAttribute('aria-labelledby','tp-preview-sheet-title');
  const grip=el('div','tp-preview-grip');grip.setAttribute('aria-hidden','true');
  const head=el('header','tp-preview-sheet-head');
  const heading=el('h2','');heading.id='tp-preview-sheet-title';
  const sheetSign=el('p','tp-preview-kicker');head.append(sheetSign,heading);
  const body=el('div','tp-preview-sheet-body aq-tp-reading');body.tabIndex=0;
  const foot=el('footer','tp-preview-foot');
  const close=el('button','tp-preview-close','إغلاق');close.type='button';close.onclick=()=>sheet.close();
  const detailsLink=el('a','tp-preview-full','صفحة البرج كاملة');foot.append(close,detailsLink);
  sheet.append(grip,head,body,foot);root.append(sheet);board.before(profile);board.after(tablist,panel);
  let selection=-1,group=0,source=null,loading=false,epoch=0,trigger;
  const cache=new Map();
  function render() {
    buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===group));b.tabIndex=i===group?0:-1;});
    panel.setAttribute('aria-labelledby',buttons[group].id);
    panel.replaceChildren();
    if(!source){
      const state=el('p','tp-preview-state',loading?'جارٍ تحميل الصفات…':'تعذّر تحميل القراءة هنا.');
      state.setAttribute('role','status');panel.append(state);
      if(!loading){const fallback=openPage.cloneNode(true);panel.append(fallback);}
      return;
    }
    groups[group][1].forEach(j=>{
      const row=el('button','tp-preview-row');row.type='button';row.setAttribute('aria-haspopup','dialog');
      const badge=el('span','tp-preview-row-icon');badge.append(icon(icons[group]));
      const action=el('span','tp-preview-action','عرض التفاصيل');action.append(icon('M15 5l-7 7 7 7'));
      row.append(badge,el('strong','',sections[j]),action);row.onclick=()=>open(j,row);
      panel.append(row);
    });
  }
  function chooseGroup(i) {group=i;render();}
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
  function open(j,row){
    trigger=row; heading.textContent=sections[j];sheetSign.textContent='صفات برج '+names[selection];
    detailsLink.href=tiles[selection].href;
    const doc=new DOMParser().parseFromString(source[j],'text/html');
    body.replaceChildren();safeCopy(doc.body,body);sheet.showModal();body.scrollTop=0;close.focus({preventScroll:true});
  }
  sheet.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
  sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)sheet.close();}});
  async function select(i,remember=true) {
    if(i===selection)return;
    const current=++epoch; selection=i;group=0;loading=true;source=null;
    tiles.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    title.textContent='صفات برج '+names[i];art.src=tiles[i].querySelector('img').src;openPage.href=tiles[i].href;
    if(remember){const u=new URL(location.href);u.searchParams.set('sign',signs[i]);history.replaceState(history.state,'',u);}
    render();
    try{
      let job=cache.get(i);
      if(!job){
        job=fetch('/assets/data/sign-traits/'+signs[i]+'.json').then(async r=>{
          if(!r.ok)throw Error('Reading offline');
          const a=await r.json();
          if(!Array.isArray(a)||a.length!==sections.length||a.some(x=>typeof x!=='string'||!x.trim()))throw Error('Incomplete reading');
          return a;
        }).catch(e=>{cache.delete(i);throw e});cache.set(i,job);
      }
      const data=await job;
      if(current===epoch)source=data;
    }catch(_){}
    if(current===epoch){loading=false;render();}
  }
  tiles.forEach((a,i)=>{
    const mark=el('span','tp-preview-sign-icon');
    const cancer=[['circle',{cx:'6.6',cy:'8.5',r:'2.5'}],['circle',{cx:'17.4',cy:'15.5',r:'2.5'}]];
    mark.append(i===3?icon('M6.6 6C10.9 3.8 16.6 4 20.4 6M17.4 18C13.1 20.2 7.4 20 3.6 18',cancer):icon(glyphs[i]));
    a.prepend(mark);
    a.onclick=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();select(i);};
  });
  root.classList.add('tp-preview-ready');
  const requested=signs.indexOf(new URLSearchParams(location.search).get('sign'));
  select(requested>=0?requested:0,false);
})();
