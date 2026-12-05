/* تبويب «أسرار علوم الطاقة» في صفحة كل المقالات — بدون تغيير أي نص موجود. */
(function () {
  'use strict';
  if (window.__bgt) return; window.__bgt = true;
  var HUE = [340, 265, 20, 200, 150, 310, 45, 230, 0, 170, 290, 25];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function grad(cat) {
    var h = HUE[Math.abs(String(cat).length * 7 + String(cat).charCodeAt(0)) % HUE.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',42%,88%)"/><stop offset="1" stop-color="hsl(' + h + ',38%,62%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  var CSS = '#bgt-bar{display:flex;gap:8px;overflow-x:auto;padding:10px 14px;scrollbar-width:none}'
    + '#bgt-bar::-webkit-scrollbar{display:none}'
    + '#bgt-bar button{flex:0 0 auto;border:1px solid rgba(200,150,58,.4);background:#fff;color:#6b4a2a;border-radius:999px;padding:8px 14px;font:800 12px AqCairo,Cairo,sans-serif;white-space:nowrap}'
    + '#bgt-bar button.on{background:#c8a04a;border-color:#c8a04a;color:#fff}'
    + '#bgt-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 14px 40px}'
    + '#bgt-grid a{position:relative;display:block;border-radius:16px;overflow:hidden;min-height:150px;background-size:cover;background-position:center;text-decoration:none;box-shadow:0 6px 18px rgba(90,55,30,.10)}'
    + '#bgt-grid a span{position:absolute;inset:0;padding:10px;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(38,20,10,.72))}'
    + '#bgt-grid a b{font:800 9.5px AqCairo,Cairo,sans-serif;color:#f7e6bf}'
    + '#bgt-grid a strong{font:700 13px/1.45 AqCairo,Cairo,sans-serif;color:#fff;margin-top:4px}';
  function style() { if (document.getElementById('bgt-css')) return; var s = document.createElement('style'); s.id = 'bgt-css'; s.textContent = CSS; document.head.appendChild(s); }
  function go() {
    var grid = document.getElementById('boldGrid'); if (!grid) return;
    var cards = [].slice.call(grid.querySelectorAll('.bg-card'));
    if (!cards.length) return;
    style();
    fetch('assets/data/energy/index.json').then(function (r) { return r.json(); }).then(function (d) {
      var list = (d.items || []).slice().sort(function (x, y) { return String(y.publishedAt || '') < String(x.publishedAt || '') ? -1 : 1; });
      var step = Math.max(1, Math.round(cards.length / Math.max(1, list.length)));
      var frag = document.createDocumentFragment();
      var holders = [];
      list.forEach(function (it, k) {
        var a = document.createElement('a');
        a.className = 'bg-card'; a.href = '#'; a.setAttribute('data-eid', it.id);
        a.style.setProperty('--img', grad(it.category));
        a.innerHTML = '<span class="bg-body"><span class="bg-tag">علوم الطاقة</span><strong>' + esc(it.title) + '</strong><span class="bg-more">اقرأ</span></span>';
        holders.push(a);
      });
      var idx = 0;
      holders.forEach(function (a, k) {
        var at = Math.min(cards.length - 1, (k + 1) * step + k);
        var ref = cards[at];
        if (ref && ref.parentNode === grid) grid.insertBefore(a, ref.nextSibling); else grid.appendChild(a);
      });
      grid.addEventListener('click', function (e) {
        var a = e.target.closest('a[data-eid]'); if (!a) return; e.preventDefault();
        if (window.AqEnergy) window.AqEnergy.open(a.getAttribute('data-eid'));
      });
    }).catch(function () { });
  }
  var n = 0, iv = setInterval(function () { if (document.getElementById('boldGrid')) { clearInterval(iv); setTimeout(go, 600); } else if (++n > 80) clearInterval(iv); }, 250);
})();
