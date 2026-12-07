/* صفحات الكوكب / الزاوية / الكوكب في البيت: بتبني العنوان والوصف والمحتوى
   من بارامتر الرابط، بالبيانات المدمجة في الصفحة (#dn-data). مفيش نص مقفول هنا:
   النصوص الكاملة بتاعة السيرفر مش موجودة في الملف. */
(function () {
  'use strict';
  var node = document.getElementById('dn-data');
  if (!node) return;
  var D;
  try { D = JSON.parse(node.textContent); } catch (e) { return; }
  var kind = D.kind;
  var qs = new URLSearchParams(location.search);
  var BASE = 'https://aqeeqastro.com';

  function el(id) { return document.getElementById(id); }
  function setText(id, v) { var n = el(id); if (n && v) n.textContent = v; }
  function setHTML(id, v) { var n = el(id); if (n && v) n.innerHTML = v; }
  function clean(s) { return String(s == null ? '' : s); }

  function meta(title, desc, canonical) {
    document.title = title;
    setText('dn-desc', null);
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', desc);
    var c = document.querySelector('link[rel="canonical"]');
    if (c) c.setAttribute('href', canonical);
    var og = document.querySelector('meta[property="og:url"]');
    if (og) og.setAttribute('content', canonical);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', title);
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', desc);
    var ld = document.getElementById('dn-ld');
    if (ld) {
      try {
        var j = JSON.parse(ld.textContent);
        var art = (j['@graph'] || []).filter(function (x) { return x['@type'] === 'Article'; })[0];
        if (art) {
          art.headline = title; art.description = desc; art.url = canonical; art.mainEntityOfPage = canonical;
          art['@id'] = canonical + '#article';
        }
        var crumb = (j['@graph'] || []).filter(function (x) { return x['@type'] === 'BreadcrumbList'; })[0];
        if (crumb && crumb.itemListElement && crumb.itemListElement[2]) { crumb.itemListElement[2].name = title.split(':')[0]; crumb.itemListElement[2].item = canonical; }
        ld.textContent = JSON.stringify(j);
      } catch (e) {}
    }
  }

  function tabs(list, current, base) {
    return list.map(function (x) {
      var cur = x.slug === current ? ' aria-current="page"' : '';
      return '<a href="' + base + x.slug + '/"' + cur + '>' + (x.g ? x.g + ' ' : '') + x.n + '</a>';
    }).join('');
  }

  if (kind === 'planet') {
    var P = D.planets, order = D.order;
    var key = qs.get('p'); if (!P[key]) key = 'sun';
    var p = P[key];
    var canon = BASE + '/chart/planet/?p=' + key;
    var title = p.n + ' في التنجيم: المعنى والدور | عقيق أسترو';
    var desc = 'إيه دور ' + p.n + ' في خريطتك: ' + p.theme + '. بيعطي ' + p.give + '، وانتبه لـ' + p.watch + '. اقرأ ' + p.n + ' في الأبراج الاثنا عشر في عقيق أسترو.';
    meta(title, desc, canon);
    setText('dn-h1', p.n + ': ' + p.theme);
    setText('dn-sub', 'الكوكب ' + p.n + ' في الخريطة الفلكية');
    setHTML('dn-chips', '<li>يعطي: ' + p.give + '</li><li>انتبه: ' + p.watch + '</li>');
    setText('dn-glyph', p.g);
    setHTML('dn-tabs', tabs(order.map(function (k) { return { slug: k, n: P[k].n, g: P[k].g }; }), key, './?p='));
    setHTML('dn-body', '<div class="dn-block"><h2>إيه دور ' + p.n + '؟</h2><p>' + p.lens + '.</p><p><b>بيعطي:</b> ' + p.give + '. <b>لازم تنتبه:</b> ' + p.watch + '.</p></div>' +
      '<div class="dn-block"><h2>' + p.n + ' في الأبراج الاثنا عشر</h2><ul class="dn-grid">' +
      D.signs.map(function (s, i) {
        return '<li><a href="../../transits/' + key + '-in-' + s.slug + '/"><b>' + p.n + ' في ' + s.n + '</b><span>' + (D.effects[key] && D.effects[key][i] || s.d) + '</span></a></li>';
      }).join('') + '</ul></div>');
    setText('dn-cta-note', 'عايز تعرف ' + p.n + ' فين في خريطتك أنت؟');
  }

  if (kind === 'aspect') {
    var A = D.aspects, PL = D.planets, PORDER = D.order;
    var raw = (qs.get('a') || 'sun-square-moon').toLowerCase().split('-');
    var aspKey = null, slot = -1;
    A.forEach(function (a) { var i = raw.indexOf(a.slug); if (i > 0 && i < raw.length - 1) { aspKey = a; slot = i; } });
    var p1k = aspKey ? raw.slice(0, slot).join('-') : 'sun';
    var p2k = aspKey ? raw.slice(slot + 1).join('-') : 'moon';
    if (!PL[p1k]) p1k = 'sun';
    if (!PL[p2k]) p2k = 'moon';
    if (!aspKey) aspKey = A[2];
    var a1 = PL[p1k], a2 = PL[p2k];
    var canon2 = BASE + '/aspects/?a=' + p1k + '-' + aspKey.slug + '-' + p2k;
    var title2 = a1.n + ' ' + aspKey.n + ' ' + a2.n + ': معنى الزاوية | عقيق أسترو';
    var desc2 = 'الزاوية بين ' + a1.n + ' و' + a2.n + ' في خريطتك: ' + aspKey.n + ' بزاوية ' + aspKey.ang + ' درجة. ' + aspKey.nat + '. اقرأ معناها بالتفصيل في عقيق أسترو.';
    meta(title2, desc2, canon2);
    setText('dn-h1', a1.n + ' ' + aspKey.n + ' ' + a2.n);
    setText('dn-sub', 'الزاوية بين ' + a1.n + ' (' + a1.theme + ') و' + a2.n + ' (' + a2.theme + ')');
    setHTML('dn-chips', '<li>' + aspKey.n + ' ' + aspKey.ang + '°</li><li>' + a1.n + ' ' + a1.g + '</li><li>' + a2.n + ' ' + a2.g + '</li>');
    setText('dn-glyph', aspKey.g || '∠');
    setHTML('dn-tabs', tabs(A.map(function (a) { return { slug: a.slug, n: a.n }; }), aspKey.slug, './?a=' + p1k + '-') .replace(/href="\.\/\?a=[a-z]+-([a-z]+)\/"/g, 'href="./?a=' + p1k + '-$1-' + p2k + '"'));
    setHTML('dn-body',
      '<div class="dn-block"><h2>طبيعة ' + aspKey.n + '</h2><p>' + aspKey.nat + '.</p><p><b>في التوقيت:</b> ' + aspKey.tr + '.</p></div>' +
      '<div class="dn-block"><h2>الكوكبين في الزاوية</h2><p><b>' + a1.n + ':</b> ' + a1.theme + ' — ' + a1.lens + '.</p><p><b>' + a2.n + ':</b> ' + a2.theme + ' — ' + a2.lens + '.</p></div>' +
      '<div class="dn-block"><h2>اقرأ كل واحد لوحده</h2><ul class="dn-grid">' +
      '<li><a href="../../chart/planet/?p=' + p1k + '"><b>' + a1.n + '</b><span>' + a1.theme + '</span></a></li>' +
      '<li><a href="../../chart/planet/?p=' + p2k + '"><b>' + a2.n + '</b><span>' + a2.theme + '</span></a></li></ul></div>');
    setText('dn-cta-note', 'عايز تشوف زوايا خريطتك أنت كلها؟');
  }

  if (kind === 'you') {
    var PH = D.planets, HS = D.houses;
    var pk = qs.get('p'); if (!PH[pk]) pk = 'moon';
    var hn = parseInt(qs.get('h'), 10); if (!(hn >= 1 && hn <= 12)) hn = 4;
    var pp = PH[pk], hh = HS[hn - 1];
    var canon3 = BASE + '/you/planet/?p=' + pk + '&h=' + hn;
    var title3 = pp.n + ' في البيت ' + hh.n + ': معنى موضعك | عقيق أسترو';
    var desc3 = pp.n + ' في البيت ' + hh.n + ' في خريطتك: ' + pp.theme + ' في مجال ' + hh.area + '. اقرأ المعنى بالتفصيل في عقيق أسترو.';
    meta(title3, desc3, canon3);
    setText('dn-h1', pp.n + ' في البيت ' + hh.n);
    setText('dn-sub', 'موضع ' + pp.n + ' في بيت ' + hh.area);
    setHTML('dn-chips', '<li>البيت ' + hh.n + '</li><li>' + pp.n + ' ' + pp.g + '</li><li>' + pp.theme + '</li>');
    setText('dn-glyph', pp.g);
    setHTML('dn-tabs', HS.map(function (h, i) {
      var cur = (i + 1) === hn ? ' aria-current="page"' : '';
      return '<a href="./?p=' + pk + '&amp;h=' + (i + 1) + '"' + cur + '>البيت ' + h.n + '</a>';
    }).join(''));
    setHTML('dn-body',
      '<div class="dn-block"><h2>إيه معنى ' + pp.n + ' في البيت ' + hh.n + '؟</h2>' +
      '<p><b>' + pp.n + '</b> هو ' + pp.theme + '. و<b>البيت ' + hh.n + '</b> هو مجال ' + hh.area + '.</p>' +
      '<p>لما يقع ' + pp.n + ' في البيت ' + hh.n + '، طاقة ' + pp.theme + ' بتشتغل في مجال ' + hh.area + '، فبتظهر ' + pp.give + '، وفي المقابل ممكن تبان ' + pp.watch + '.</p></div>' +
      '<div class="dn-block"><h2>نفس الكوكب في بيوت تانية</h2><ul class="dn-grid">' +
      HS.filter(function (h, i) { return i + 1 !== hn; }).slice(0, 6).map(function (h, i) {
        return '<li><a href="./?p=' + pk + '&amp;h=' + (i + 1 + (i + 1 >= hn ? 1 : 0)) + '"><b>' + pp.n + ' في البيت ' + h.n + '</b><span>' + h.area + '</span></a></li>';
      }).join('') + '</ul></div>');
    setText('dn-cta-note', 'عايز تعرف بيوت خريطتك أنت؟');
  }

  try { document.documentElement.setAttribute('data-dn-ready', '1'); } catch (e) {}
})();
