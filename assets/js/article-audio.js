/* بار الاستماع لمقالات «كل المقالات»: نفس بار مقالات التراجع بالحرف.
   لا يضيف نصًا ولا يغيّر شيئًا في المقال. يظهر فقط إذا كان للـslug ملف صوتي
   في assets/data/audio-index.json. */
(function () {
  var MAN = 'assets/data/audio-index.json';
  var map = null, pending = null, wired = false, cur = null;
  var PLAY = '<path d="M7 4l13 8-13 8z"/>', PAUSE = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>';

  function ensureCss() {
    if (document.getElementById('tra-css')) return;
    var st = document.createElement('style'); st.id = 'tra-css';
    st.textContent = '.tra-ap{display:flex;align-items:center;gap:14px;background:#5a1426;color:#fff3ea;border-radius:18px;padding:12px 16px;margin:6px 0 18px;box-shadow:0 6px 18px rgba(90,20,38,.25)}' +
      '.tra-pl{width:46px;height:46px;border-radius:50%;background:#f7e3d4;border:0;display:grid;place-items:center;flex:none;padding:0;cursor:pointer}' +
      '.tra-pl svg{width:18px;height:18px;fill:#5a1426}.tra-m{flex:1}.tra-m b{display:block;font-size:15px;font-weight:600}.tra-m small{opacity:.75;font-size:12px}' +
      '.tra-tr{height:3px;background:rgba(255,243,234,.25);border-radius:3px;margin-top:8px;overflow:hidden}.tra-tr i{display:block;height:100%;width:0;background:#f7e3d4}';
    document.head.appendChild(st);
  }
  function reset(box) { var a = box && box._a; if (a) a.pause(); if (box) box.querySelector('svg').innerHTML = PLAY; }
  function wire() {
    if (wired) return; wired = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.tra-pl'); if (!b) return;
      var box = b.parentNode, svg = b.querySelector('svg');
      if (!box._a) {
        var a = box._a = new Audio(box.getAttribute('data-src')), bar = box.querySelector('.tra-tr i');
        a.addEventListener('timeupdate', function () { if (a.duration) bar.style.width = (a.currentTime / a.duration * 100) + '%'; });
        a.addEventListener('ended', function () { svg.innerHTML = PLAY; bar.style.width = '0'; });
      }
      if (box._a.paused) { if (cur && cur !== box) reset(cur); cur = box; box._a.play(); svg.innerHTML = PAUSE; }
      else { box._a.pause(); svg.innerHTML = PLAY; }
    });
    new MutationObserver(function () { if (cur && !document.body.contains(cur)) { reset(cur); cur = null; } }).observe(document.body, { childList: true });
  }
  function player(src, dur) {
    return '<div class="tra-ap" data-src="' + src + '"><button type="button" class="tra-pl" aria-label="تشغيل"><svg viewBox="0 0 24 24">' + PLAY + '</svg></button>' +
      '<div class="tra-m"><b>استمع إلى القراءة</b><small>' + dur + ' دقيقة · بصوت هادئ</small><div class="tra-tr"><i></i></div></div></div>';
  }
  function load() {
    if (pending) return pending;
    pending = fetch(MAN, { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (j) { map = j || {}; return map; }).catch(function () { map = {}; return map; });
    return pending;
  }
  function inject() {
    var art = document.querySelector('#fc-reader-body .fc-art2[data-slug]');
    if (!art || art.querySelector('.tra-ap')) return;
    var slug = art.getAttribute('data-slug');
    load().then(function (m) {
      var e = m && m[slug]; if (!e || !e.src) return;
      if (!document.body.contains(art) || art.querySelector('.tra-ap')) return;
      var host = document.createElement('div');
      host.innerHTML = player(e.src, e.dur || '');
      var el = host.firstChild;
      var intro = art.querySelector('.fc-intro'), body = art.querySelector('.fc-body');
      if (intro && intro.parentNode) intro.parentNode.insertBefore(el, intro.nextSibling);
      else if (body && body.parentNode) body.parentNode.insertBefore(el, body);
      else art.appendChild(el);
    });
  }
  /* للاستخدام من ورقة نصوص العبور في «أنت»: نفس البار ونفس الملف */
  window.AqAudioBar = { attach: function (key, anchor, alive) {
    if (!key || !anchor) return;
    load().then(function (m) {
      var e = m && m[key]; if (!e || !e.src) return;
      if (!document.body.contains(anchor) || (alive && !alive()) || anchor.parentNode.querySelector('.tra-ap')) return;
      var h = document.createElement('div'); h.innerHTML = player(e.src, e.dur || '');
      anchor.parentNode.insertBefore(h.firstChild, anchor.nextSibling);
    });
  } };
  if (!document.getElementById('tra-css')) { ensureCss(); wire(); }
  window.addEventListener('hashchange', function () { setTimeout(inject, 60); });
  var host = document.getElementById('fc-reader-body');
  if (host) new MutationObserver(function () { inject(); }).observe(host, { childList: true });
  document.addEventListener('fc:ready', function () { setTimeout(inject, 120); });
  if (document.readyState !== 'loading') inject(); else document.addEventListener('DOMContentLoaded', inject);
  setTimeout(inject, 800);
})();
