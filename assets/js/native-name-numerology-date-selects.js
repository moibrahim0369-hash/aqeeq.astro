/* منتقي تاريخ واضح (يوم / شهر / سنة) يعمل فوق حقول date الأصلية دون تغيير منطقها:
   القيمة تُكتب في الحقل الأصلي بصيغة YYYY-MM-DD ويُطلق عليه input/change. */
(function () {
  'use strict';
  // This component exists in two historical bundles. Only one observer/sync
  // loop may exist per document, even when both bundles are loaded.
  if (window.__aqDateSelectorsInstalled) return;
  window.__aqDateSelectorsInstalled = true;
  var bindings = new Set(), observer = null, timer = null, scanTimer = null;
  var BIRTH_IDS = new Set(['q-date','m-date','lp-date','syn-date-a','syn-date-b','eam-b-date','mxm-d1','mxm-d2','mxm-d3','mxc-d1','mxc-d2','mxk-d','kt-date','iv-date','y27-date','f-date','cp1-date','cp2-date','mc-date']);
  function track(inp, sync) {
    var binding = { inp: inp, sync: sync };
    bindings.add(binding);
    inp.addEventListener('input', sync);
    inp.addEventListener('change', sync);
    inp.tabIndex = -1; // hidden source, not a second keyboard target
    sync();
  }
  function syncAll() {
    if (document.hidden) return;
    bindings.forEach(function (b) {
      if (!b.inp.isConnected) { bindings.delete(b); return; }
      b.sync();
    });
  }
  function updateDays(inp, d, m, y, pad) {
    var dv = +d.value, mv = +m.value, yv = +y.value;
    var now = new Date(), max = mv && yv ? new Date(yv, mv, 0).getDate() : 31;
    if (BIRTH_IDS.has(inp.id) && yv === now.getFullYear() && mv === now.getMonth() + 1) max = Math.min(max, now.getDate());
    // Don't silently change a birthday; ask for a new day when the old day
    // doesn't exist in the chosen month. Keep non-birth tools' legacy clamp.
    if (dv > max) { dv = BIRTH_IDS.has(inp.id) ? 0 : max; d.value = dv ? String(dv) : ''; }
    Array.prototype.forEach.call(d.options, function (o) { if (o.value) o.disabled = +o.value > max; });
    var future = BIRTH_IDS.has(inp.id) && yv && mv && dv && (yv > now.getFullYear() || (yv === now.getFullYear() && (mv > now.getMonth() + 1 || (mv === now.getMonth() + 1 && dv > now.getDate()))));
    d.setCustomValidity(future ? 'تاريخ الميلاد لا يمكن أن يكون في المستقبل.' : '');
    return future ? '' : (dv && mv && yv ? yv + '-' + pad(mv) + '-' + pad(dv) : '');
  }
  var IDS = ['m-date', 'lp-date', 'f-date', 'syn-date-a', 'syn-date-b', 'eam-b-date', 'mxm-d1', 'mxm-d2', 'mxm-d3', 'mxc-d1', 'mxc-d2', 'mxk-d', 'y27-date', 'kt-date', 'iv-date'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ARN(s) { return String(s).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; return o; }
  function mk(ph, cls, label) {
    var s = document.createElement('select'); s.className = cls; s.required = true; s.setAttribute('aria-label', label);
    s.appendChild(opt('', ph)); return s;
  }
  function enhance(inp) {
    if (!inp || inp.__aqds) return; inp.__aqds = true;
    var displayNumber = inp.id === 'f-date' ? String : ARN;
    var wrap = document.createElement('div'); wrap.className = 'aq-ds'; wrap.dir = 'rtl';
    var d = mk('اليوم', 'aq-ds-d', 'اليوم'), m = mk('الشهر', 'aq-ds-m', 'الشهر'), y = mk('السنة', 'aq-ds-y', 'السنة');
    for (var i = 1; i <= 31; i++) d.appendChild(opt(String(i), displayNumber(String(i))));
    MONTHS.forEach(function (n, i) { m.appendChild(opt(String(i + 1), n)); });
    var now = new Date().getFullYear();
    for (var yy = now; yy >= 1900; yy--) y.appendChild(opt(String(yy), displayNumber(String(yy))));
    wrap.appendChild(d); wrap.appendChild(m); wrap.appendChild(y);
    inp.parentNode.insertBefore(wrap, inp.nextSibling);
    inp.classList.add('aq-ds-src');
    if (BIRTH_IDS.has(inp.id)) inp.max = now + '-' + pad2(new Date().getMonth()+1) + '-' + pad2(new Date().getDate());
    var last = '';
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function fromSelects() {
      var v = updateDays(inp, d, m, y, pad);
      last = v;
      if (inp.value !== v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    function toSelects() {
      var v = inp.value; if (v === last) return; last = v;
      var p = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
      if (p) { y.value = String(+p[1]); m.value = String(+p[2]); d.value = String(+p[3]); updateDays(inp, d, m, y, pad2); } else { y.value = ''; m.value = ''; d.value = ''; updateDays(inp, d, m, y, pad2); }
    }
    [d, m, y].forEach(function (s) { s.addEventListener('change', fromSelects); });
    track(inp, toSelects);
  }
  /* موسّع: يشمل أي حقل تاريخ/ساعة آخر في الموقع بنفس الأسلوب (يوم / شهر / سنة — ساعة / دقيقة / ص م) */
  function mkx(ph, cls, label, req) {
    var s = document.createElement('select'); s.className = cls; s.required = !!req; s.setAttribute('aria-label', label);
    s.appendChild(opt('', ph)); return s;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function enhanceDate(inp) {
    if (!inp || inp.__aqds) return; inp.__aqds = true;
    var wrap = document.createElement('div'); wrap.className = 'aq-dsx aq-dsx-date'; wrap.dir = 'rtl';
    var d = mkx('اليوم', 'aq-dsx-d', 'اليوم', inp.required), m = mkx('الشهر', 'aq-dsx-m', 'الشهر', inp.required), y = mkx('السنة', 'aq-dsx-y', 'السنة', inp.required);
    var skyDate = inp.id === 'swc-date' && document.body.classList.contains('aq-live-sky-tabs');
    var showN = skyDate ? String : ARN;
    for (var i = 1; i <= 31; i++) d.appendChild(opt(String(i), showN(String(i))));
    MONTHS.forEach(function (n, i) { m.appendChild(opt(String(i + 1), n)); });
    var now = new Date().getFullYear();
    for (var yy = skyDate ? 2100 : now; yy >= 1900; yy--) y.appendChild(opt(String(yy), showN(String(yy))));
    wrap.appendChild(d); wrap.appendChild(m); wrap.appendChild(y);
    inp.parentNode.insertBefore(wrap, inp.nextSibling);
    inp.classList.add('aq-dsx-src');
    if (BIRTH_IDS.has(inp.id)) inp.max = now + '-' + pad2(new Date().getMonth()+1) + '-' + pad2(new Date().getDate());
    var last = null;
    function fromSel() {
      var v = updateDays(inp, d, m, y, pad2);
      last = v;
      if (inp.value !== v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    function toSel() {
      var v = inp.value; if (v === last) return; last = v;
      var p = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
      if (p) { y.value = String(+p[1]); m.value = String(+p[2]); d.value = String(+p[3]); updateDays(inp, d, m, y, pad2); } else { y.value = ''; m.value = ''; d.value = ''; updateDays(inp, d, m, y, pad2); }
    }
    [d, m, y].forEach(function (x) { x.addEventListener('change', fromSel); });
    track(inp, toSel);
  }
  function enhanceTime(inp) {
    if (!inp || inp.__aqds) return; inp.__aqds = true;
    var displayNumber = inp.id === 'f-time' || (inp.id === 'swc-time' && document.body.classList.contains('aq-live-sky-tabs')) ? String : ARN;
    var wrap = document.createElement('div'); wrap.className = 'aq-dsx aq-dsx-time' + (inp.closest && inp.closest('#chart,#matrix,#lifepath,#year2027,#karmic') ? ' aq-ds' : ''); wrap.dir = 'rtl';
    var h = mkx('ساعة', 'aq-dsx-h', 'الساعة', inp.required), mi = mkx('دقيقة', 'aq-dsx-mi', 'الدقيقة', false), ap = mkx('ص / م', 'aq-dsx-ap', 'صباحًا أو مساءً', inp.required);
    for (var i = 1; i <= 12; i++) h.appendChild(opt(String(i), displayNumber(String(i))));
    for (var j = 0; j < 60; j++) mi.appendChild(opt(String(j), displayNumber(pad2(j))));
    ap.appendChild(opt('am', 'صباحًا')); ap.appendChild(opt('pm', 'مساءً'));
    wrap.appendChild(h); wrap.appendChild(mi); wrap.appendChild(ap);
    inp.parentNode.insertBefore(wrap, inp.nextSibling);
    inp.classList.add('aq-dsx-src');
    var last = null;
    function fromSel() {
      var hv = +h.value, mv = +mi.value || 0, av = ap.value, v = '';
      if (hv && av) { var h24 = hv % 12 + (av === 'pm' ? 12 : 0); v = pad2(h24) + ':' + pad2(mv); }
      last = v;
      if (inp.value !== v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    function toSel() {
      var v = inp.value; if (v === last) return; last = v;
      var p = /^(\d{1,2}):(\d{2})/.exec(v || '');
      if (p) { var hh = +p[1]; ap.value = hh >= 12 ? 'pm' : 'am'; h.value = String(hh % 12 === 0 ? 12 : hh % 12); mi.value = String(+p[2]); } else { h.value = ''; mi.value = ''; ap.value = ''; }
    }
    [h, mi, ap].forEach(function (x) { x.addEventListener('change', fromSel); });
    track(inp, toSel);
  }
  // Canonical Name Numerology needs one date picker initially. Keep every raw
  // field and handler; mount original sibling pickers before legacy navigation.
  var nameNumerologyScope = /^\/name-numerology\/(?:index\.html)?$/.test(location.pathname) &&
    !!window.AqNativeRoute && window.AqNativeRoute.hash === '#lifepath' &&
    /^(#lifepath)?$/.test(location.hash) &&
    !['legacy','print','pdf','embed','download','checkout','payment','result'].some(function(k){return new URLSearchParams(location.search).has(k)});
  function runAll() {
    if(nameNumerologyScope && !/^(#lifepath)?$/.test(location.hash)) nameNumerologyScope = false;
    var homeOnly = /^\/(?:index\.html)?$/.test(location.pathname) && document.documentElement.hasAttribute('data-aq-home-stable') && /^(#home)?$/.test(location.hash);
    function eligible(inp) {
      if (!inp) return false;
      if(nameNumerologyScope){var scope = inp.closest('section.sec');return !scope || scope.id === 'lifepath';}
      var sec = homeOnly && inp.closest('main > section.sec');
      return !sec || sec.id === 'home';
    }
    IDS.forEach(function (id) { var inp=document.getElementById(id); if(eligible(inp)) enhance(inp); });
    var ds = document.querySelectorAll('input[type="date"],input.aq-ar-date');
    for (var i = 0; i < ds.length; i++) { if (eligible(ds[i]) && !ds[i].__aqds && IDS.indexOf(ds[i].id) < 0 && ds[i].id !== 'sky-date') enhanceDate(ds[i]); }
    var ts = document.querySelectorAll('input[type="time"],input.aq-ar-time');
    for (var k = 0; k < ts.length; k++) { if (eligible(ts[k]) && !ts[k].__aqds && ts[k].id !== 'sky-time') enhanceTime(ts[k]); }
  }
  function run() {
    runAll();
    if (!timer) {
      timer = setInterval(syncAll, 500); // single lightweight fallback for silent profile autofill
      document.addEventListener('visibilitychange', syncAll);
    }
    if (!observer && window.MutationObserver) {
      observer = new MutationObserver(function (records) {
        var relevant = false;
        for (var i = 0; i < records.length && !relevant; i++) {
          relevant = Array.prototype.some.call(records[i].addedNodes, function (el) {
            return el.nodeType === 1 && (el.matches('input[type="date"],input[type="time"],input.aq-ar-date,input.aq-ar-time') ||
              el.querySelector('input[type="date"],input[type="time"],input.aq-ar-date,input.aq-ar-time'));
          });
        }
        if (!relevant) return;
        clearTimeout(scanTimer); scanTimer = setTimeout(runAll, 50);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else run();
  if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute('data-aq-home-stable'))window.addEventListener('hashchange',runAll);
  if(nameNumerologyScope){window.addEventListener('hashchange',runAll,true);window.addEventListener('popstate',runAll,true);}
  setTimeout(runAll, 1200);
})();

/* Name-only legacy insert race guard: both the tree and the menu historically
   append after the same summary node. Keep the established tree-before-menu
   document order, irrespective of which asynchronous renderer completes first.
   This does not affect /life-path/, other routes or any reading calculation. */
(function(){
  if(!/^\/name-numerology\/(?:index\.html)?$/.test(location.pathname)||
      window.AqNativeRoute?.hash!=='#lifepath'||!/^(#lifepath)?$/.test(location.hash)||
      ['legacy','print','pdf','embed','download','checkout','payment','result'].some(k=>new URLSearchParams(location.search).has(k)))return;
  function run(){
    const host=document.getElementById('lpresult');if(!host)return;
    const sync=()=>{
      if(!/^(#lifepath)?$/.test(location.hash)){ob.disconnect();return;}
      const tree=host.querySelector(':scope > .lptree-root'),menu=host.querySelector(':scope > .lpg');
      if(tree&&menu&&(menu.compareDocumentPosition(tree)&Node.DOCUMENT_POSITION_FOLLOWING))host.insertBefore(tree,menu);
    };
    const ob=new MutationObserver(sync);ob.observe(host,{childList:true});
    window.addEventListener('hashchange',sync,true);sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
