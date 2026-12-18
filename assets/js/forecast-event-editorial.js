/* Archived events start with the original public reading in the HTML.
   Add the same optional aspect prose as the on-site reader, through its
   existing content-access layer only. Never copy protected prose into HTML. */
(function () {
  'use strict';
  var section = document.querySelector('[data-aq-event-aspect]');
  if (!section) return;
  var pair = section.dataset.aqEventAspect;
  var order = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  var parts = String(pair || '').split('|');
  var p = order.indexOf(parts[0]), q = order.indexOf(parts[1]);
  if (parts.length !== 3 || p < 0 || q <= p || !['conj','sext','square','trine','opp'].includes(parts[2])) return;
  var group = parts.indexOf('moon') >= 0 ? 'moon' : parts[0];

  function script(src) {
    return new Promise(function (resolve,reject) {
      var tag = document.createElement('script');
      tag.src = src;
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.appendChild(tag);
    });
  }
  function line(parent,tag,text) {
    var standalone=section.dataset.aqReadingStyle==='standalone';
    var el=document.createElement(standalone&&tag==='h2'?'h4':tag);
    if(standalone) el.className=tag==='h2'?'dfx-blk dfx-bh':'dfx-blk';
    el.textContent=text; parent.appendChild(el);
  }
  function render(file) {
    if (!section.isConnected || !file || typeof file !== 'object' || file.locked === true) return;
    if (!Object.hasOwn(file,pair)) return;
    var e = file[pair], hash = 0;
    for (var i=0;i<pair.length;i++) hash=(hash*31+pair.charCodeAt(i))>>>0;
    if (e && e.alt && (hash+Math.floor(Date.now()/864e5))%2) e=e.alt;
    if (!e || !Array.isArray(e.t)) return;
    var paragraphs=e.t.filter(function(x){return typeof x==='string' && x.trim();});
    if (!paragraphs.length) return;
    var content=document.createDocumentFragment();
    line(content,'h2','قراءة الزاوية من مكتبة عقيق');
    paragraphs.forEach(function(text){ line(content,'p',text); });
    if (typeof e.q==='string' && e.q.trim()) {
      line(content,'h2','سؤال للتأمل'); line(content,'p',e.q);
    }
    section.replaceChildren(content);
    section.hidden=false;
  }
  async function load() {
    try {
      if (!window.AqLockFile) {
        if (!window.aqeeqSupabase) {
          if (!window.supabase) await script('/assets/js/vendor/supabase-umd.js');
          await import('/supabase-client.js');
        }
        await script('/assets/js/astro-lock-v1.js');
      }
      if (typeof window.AqLockFile==='function') render(await window.AqLockFile('sky-aspects/'+group+'.json'));
    } catch (_) { /* The already-public archive reading remains available. */ }
  }
  if ('IntersectionObserver' in window) {
    var observer=new IntersectionObserver(function (entries) {
      if (entries.some(function(entry){return entry.isIntersecting;})) { observer.disconnect(); load(); }
    },{rootMargin:'500px'});
    observer.observe(section.parentNode);
  } else load();
})();
