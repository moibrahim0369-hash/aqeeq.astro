/* سطر «من أسرار علوم الطاقة» داخل قسم «قراءات لا يقولها أحد» — بديل القسم الكبير في الهوم.
   لا يغيّر أي نص: يستخدم نصوص القسم الموجودة، والقراءة تفتح في نفس قارئ الطاقة. */
(function () {
  'use strict';
  if (window.__enRow) return; window.__enRow = true;
  var HUE = [340, 265, 20, 200, 150, 310, 45, 230, 0, 170, 290, 25];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function grad(cat) {
    var h = HUE[Math.abs(String(cat).length * 7 + String(cat).charCodeAt(0)) % HUE.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',42%,88%)"/><stop offset="1" stop-color="hsl(' + h + ',38%,62%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/><circle cx="300" cy="46" r="52" fill="hsla(' + h + ',45%,70%,.55)"/><circle cx="70" cy="210" r="70" fill="hsla(' + h + ',40%,75%,.45)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  var CSS = '#energy-secrets{display:none!important}'
    + '#en-merged{display:none}'
    + ''
    + '';
  function style() { if (document.getElementById('en-row-css')) return; var s = document.createElement('style'); s.id = 'en-row-css'; s.textContent = CSS; document.head.appendChild(s); }
  function card(it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dfx-card';
    b.style.setProperty('--img', grad(it.category));
    b.setAttribute('data-eid', it.id);
    b.innerHTML = '<span class="dfx-top"><b>علوم الطاقة</b></span><span class="dfx-mid"><strong>' + esc(it.title) + '</strong><span class="dfx-lead">' + esc(it.hook || '') + '</span></span><span class="dfx-more">عرض المزيد<i aria-hidden="true">←</i></span>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (window.AqEnergy) window.AqEnergy.open(it.id); }, true);
    return b;
  }
  function delegated() {
    if (window.__enRowClick) return; window.__enRowClick = true;
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('[data-eid]'); if (!c) return;
      e.preventDefault(); e.stopPropagation();
      if (window.AqEnergy) window.AqEnergy.open(c.getAttribute('data-eid'));
    }, true);
  }
  function ensure(items) {
    var trk = document.querySelector('#dfx-tr .dfx-track'); if (!trk) return;
    if (trk.querySelector('[data-en]')) return;
    var list = items.slice(0, 4), pos = 1;
    list.forEach(function (it) {
      var c = card(it);
      c.setAttribute('data-en', '1');
      var ref = trk.children[pos];
      if (ref) trk.insertBefore(c, ref); else trk.appendChild(c);
      pos += 2;
    });
  }
  function build(items) {
    var trk = document.querySelector('#dfx-tr .dfx-track'); if (!trk) return;
    style();
    delegated();
    if (!document.getElementById('en-merged')) { var mark = document.createElement('span'); mark.id = 'en-merged'; mark.hidden = true; document.body.appendChild(mark); }
    ensure(items);
    if (window.MutationObserver) {
      try { new MutationObserver(function () { ensure(items); }).observe(trk, { childList: true }); } catch (e) { }
    }
    if (!window.__enRowGuard) { window.__enRowGuard = setInterval(function () { ensure(items); }, 1500); }
  }
  function go() {
    fetch('assets/data/energy/index.json').then(function (r) { return r.json(); }).then(function (d) {
      var items = (d.items || []).slice().sort(function (x, y) { return String(y.publishedAt || '') < String(x.publishedAt || '') ? -1 : 1; });
      var n = 0, iv = setInterval(function () {
        if (document.querySelector('#dfx-tr .dfx-track .dfx-card')) { clearInterval(iv); build(items); }
        else if (++n > 120) clearInterval(iv);
      }, 250);
    }).catch(function () { });
  }
  if (document.readyState === 'complete') setTimeout(go, 800); else window.addEventListener('load', function () { setTimeout(go, 800); });
})();
