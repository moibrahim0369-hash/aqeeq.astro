/* صفحة البرج: بتحمّل أقسام صفات البرج من assets/data/sign-traits/<slug>.json
   عن طريق astro-lock-v1 (الزائر بياخد الطعم المختصر، والحساب المسجل بياخد النص الكامل).
   مفيش أي نص مقفول مكتوب في الـHTML. */
(function () {
  'use strict';
  var body = document.getElementById('sg-body');
  if (!body) return;
  var slug = body.getAttribute('data-sign');
  var list = document.getElementById('sg-index-list');
  if (!slug) return;

  function clean(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

  function render(arr) {
    var html = '', nav = '', total = 0;
    for (var i = 0; i < arr.length; i++) {
      var sec = String(arr[i] || '');
      if (!sec) continue;
      total += sec.length;
      var m = sec.match(/<h5[^>]*>([\s\S]*?)<\/h5>/);
      var title = m ? clean(m[1]) : 'القسم ' + (i + 1);
      if (m) sec = sec.replace(m[0], '');
      sec = sec.replace(/<h5([^>]*)>/g, '<h3$1>').replace(/<\/h5>/g, '</h3>');
      var id = 'sg-s' + (i + 1);
      nav += '<li><a href="#' + id + '">' + title + '</a></li>';
      html += '<section class="sg-sec" id="' + id + '"><h2>' + title + '</h2>' + sec + '</section>';
    }
    if (!html) return false;
    body.innerHTML = html;
    if (list) list.innerHTML = nav;
    /* الزائر بياخد نسخة مختصرة (~1.3 ألف حرف للقسم)، والحساب بياخد النص الكامل (~5 آلاف). */
    var nudge = document.getElementById('sg-nudge');
    if (nudge) nudge.hidden = total > 25000;
    try { document.documentElement.setAttribute('data-sg-ready', '1'); } catch (e) {}
    return true;
  }

  function fallback() {
    body.innerHTML = '';
    var box = document.getElementById('sg-fallback');
    if (box) box.hidden = false;
  }

  try {
    fetch('../../assets/data/sign-traits/' + slug + '.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (arr) {
        if (!arr || !arr.length || !render(arr)) fallback();
      })
      .catch(fallback);
  } catch (e) { fallback(); }
})();
