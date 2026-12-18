/* Archived events start with the original public reading in the HTML.
   Add the same optional aspect prose as the on-site reader, through its
   existing content-access layer only. Never copy protected prose into HTML. */
(function () {
  'use strict';
  var order = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  var pending = new Map(), loaded = new WeakSet(), accessReady;
  function groupOf(pair) {
    var parts=String(pair || '').split('|'), p=order.indexOf(parts[0]), q=order.indexOf(parts[1]);
    if (parts.length!==3 || p<0 || q<=p || !['conj','sext','square','trine','opp'].includes(parts[2])) return '';
    return parts.includes('moon')?'moon':parts[0];
  }
  function script(src) {
    return new Promise(function (resolve,reject) {
      var tag = document.createElement('script');
      tag.src = src;
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.appendChild(tag);
    });
  }
  function line(section,parent,tag,text) {
    var standalone=section.dataset.aqReadingStyle==='standalone';
    var modal=section.dataset.aqReadingStyle==='horoscope';
    var el=document.createElement((standalone||modal)&&tag==='h2'?'h4':tag);
    if(modal) el.className=tag==='h2'?'sgday-section':'swp-read';
    if(standalone) el.className=tag==='h2'?'dfx-blk dfx-bh':'dfx-blk';
    el.textContent=text; parent.appendChild(el);
  }
  function render(section,pair,file) {
    if (!section.isConnected || !file || typeof file !== 'object' || file.locked === true) return;
    if (!Object.hasOwn(file,pair)) return;
    var e = file[pair], hash = 0;
    for (var i=0;i<pair.length;i++) hash=(hash*31+pair.charCodeAt(i))>>>0;
    if (e && e.alt && (hash+Math.floor(Date.now()/864e5))%2) e=e.alt;
    if (!e || !Array.isArray(e.t)) return;
    var paragraphs=e.t.filter(function(x){return typeof x==='string' && x.trim();});
    if (!paragraphs.length) return;
    var content=document.createDocumentFragment();
    line(section,content,'h2','قراءة الزاوية من مكتبة عقيق');
    paragraphs.forEach(function(text){ line(section,content,'p',text); });
    if (typeof e.q==='string' && e.q.trim()) {
      line(section,content,'h2','سؤال للتأمل'); line(section,content,'p',e.q);
    }
    section.replaceChildren(content);
    section.hidden=false;
    loaded.add(section);
  }
  async function ensureAccess() {
    if (typeof window.AqLockFile==='function') return;
    if (!accessReady) {
      accessReady=(async function(){
        if (!window.aqeeqSupabase) {
          if (!window.supabase) await script('/assets/js/vendor/supabase-umd.js');
          await import('/supabase-client.js');
        }
        await script('/assets/js/astro-lock-v1.js');
      })().finally(function(){ accessReady=null; });
    }
    await accessReady;
  }
  function request(group) {
    if (!pending.has(group)) pending.set(group,(async function(){
      await ensureAccess();
      if (typeof window.AqLockFile!=='function') return null;
      return window.AqLockFile('sky-aspects/'+group+'.json');
    })().finally(function(){ pending.delete(group); }));
    return pending.get(group);
  }
  async function load(section) {
    if (!section || !section.isConnected || loaded.has(section)) return;
    var pair=section.dataset.aqEventAspect, group=groupOf(pair);
    if (!group) return;
    try {
      // Use the same access service as the standalone reader. Keep the
      // original public prose if the service does not return the exact text.
      var file=await request(group);
      if(section.isConnected && section.dataset.aqEventAspect===pair) render(section,pair,file);
    } catch (_) { /* Leave the original public reading in place. */ }
  }
  window.AqForecastEventEditorial={load:load};
  var section=document.querySelector('[data-aq-event-aspect]');
  if (!section || !groupOf(section.dataset.aqEventAspect)) return;
  if ('IntersectionObserver' in window) {
    var observer=new IntersectionObserver(function (entries) {
      if (entries.some(function(entry){return entry.isIntersecting;})) { observer.disconnect(); load(section); }
    },{rootMargin:'500px'});
    observer.observe(section.parentNode);
  } else load(section);
})();
