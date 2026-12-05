/* صفحة «أزواج الكواكب في الفلك الفيدي» — كل النصوص مفتوحة، مفيش قفل ولا دعوة دخول.
   المحتوى على السيرفر (astro-content) وبيتقري بوضع المراجعة عشان النص الكامل يرجع للزائر. */
(function () {
  'use strict';
  var KEY = 'sb_publishable_48pQKHVWg0AXYDRlcNH-HQ_iRyfDMdC';
  var FN = 'https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/astro-content';
  var root = document.getElementById('vpairRoot');
  if (!root) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function call(paths) {
    return fetch(FN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ paths: paths, review: true })
    }).then(function (r) { return r.ok ? r.json() : { files: {} }; }).catch(function () { return { files: {} }; });
  }
  function libPath(bodyUrl) {
    var s = String(bodyUrl || ''), i = s.indexOf('assets/data/');
    return i > -1 ? s.slice(i + 'assets/data/'.length) : s;
  }
  function pairLabel(it) {
    var t = String(it.title || ''), i = t.indexOf(' في ');
    return i > 0 ? t.slice(0, i) : t;
  }

  function card(it) {
    var el = document.createElement('article');
    el.className = 'vp-card';
    el.innerHTML = '<button type="button" class="vp-head" aria-expanded="false">' +
      '<strong>' + esc(it.title) + '</strong>' +
      '<span class="vp-hook">' + esc(it.hook) + '</span>' +
      '<span class="vp-meta">' + esc(String(it.words || '')) + ' كلمة · اقرأ النص كامل</span>' +
      '</button><div class="vp-body" hidden></div>';
    var btn = el.querySelector('.vp-head'), body = el.querySelector('.vp-body');
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') { btn.setAttribute('aria-expanded', 'false'); body.hidden = true; return; }
      btn.setAttribute('aria-expanded', 'true'); body.hidden = false;
      if (body.getAttribute('data-loaded') === '1') return;
      var p = libPath(it.bodyUrl);
      body.innerHTML = '<p class="vp-load">بنجيب النص…</p>';
      call([p]).then(function (j) {
        var f = (j.files || {})[p] || null, blocks = f && f.body;
        if (!blocks || !blocks.length) { body.innerHTML = '<p class="vp-load">النص مش متاح دلوقتي.</p>'; return; }
        body.innerHTML = blocks.map(function (b) {
          return (b.t === 'h2' || b.t === 'h3') ? '<h3>' + esc(b.x) + '</h3>' : '<p>' + esc(b.x) + '</p>';
        }).join('');
        body.setAttribute('data-loaded', '1');
      });
    });
    return el;
  }

  function block(title, sub, items, grouped) {
    var sec = document.createElement('section');
    sec.className = 'vp-sec';
    sec.innerHTML = '<h2>' + esc(title) + ' <small>' + esc(sub) + '</small></h2>';
    if (grouped) {
      var order = [], map = {};
      items.forEach(function (it) {
        var k = pairLabel(it);
        if (!map[k]) { map[k] = []; order.push(k); }
        map[k].push(it);
      });
      order.forEach(function (k) {
        var g = document.createElement('div');
        g.className = 'vp-group';
        g.innerHTML = '<h3 class="vp-pair">' + esc(k) + ' <small>' + map[k].length + '</small></h3>';
        var list = document.createElement('div');
        list.className = 'vp-list';
        map[k].forEach(function (it) { list.appendChild(card(it)); });
        g.appendChild(list);
        sec.appendChild(g);
      });
    } else {
      var wrap = document.createElement('div');
      wrap.className = 'vp-list';
      items.forEach(function (it) { wrap.appendChild(card(it)); });
      sec.appendChild(wrap);
    }
    return sec;
  }

  function render(items) {
    root.innerHTML = '';
    var signs = items.filter(function (i) { return i.kind === 'pair-sign'; });
    var houses = items.filter(function (i) { return i.kind === 'pair-house'; });
    if (signs.length) root.appendChild(block('الأزواج في الأبراج', signs.length + ' نص', signs, true));
    if (houses.length) root.appendChild(block('الأزواج في البيوت', houses.length + ' نص', houses, true));
    if (!items.length) root.innerHTML = '<p class="vp-load">مفيش نصوص متاحة دلوقتي.</p>';
  }

  call(['vedic-patterns/index.json']).then(function (j) {
    var idx = (j.files || {})['vedic-patterns/index.json'] || {};
    render(idx.items || []);
  });
})();
