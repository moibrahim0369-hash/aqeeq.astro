/* Aqeeq Astro — independent, optional extended Gene Keys contemplation layer. */
(function () {
  'use strict';
  const host = document.getElementById('gk-out');
  if (!host) return;
  let library, inFlight, lastFailure = 0, scheduled = false;
  const ids = ['lifework','evolution','radiance','purpose','attraction','iq','eq','sq','core','culture','pearl'];
  const asset = '/assets/data/gk-editorial-expanded.v1.json';
  function paragraphs(p) {
    return Array.isArray(p) && p.length && p.every(t => typeof t === 'string' && t.trim());
  }
  function validate(d) {
    return d && d.version === 1 &&
      Array.from({length:64}, (_, i) => i+1).every(i => paragraphs(d.keys?.[i])) &&
      Array.from({length:6}, (_, i) => i+1).every(i => paragraphs(d.lines?.[i])) &&
      ids.every(id => paragraphs(d.spheres?.[id]) &&
        paragraphs(d.positionLines?.[id]) && d.positionLines[id].length === 6 &&
        ids.includes(d.connections?.[id]?.to) && typeof d.connections[id].text === 'string');
  }
  function getLibrary() {
    if (library) return Promise.resolve(library);
    if (inFlight) return inFlight;
    // Keep the original reading fully usable if the extension is temporarily unavailable.
    if (Date.now() - lastFailure < 1500) return Promise.resolve(null);
    inFlight = fetch(asset, {credentials:'same-origin'}).then(r => {
      if (!r.ok) throw Error('Editorial response');
      return r.json();
    }).then(d => {
      if (!validate(d)) throw Error('Editorial schema');
      library = d;
      return library;
    }).catch(() => { lastFailure=Date.now(); return null; })
      .finally(() => { inFlight=null; });
    return inFlight;
  }
  function addSection(parent, title, texts) {
    const heading=document.createElement('h6');
    heading.className='aqm-g-h2'; heading.textContent=title;
    parent.appendChild(heading);
    texts.forEach(text => {
      const p=document.createElement('p');
      p.className='aqm-g-p'; p.textContent=text; parent.appendChild(p);
    });
  }
  function info(id) {
    const node=host.querySelector('svg.aq-gk-profile [data-gk-sphere="'+id+'"]');
    if (!node) return null;
    const value=node.dataset.gkValue, match=/^(\d{1,2})\.([1-6])$/.exec(value||'');
    if (!match || +match[1]<1 || +match[1]>64) return null;
    return { value, gate:+match[1], line:+match[2], label:node.dataset.gkLabel, gift:node.dataset.gkGift };
  }
  function render(card, id, value, d) {
    if (!d || !card.isConnected || card.dataset.gkOpen!=='1') return;
    const key=info(id);
    if (!key || key.value!==value) return;
    const body=card.querySelector('.aqm-acc-body');
    if (!body || body.querySelector('[data-gk-editorial]')) return;
    const el=document.createElement('div');
    el.dataset.gkEditorial=key.value;
    el.dataset.gkEditorialSphere=id;
    addSection(el,'قراءة أعمق للمفتاح '+key.gate, d.keys[key.gate]);
    addSection(el,'في دائرة '+key.label, d.spheres[id]);
    addSection(el,'كيف يلوّن الخط '+key.line+' هذه الدائرة', [...d.lines[key.line],d.positionLines[id][key.line-1]]);
    const connection=d.connections[id], other=info(connection.to);
    if (other) {
      addSection(el,'صلة تستحق التأمل: '+other.label+' · '+other.value, [connection.text]);
    }
    body.insertBefore(el,body.querySelector('.gk-close-detail')||null);
  }
  function scan() {
    scheduled=false;
    if(host.hidden) return;
    host.querySelectorAll('[data-gk-organized] .aqm-acc-item.open').forEach(card => {
      if(card.dataset.gkOpen!=='1' || card.querySelector('[data-gk-editorial]')) return;
      const id=card.id.replace(/^gk-acc-/,'');
      if(!ids.includes(id)) return;
      const key=info(id);
      if(key) getLibrary().then(d=>render(card,id,key.value,d));
    });
  }
  function schedule() {
    if(scheduled) return;
    scheduled=true; requestAnimationFrame(scan);
  }
  new MutationObserver(schedule).observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-gk-open']});
  schedule();
})();
