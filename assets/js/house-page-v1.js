/* صفحة /chart/house/ — البيوت الاثنا عشر في الخريطة الفلكية.
   كل حاجة من جداول الموقع المدمجة في الصفحة (#hs-data). مفيش أرقام بيوت حسابية
   ولا نصوص مقفولة. */
(function () {
  'use strict';
  var node = document.getElementById('hs-data');
  if (!node) return;
  var D;
  try { D = JSON.parse(node.textContent); } catch (e) { return; }
  var H = D.houses, P = D.planets, ORDER = D.order;
  var BASE = 'https://aqeeqastro.com';
  var qs = new URLSearchParams(location.search);
  var n = parseInt(qs.get('h'), 10);
  if (!(n >= 1 && n <= 12)) n = 1;
  var h = H[n - 1];

  function el(id) { return document.getElementById(id); }
  function setText(id, v) { var x = el(id); if (x) x.textContent = v; }
  function setHTML(id, v) { var x = el(id); if (x) x.innerHTML = v; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function meta(title, desc, canonical) {
    document.title = title;
    var d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute('content', desc);
    var c = document.querySelector('link[rel="canonical"]'); if (c) c.setAttribute('href', canonical);
    var og = document.querySelector('meta[property="og:url"]'); if (og) og.setAttribute('content', canonical);
    var ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', title);
    var ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', desc);
    var ld = el('hs-ld');
    if (ld) {
      try {
        var j = JSON.parse(ld.textContent);
        (j['@graph'] || []).forEach(function (x) {
          if (x['@type'] === 'Article') { x.headline = title; x.description = desc; x.url = canonical; x.mainEntityOfPage = canonical; }
          if (x['@type'] === 'BreadcrumbList' && x.itemListElement && x.itemListElement[2]) { x.itemListElement[2].name = 'البيت ' + h.n; x.itemListElement[2].item = canonical; }
        });
        ld.textContent = JSON.stringify(j);
      } catch (e) {}
    }
  }

  var canon = BASE + '/chart/house/?h=' + n;
  var title = 'البيت ' + h.n + ': ' + h.area + ' | عقيق أسترو';
  var desc = 'البيت ' + h.n + ' في الخريطة الفلكية مجاله ' + h.area + '. اقرأ معناه، وشوف كل كوكب في البيت ' + h.n + ' على حدة في عقيق أسترو.';
  meta(title, desc, canon);

  setText('hs-h1', 'البيت ' + h.n);
  setText('hs-sub', 'مجاله: ' + h.area);
  setText('hs-glyph', String(n));
  setHTML('hs-chips', '<li>البيت ' + n + ' من 12</li><li>' + esc(h.area) + '</li>');

  setHTML('hs-tabs', H.map(function (x, i) {
    var cur = (i + 1) === n ? ' aria-current="page"' : '';
    return '<a href="./?h=' + (i + 1) + '"' + cur + '>البيت ' + x.n + '</a>';
  }).join(''));

  var planets = ORDER.map(function (k) {
    var p = P[k];
    return '<li><a href="../../you/planet/?p=' + k + '&amp;h=' + n + '"><b>' + (p.g ? p.g + ' ' : '') + p.n + ' في البيت ' + h.n + '</b><span>' + esc(p.theme || '') + '</span></a></li>';
  }).join('');

  setHTML('hs-body',
    '<div class="dn-block"><h2>إيه معنى البيت ' + h.n + '؟</h2>' +
      '<p>البيوت الاثنا عشر بتقسّم السماء لاثني عشر مجال من مجالات الحياة، والبيت ' + h.n + ' مجاله <b>' + esc(h.area) + '</b>.</p>' +
      '<p>' + esc(D.meanings[n - 1] || '') + '</p>' +
      '<p>البيت بيتحدد من خريطتك أنت: هو المكان اللي بيبان فيه الكوكب في لحظة ميلادك، والكوكب اللي فيه بيصب طاقته في المجال ده.</p></div>' +
    '<div class="dn-block"><h2>كل كوكب في البيت ' + h.n + '</h2>' +
      '<p>أي كوكب ممكن يقع في البيت ' + h.n + '، وكل واحد بيشتغل فيه بشكل مختلف:</p>' +
      '<ul class="dn-grid">' + planets + '</ul></div>');

  setText('hs-cta-note', 'عايز تعرف بيوت خريطتك أنت؟');
})();
