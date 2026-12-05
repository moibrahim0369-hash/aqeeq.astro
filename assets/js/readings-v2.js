/* قراءات النسخة الثانية: طبقة عرض فقط.
   أي نص فيه title + deep (+ verdict أو summary) يُعرض كبطاقة: عنوان، ملخص، وزر «تعمّق أكثر»
   يفتح النص العميق في شيت من الأسفل. أي نص بلا هذه الحقول يبقى على عرضه القديم كما هو.
   لا تكتب نصًا ولا تغيّره: تقرأ الحقول كما هي من ملفات data/synastry. */
(function () {
  'use strict';
  var VERSION = '20261203r1';
  var CSS = [
    '.rv2-card{position:relative;background:linear-gradient(160deg,rgba(255,255,255,.8),rgba(255,250,240,.5))!important;border:1px solid rgba(200,150,58,.42)!important;border-radius:26px!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 12px 30px rgba(120,70,30,.12)!important;padding:20px 20px 18px!important;margin:0 0 16px!important}',
    '.rv2-card h3.rv2-t{font-family:Amiri,serif!important;font-weight:700!important;font-size:1.7rem!important;line-height:1.35!important;color:#5a182a!important;margin:0 0 4px!important;letter-spacing:0!important}',
    '.rv2-card .rv2-bar{width:44px;height:2px;border-radius:2px;background:linear-gradient(90deg,#e6c27a,#c8963a);margin:6px 0 12px}',
    '.rv2-card p.rv2-s{margin:0 0 16px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:.98rem!important;line-height:2!important;color:#3a2a22!important;font-weight:600!important}',
    '.rv2-card button.rv2-more{display:flex!important;align-items:center;justify-content:center;gap:8px;width:100%!important;padding:13px!important;border-radius:999px!important;border:1px solid rgba(200,150,58,.6)!important;background:linear-gradient(135deg,#fffefb,#fbf3e3)!important;color:#5a182a!important;font-family:Cairo,system-ui,sans-serif!important;font-weight:800!important;font-size:.95rem!important;line-height:1.2!important;cursor:pointer;box-shadow:0 8px 20px rgba(200,150,58,.22)!important}',
    '.rv2-card button.rv2-more svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.rv2-sheet{position:fixed;inset:0;z-index:2147480000;display:none}',
    '.rv2-sheet.on{display:block}',
    '.rv2-sheet .rv2-bg{position:absolute;inset:0;background:rgba(58,30,20,.38);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}',
    '.rv2-sheet .rv2-sh{position:absolute;left:0;right:0;bottom:0;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;max-width:520px;margin:0 auto;border-radius:28px 28px 0 0;background:linear-gradient(180deg,rgba(255,252,246,.98),rgba(251,243,227,.98))!important;border:1px solid rgba(200,150,58,.42)!important;box-shadow:0 -14px 40px rgba(90,40,20,.25)}',
    '.rv2-sheet .rv2-h{position:relative;flex:0 0 auto;padding:18px 22px 10px;border-bottom:1px solid rgba(200,150,58,.22)}',
    '.rv2-sheet button.rv2-x{position:absolute;top:18px;left:22px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(200,150,58,.42)!important;background:rgba(255,255,255,.85)!important;color:#5a182a!important;font-family:Cairo,system-ui,sans-serif!important;font-size:20px!important;line-height:1!important;cursor:pointer;padding:0!important}',
    '.rv2-sheet h3.rv2-st{font-family:Amiri,serif!important;font-weight:700!important;font-size:1.7rem!important;line-height:1.35!important;color:#5a182a!important;margin:0 52px 6px 0!important;letter-spacing:0!important}',
    '.rv2-sheet .rv2-bar2{width:44px;height:2px;background:linear-gradient(90deg,#e6c27a,#c8963a);margin:4px 0 2px}',
    '.rv2-sheet .rv2-b{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 22px 40px;overscroll-behavior:contain}',
    '.rv2-sheet .rv2-b p{margin:0 0 16px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:1.02rem!important;line-height:2.1!important;color:#3a2a22!important;font-weight:600!important}',
    '.rv2-sheet .rv2-b h5{margin:14px 0 6px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:1.02rem!important;line-height:1.7!important;color:#6A2038!important;font-weight:800!important;padding-inline-start:9px;border-inline-start:3px solid #B98A3E}'
  ].join('');
  function css() {
    if (document.getElementById('rv2-css')) return;
    var s = document.createElement('style'); s.id = 'rv2-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function renderDeep(t) {
    var out = [], p = [];
    function fp() { if (p.length) { out.push('<p>' + p.map(inline).join('<br>') + '</p>'); p = []; } }
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim(), h = v.match(/^\*\*([^*]+)\*\*$/);
      if (!v) { fp(); return; }
      if (h) { fp(); out.push('<h5>' + inline(h[1]) + '</h5>'); return; }
      p.push(line);
    });
    fp(); return out.join('');
  }
  function fields(e) {
    if (!e) return null;
    if (e.v2 && e.v2.deep) return { title: e.v2.title, verdict: e.v2.verdict || e.v2.summary, deep: e.v2.deep };
    return { title: e.title_v2 || e.title, verdict: e.verdict || e.summary, deep: e.deep };
  }
  function isV2(e) { var f = fields(e); return !!(f && f.title && f.deep && (f.verdict || (e && e.summary))); }
  var store = [], root = null, ttl = null, body = null;
  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'rv2-sheet';
    root.setAttribute('dir', 'rtl');
    root.innerHTML = '<div class="rv2-bg" data-rv2x></div><div class="rv2-sh" role="dialog" aria-modal="true"><div class="rv2-h"><button type="button" class="rv2-x" data-rv2x aria-label="إغلاق">×</button><h3 class="rv2-st"></h3><div class="rv2-bar2"></div></div><div class="rv2-b"></div></div>';
    document.body.appendChild(root);
    ttl = root.querySelector('.rv2-st');
    body = root.querySelector('.rv2-b');
  }
  function open(i) {
    var e = store[i]; if (!e) return;
    build();
    ttl.textContent = e.title || '';
    body.innerHTML = renderDeep(e.deep || '');
    body.scrollTop = 0;
    root.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  function close() {
    if (!root) return;
    root.classList.remove('on');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
  function card(e) {
    var f = fields(e) || {};
    var i = store.push({ title: f.title, verdict: f.verdict || (e && e.summary) || '', deep: f.deep || '' }) - 1;
    return '<div class="rv2-card" dir="rtl"><h3 class="rv2-t">' + esc(store[i].title) + '</h3><div class="rv2-bar"></div><p class="rv2-s">' + esc(store[i].verdict) + '</p><button type="button" class="rv2-more" data-rv2="' + i + '">تعمّق أكثر<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button></div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-rv2]') : null;
    if (b) { open(parseInt(b.getAttribute('data-rv2'), 10)); return; }
    if (ev.target.closest && ev.target.closest('[data-rv2x]')) close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  css();
  window.AqReadingsV2 = { version: VERSION, isV2: isV2, card: card };
})();
