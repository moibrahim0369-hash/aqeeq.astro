/* The native Matrix pages share one calculator shell. Keep real canonical
   links for direct visits and new tabs; ordinary taps update the browser path
   in the existing hash-routing document, without creating another page load. */
(() => {
  const routes = {
    '/destiny-matrix/': 'matrix',
    '/destiny-matrix-compatibility/': 'matrix-compat',
    '/destiny-matrix-child/': 'matrix-child'
  };
  const paths = Object.fromEntries(Object.entries(routes).map(([path,id])=>[id,path]));
  const metadata = {
  "matrix": {
    "title": "مصفوفة القدر: احسبها من تاريخ ميلادك وافهم شفرات حياتك | عقيق أسترو",
    "description": "احسب مصفوفة القدر بالطاقات الـ22، وتعرّف إلى الرقم المركزي وخطي المال والحب والذيل الكرمي ودروس كل موضع في خريطتك."
  },
  "matrix-compat": {
    "title": "توافق مصفوفة القدر: لماذا تتقاطع مساراتكما؟ | عقيق أسترو",
    "description": "احسب مصفوفة الشراكة من تاريخي الميلاد، واقرأ المركز ومحوري العلاقة والمال والدروس والموضوعات المشتركة بينكما."
  },
  "matrix-child": {
    "title": "مصفوفة القدر للطفل: طباعه ومواهبه وكيف تفهمه | عقيق أسترو",
    "description": "احسب مصفوفة الطفل من تاريخ ميلاده، واستكشف دلالات طباعه وميوله ومواهبه وما قد يحتاجه في علاقته بأهله."
  }
};
  const origin = 'https://aqeeqastro.com';
  const nativeMatrix = () => !!routes[location.pathname];
  function activeId(){return location.hash.slice(1)}
  function syncMetadata(){
    const id=activeId(),data=metadata[id];
    if(!nativeMatrix()||!data)return;
    if(document.title!==data.title)document.title=data.title;
    const url=origin+paths[id],canonical=document.querySelector('link[rel="canonical"]');
    if(canonical&&canonical.getAttribute('href')!==url)canonical.setAttribute('href',url);
    for(const [selector,value] of [
      ['meta[name="description"]',data.description],['meta[property="og:url"]',url],
      ['meta[property="og:title"]',data.title],['meta[property="og:description"]',data.description],
      ['meta[name="twitter:title"]',data.title],['meta[name="twitter:description"]',data.description]
    ]){
      const node=document.querySelector(selector);
      if(node&&node.getAttribute('content')!==value)node.setAttribute('content',value);
    }
    const schema=document.querySelector('head script[type="application/ld+json"]');
    if(schema){
      try{
        const page=JSON.parse(schema.textContent);
        if(page['@type']==='WebPage'&&(page.url!==url||page.name!==data.title||page.description!==data.description)){
          page['@id']=page.url=url;page.name=data.title;page.description=data.description;
          if(id==='matrix')page.image=origin+'/assets/images/chart-examples/destiny-matrix-diagram.webp';
          else delete page.image;
          schema.textContent=JSON.stringify(page);
        }
      }catch(_){/* Leave unrelated or invalid schema untouched. */}
    }
  }
  function normalize(){
    const id=activeId(),path=paths[id];
    if(!nativeMatrix()||!path)return;
    if(path!==location.pathname){
      // The hash setter already created this same-document history entry.
      // Replace just that entry's address; do not add an extra Back step.
      history.replaceState(history.state,'',path+location.search+location.hash);
    }
    syncMetadata();
  }
  window.addEventListener('hashchange',normalize);
  window.addEventListener('popstate',normalize);
  function init(){
    normalize();
    const title=document.querySelector('head title');
    if(title)new MutationObserver(syncMetadata).observe(title,{childList:true,characterData:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  let switchSerial=0,stopAlign=null;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('nav[data-matrix-mode-links] a');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin || !nativeMatrix()) return;
    const id = routes[link.pathname];
    const dest = id && document.getElementById(id);
    if (!dest?.hasAttribute('data-matrix-flow')) return;
    event.preventDefault();
    if (location.hash === '#' + id) { normalize(); return; }
    if(stopAlign)stopAlign();
    const fromNav=link.closest('nav[data-matrix-mode-links]');
    const desired=fromNav.getBoundingClientRect().top,serial=++switchSerial;
    location.hash = id;
    normalize();
    // One alignment before paint, not a delayed animation or repeated scroll.
    // The individual route uses document scrolling; the others use fixed panels.
    function align(){
      if(serial!==switchSerial||location.hash!=='#'+id)return;
      const nav=dest.querySelector('nav[data-matrix-mode-links]');
      if(!nav?.getClientRects().length)return;
      const delta=nav.getBoundingClientRect().top-desired;
      if(Math.abs(delta)<1)return;
      if(getComputedStyle(dest).position==='fixed')dest.scrollTop+=delta;
      else window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:'instant'});
    }
    align();
    requestAnimationFrame(align);
    // The existing shared route listener resets all scroll containers after a
    // normal navigation. For this one explicit in-place tab switch, catch its
    // zero reset in the scroll event before the next paint. Do not fight the
    // visitor's own scroll, and never keep polling or moving the page.
    const inputEvents=['pointerdown','touchstart','wheel','keydown'];
    let timer;
    function cleanup(){
      clearTimeout(timer);
      window.removeEventListener('scroll',guard,true);
      inputEvents.forEach(type=>window.removeEventListener(type,cleanup,true));
      if(stopAlign===cleanup)stopAlign=null;
    }
    function guard(){
      if(serial!==switchSerial||location.hash!=='#'+id){cleanup();return;}
      const nav=dest.querySelector('nav[data-matrix-mode-links]');
      if(!nav?.getClientRects().length)return;
      const ownerY=getComputedStyle(dest).position==='fixed'?dest.scrollTop:window.scrollY;
      if(ownerY===0&&nav.getBoundingClientRect().top-desired>1){
        align();cleanup();
      }
    }
    stopAlign=cleanup;
    window.addEventListener('scroll',guard,{capture:true,passive:true});
    inputEvents.forEach(type=>window.addEventListener(type,cleanup,{capture:true,passive:true}));
    timer=setTimeout(cleanup,600);
  }, true);
})();
