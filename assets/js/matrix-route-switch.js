/* The three calculators are already in this document. Keep the anchors as
   canonical links for new tabs and no-JS, but switch in place on an ordinary tap. */
(() => {
  const routes = {
    '/destiny-matrix/': 'matrix',
    '/destiny-matrix-compatibility/': 'matrix-compat',
    '/destiny-matrix-child/': 'matrix-child'
  };
  let switchSerial=0,stopAlign=null;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('nav[data-matrix-mode-links] a');
    if (!link || link.target || link.hasAttribute('download')) return;
    const id = routes[link.pathname];
    const dest = id && document.getElementById(id);
    if (!dest?.hasAttribute('data-matrix-flow')) return;
    event.preventDefault();
    if (location.hash === '#' + id) return;
    if(stopAlign)stopAlign();
    const fromNav=link.closest('nav[data-matrix-mode-links]');
    const desired=fromNav.getBoundingClientRect().top,serial=++switchSerial;
    location.hash = id;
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
