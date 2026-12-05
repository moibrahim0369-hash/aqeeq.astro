/* تقرير 2027: زر «عرض المزيد» الزجاجي داخل نافذة كل قسم، وصفحة كاملة مستقلة لكل قسم.
   لا يغيّر أي قسم أو نص موجود: النافذة تفضل ملخص، والصفحة تعرض نفس محتوى القسم كامل ومتمرر.
   المحتوى المدفوع لا يدخل الصفحة قبل فتحه: الصفحة تنسخ ما في النافذة فقط. */
(function () {
  'use strict';
  if (window.__y27more) return; window.__y27more = true;

  var CSS = [
    /* شريط «عرض المزيد» */
    '.y27m-more{display:flex;justify-content:center;padding:12px 0 2px}',
    '.y27m-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(185,143,58,.55)!important;border-radius:999px;',
    'padding:10px 22px;font:inherit;font-weight:900;font-size:13px;color:#6b1a2c!important;cursor:pointer;',
    'background:linear-gradient(180deg,rgba(255,255,255,.74),rgba(252,244,228,.52))!important;',
    '-webkit-backdrop-filter:blur(10px) saturate(1.15);backdrop-filter:blur(10px) saturate(1.15);',
    'box-shadow:0 6px 18px rgba(170,130,50,.16),inset 0 1px 0 rgba(255,255,255,.85)}',
    '.y27m-btn:active{transform:translateY(1px)}',
    '.y27m-btn svg{opacity:.75}',
    /* الملخص في النافذة: نفس المحتوى مقصوص بصريًا فقط، والصفحة فيها الكل */
    '.y27-modal-content.y27m-clamp{max-height:max(170px,calc(88vh - 300px));overflow:hidden;position:relative}',
    '.y27-modal-content.y27m-clamp::after{content:"";position:absolute;inset-inline:0;bottom:0;height:66px;pointer-events:none;',
    'background:linear-gradient(180deg,rgba(255,253,247,0),#fffdf7 74%)}',
    /* الصفحة الكاملة: التنسيق الحاسم بيتظبط inline عشان تخطّي !important بتاع الموقع */
    '#y27-more-page{position:fixed;inset:0;z-index:2147482400;display:none;background:#FBF7F1;direction:rtl}',
    '#y27-more-page.on{display:block}',
    /* المربعات تحت الخريطة تفضل في الصفحة الكاملة، والزر الذهبي القديم يفسح لـ«عرض المزيد» */
    '.aqm-sheet.y27-modal .y27d-wrap{display:none!important}',
    '.aqm-sheet.y27-modal [data-y27-pageonly]{display:none!important}',
    '.y27d-wrap .y27d-more{display:none!important}'
  ].join('');

  function style() { if (document.getElementById('y27m-css')) return; var s = document.createElement('style'); s.id = 'y27m-css'; s.textContent = CSS; document.head.appendChild(s); }
  function set(el, map) { if (!el) return; for (var k in map) { try { el.style.setProperty(k, map[k], 'important'); } catch (_) { } } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var opened = false, pushed = false, lastBtn = null, lastDetails = null;

  /* تذكّر أي أكورديون اتفتح، عشان لو المستخدم ضغط زر الشراء من داخل الصفحة نرجّعه للنافذة. */
  document.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('#year2027 .y27-acc>summary') : null;
    if (s && s.parentNode) lastDetails = s.parentNode;
  }, true);

  function pageEl() {
    var pg = document.getElementById('y27-more-page');
    if (pg) return pg;
    pg = document.createElement('div');
    pg.id = 'y27-more-page';
    pg.className = 'aqm-sheet y27-modal';
    pg.setAttribute('aria-hidden', 'true');
    pg.innerHTML = '<div class="aqm-sheet-panel"><div class="y27m-top"><button type="button" class="y27m-back">← رجوع</button><span class="y27m-ttl"></span></div>'
      + '<div class="aqm-sheet-body y27-modal-body"><header class="y27-modal-head"><span class="y27-modal-icon" aria-hidden="true"></span>'
      + '<div><small>قراءة سنة 2027</small><h3 class="y27m-h"></h3><p class="y27m-p"></p></div></header>'
      + '<div class="y27-modal-content"></div></div></div>';
    document.body.appendChild(pg);
    var pnl = pg.querySelector('.aqm-sheet-panel');
    set(pnl, { position: 'absolute', inset: '0', top: '0', right: '0', bottom: '0', left: '0', width: '100%', height: '100%', 'max-height': 'none', 'min-height': '0', border: '0', 'border-radius': '0', 'box-shadow': 'none', padding: '0', background: '#FBF7F1', 'background-image': 'none', animation: 'none', display: 'flex', 'flex-direction': 'column', overflow: 'hidden' });
    var scl = pg.querySelector('.aqm-sheet-body');
    set(scl, { flex: '1 1 auto', 'min-height': '0', 'max-height': 'none', 'overflow-y': 'auto', padding: '0 14px 70px', background: 'transparent' });
    var top = pg.querySelector('.y27m-top');
    set(top, { position: 'relative', 'z-index': '3', 'flex-direction': 'row', background: 'rgba(251,247,241,.97)', 'border-bottom': '1px solid #e6d8bd', padding: '10px 12px' });
    set(pg.querySelector('.y27m-back'), { border: '1px solid #d8c7a4', background: '#fff', color: '#6b1a2c', 'border-radius': '999px', padding: '7px 12px', 'font-family': 'inherit', 'font-weight': '800', 'font-size': '12px', 'line-height': '1.4', 'box-shadow': 'none', cursor: 'pointer', 'white-space': 'nowrap' });
    set(pg.querySelector('.y27m-ttl'), { 'font-family': 'inherit', 'font-weight': '900', 'font-size': '14px', color: '#5b2b3c' });
    pg.querySelector('.y27m-back').addEventListener('click', function () { close(); });
    pg.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('[data-y27-buy],[data-y27-check]')) return;
      var d = lastDetails, act = e.target.closest('[data-y27-buy]') ? '[data-y27-buy]' : '[data-y27-check]';
      close();
      if (!d) return;
      var sm = d.querySelector('summary');
      if (sm) sm.click();
      setTimeout(function () {
        var t = document.querySelector('.y27-modal ' + act);
        if (t) t.click();
      }, 80);
    });
    return pg;
  }

  function close() {
    var pg = document.getElementById('y27-more-page');
    if (!pg || !pg.classList.contains('on')) return;
    pg.classList.remove('on');
    pg.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    opened = false;
    if (pushed) { pushed = false; try { history.back(); } catch (_) { } }
    if (lastBtn && lastBtn.isConnected) { try { lastBtn.focus({ preventScroll: true }); } catch (_) { } }
  }

  window.addEventListener('popstate', function () {
    if (opened) { pushed = false; close(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && opened) { e.preventDefault(); close(); }
  });

  function open(sh) {
    var content = sh.querySelector('.y27-modal-content');
    if (!content) return;
    var tEl = sh.querySelector('#y27-modal-title'), hEl = sh.querySelector('#y27-modal-hook'), iEl = sh.querySelector('.y27-modal-icon');
    var title = tEl ? tEl.textContent : '', hook = hEl ? hEl.textContent : '';
    var pg = pageEl();
    pg.className = 'aqm-sheet y27-modal' + ['g', 's', 'n'].filter(function (k) { return sh.classList.contains('y27-t-' + k); }).map(function (k) { return ' y27-t-' + k; }).join('');
    pg.querySelector('.y27m-ttl').textContent = title;
    pg.querySelector('.y27m-h').textContent = title;
    pg.querySelector('.y27m-p').textContent = hook;
    pg.querySelector('.y27-modal-icon').innerHTML = iEl ? iEl.innerHTML : '';
    var body = pg.querySelector('.y27-modal-content');
    body.className = 'y27-modal-content';
    body.innerHTML = content.innerHTML;
    var dup = body.querySelector('.y27m-more');
    if (dup) dup.remove();
    Array.prototype.forEach.call(body.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
    Array.prototype.forEach.call(body.querySelectorAll('.y27d-wrap,[data-y27-pageonly]'), function (el) { el.style.setProperty('display', 'block', 'important'); });
    Array.prototype.forEach.call(body.querySelectorAll('.y27d-more'), function (el) { el.style.setProperty('display', 'none', 'important'); });
    pg.classList.add('on');
    pg.setAttribute('aria-hidden', 'false');
    var sc = pg.querySelector('.aqm-sheet-body');
    if (sc) sc.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    opened = true;
    if (!pushed) { try { history.pushState({ y27m: 1 }, ''); pushed = true; } catch (_) { } }
    var x = sh.querySelector('.aqm-sheet-x');
    if (x) x.click();
  }

  function sync(sh) {
    if (!sh || sh.hidden) return;
    var body = sh.querySelector('.y27-modal-body');
    if (!body) return;
    var content = sh.querySelector('.y27-modal-content');
    var bar = body.querySelector('.y27m-more');
    /* الأقسام المقفولة: تفضل بطاقة الفتح زي ما هي، ومن غير «عرض المزيد» */
    if (sh.dataset.lock === 'locked') {
      if (bar) bar.remove();
      if (content) content.classList.remove('y27m-clamp');
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'y27m-more';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'y27m-btn';
      b.setAttribute('aria-label', 'عرض المزيد من تفاصيل هذا القسم');
      b.innerHTML = '<span>عرض المزيد</span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v13M6 12l6 6 6-6"/></svg>';
      b.addEventListener('click', function () { lastBtn = b; open(sh); });
      bar.appendChild(b);
    }
    if (body.lastElementChild !== bar) body.appendChild(bar);
    set(body, { display: 'flex', 'flex-direction': 'column' });
    set(bar, { 'margin-top': 'auto' });
    if (content) {
      content.classList.remove('y27m-clamp');
      var h = content.scrollHeight || 0;
      if (sh.dataset.lock === 'open' && h > 420) content.classList.add('y27m-clamp');
    }
  }

  function hook() {
    var sh = document.querySelector('.y27-modal');
    if (!sh) return false;
    if (sh.__y27m) return true;
    sh.__y27m = 1;
    var mo = new MutationObserver(function () { sync(sh); });
    mo.observe(sh, { attributes: true, attributeFilter: ['hidden', 'data-lock'] });
    var body = sh.querySelector('.y27-modal-body');
    if (body) mo.observe(body, { childList: true });
    var content = sh.querySelector('.y27-modal-content');
    if (content) mo.observe(content, { childList: true });
    sync(sh);
    return true;
  }

  function start() {
    style();
    if (hook()) return;
    var mo = new MutationObserver(function () { if (hook()) mo.disconnect(); });
    mo.observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.AqYear2027More = { open: open, close: close };
})();
