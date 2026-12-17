/* Route-specific educational guides. Direct pages already contain static HTML.
 * Only the shared entry loads a guide on demand. No result or engine changes. */
(() => {
  const section = document.getElementById('astro-maps');
  const slot = document.getElementById('aq-vedic-specialized-slot');
  if (!section || !slot) return;
  const charts = new Set([2,3,4,5,6,7,8,9,10,11,12,16,20,24,27,30,40,45,60].map(n => 'c:'+n));
  const tools = new Set(['c:sun','c:moon','nak','dasha','pratyantar','sade','shadbala','ashtakavarga','varshaphala']);
  const loaded = new Map();
  let active = '', pending = null;
  function requested() {
    if (location.hash !== '#astro-maps/sidereal' || section.classList.contains('eam-view-result')) return '';
    let key = new URLSearchParams(location.search).get('vedic') || window.AqNativeRoute?.params?.vedic || '';
    if (key === 'lunar') key = 'nak';
    return charts.has(key) || tools.has(key) ? key : '';
  }
  function load(file) {
    if (!loaded.has(file)) {
      const job = fetch('/assets/data/vedic-editorial-'+file+'.json?v=20261217', {credentials:'same-origin'}).then(r => {
        if (!r.ok) throw Error('Editorial guide unavailable');
        return r.json();
      }).catch(e => { loaded.delete(file); throw e; });
      loaded.set(file, job);
    }
    return loaded.get(file);
  }
  function sync() {
    const key = requested();
    if (key !== active) { active = key; pending = null; }
    if (!key) { slot.hidden = true; return; }
    if (slot.dataset.vedicKey === key && slot.firstElementChild) { slot.hidden = false; return; }
    slot.hidden = true;
    if (pending === key) return;
    pending = key;
    load(charts.has(key) ? 'vargas' : 'tools').then(data => {
      if (requested() !== key || active !== key || !data[key]?.html) return;
      slot.innerHTML = data[key].html;
      slot.dataset.vedicKey = key;
      slot.hidden = false;
    }).catch(() => { if (active === key) slot.hidden = true; })
      .finally(() => { if (pending === key) pending = null; });
  }
  sync();
  addEventListener('hashchange',sync);
  addEventListener('popstate',sync);
  new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['class','data-eam-page']});
})();
