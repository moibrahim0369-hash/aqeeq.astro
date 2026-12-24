/* ==== assets/js/sky-moon-nav.js ==== */
/* صفحة السماء: زر تفاصيل القمر تحت الخريطة يفتح لوحة القمر الموجودة. */
(function () {
  'use strict';
  function add() {
    var w = document.querySelector('#sky .swc-wheel'); if (!w || w.querySelector('.sk-moon-btn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sk-moon-btn';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14.5A8 8 0 1 1 9.5 5 6.5 6.5 0 0 0 19 14.5z"/></svg><span>عرض تفاصيل القمر</span><svg class="sk-moon-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>';
    b.addEventListener('click', function () { var o = document.querySelector('#swc-moon .mn-open, #swc-moon .swc-moon-fig'); if (o) o.click(); });
    w.appendChild(b);
  }
  function init() { add(); var s = document.getElementById('sky'); if (s) new MutationObserver(add).observe(s, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
;
/* ==== assets/js/y27-polish.js ==== */
/* Year 2027 report polish (loads after the main bundles).
   One numeral system inside the report and its popup: Western digits (2027),
   plus a space between an Arabic letter and a digit that follows it directly. */
(function () {
  'use strict';
  var IND = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE)$/;

  function fixText(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        return p && !SKIP.test(p.nodeName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue;
      if (!v) return;
      var s = v.replace(/[٠-٩]/g, function (d) { return IND[d]; })
               .replace(/([ء-ي])(\d)/g, '$1 $2');
      if (s !== v) t.nodeValue = s;
    });
  }

  function run() {
    fixText(document.getElementById('year2027'));
    document.querySelectorAll('.y27-modal-content').forEach(fixText);
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    /* a plain timer: requestAnimationFrame is paused in hidden or background tabs */
    setTimeout(function () { queued = false; run(); }, 60);
  }

  function start() {
    run();
    try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
;
/* ==== assets/js/karmic-sheet.js ==== */
/* Karmic tail page: the report as colored rows that open an animated popup (same look as the 2027 report).
   - Free teaser = the opening words of each section of the real report (assets/data/karmic-previews.json, public excerpts only).
   - Locked: blurred rest + buy button. Pending: "under review" with a status check. After approval the full text opens
     (read from the karmic-api function, which checks the purchase for this exact birth date on the server).
   The edit/save banner and the three numbers are not touched. */
(function () {
  'use strict';
  var sec = document.getElementById('karmic'), out = document.getElementById('kt-result');
  if (!sec || !out) return;

  var API = 'https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/karmic-api';
  var KEY = 'sb_publishable_48pQKHVWg0AXYDRlcNH-HQ_iRyfDMdC';
  var VISIBLE = 8; /* rows shown before "show all sections" */

  var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var HOURGLASS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10M7 20h10M8 4c0 5 4 5 4 8s-4 3-4 8M16 4c0 5-4 5-4 8s4 3 4 8"/></svg>';
  var BADGE = '<span class="y27-st" aria-hidden="true">' + LOCK + '<em>مجاني</em></span>';
  var IC = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9 9.5c0-1.2 1.3-2 3-2s3 .8 3 2-1.3 1.8-3 2.5-3 1.1-3 2.5 1.3 2 3 2 3-.8 3-2"/>',
    warn: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.2v.1"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    moon: '<path d="M19.5 13.5A7.5 7.5 0 1 1 10.5 4.5a6 6 0 0 0 9 9z"/>',
    ask: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.8-1.1 1.7M12 16.6v.1"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[k] || IC.clock) + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function el(id) { return document.getElementById(id); }

  /* look of a row from the section title */
  function look(title, i) {
    if (/العلاقات|الأهل|الأصدقاء/.test(title)) return { ic: 'link', tone: 'n' };
    if (/المال|العمل/.test(title)) return { ic: 'coin', tone: 'n' };
    if (/القرارات|تتجنب/.test(title)) return { ic: 'warn', tone: 's' };
    if (/أسئلة/.test(title)) return { ic: 'ask', tone: 'n' };
    if (/الميثاق|استثمر|خطة|مقياس/.test(title)) return { ic: 'check', tone: 'g' };
    if (/أصداء|البيت|الذاكرة/.test(title)) return { ic: 'moon', tone: 'n' };
    return { ic: 'clock', tone: ['g', 'n', 's'][i % 3] };
  }

  /* ---------- data ---------- */
  var DATA = null, dataP = null;
  function loadData() {
    if (dataP) return dataP;
    dataP = fetch('assets/data/karmic-previews.json?v=1', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { DATA = j; return j; }).catch(function () { return null; });
    return dataP;
  }
  function ctx() {
    var nums = [].map.call(out.querySelectorAll('.b3-kt-n b'), function (b) { return (b.textContent || '').trim(); });
    var d = el('kt-date');
    return { triad: nums.join('-'), date: d ? (d.value || '').trim() : '' };
  }

  /* ---------- state ---------- */
  var S = { mode: 'locked', code: null, triad: '', rows: [], report: null, expert: null, expertOn: false, date: '', pollT: null, building: false };
  function stopPoll() { if (S.pollT) { clearInterval(S.pollT); S.pollT = null; } }

  function lockPanel() {
    if (S.mode === 'pending') {
      return '<div class="y27-lock y27-lock-pending" data-y27-lock><div class="y27-lock-card"><span class="y27-lock-ic">' + HOURGLASS + '</span><b>طلبك قيد المراجعة</b><p>وصلنا رقم العملية ونراجع التحويل. أول ما يتأكد يتفتح تقريرك هنا، من غير ما تعمل شيئًا.</p>' +
        '<button type="button" class="y27-btn y27-lock-btn" data-kt-check>تحقق من الحالة</button><span class="y27-lock-note" data-kt-check-note>نتحقق تلقائيًا كل دقيقة تقريبًا</span></div></div>';
    }
    var warn = S.mode === 'rejected' ? '<p class="y27-lock-warn">لم نتمكن من تأكيد التحويل السابق. يمكنك المحاولة مرة أخرى، أو <a href="https://wa.me/message/BWFSU4ZT25WKA1" target="_blank" rel="noopener noreferrer">تواصل معنا على واتساب</a>.</p>' : '';
    return '<div class="y27-lock" data-y27-lock><div class="y27-veil" aria-hidden="true"><i style="--w:97%"></i><i style="--w:91%"></i><i style="--w:95%"></i><i style="--w:64%"></i><i style="--w:93%"></i><i style="--w:72%"></i></div>' +
      '<div class="y27-lock-card">' + warn + '<span class="y27-lock-ic">' + LOCK + '</span><b>باقي هذا القسم داخل تقريرك الكامل</b><p>يُفتح هنا، ويمكنك حفظه PDF</p>' +
      '<button type="button" class="y27-btn y27-buy y27-lock-btn" data-kt-buy>افتح تقريري الكامل</button><span class="y27-lock-note">دفعة واحدة، بلا تجديد تلقائي</span></div></div>';
  }
  function blocksHtml(blocks) {
    return (blocks || []).map(function (b) {
      if (b.t === 'ul') return '<ul>' + b.items.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
      if (b.t === 'h') return '<h5>' + esc(b.text) + '</h5>';
      return '<p>' + rich(b.text) + '</p>';
    }).join('');
  }

  /* ---------- rows ---------- */
  function rowsFor(code) {
    var r = DATA.reports[code], rows = [];
    rows.push({ title: 'افتتاحية تقريرك', hook: hookOf(r.opening), free: true, ic: 'moon', tone: 'n', text: r.opening });
    r.sections.forEach(function (s, i) { var l = look(s.title, i); rows.push({ title: s.title, hook: s.hook, excerpt: s.excerpt, ic: l.ic, tone: l.tone, idx: i }); });
    return rows;
  }
  function hookOf(t) { var w = String(t || '').replace(/\s+/g, ' ').split(' '); return w.slice(0, 7).join(' ') + (w.length > 7 ? '…' : ''); }

  /* ---------- expert copy (owner only): markdown parsed on the client, same rules as the server ---------- */
  function parseMd(md) {
    var lines = String(md || '').replace(/\r/g, '').split('\n');
    var title = '', tagline = '', intro = [], sections = [], cur = intro, para = [], list = [];
    function flush() { if (para.length) { cur.push({ t: 'p', text: para.join(' ') }); para = []; } if (list.length) { cur.push({ t: 'ul', items: list }); list = []; } }
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (/^# /.test(line) && !title) { title = line.slice(2).trim(); return; }
      if (/^شفرة:/.test(line) && !tagline) { tagline = line.replace(/^شفرة:\s*/, '').trim(); return; }
      if (/^## /.test(line)) { flush(); var s = { title: line.slice(3).trim(), blocks: [] }; sections.push(s); cur = s.blocks; return; }
      if (/^### /.test(line)) { flush(); cur.push({ t: 'h', text: line.slice(4).trim() }); return; }
      if (/^(-{3,}|\*{3,})$/.test(line)) { flush(); return; }
      if (/^[-*] /.test(line)) { if (para.length) { cur.push({ t: 'p', text: para.join(' ') }); para = []; } list.push(line.slice(2).trim()); return; }
      if (/^> ?/.test(line)) line = line.replace(/^> ?/, '');
      if (line === '') { flush(); return; }
      if (list.length) { cur.push({ t: 'ul', items: list }); list = []; }
      para.push(line);
    });
    flush();
    return { title: title, tagline: tagline, intro: intro, sections: sections };
  }
  function firstText(s) { var b = (s.blocks || []).filter(function (x) { return x.t === 'p'; })[0]; return b ? b.text : ''; }
  function expertRows(rep) {
    var rows = [];
    var introText = (rep.intro || []).map(function (b) { return b.t === 'p' ? b.text : (b.t === 'ul' ? b.items.join(' ') : b.text); }).join(' ');
    rows.push({ title: 'افتتاحية تقريرك', hook: hookOf(introText), free: true, expert: true, idx: -1, ic: 'moon', tone: 'n', text: introText });
    (rep.sections || []).forEach(function (s, i) { var l = look(s.title, i); rows.push({ title: s.title, hook: hookOf(firstText(s)), expert: true, idx: i, ic: l.ic, tone: l.tone }); });
    return rows;
  }
  function setRows() { S.rows = (S.expertOn && S.expert) ? expertRows(S.expert) : rowsFor(S.code); }

  function render() {
    var old = out.querySelector('.kt-rows27'); if (old) old.remove();
    var lock = out.querySelector('.kt-lock'); if (!lock) return;
    var box = document.createElement('div'); box.className = 'kt-rows27';
    var open = S.mode === 'open';
    var note = S.code && S.triad && S.code !== S.triad ? '<p class="kt-order-note">شفرتك ' + esc(S.triad) + '، وقراءتها المعتمدة مكتوبة بالترتيب المعاكس ' + esc(S.code) + '. فالجذر في النص هو رقم القمة عندك، والقمة فيه هي رقم جذرك.</p>' : '';
    var verbar = (open && S.expert) ? '<div class="kt-verbar" role="group" aria-label="نسخة التقرير"><button type="button" class="kt-ver' + (S.expertOn ? '' : ' on') + '" data-kt-ver="client">نسخة العميل</button><button type="button" class="kt-ver' + (S.expertOn ? ' on' : '') + '" data-kt-ver="expert">نسخة الخبير</button></div>' : '';
    var html = note + verbar + '<p class="y27-hint"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg>' + (open ? 'اضغط أي قسم لتقرأه' : 'اضغط أي قسم لتقرأ معاينته') + '</p>';
    S.rows.forEach(function (r, i) {
      var st = r.free ? 'free' : (open ? 'open' : 'locked'), extra = i >= VISIBLE;
      var badge = r.expert ? '<span class="y27-st" aria-hidden="true">' + LOCK + '<em>خبير</em></span>' : BADGE;
      html += '<details class="y27-acc y27-t-' + r.tone + (extra ? ' kt-extra' : '') + '" data-lock="' + st + '" data-i="' + i + '"' + (extra ? ' hidden' : '') + '><summary aria-haspopup="dialog"><span class="y27-ic">' + svg(r.ic) + '</span><span class="y27-t">' + esc(r.title) + '<small class="y27-hook">' + esc(r.hook) + '</small></span>' + badge + '<span class="y27-ch" aria-hidden="true"></span></summary></details>';
    });
    if (S.rows.length > VISIBLE) html += '<button type="button" class="kt-more" data-kt-more aria-expanded="false">عرض كل الأقسام (' + S.rows.length + ')</button>';
    if (open) html += '<div class="kt-buybar"><button type="button" class="y27-btn y27-lock-btn" data-kt-pdf>حفظ تقريري PDF</button><small>ملف كامل بغلاف عقيق أسترو</small></div>';
    else html += '<div class="kt-buybar">' + (S.mode === 'pending' ? '<button type="button" class="y27-btn y27-lock-btn" data-kt-check>تحقق من حالة طلبك</button><small>طلبك قيد المراجعة</small>' : '<button type="button" class="y27-btn y27-lock-btn" data-kt-buy>افتح التقرير الكامل</button><small>يُفتح هنا ويمكنك حفظه PDF</small>') + '</div>';
    box.innerHTML = html;
    lock.parentNode.insertBefore(box, lock.nextSibling);
    out.setAttribute('data-kt27', '1');
    wire(box);
  }
  function wire(box) {
    [].forEach.call(box.querySelectorAll('details'), function (d) {
      d.querySelector('summary').addEventListener('click', function (e) { e.preventDefault(); openSheet(+d.getAttribute('data-i')); });
    });
    var more = box.querySelector('[data-kt-more]');
    if (more) more.addEventListener('click', function () {
      var shown = more.getAttribute('aria-expanded') === 'true';
      [].forEach.call(box.querySelectorAll('.kt-extra'), function (x) { x.hidden = shown; });
      more.setAttribute('aria-expanded', String(!shown));
      more.textContent = shown ? 'عرض كل الأقسام (' + S.rows.length + ')' : 'إخفاء الأقسام الإضافية';
    });
    [].forEach.call(box.querySelectorAll('[data-kt-buy]'), function (b) { b.addEventListener('click', buy); });
    [].forEach.call(box.querySelectorAll('[data-kt-check]'), function (b) { b.addEventListener('click', function () { manualCheck(b); }); });
    var pdf = box.querySelector('[data-kt-pdf]'); if (pdf) pdf.addEventListener('click', function () { downloadPdf(pdf); });
    [].forEach.call(box.querySelectorAll('[data-kt-ver]'), function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('data-kt-ver') === 'expert';
        if (on === S.expertOn) return;
        S.expertOn = on; setRows(); render();
      });
    });
  }
  function renderUnavailable(c) {
    var old = out.querySelector('.kt-rows27'); if (old) old.remove();
    var lock = out.querySelector('.kt-lock'); if (!lock) return;
    var box = document.createElement('div'); box.className = 'kt-rows27';
    box.innerHTML = '<div class="kt-note27"><span class="y27-lock-ic">' + HOURGLASS + '</span><b>تقرير شفرتك قيد الإعداد</b><p>شفرتك ' + esc(c.triad) + ' لم يُنشر تقريرها الكامل بعد، ولذلك لا نعرض زر الشراء الآن. نكتبه بنفس عناية بقية التقارير.</p></div>';
    lock.parentNode.insertBefore(box, lock.nextSibling);
    out.setAttribute('data-kt27', '1');
  }

  /* ---------- popup ---------- */
  var sheet = null, current = -1, lastFocus = null;
  function ensure() {
    if (sheet) return sheet;
    sheet = document.createElement('div');
    sheet.className = 'aqm-sheet swp-sheet y27-modal kt-modal';
    sheet.hidden = true;
    sheet.innerHTML = '<div class="aqm-sheet-scrim" data-kt-close></div><div class="aqm-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="kt-modal-title" tabindex="-1"><span class="aqm-sheet-grip"></span>' +
      '<button type="button" class="aqm-sheet-x" data-kt-close aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<div class="aqm-sheet-body y27-modal-body"><header class="y27-modal-head"><span class="y27-modal-icon" aria-hidden="true"></span><div><small>الذيل الكارمي</small><h3 id="kt-modal-title"></h3><p></p></div></header><div class="y27-section-data" hidden></div><div class="y27-modal-content"></div></div>' +
      '<div class="aqm-sheet-foot"><button type="button" class="aqm-foot-next" data-kt-next><span class="aqm-foot-l"><small>القسم التالي</small><b></b></span><span aria-hidden="true">←</span></button><button type="button" class="aqm-foot-close" data-kt-close>إغلاق</button></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-kt-buy]')) { close(true); buy(); return; }
      var chk = e.target.closest('[data-kt-check]'); if (chk) { manualCheck(chk); return; }
      if (e.target.closest('[data-kt-close]')) { close(); return; }
      if (e.target.closest('[data-kt-next]')) { openSheet((current + 1) % S.rows.length); }
    });
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = [].filter.call(sheet.querySelectorAll('button,a,[tabindex]'), function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    return sheet;
  }
  function sheetBody(r) {
    if (r.expert && S.expert) {
      var part = r.idx < 0 ? { blocks: S.expert.intro } : (S.expert.sections[r.idx] || { blocks: [] });
      return '<div class="y27-pv"><span class="y27-pv-tag">نسخة الخبير · لك وحدك</span><div class="y27-prose kt-full">' + blocksHtml(part.blocks) + '</div></div>';
    }
    if (r.free) return '<div class="y27-hookbox y27-pv"><span class="y27-pv-tag">مجاني</span><div class="y27-prose"><p>' + esc(r.text) + '</p></div></div>';
    if (S.mode === 'open' && S.report) {
      var s = S.report.sections.filter(function (x) { return x.title === r.title; })[0] || S.report.sections[r.idx];
      return '<div class="y27-pv"><div class="y27-prose kt-full">' + blocksHtml(s && s.blocks) + '</div></div>';
    }
    return '<div class="y27-hookbox y27-pv y27-teaser"><span class="y27-pv-tag">معاينة مجانية</span><div class="y27-prose"><p>' + esc(r.excerpt) + '</p></div></div>' + lockPanel();
  }
  function openSheet(i) {
    var r = S.rows[i]; if (!r) return;
    ensure();
    var row = out.querySelector('.kt-rows27 details[data-i="' + i + '"]');
    lastFocus = row ? row.querySelector('summary') : null;
    current = i;
    ['g', 's', 'n'].forEach(function (k) { sheet.classList.toggle('y27-t-' + k, r.tone === k); });
    sheet.dataset.lock = r.free ? 'free' : (S.mode === 'open' ? 'open' : 'locked');
    sheet.querySelector('.y27-modal-icon').innerHTML = svg(r.ic);
    sheet.querySelector('#kt-modal-title').textContent = r.title;
    sheet.querySelector('.y27-modal-content').innerHTML = sheetBody(r);
    sheet.querySelector('[data-kt-next] b').textContent = S.rows[(i + 1) % S.rows.length].title;
    sheet.classList.remove('is-closing');
    sheet.hidden = false;
    document.documentElement.classList.add('aqm-sheet-open');
    sheet.querySelector('.aqm-sheet-body').scrollTop = 0;
    sheet.querySelector('.aqm-sheet-panel').focus();
  }
  function close(now) {
    if (!sheet || sheet.hidden) return;
    if (sheet.classList.contains('is-closing') && now !== true) return;
    function fin() {
      sheet.classList.remove('is-closing'); sheet.hidden = true;
      document.documentElement.classList.remove('aqm-sheet-open');
      if (lastFocus && lastFocus.isConnected) { try { lastFocus.focus(); } catch (e) {} }
      current = -1;
    }
    if (now === true || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { fin(); return; }
    sheet.classList.add('is-closing');
    setTimeout(function () { if (sheet.classList.contains('is-closing')) fin(); }, 230);
  }
  /* the original (hidden) buy link already knows how to start the karmic checkout, with the name and date */
  function buy() { var a = out.querySelector('.kt-lock .b3-acts a'); if (a) a.click(); }

  /* ---------- access: signed-in buyer -> status -> full text ---------- */
  async function fetchReport(token, date) {
    var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + token }, body: JSON.stringify({ mode: 'report', date: date, review: window.AQ_REVIEW_OPEN === true }) });
    if (!r.ok) return null;
    var j = await r.json();
    return j && j.report ? j.report : null;
  }
  async function refreshAccess() {
    var date = S.date; if (!date || !S.code) return;
    var sb = window.aqeeqSupabase, ses = null;
    try { ses = sb && sb.auth ? (await sb.auth.getSession()).data.session : null; } catch (e) { ses = null; }
    var mode = 'locked', report = null, expert = null;
    if (ses && ses.access_token) {
      var st = 'none';
      try { var q = await sb.rpc('karmic_status', { p_date: date }); if (!q.error && typeof q.data === 'string') st = q.data; } catch (e) {}
      if (st === 'pending') mode = 'pending';
      else {
        try { report = await fetchReport(ses.access_token, date); } catch (e) { report = null; }
        if (report) mode = 'open'; else if (st === 'rejected') mode = 'rejected';
        if (report && window.AqSession && window.AqSession.isAdmin) {
          try { var xr = await sb.rpc('karmic_expert', { p_date: date }); if (!xr.error && typeof xr.data === 'string') expert = parseMd(xr.data); } catch (e) { expert = null; }
        }
      }
    }
    if (date !== S.date) return; /* another reading was calculated meanwhile */
    var changed = mode !== S.mode || (report && !S.report) || (!!expert !== !!S.expert);
    S.report = report; S.expert = expert;
    if (!expert) S.expertOn = false;
    setRows();
    S.mode = mode;
    if (changed) { render(); if (sheet && !sheet.hidden && current >= 0) openSheet(current); }
    if (mode === 'pending') startPoll(); else stopPoll();
  }
  function startPoll() {
    if (S.pollT) return; var n = 0;
    S.pollT = setInterval(function () { n++; if (S.mode !== 'pending' || n > 30) { stopPoll(); return; } if (!document.hidden && location.hash === '#karmic') refreshAccess(); }, 60000);
  }
  function manualCheck(btn) {
    btn.disabled = true; var t = btn.textContent; btn.textContent = 'جاري التحقق…';
    refreshAccess().then(function () {
      var live = document.querySelectorAll('[data-kt-check]');
      [].forEach.call(live, function (b) { b.disabled = false; b.textContent = 'تحقق من الحالة'; });
      var n = document.querySelector('.kt-modal [data-kt-check-note]'); if (n && S.mode === 'pending') n.textContent = 'لم يتأكد التحويل بعد. جرّب بعد قليل.';
    });
  }

  /* ---------- PDF: the branded file from the locked bucket, streamed by the gated function ---------- */
  async function downloadPdf(btn) {
    var date = S.date; if (!date) return;
    var old = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'جاري التحضير…'; }
    try {
      var sb = window.aqeeqSupabase, ses = null;
      try { ses = sb && sb.auth ? (await sb.auth.getSession()).data.session : null; } catch (e) { ses = null; }
      var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + (ses && ses.access_token ? ses.access_token : KEY) }, body: JSON.stringify({ mode: 'pdf', date: date, review: window.AQ_REVIEW_OPEN === true }) });
      if (!r.ok) throw new Error('http ' + r.status);
      var blob = await r.blob();
      var cd = r.headers.get('Content-Disposition') || '', m = /filename="([^"]+)"/.exec(cd);
      var name = m ? m[1] : ('aqeeq-karmic-' + (S.code || 'report') + '.pdf');
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 20000);
      if (btn) { btn.textContent = 'تم التحميل'; setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2500); }
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = old; }
      printReport(); /* fallback: the printable page still works */
    }
  }

  /* ---------- PDF fallback: a printable page made from the report the server returned ---------- */
  function printReport() {
    var r = (S.expertOn && S.expert) ? S.expert : S.report;
    if (!r) return;
    var body = '<h1>' + esc(r.title) + ((S.expertOn && S.expert) ? ' — نسخة الخبير' : '') + '</h1>' + (r.tagline ? '<p class="tag">' + esc(r.tagline) + '</p>' : '') + blocksHtml(r.intro) +
      r.sections.map(function (s) { return '<section><h2>' + esc(s.title) + '</h2>' + blocksHtml(s.blocks) + '</section>'; }).join('');
    var html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(r.title) + '</title><style>' +
      'body{margin:0;background:#fffdf9;color:#33241d;font:13pt/2 "IBM Plex Sans Arabic",Cairo,sans-serif;padding:24px}main{max-width:720px;margin:auto}' +
      'h1{font:700 26pt/1.5 Amiri,serif;color:#650d35;margin:0 0 6px}.tag{color:#7d6a52;margin:0 0 18px}h2{font:700 19pt/1.6 Amiri,serif;color:#650d35;margin:26px 0 6px;break-after:avoid}h5{margin:14px 0 4px;color:#650d35}' +
      'p{margin:0 0 12px;orphans:3;widows:3}ul{padding-inline-start:20px;margin:0 0 12px}li{margin-bottom:6px}.bar{background:#fff;border-bottom:1px solid #e3d3b3;padding:10px 0 14px;margin-bottom:10px}' +
      '.bar button{background:#650d35;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:inherit;cursor:pointer}@media print{.bar{display:none}body{padding:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
      '</style></head><body><main><div class="bar"><button type="button" onclick="window.print()">طباعة أو حفظ PDF</button></div>' + body + '</main></body></html>';
    var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), w = window.open(u, '_blank');
    if (!w) { URL.revokeObjectURL(u); alert('اسمح بفتح نافذة التقرير لتحفظه PDF.'); return; }
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  /* ---------- start ---------- */
  async function build() {
    if (out.hidden || !out.querySelector('.kt-lock') || out.querySelector('.kt-rows27') || S.building) return;
    S.building = true;
    try {
      var c = ctx(), data = await loadData();
      if (!data || !c.triad) return; /* keep the original locked list when the previews cannot load */
      if (out.hidden || out.querySelector('.kt-rows27')) return;
      var code = data.triads[c.triad];
      if (!code || !data.reports[code]) { stopPoll(); S.code = null; renderUnavailable(c); return; }
      stopPoll();
      S.code = code; S.triad = c.triad; S.date = c.date; S.mode = 'locked'; S.report = null; S.expert = null; S.expertOn = false; setRows();
      render();
      refreshAccess();
    } finally { S.building = false; }
  }
  function start() {
    build();
    new MutationObserver(function () { if (out.hidden) { close(true); stopPoll(); return; } build(); }).observe(out, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('hashchange', function () { close(true); if (location.hash === '#karmic' && S.code) refreshAccess(); });
    document.addEventListener('aq:session', function () { if (S.code) refreshAccess(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  var vst = document.createElement('style');
    vst.textContent = '.kt-verbar{display:flex;gap:8px;margin:10px 0 4px}.kt-ver{flex:1;border:1px solid #e3d3b3;background:#fff;color:#7d6a52;border-radius:10px;padding:8px 10px;font:inherit;font-size:13px;cursor:pointer}.kt-ver.on{background:#650d35;border-color:#650d35;color:#fff}';
    document.head.appendChild(vst);
})();
;
/* ==== assets/js/sky-sheet-tidy.js ==== */
/* planet sheet: the ingress sentence sits at the top, next to the stage line */
(function(){function fix(){var p=document.getElementById('sky-panel');if(!p)return;var i=p.querySelector('.swp-ing'),d=p.querySelector('.swp-deg');if(i&&d&&d.nextElementSibling!==i)d.insertAdjacentElement('afterend',i);var f=p.querySelector('.swp-full');if(f)f.hidden=false}
var p=document.getElementById('sky-panel');if(!p)return;new MutationObserver(fix).observe(p,{childList:true});fix()})();
;
/* ==== assets/js/no-star.js ==== */
/* يخفي نجمة الأربع رؤوس (السباركل) أينما ظهرت، بدون تغيير أي نص. */
(function () {
  'use strict';
  var RX = /^\s*M\s*\d+\s+\d+\s*l\s*[\d.]+\s+[\d.]+\s*L\s*\d+\s+\d+\s*l\s*-?[\d.]+\s+[\d.]+\s*L/;
  function sweep(root) {
    var selector = 'svg path[d]:not([data-ns])';
    var ps = Array.from((root.querySelectorAll ? root : document).querySelectorAll(selector));
    if (root.matches && root.matches(selector)) ps.unshift(root);
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i]; p.setAttribute('data-ns', '1');
      if (RX.test(p.getAttribute('d'))) { var s = p.closest('svg'); if (s) {
          var par = s.parentElement;
          if (par && par.children.length === 1 && !par.textContent.trim()) {
            /* شارة أيقونة فقط: نبدّل النجمة بأيقونة ذهبية بسيطة (دائرة) بدل ترك الشارة فارغة */
            var vb = (s.getAttribute('viewBox') || '0 0 24 24').split(/[ ,]+/), w = parseFloat(vb[2]) || 24, k = w / 24;
            for (var q = s.querySelectorAll('path'), z = 1; z < q.length; z++) q[z].parentNode.removeChild(q[z]);
            p.setAttribute('d', 'M12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 0 0 0-15zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z');
            p.setAttribute('transform', 'scale(' + k + ')');
            p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.8');
            s.setAttribute('data-nsr', '1');
          } else { s.classList.add('aq-nostar'); }
        } }
    }
  }
  // A card update only needs its newly mounted SVGs, not a rescan of the entire SPA.
  var t, pending = new Set();
  function flush() {
    var nodes = Array.from(pending); pending.clear();
    nodes.forEach(function (node) {
      if (node.isConnected) sweep(node);
    });
  }
  function later(records) {
    records.forEach(function (record) {
      Array.prototype.forEach.call(record.addedNodes, function (node) {
        if (node.nodeType === 1) pending.add(node);
      });
    });
    if (!pending.size || t) return;
    t = setTimeout(function () { t = 0; flush(); }, 60);
  }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  sweep(document);
})();
;
/* ==== assets/js/sign-daily.js ==== */
/* توقع يوم البرج المتجدد: يتركّب كل يوم من مدخلات حقيقية مختلفة
   (بيت القمر من البرج، منزلة القمر الفيدية اليوم، طاقة يوم الأسبوع، وختام خاص بالبرج)،
   فلا يتكرر النص نفسه من يوم لآخر. النصوص الطويلة لبيت القمر تأتي من AqLive. */
(function () {
  'use strict';
  var NAK = ["هناك أيام يتحرك فيها شيء داخلك قبل أن تفكر فيه، كأن أحدهم ضغط زر البداية. قمر اليوم في منزلة السرعة والمبادرة، فيأتيك اندفاع لتبدأ وتتحرك وتصلح ما تعطل. استعمله في أمر واحد مؤجل، ولا تبدد الحماس على عشر مهام.","قد تشعر اليوم أنك تحمل أكثر مما تقوله. قمر اليوم في منزلة الأثقال التي لا تُنجَز بسهولة: التزام، وصبر، وقرار لا رجعة فيه. لا تحتاج إلى أن تبرر ثقلك لأحد.","اليوم يقطع بحدة: ما كان غامضًا يتضح، وما كنت تتجاهله يطلب أن تراه. قمر اليوم في منزلة الصفاء الحاد، فتصير ملاحظاتك أدق وكلماتك أسرع قطعًا. حاذر أن تجرح بصدق لا حاجة إليه، فالوضوح الذي يُقال بقسوة يضيع نصفه في الدفاع.","يميل اليوم إلى الخصب. ما تزرعه من كلمة طيبة، أو مشروع صغير، أو علاقة ترعاها ينمو أسرع مما تتوقع، وقد تلاحظ أنك أجمل مزاجًا وأقرب جذبًا للناس.","عقلك اليوم كغزال يتلفت: كل شيء يثير فضوله وكل باب يغريه بالنظر. قمر اليوم في منزلة البحث، فتكثر الأسئلة وتقل الإجابات النهائية. هذا يوم للقراءة والاستكشاف والمقارنة، وليس للحسم. ولا تقلق إن لم تجد ما تبحث عنه، فالبحث نفسه يقرّبك منه.","قد تأتي اليوم دمعة بلا سبب واضح، أو غضب يتراكم ثم ينفجر ثم يهدأ كأن شيئًا انغسل. قمر اليوم في منزلة العاصفة التي تنظّف. لا تخف من هذه الموجة ولا تفسرها بأنك تتراجع، فهي ترفع ما لم يعد يصلح للبقاء.","اليوم يمنحك إذنًا بالعودة: إلى عمل بدأته وتركته، وإلى صلة انقطعت، وإلى نسخة منك كنت تحبها. قمر اليوم في منزلة التجدد بعد التعثر. لا تعدّ ما سبق فشلًا، فهذا اليوم يفتح الباب بلا محاسبة.","اليوم يرعى. قد تجد نفسك تهتم بغيرك أكثر، أو يهتم بك أحد دون أن تطلب. قمر اليوم في أكثر المنازل عطاءً وحماية، فكل مساعدة صغيرة تقدمها تعود إليك بأثر أكبر.","قد تلتقط اليوم ما لا يُقال: نبرة، وتأخرًا في رد، ونظرة أطول من العادة. قمر اليوم في منزلة الحدس الملتف، فتقرأ ما وراء الكلام لكنك قد تبالغ في التفسير. اسأل مباشرة بدل أن تبني قصة كاملة في رأسك.","تستيقظ اليوم فيك قدرة على الوقوف بثقة، كأن وراءك أجدادًا يسندونك. قمر اليوم في منزلة المكانة والجذور. قد تُطلب منك مسؤولية أو يُنظر إليك بوصفك صاحب كلمة. خذ الموقع بتواضع، فالمهابة الحقيقية لا تحتاج إلى فرض، وما تعتز به يظهر في سلوكك لا في إعلانك.","اليوم يحب الراحة والمتعة والإبداع، ويصعب عليه العمل الجاف. قمر اليوم في منزلة الاستمتاع، فاسمح لنفسك بشيء ممتع بلا شعور بالذنب: لقاء، أو موسيقى، أو لمسة جمال في عملك. لكن لا تتحول الراحة إلى تأجيل لما لا يحتمل التأجيل، فاعمل ساعة ثم افتح باب المتعة.","اليوم يشبه صديقًا موثوقًا: يطلب منك أن تفي بما وعدت، ويكافئك إن فعلت. قمر اليوم في منزلة الالتزام والمساندة، فتجد من يعينك إن طلبت، وقد يطلب منك أحد العون أيضًا.","ما تعمله اليوم بيديك يصل أحسن مما تقوله بلسانك. قمر اليوم في منزلة المهارة والصنعة، فتجيد الأمور الدقيقة: كتابة، وترتيبًا، وإصلاحًا، وتفاصيل صغيرة. لا تشرح كثيرًا اليوم، بل اعمل. وإن شعرت بتوتر فاشغل يديك بشيء له نهاية واضحة، فهذا يهدئ ذهنك أكثر مما تتوقع.","اليوم يهتم بالصورة: كيف تبدو، وكيف يبدو عملك، وماذا يُرى منك. قمر اليوم في منزلة التصميم والجمال. هذا وقت لتحسين ما يُعرض: صفحة، أو غرفة، أو طريقة حديث. لكن اسأل نفسك: هل أجمّل ما أنا عليه، أم أجمّل ما أخفي؟","هواء اليوم خفيف ومتحرك: تميل إلى الاستقلال وتضيق من القيود وتحب أن تختار طريقك دون وصاية. قمر اليوم في منزلة المرونة. استعملها في التكيف مع تغيّر مفاجئ، ولا تعتبر كل ارتباط قيدًا.","قد تجد اليوم هدفًا واحدًا يتسلط على ذهنك ويرفض أن يتركك. قمر اليوم في منزلة العزم، فيصير التركيز ممكنًا والمثابرة أسهل. الاندفاع نحو الهدف جيد، لكن لا تدُس في طريقك على من حولك.","اليوم من الأيام التي تُعرَف فيها قيمة الصحبة. قد تتصل بصديق قديم، أو تشعر بامتنان لمن بقي بجانبك. قمر اليوم في منزلة الوفاء والصداقة. ابنِ جسرًا صغيرًا مع أحد، وشارك أحدًا شيئًا حقيقيًا من حياتك.","تشعر أنك مطالب بأن تكون الأقوى في الغرفة: الأكبر مسؤولية، والأقدر على حل ما يتعطل. قمر اليوم في منزلة الأقدمية والحماية، فقد تحمل عن غيرك ما ليس عليك.","اليوم يحفر إلى الجذور: يسأل عن أصل الأشياء ويكشف ما بُني على أرض رخوة. قمر اليوم في منزلة الاقتلاع. قد تنهار اليوم قناعة أو عادة أو ترتيب كنت تظنه ثابتًا.","كلامك اليوم أقدر على الإقناع من العادة، وحماسك أكثر عدوى. قمر اليوم في منزلة الانتصار الأول. هذا وقت لتطرح فكرة أو تطلب أمرًا تحتاج إليه. لكن احذر أن تفرض رأيك بحرارة تنسي الناس الإصغاء إليك.","اليوم ينحاز إلى الثبات على المبدأ: لا يعجبه التلوّن، ولا يكافئ الطرق المختصرة. قمر اليوم في منزلة الانتصار الذي يدوم. ما تلتزم به اليوم رغم التعب يبني سمعة طويلة.","اليوم يعلّم من يصغي. قد تسمع جملة عابرة تلخص ما تفكر فيه منذ أسابيع، أو يكشف لك حوار قصير ما لم تفهمه. قمر اليوم في منزلة الإنصات والتعلم.","في اليوم إيقاع يشبه الطبل: يريد حركة جماعية وعملًا مشتركًا ومالًا يجري. قمر اليوم في منزلة الوفرة والجماعة، فالتعاون مع الآخرين أنفع من عملك وحدك. ولا تنس أن الوفرة لا تقاس بالأرقام فقط، فكن سخيًا بوقتك أو بكلمة طيبة، وسترى كيف تعود إليك.","قد تحتاج اليوم إلى الانسحاب والعمل في صمت بعيدًا عن الأعين وأسئلة الناس. قمر اليوم في منزلة الشفاء الخفي والعزلة. لا تعدّ هذا برودًا؛ هو حاجتك إلى أن تراجع ما في داخلك دون جمهور.","داخلك اليوم شعلة مثالية: ترى ما ينبغي أن يكون، وتضيق بما هو كائن. قمر اليوم في منزلة الحماس الحاد. قد تغضب لما يبدو لك ظلمًا أو تقصيرًا.","هدوء اليوم عميق لا سطحي: يشبه ماء ساكنًا يحمل في قاعه الكثير. قمر اليوم في منزلة الصمت الواعي. قد لا ترغب في الكلام، ولا بأس. تأمل أو امشِ بلا وجهة أو اكتب ما تشعر به.","اليوم لطيف مع من يعبر مرحلة: ينتهي فيه شيء ويبدأ آخر دون صدام. قمر اليوم في منزلة الختام الآمن والحنان. أغلق ما تحتاج إلى إغلاقه وأنت تشكر ما مضى، وكن رحيمًا بمن تتعامل معهم، فكل منهم يعبر شيئًا لا تراه."];

  var WD = ["الأحد يوم الشمس: يميل إلى أن يسألك عن حضورك. كيف تبدو أمام نفسك قبل أن تبدو أمام غيرك؟ اجعل لك فيه شيئًا واحدًا تفعله لأنك تحبه لا لأنه مطلوب.","الاثنين يوم القمر: المشاعر أقرب إلى السطح، والبيت والأهل أقرب إلى الذاكرة. لا تحاول أن تكون أكثر صلابة من المعتاد، ودع الإحساس يمرّ ويُقال بلطف.","الثلاثاء يوم المريخ: طاقة تتحرك وتبحث عن مخرج، وإن لم تجد مجرى مفيدًا تحولت إلى احتكاك. امنحها جهدًا بدنيًا خفيفًا أو عملًا حاسمًا، وأجّل الحوار المشحون.","الأربعاء يوم عطارد: تُحسم الأمور بالكلمة المكتوبة والمكالمة والمعلومة الدقيقة. راجع ما ترسله قبل أن ترسله، وخذ إجابة واضحة بدل أن تفترضها.","الخميس يوم المشتري: يميل إلى الاتساع والأمل والنصيحة. اسأل من هو أوسع منك خبرة، أو قدّم أنت ما عندك لمن يحتاج إليه. وتجنب المبالغة في الوعود.","الجمعة يوم الزهرة: تقترب القلوب وتحلو الأشياء الصغيرة. اجعل للصلة نصيبًا من يومك: زيارة، أو مكالمة، أو مفاجأة بسيطة. وراقب ما تنفقه طلبًا للمتعة السريعة.","السبت يوم زحل: يطلب الترتيب والحدود والوفاء بالمسؤوليات. أنجز ما تأجل، وضع لنفسك سقفًا واضحًا للوقت. ما يُبنى فيه بصبر يصمد، وما يُترك فيه يطالبك به لاحقًا."];

  /* ختام خاص بكل برج، ثلاث صيغ تتبدل مع الأيام */
  var SG = [["وأنت من برج الحمل، قد يضايقك اليوم أن الأشياء لا تتحرك بسرعة رغبتك. حوّل نفاد الصبر إلى خطوة صغيرة محددة تنجزها قبل الظهر، فالحمل يحتاج إلى انتصار قصير ليهدأ.","طبعك الناري يريد اليوم أن يكون أول من يتحرك. جرّب أن تترك غيرك يبدأ ثم تضيف أنت اللمسة الحاسمة، فهذا يمنحك قيادة دون صدام.","ما يوجع الحمل اليوم هو الإحساس بأن أحدًا يتحكم في مساره. اسأل نفسك هل هذا تحكم حقيقي أم مجرد ترتيب مألوف، وانتبه ألا تعاند ما يفيدك لمجرد أنه جاء من غيرك."],["الثور يحتاج اليوم إلى أرض ثابتة قبل أن يقرر: مال مرتب، ووجبة مريحة، ومكان هادئ. لا تدع أحدًا يستعجلك، فقرارك المتأني أمتن من ألف قرار سريع.","قد تتمسك اليوم بشيء أو بشخص أكثر من اللازم خوفًا من الفقد. اسأل نفسك: هل أتمسك لأنه يفيدني، أم لأن التغيير يخيفني؟ الثور القوي يعرف متى يرخي قبضته.","حواسك في الثور أحدّ من المعتاد اليوم: رائحة، وملمس قماش، وطعم. استعملها لتهدئ نفسك، لكن حاذر أن تصير الراحة بابًا للتأجيل."],["ذهن الجوزاء يقفز اليوم بين عشر أفكار. اكتبها كلها في ورقة ثم اختر واحدة فقط لتصير فعلًا قبل المساء، فالباقي لن يهرب.","كلامك اليوم أسرع من تفكيرك، فربما قلت شيئًا لم تقصده تمامًا. توقف نصف ثانية قبل الرد، فالجوزاء الذكي يربح بالصمت اللحظي أكثر مما يربح بالجملة اللامعة.","تحب الجوزاء أن تعرف كل شيء، وقد يرهقك اليوم فيض المعلومات. أغلق نافذة أو اثنتين، واسأل: ما الذي أحتاج إلى معرفته فعلًا لأتصرف؟"],["السرطان يلتقط اليوم مزاج كل من حوله كأنه إسفنجة. ميّز بين ما هو شعورك وما هو شعور غيرك، وخذ لنفسك دقائق في مكان تشعر فيه بالأمان.","قد تُجرح اليوم من كلمة صغيرة فتنسحب إلى صدفتك. قبل أن تغلق الباب قل لأحدهم ما أزعجك بجملة بسيطة، فكثير من الجروح ينتهي حين يعرف الطرف الآخر.","بيتك وناسك في بالك اليوم. اصنع شيئًا صغيرًا يشعرهم بالاهتمام: مكالمة، أو طعامًا تحبه العائلة. وما تعطيه بصدق يعود إليك بما لم تتوقع."],["الأسد يريد اليوم أن يُرى ويُقدَّر. لا بأس بذلك، لكن جرّب أن تمنح غيرك تقديرًا أولًا، فحين تضيء أنت الآخرين يضيئونك دون أن تطلب.","قد يجرحك اليوم تجاهل أحد لجهدك. تذكّر أن قيمتك لا تُقاس بتصفيق، واعمل ما تحب لأنك تحبه، فالأسد الواثق لا ينتظر شهادة ليعرف حجمه.","كرمك اليوم قد يتجاوز طاقتك فتعطي أكثر مما تملك لتبدو سخيًا. أعطِ بقدر ما تستطيع وبصدق، فالكرم الحقيقي لا يحتاج إلى استعراض."],["عينك في العذراء ترى كل خطأ صغير اليوم، وقد ينسيك ذلك أن الصورة العامة جيدة. اذكر ثلاثة أشياء مرّت على ما يرام قبل أن تصحح الرابع.","تحب العذراء أن تُصلح كل شيء، وقد تُصلح اليوم ما لم يطلب أحد إصلاحه. اسأل: هل يريد هذا الشخص رأيي أم يريد أن يُسمَع فقط؟","ترتيبك الداخلي يتوتر حين تختل الأمور حولك. ابدأ بركن صغير تتحكم فيه تمامًا، فشعور السيطرة على التفاصيل الصغيرة يهدئ قلقك من الكبيرة."],["الميزان يزن كل قرار اليوم من عشر زوايا حتى يتعب. قرّر في أمر صغير دون استشارة أحد، ثم لاحظ أن العالم لم ينهَر.","قد تتجنب اليوم خلافًا يستحق أن يُقال حفاظًا على الهدوء. السلام الذي يُبنى على صمت متراكم يتصدّع عند أول اختبار، فقل ما يلزم بلطف.","تتأثر اليوم بجمال ما حولك: مكان مرتب، أو وجه لطيف، أو لحن. اجعل يومك أجمل في شيء صغير، لكن لا تقبل بالجمال بديلًا عن الصدق."],["مشاعرك في العقرب عميقة اليوم وتحب أن تبقى خفية. اختر شخصًا واحدًا تثق به وقل له جزءًا مما في داخلك، فالثقل يخف حين يُقال.","قد تشك اليوم في نيّات أحد. اسأل مباشرة بدل أن تراقب وتجمع الأدلة في صمت، فكثير مما يبدو لك خيانة هو سوء فهم لم يُسمَّ.","طاقتك كالنار تحت الرماد: ساكنة ولكنها تتجمع. وجّهها إلى عمل عميق يحتاج إلى تركيز، ولا تصرفها في انتقام صغير يؤذيك أكثر مما يؤذي غيرك."],["القوس يتوق اليوم إلى الاتساع: رحلة، أو فكرة، أو حوار يفتح نافذة. إن لم تستطع السفر فاقرأ شيئًا جديدًا يأخذك بعيدًا لساعة.","صراحتك اليوم قد تكون جارحة بلا قصد. قل الحقيقة، لكن اسأل نفسك: هل هذا وقتها، وهل يريد السامع أن يسمعها الآن؟","تحب أن تؤمن بشيء أكبر من يومك، وقد تخذلك التفاصيل الصغيرة. لا تتجاهلها باسم الرؤية، فالرؤية تتحقق بخطوات صغيرة متكررة."],["الجدي يحمل اليوم قائمة طويلة من الواجبات. اختر ثلاثًا فقط وأنجزها جيدًا، فالإنجاز الحقيقي في التركيز لا في طول القائمة.","قد تقسو على نفسك اليوم لأنك لم تبلغ ما رسمته. تذكّر أنك تبني سلمًا طويلًا، وكل درجة لها قيمتها حتى لو لم ترَ القمة بعد.","يحب الجدي أن يكون مسؤولًا، وقد ينسى أن يسمح لنفسه بالراحة. اجعل لنفسك نصف ساعة بلا هدف إنجاز، فالراحة جزء من البناء."],["ذهن الدلو يرى اليوم ما لا يراه غيره، وقد يشعرك هذا بالوحدة. شارك فكرتك مع شخص واحد يمكنه أن يفهمك، فكل رؤية تحتاج إلى مرآة.","قد تبتعد اليوم عن الناس لتحافظ على استقلالك. حافظ عليه، لكن اترك نافذة مفتوحة، فالاستقلال الحقيقي لا يعني الانقطاع.","أفكارك اليوم تسبق زمنها، فلا تنتظر أن يفهمها الجميع الآن. اكتبها وجرّب منها شيئًا صغيرًا، فالتجربة أقوى إقناعًا من الشرح."],["الحوت يذوب اليوم في مشاعر من حوله، وقد يضيع بين ما يريد وما يريده الآخرون. اجلس دقائق في صمت واسأل: ما الذي أريده أنا بالذات الآن؟","خيالك اليوم خصب، فاستثمره في شيء يُكتب أو يُرسم أو يُغنّى. وحذار أن يتحول الخيال إلى هروب من أمر عملي ينتظرك.","قد تتعاطف مع كل من حولك حتى تنسى نفسك. أعطِ بقدر ما يبقى عندك، وتذكّر أن الحدود لا تعني قسوة، بل تعني أنك قادر على الاستمرار في العطاء."]];

  var PH = [["الحمل في قمر يكبر: اندفاعك اليوم له وقود حقيقي. ما تبدأه الآن يجد من يلتفت إليه، فاختر مبادرة واحدة ولا توزّع شرارتك على خمسة أبواب. والجملة التي كنت تؤجلها لأنها تبدو جريئة، قلها اليوم بنبرة هادئة.","القمر ينقص، وحماسك لا يختفي لكنه يطلب وجهة غير المعركة. اليوم يناسب أن تُنهي ما بدأته، وتغلق خلافًا قديمًا قبل أن يكبر، وتعرف أن الانسحاب في وقته لا يُحسب ضعفًا."],["قمر يكبر يلاقي ثباتك المعتاد، فما تزرعه اليوم ولو كان صغيرًا يكسب جذورًا. ابدأ بعادة بسيطة في بيتك أو مالك تحتمل أن تستمر شهرًا، ولا تنتظر حماسًا كبيرًا ليبدأ.","القمر ينقص وأنت بطبعك تتمسك بما بين يديك. اليوم يسألك سؤالًا لطيفًا: ما الشيء الذي صار عبئًا وأنت تسمّيه عادة؟ خفّف شيئًا واحدًا من حولك، ورقة أو التزامًا أو شراءً متكررًا، وانظر كيف يتنفس المكان."],["كثرة أفكارك اليوم لها مرسى، فالقمر يكبر ويحتمل ذهنك أن تبدأ حديثًا أو مشروعًا طال تأجيله. اكتب الفكرة التي تتكرر عليك في ثلاثة أسطر، فهي أقرب إلى أن تصير خطوة مما تظن.","قمر ينقص وعقلك يعمل بسرعة الصباح. اليوم يناسب الفرز: رسائل لم تُرد عليها، وتبويبات مفتوحة، ووعود قلتها وأنت تمزح. أغلق ثلاثة منها وستلاحظ أن رأسك أخف."],["مشاعرك تنمو اليوم مع القمر، ومعها رغبتك في أن تحتضن وتُحتضن. لا تخجل من أن تسأل عن أحد تحبه، فكلمتك قد تصل في ساعة كان ينتظر فيها من يسأل.","قمر ينقص في برج يتأثر به أكثر من غيره، فقد تشعر بثقل بلا اسم. هذا ليس خللًا فيك، هو موسم تفريغ. دع الدمع أو الصمت أو ترتيب البيت يأخذ نصيبه، ولا تفتح نقاشًا كبيرًا قبل أن تهدأ."],["الأضواء تميل إليك اليوم مع قمر يكبر. اعرض عملك، أو اطلب ما تستحقه، أو ارتدِ ما يشبهك. وانتبه أن تكون ثقتك اليوم في يدك أنت، لا معلقة بتصفيق أحد.","قمر ينقص ويطلب منك كرمًا غير الذي تعرفه: أن تعطي الضوء لغيرك. قل لأحد قريب كلمة تقدير صادقة، وانظر كيف يعود إليك الدفء دون أن تنتظره."],["قمر يكبر يعطيك فرصة لتحوّل خطتك المرتبة إلى فعل. لا تنتظر أن تكتمل كل التفاصيل، وابدأ بالجزء الذي أنت واثق منه، والباقي يتضح في الطريق.","قمر ينقص وعينك الدقيقة تلتقط كل نقص. اليوم يناسب التنظيف والمراجعة، بقاعدة واحدة: انتقد العمل لا نفسك. يكفيك أن تنهي أهم أمر وتتركه جيدًا لا مثاليًا."],["ميزانك اليوم يميل نحو الشراكة والقمر يكبر. حديث صريح ولطيف مع شريك أو صديق قد يفتح بابًا ظل مواربًا. قل ما تريده أنت، لا ما يريحه هو فقط.","قمر ينقص ويكشف لك ما اعتدت أن تتجاوزه حفاظًا على السلام. لا تؤجل اليوم قرارًا صغيرًا لمجرد أن أحدًا قد ينزعج. المجاملة التي تكلّفك راحتك تحتاج إعادة نظر."],["قمر يكبر يعطي شدتك مجرى نافعًا: بدل أن تراقب في صمت، اختر هدفًا واحدًا وادخله بكل ثقلك. العمق عندك قوة حين يتجه نحو شيء يستحق.","قمر ينقص في برج يعرف معنى الفقد. اليوم يناسب أن تترك فكرة ظلت تدور في رأسك، أو حكاية قديمة تعيد تشغيلها. قد تكتشف أن ما أمسكت به بقوة لم يعد يحملك."],["القمر يكبر وسهمك يبحث عن اتجاه. سجّل لنفسك وجهة، رحلة أو دورة أو فكرة كبيرة، ثم اعمل اليوم خطوة واحدة صغيرة نحوها حتى لا تبقى حلمًا يعيش على الوعد.","قمر ينقص وحماسك يحتاج هبوطًا آمنًا. اليوم يناسب أن تراجع ما وعدت به في الأسابيع الماضية وتختار ما ستفي به فعلًا. «لا» الصادقة أحسن من «نعم» لا تتم."],["قمر يكبر يجد فيك جديتك المعتادة. ضع قدمك اليوم على درجة واحدة من سلّمك: مكالمة عمل، أو ميزانية، أو تدريب. التقدم عندك هادئ، ولا يحتاج أن يراه أحد ليكون حقيقيًا.","قمر ينقص ويلمس الطفل الذي فيك وقد كبر قبل أوانه. اسمح لنفسك اليوم بشيء لا يُنتج ولا يُقاس: ضحكة، أو أكلة تحبها، أو ساعة بلا هدف. الراحة هنا جزء من العمل."],["قمر يكبر وفكرتك الغريبة تجد من يصغي. لا تُلبسها ثوبًا مألوفًا كي يقبلوها. اعرضها كما هي على شخص واحد تثق بعقله، وراقب أين يتحمس.","قمر ينقص وأنت تميل إلى الابتعاد لتفكر. هذا مفيد ليوم واحد، لكن لا تجعله جدارًا. أرسل لأحد قريب رسالة قصيرة تقول فيها إنك تذكره، فالمسافة التي تحميك قد تبرّد من تحب."],["قمر يكبر وحدسك أوضح من العادة. اكتب حلمك أو شعورك الأول عند الصباح قبل أن يطغى عليه الكلام. وحين تحسّ بشيء يُقال لك دون كلمات، صدّقه بقدر، ولا تبنِ عليه كل شيء.","قمر ينقص وحدودك أرق من العادة، فتمتص من حولك أكثر مما تعلم. اختر اليوم مكانًا هادئًا ودقائق بلا شاشة، وتذكّر أن تعاطفك لا يعني أن تحمل ما ليس لك."]];
  /* قفل النصوص (دفعة 4): النص الكامل من assets/data/texts-small/sign-daily.json عبر astro-lock-v1، والمعروض هنا hook بنفس الشكل */
  (function(){var T={"NAK":NAK,"WD":WD,"SG":SG,"PH":PH};
    function same(a,b){if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every(function(x,i){return same(x,b[i]);});if(a&&typeof a==='object')return !!b&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(function(k){return k in b&&same(a[k],b[k]);});return typeof a===typeof b;}
    function put(d,s){Object.keys(d).forEach(function(k){if(d[k]&&typeof d[k]==='object')put(d[k],s[k]);else{try{d[k]=s[k];}catch(e){}}});}
    var busy=false,again=false;
    /* لا نطلب texts-small/sign-daily.json: الملف غير موجود في المستودع ولا على الموقع، فكل طلب له كان يفشل.
      النصوص المعروضة هي الجداول أعلاه، وهي كاملة بذاتها. عند نشر النص الكامل استعد جسم الدالة من تاريخ git. */
      function load(){ return; }
    load();
    (function watch(){var sb=window.aqeeqSupabase;if(!sb||!sb.auth||!sb.auth.onAuthStateChange){if((watch.n=(watch.n||0)+1)<40)setTimeout(watch,500);return;}sb.auth.onAuthStateChange(function(){setTimeout(load,400);});})();
  })();
  function ayan(jde) {
    try { if (window.AqEam && window.AqEam.ayanamsa) return window.AqEam.ayanamsa(jde); } catch (e) {}
    var T = (jde - 2415020) / 36525; return (22 * 3600 + 27 * 60 + 37.65 + 5025.75 * T + 1.11 * T * T) / 3600;
  }
  function dayIdx() { return Math.floor((Date.now() + 2 * 36e5) / 864e5); }
  function now() {
    var A = window.Astro; if (!A || !A.chart) return null;
    try { var c = A.chart({ utcMs: Date.now(), lat: 30, lon: 31, known: false }), m = null, su = null; (c.bodies || []).forEach(function (b) { if (b.key === 'moon') m = b; if (b.key === 'sun') su = b; }); return m ? { moon: m, sun: su, jde: c.jde } : null; } catch (e) { return null; }
  }
  /* تركيب توقع اليوم للبرج i (0 = الحمل) */
  var O = null;
  function orig() {
    var L = window.AqLive; if (!L) return null;
    if (!O) {
      /* اللقطة تُبنى من الجداول الأساسية (DAYB/DAYV/SIGNDAYB) عشان تتجدد لما النص الكامل يوصل من السيرفر (aq:live-full) */
      var k0 = dayIdx() % 3, B = L.DAYB, V = L.DAYV;
      O = { DAY: B ? B.map(function (b, h) { return k0 === 0 ? b : (V && V[h] && V[h][k0 - 1]) || b; }) : L.DAY.slice(),
        DAYV: V ? V.map(function (a) { return a.slice(); }) : null, HEAD: L.HEAD,
        SIGNDAY: L.SIGNDAYB ? L.SIGNDAYB.slice() : (L.SIGNDAY ? L.SIGNDAY.slice() : []) };
    }
    return O;
  }
  function compose(i) {
    var L = orig(), N = now(); if (!L || !N || i < 0 || i > 11) return null;
    var d = dayIdx(), hh = ((N.moon.sign - i + 12) % 12) + 1;
    var lon = ((N.moon.lon - ayan(N.jde)) % 360 + 360) % 360, nk = Math.floor(lon / (360 / 27)) % 27;
    var v = (d + i) % 3, big = v === 0 ? L.DAY[hh - 1] : (L.DAYV && L.DAYV[hh - 1] && L.DAYV[hh - 1][v - 1]) || L.DAY[hh - 1];
    var wd = new Date().getDay(), tail = SG[i][(d + i * 2) % 3];
    var el = N.sun ? (((N.moon.lon - N.sun.lon) % 360) + 360) % 360 : 90, ph = PH[i][el < 180 ? 0 : 1];
    var D = window.AqSky, q = '';
    try { var hq = D && D.HQ && D.HQ[hh - 1]; q = hq ? hq[(d + i) % hq.length] : ''; } catch (e) {}
    return { lead: (L.HEAD && L.HEAD[hh - 1]) || '', paras: [big, NAK[nk], WD[wd], ph, tail], q: q, hh: hh, nk: nk, waxing: el < 180 };
  }
  /* صفحة الأبراج تقرأ AqLive.DAY[بيت] و AqLive.SIGNDAY[برج] مباشرة: نجعلهما يتبدلان يوميًا بنفس التركيب */
  function patch() {
    var L = window.AqLive; if (!L || !L.DAY || L.__sdPatched) return !!(L && L.__sdPatched);
    var o = orig(); if (!o || !o.DAY.length) return false;
    var dv = function () { return dayIdx(); };
    for (var h = 0; h < 12; h++) (function (h) {
      Object.defineProperty(L.DAY, h, { configurable: true, enumerable: true, get: function () {
        var o = orig(), k = (dv() + h) % 3; return k === 0 ? o.DAY[h] : (o.DAYV && o.DAYV[h] && o.DAYV[h][k - 1]) || o.DAY[h];
      } });
    })(h);
    for (var i = 0; i < 12; i++) (function (i) {
      Object.defineProperty(L.SIGNDAY, i, { configurable: true, enumerable: true, get: function () {
        var c = compose(i); return c ? c.paras.slice(1).join(' ') : (orig().SIGNDAY[i] || '');
      } });
    })(i);
    L.__sdPatched = true;
    try { if (window.__aqSignsRerender) window.__aqSignsRerender(); } catch (e) {}
    return true;
  }
  (function wait() { var n = 0, t = setInterval(function () { if (patch() || ++n > 240) clearInterval(t); }, 500); window.addEventListener('aq:sky-texts', function () { patch(); }); document.addEventListener('aq:live-full', function () { O = null; }); })();

  /* صفحة السماء: بعد اختيار البرج يظهر توقع يومه أعلى شبكة الكواكب (الصفحة داخل حزمة مقفولة، فنُدخله من هنا) */
  /* توقع يومك: الورقة الكاملة تُفتح من زر «عرض التفاصيل» وتُغلق من زر «إغلاق» في آخرها */
  function openDayPanel(c, esc) {
    var old = document.getElementById('swm-day-panel'); if (old) old.remove();
    var p = document.createElement('div'); p.id = 'swm-day-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'توقع يومك');
    p.innerHTML = '<div class="sdp-in"><h3>توقع يومك</h3>' + (c.lead ? '<p class="swm-day-lead">' + esc(c.lead) + '</p>' : '') + c.paras.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + (c.q ? '<div class="swm-day-q"><b>سؤال اليوم</b><p>' + esc(c.q) + '</p></div>' : '') + '<button type="button" class="sdp-close">إغلاق</button></div>';
    var close = function () { p.remove(); document.documentElement.classList.remove('sdp-open'); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    p.querySelector('.sdp-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('sdp-open');
    document.body.appendChild(p); p.scrollTop = 0;
  }
  function skyCard(i) {
    /* الكارت الجديد: مكوّن AqDayCard (جمل قوية + شيت كامل). لو مش محمّل نرجع للقديم. */
    if (window.AqDayCard) {
      var box = document.createElement('section'); box.className = 'swm-day';
      var mount = function () {
        var ch = window.AqSkyChart;
        if (!ch || ch.sign !== i) return false;
        window.AqDayCard.render(box, { sign: i, items: ch.items });
        return true;
      };
      if (!mount()) {
        var h = function () { if (mount()) document.removeEventListener('aq:chart-data', h); };
        document.addEventListener('aq:chart-data', h);
      }
      box.setAttribute('data-sg', i); return box;
    }
    var c = compose(i); if (!c) return null;
    var esc = function (t) { return String(t).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); };
    var d = document.createElement('section'); d.className = 'swm-day';
    var short = (c.lead ? '<p class="swm-day-lead">' + esc(c.lead) + '</p>' : '') + c.paras.slice(0, 1).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('');
    d.innerHTML = '<h5>توقع يومك</h5>' + short + '<button type="button" class="swm-day-more">عرض التفاصيل</button>';
    d.querySelector('.swm-day-more').addEventListener('click', function () { openDayPanel(c, esc); });
    d.setAttribute('data-sg', i); return d;
  }
  function skyFill() {
    var host = document.getElementById('swc-mine'), A = window.AqSky; if (!host || !A || !A.getSign) return;
    var body = host.querySelector('.swm-body'), sg = A.getSign(); if (!body || sg === null || sg === undefined) return;
    var cur = body.querySelector('.swm-day'); if (cur && cur.getAttribute('data-sg') === String(sg)) return;
    var d = skyCard(sg); if (!d) return; if (cur) cur.remove(); body.insertBefore(d, body.firstChild);
  }
  (function watch() {
    var n = 0, t = setInterval(function () {
      var h = document.getElementById('swc-mine'); if (!h && ++n < 120) return; clearInterval(t); if (!h) return;
      var busy = false; new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { try { skyFill(); } catch (e) {} busy = false; }, 60); }).observe(h, { childList: true, subtree: true });
      skyFill();
    }, 500);
  })();
  window.AqSignDaily = { compose: compose, PH: PH, NAK: NAK, WD: WD, SG: SG };
})();
;
/* ==== assets/js/home-signs-banner.js ==== */
/* Home: glass signs banner (6s, swipe), chips moved under it, sky-now banner. Existing texts only:
   line = first sentence of AqLive.SIGNDAY[sign]; sky banner = moon row of the existing live sky card. */
(function () {
  'use strict';
  var NAMES = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var i = 0, box, timer, built = false, syncTimer;
  function first(t) { return String(t || '').split(/(?<=[.؟!۔])\s/)[0]; }
  function $(s, r) { return (r || document).querySelector(s); }
  function hide(e) { if (e) { e.classList.add('hsb-hidden'); e.style.setProperty('display', 'none', 'important'); } }
  function build() {
    var home = document.getElementById('home'), old = document.getElementById('sp-old-sky');
    var L = window.AqLive;
    if (!home || !old || !L || !L.SIGNDAY || L.SIGNDAY.length < 12) return false;
    box = document.createElement('section'); box.id = 'hsb';
    box.innerHTML = '<div class="hsb-glass"><div class="hsb-track"><div class="hsb-slide"><div class="hsb-tag"><i class="hsb-dot"></i><span>توقع يومك</span><b class="hsb-sign"></b></div><p class="hsb-line"></p></div></div><div class="hsb-dots">' + NAMES.map(function () { return '<i></i>'; }).join('') + '</div><a class="hsb-go" href="#signs">اعرف توقعات برجك</a></div>';
    home.insertBefore(box, old);
    var cat = $('.aqhc-catalog', home);
    if (cat) { var t = $('.aqhc-strip-title', cat); hide(t); box.after(cat); }
    var sky = document.createElement('section'); sky.id = 'hsk';
    sky.innerHTML = '<div class="hsk-glass"><div class="hsb-tag"><i class="hsb-dot"></i><span>السماء الآن</span></div><div class="hsk-slide"><div class="hsk-row"><b></b><small></small><em class="hsk-mv"><u></u><i></i></em></div><p class="hsk-line"></p></div><div class="hsk-dots"></div><a class="hsb-go" href="#sky">اعرف تأثير السماء عليك</a></div>';
    (cat || box).after(sky);
    hide(old); hide(document.getElementById('b3-zod'));
    show(0, 0); start(); swipe(); sync(); clearInterval(syncTimer); syncTimer = setInterval(sync, 20000); var gs = document.getElementById('hsk'); if (gs) { var g2 = gs.querySelector('.hsk-glass'), x1 = null; g2.addEventListener('pointerdown', function (e) { x1 = e.clientX; }); g2.addEventListener('pointerup', function (e) { if (x1 === null) return; var dx = e.clientX - x1; x1 = null; if (Math.abs(dx) > 40) { skyShow(k + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); clearInterval(skyTimer); skyTimer = setInterval(function () { if (!document.hidden) skyShow(k + 1, 1); }, 6000); } }); };
    built = true; wire(); layout(); document.documentElement.setAttribute('data-hsb-ready', '1'); return true;
  }
  window.addEventListener('hsx:tr', function () { layout(); });
  function layout() {
    var home = document.getElementById('home'), sky = document.getElementById('hsk'), cat = home && home.querySelector('.aqhc-catalog'); if (!box || !sky) return;
    var pair = document.getElementById('hsx-pair');
    if (!pair) { pair = document.createElement('div'); pair.id = 'hsx-pair'; box.before(pair); }
    pair.appendChild(sky); pair.appendChild(box);
    /* order: banners, centered «اكتشف», transits row, chips row, library */
    var disc = document.getElementById('hsx-disc');
    if (!disc) { disc = document.createElement('h2'); disc.id = 'hsx-disc'; disc.textContent = 'اكتشف'; var oh = document.getElementById('aqh-articles-h'); if (oh) { var cs = getComputedStyle(oh); disc.style.fontFamily = cs.fontFamily; disc.style.color = cs.color; } }
    pair.after(disc);
    var tr = document.getElementById('hsx-tr'); if (tr) disc.after(tr);
    if (cat) (tr || disc).after(cat);
  }
  var items = [], k = 0, skyTimer;
  function sync() {
    var rows = document.querySelectorAll('#aqh-energy .dbn-lv[data-planet]'), s = document.getElementById('hsk'); if (!rows.length || !s) return;
    var seen = {}, out = [];
    [].forEach.call(rows, function (r) {
      var key = r.getAttribute('data-planet'); if (seen[key]) return; seen[key] = 1;
      var b = $('b', r), sm = $('small', r), it = $('i:not(.dbn-lv-g)', r);
      var c = r.cloneNode(true); [].forEach.call(c.querySelectorAll('b,small,i,span,svg'), function (x) { x.remove(); });
      out.push({ k: key, n: b ? b.textContent : '', p: sm ? sm.textContent : '', m: it ? it.textContent : '', l: c.textContent.trim() });
    });
    out.sort(function (a, b) { return (a.k === 'moon' ? 0 : 1) - (b.k === 'moon' ? 0 : 1); });
    var first = !items.length; items = out;
    var d = $('.hsk-dots', s); if (d.children.length !== out.length) d.innerHTML = out.map(function () { return '<i></i>'; }).join('');
    if (first) { skyShow(0, 0); clearInterval(skyTimer); skyTimer = setInterval(function () { if (!document.hidden) skyShow(k + 1, 1); }, 6000); }
  }
  function fade(sl, fill) {
    sl.classList.add('hsx-out');
    setTimeout(function () { fill(); sl.classList.remove('hsx-out'); }, 430);
  }
  function skyShow(n, dir) {
    if (!items.length) return; k = (n + items.length) % items.length; var s = document.getElementById('hsk'), sl = $('.hsk-slide', s);
    function fill() {
      var it = items[k]; $('.hsk-row b', s).textContent = it.n + ' في ' + String(it.p || '').replace(/[\s\d\u0660-\u0669.\u00b0\u2032\u2033'"]+$/, ''); $('.hsk-row small', s).textContent = ''; $('.hsk-mv i', s).textContent = it.m; $('.hsk-line', s).textContent = it.l;
      var d = s.querySelectorAll('.hsk-dots i'); for (var j = 0; j < d.length; j++) d[j].classList.toggle('on', j === k);
    }
    if (!dir) { fill(); return; }
    fade(sl, fill);
  }
  function show(n, dir) {
    i = (n + 12) % 12; var sl = $('.hsb-slide', box);
    function fill() {
      $('.hsb-sign', box).textContent = NAMES[i];
      var DD = window.AqSignDaily && window.AqSignDaily.compose(i); $('.hsb-line', box).textContent = first(DD ? DD.paras[0] : window.AqLive.SIGNDAY[i]);
      var d = box.querySelectorAll('.hsb-dots i'); for (var k = 0; k < d.length; k++) d[k].classList.toggle('on', k === i);
    }
    if (!dir) { fill(); return; }
    fade(sl, fill);
  }
  function start() { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) show(i + 1, 1); }, 6000); }
  function swipe() {
    var g = $('.hsb-glass', box), x0 = null, moved = false;
    g.addEventListener('pointerdown', function (e) { x0 = e.clientX; moved = false; });
    g.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); start(); } });
    g.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  }

  /* popups + pills */
  var SGT_SLUGS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  function sgtURL(n) { return '/signs/' + SGT_SLUGS[((n % 12) + 12) % 12] + '/today/'; }
  function sgtSaved() { var i = -1; try { i = parseInt(localStorage.getItem('aq-sky-sign'), 10); } catch (e) { } return (i >= 0 && i < 12) ? sgtURL(i) : '/signs/'; }

  function openSkyItem(idx) {
    if (!items.length) return; idx = (idx + items.length) % items.length; k = idx;
    location.href = sgtSaved();
  }
  function addNext() {
    var sh = document.querySelector('.fc-sheet'); if (!sh) return; sh.classList.add('y27-modal'); var f = $('.aqm-sheet-foot', sh); if (!f || $('.hsk-next', f)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'aqm-foot-next hsk-next'; b.textContent = 'التالي';
    b.addEventListener('click', function () { openSkyItem(k + 1); });
    f.insertBefore(b, f.firstChild);
  }
  function goSign(n) {
    location.hash = '#signs'; var t = 0;
    (function go() { var pk = document.querySelectorAll('#signs .sg-pick'); if (pk.length > n) { pk[n].click(); setTimeout(function () { window.scrollTo(0, 0); }, 150); } else if (t++ < 30) setTimeout(go, 150); })();
  }
  function wire() {
    var a = document.getElementById('hsb'), c = document.getElementById('hsk'); if (!a || !c) return;
    a.addEventListener('click', function (e) {
      if (e.target.closest('.hsb-go')) { e.preventDefault(); goSign(i); return; }
      if (e.target.closest('.hsb-slide')) { location.href = sgtURL(i); return; }
    });
    c.addEventListener('click', function (e) {
      if (e.target.closest('.hsb-go')) return;
      if (e.target.closest('.hsk-slide')) { location.href = sgtSaved(); return; }
    });
  }
  /* Never give up and never stay stale: if #home is re-rendered (login, session or sign change, refresh restore) and the banners vanish,
     or the old sky card / zodiac chip come back, rebuild the new banners. Cheap check once a second. */
  function ensure() {
    var home = document.getElementById('home'); if (!home) return;
    var alive = document.getElementById('hsb') && document.getElementById('hsk') && home.contains(document.getElementById('hsk'));
    if (built && !alive) { built = false; box = null; items = []; k = 0; document.documentElement.removeAttribute('data-hsb-ready'); document.querySelectorAll('#hsx-pair').forEach(function (n) { if (!n.children.length) n.remove(); }); }
    if (!built) { build(); return; }
    var old = document.getElementById('sp-old-sky'), z = document.getElementById('b3-zod');
    if (old && old.style.display !== 'none') hide(old); if (z && z.style.display !== 'none') hide(z);
    if (!items.length) sync();
  }
  var tries = 0, w = setInterval(function () { if (build()) { clearInterval(w); setInterval(ensure, 1000); } else if (++tries > 320) { clearInterval(w); setInterval(ensure, 1500); } }, 100);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ensure(); });
  window.addEventListener('hashchange', function () { setTimeout(ensure, 50); });
  window.addEventListener('aqh:session', function () { setTimeout(ensure, 50); });
})();

/* banner swap: one section at a time (sky now <-> sign forecast) */
(function () {
  var cur = 0, timer = null, SWAP_MS = 12000;
  function pair() { return document.getElementById('hsx-pair'); }
  function apply() { var p = pair(); if (!p) return false; var b = p.querySelector('#hsk .hsk-row b'); var skyReady = !!(b && b.textContent && b.textContent.trim()); if (!skyReady) cur = 0; p.setAttribute('data-show', (cur || !skyReady) ? 'sign' : 'sky'); return true; }
  function tick() { if (document.hidden) return; if (!pair()) return; var b = document.querySelector('#hsk .hsk-row b'); if (!b || !b.textContent || !b.textContent.trim()) return; cur = cur ? 0 : 1; apply(); }
  function boot() { apply(); if (!timer) timer = setInterval(tick, SWAP_MS); }
  var tries = 0, w = setInterval(function () { tries++; if (apply() || tries > 60) { clearInterval(w); boot(); } }, 500);
})();
;
/* ==== assets/js/home-transits-card.js ==== */
/* Home: transits & retrogrades row in the articles card style, under the sky banner. Existing articles only (featured-content.json). */
(function () {
  'use strict';
  var done = false;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  function build(list) {
    var sky = document.getElementById('hsk'); if (!sky || document.getElementById('hsx-tr')) return;
    var s = document.createElement('section'); s.id = 'hsx-tr'; s.setAttribute('aria-label', 'العبورات والتراجعات');
    s.innerHTML = '<div class="hsx-head"><h2>العبورات والتراجعات</h2><a class="hsx-all" href="#featured-content">' + ARROW + '<span>عرض الكل</span></a></div><div class="hsx-track" tabindex="0">' +
      list.map(function (a) {
        return '<a class="hsx-card" href="#featured-content/' + esc(a.slug) + '" draggable="false"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt || '') + '" loading="lazy" decoding="async" draggable="false"><span class="hsx-txt"><time>' + esc(a.category) + '</time><h3>' + esc(a.title) + '</h3>' + (a.hook ? '<p>' + esc(a.hook) + '</p>' : '') + '</span></a>';
      }).join('') + '</div>';
    sky.after(s); window.dispatchEvent(new Event('hsx:tr'));
  }
  function run() {
    if (done) return; var sky = document.getElementById('hsk'); if (!sky) return; done = true;
    window.AQ_FC().then(function (j) {
      var all = (j.articles || []).filter(function (a) { return a.slug && a.title && a.coverImage && (a.category === 'العبور' || a.category === 'التراجعات' || /transit/.test(a.id || '')); });
      all.sort(function (a, b) { return (/transit/.test(b.id) ? 1 : 0) - (/transit/.test(a.id) ? 1 : 0) || String(b.publishedAt).localeCompare(String(a.publishedAt)); });
      if (all.length >= 3) build(all.slice(0, 12));
    }).catch(function () { done = false; });
  }
  var n = 0, w = setInterval(function () { run(); if (done || ++n > 200) clearInterval(w); }, 250);
})();
;
/* ==== assets/js/home-flow-nov29.js ==== */
/* Home carousels: reveal-on-scroll animation and a gentle auto-rotation every 3 minutes (transits row + library rows). Order and text are untouched. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RING = 180000, lastTouch = 0, wired = new WeakSet();
  function cardsOf(t) { return Array.prototype.filter.call(t.children, function (c) { return c.nodeType === 1 && !c.classList.contains('aqh-car-btn'); }); }
  function observe(t, io) { cardsOf(t).forEach(function (c) { if (!c.__fl) { c.__fl = 1; c.classList.add('fl-c'); io.observe(c); } }); }
  function wire(t) {
    if (!t || wired.has(t)) return; wired.add(t);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fl-in'); } });
    }, { root: t, threshold: 0.18, rootMargin: '0px 30px 0px 30px' });
    function vis() { var r = t.getBoundingClientRect(); if (!r.width) return; cardsOf(t).forEach(function (c) { var q = c.getBoundingClientRect(); if (q.right > r.left + 8 && q.left < r.right - 8) c.classList.add('fl-in'); }); }
    t.__vis = vis;
    t.addEventListener('scroll', function () { clearTimeout(t.__fv); t.__fv = setTimeout(vis, 90); }, { passive: true });
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(vis, ms); });
    observe(t, io); t.classList.add('fl-track');
    new MutationObserver(function () { observe(t, io); }).observe(t, { childList: true });
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { t.addEventListener(ev, function () { lastTouch = Date.now(); }, { passive: true }); });
  }
  function rotate(t) {
    var cs = cardsOf(t); if (cs.length < 5) return;
    var n = Math.min(3, Math.floor(cs.length / 3));
    t.classList.add('fl-out');
    setTimeout(function () {
      for (var i = 0; i < n; i++) { var c = cardsOf(t)[0]; c.classList.remove('fl-in'); t.appendChild(c); }
      t.scrollTo({ left: 0, behavior: 'auto' });
      cardsOf(t).forEach(function (c) { c.classList.remove('fl-in'); });
      requestAnimationFrame(function () { t.classList.remove('fl-out'); setTimeout(function () { t.__vis && t.__vis(); }, 80); requestAnimationFrame(function () { cardsOf(t).forEach(function (c, i) { c.style.transitionDelay = (i * 45) + 'ms'; }); }); });
      setTimeout(function () { cardsOf(t).forEach(function (c) { c.style.transitionDelay = ''; }); }, 1200);
    }, reduce ? 0 : 420);
  }
  function tracks() { var rows=[document.querySelector('#hsx-tr .hsx-track')]; if (!document.documentElement.hasAttribute('data-aq-home-stable')) rows.push(document.getElementById('aqh-track'),document.getElementById('aqh-track2')); return rows.filter(Boolean); }
  function scan() { tracks().forEach(wire); }
  var sc = setInterval(scan, 700); setTimeout(function () { clearInterval(sc); setInterval(scan, 5000); }, 30000);
  window.addEventListener('hsx:tr', function () { setTimeout(scan, 50); });
  setInterval(function () {
    if (document.hidden || Date.now() - lastTouch < 20000) return;
    tracks().forEach(function (t, i) { setTimeout(function () { rotate(t); }, i * 500); });
  }, RING);
  window.__flRotate = function () { tracks().forEach(rotate); };
})();
;
/* ==== assets/js/home-rotate-articles.js ==== */
/* Home: the transits row and the "اكتشف" row swap to other existing articles every 3 minutes. No new text. */
(function () {
  'use strict';
  if (window.__aqRotArt) return; window.__aqRotArt = true;
  var EVERY = 180000, pool = null, step = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() {
    if (pool) return Promise.resolve(pool);
    return window.AQ_FC().then(function (j) {
      pool = (j.articles || []).filter(function (a) { return a.slug && a.title && a.coverImage; });
      return pool;
    });
  }
  function pick(list, n, k) { var out = [], L = list.length; if (!L) return out; for (var i = 0; i < Math.min(n, L); i++) out.push(list[(k * n + i) % L]); return out; }
  function swap(el, fn) {
    if (!el) return; el.style.transition = 'opacity .35s'; el.style.opacity = '0';
    setTimeout(function () { fn(); try { el.scrollLeft = 0; } catch (e) {} el.style.opacity = '1'; }, 380);
  }
  function transits(k) {
    var tr = document.querySelector('#hsx-tr .hsx-track'); if (!tr) return;
    var list = pool.filter(function (a) { return a.category === 'العبور' || a.category === 'التراجعات' || /transit/.test(a.id || ''); });
    list.sort(function (a, b) { return (/transit/.test(b.id) ? 1 : 0) - (/transit/.test(a.id) ? 1 : 0) || String(b.publishedAt).localeCompare(String(a.publishedAt)); });
    if (list.length < 3) return;
    var cur = Array.prototype.map.call(tr.querySelectorAll('.hsx-card'), function (c) { return (c.getAttribute('href') || '').split('/').pop(); });
    var sel = pick(list, 6, k);
    swap(tr, function () {
      tr.innerHTML = sel.map(function (a) {
        return '<a class="hsx-card" href="#featured-content/' + esc(a.slug) + '" draggable="false"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt || '') + '" loading="lazy" decoding="async" draggable="false"><span class="hsx-txt"><time>' + esc(a.category) + '</time><h3>' + esc(a.title) + '</h3></span></a>';
      }).join('');
    });
  }
  function discover(k) {
    if (document.documentElement.hasAttribute('data-aq-home-stable')) return;
    var tr = document.getElementById('aqh-track'); if (!tr) return;
    var tpl = tr.querySelector('.aqh-article'); if (!tpl) return;
    var sorted = pool.slice().sort(function (a, b) { return String(b.publishedAt).localeCompare(String(a.publishedAt)); });
    var sel = pick(sorted, 12, k);
    var hc = {}; sel.forEach(function (a) { if (a.hook) hc[a.hook] = (hc[a.hook] || 0) + 1; });
    swap(tr, function () {
      tr.innerHTML = '';
      sel.forEach(function (a) {
        var c = tpl.cloneNode(true);
        c.setAttribute('data-content-id', a.id || ''); c.setAttribute('data-slug', a.slug); c.setAttribute('data-category', a.category || '');
        var im = c.querySelector('img'); if (im) { im.src = a.coverImage; im.alt = a.coverAlt || ''; }
        var tm = c.querySelector('time'); if (tm) tm.textContent = a.category || '';
        var l = c.querySelector('.aqh-article-link'); if (l) { l.href = '#featured-content/' + a.slug; l.setAttribute('data-slug', a.slug); l.textContent = a.title; }
        var h = c.querySelector('.aqh-hook'); if (h) h.parentNode.removeChild(h);
        var it = c.querySelector('.aqh-intro'); if (it) { var tx = a.excerpt || ''; it.textContent = tx; it.style.display = tx.trim() ? '' : 'none'; }
        tr.appendChild(c);
      });
    });
  }
  function tick() {
    if (document.hidden) return;
    load().then(function () { step++; transits(step); discover(step); }).catch(function () {});
  }
  setInterval(tick, EVERY);
})();
;
/* ==== assets/js/sky-top.js ==== */
(function(){function go(){var q=document.querySelector('#swc .swc-quick'),c=document.querySelector('#swc .swc-cap'),a=document.querySelector('#swc .swc-adv');if(!q||!c||!a)return false;var status=c.closest('.aq-sky-scene-status')||c;if(document.body.classList.contains('aq-live-sky-tabs')){if(a.previousElementSibling!==status)status.insertAdjacentElement('afterend',a);if(q.previousElementSibling!==a)a.insertAdjacentElement('afterend',q);return true}if(q.previousElementSibling!==status)status.insertAdjacentElement('afterend',q);if(a.previousElementSibling!==q)q.insertAdjacentElement('afterend',a);return true}
if(!go()){var t=setInterval(function(){if(go())clearInterval(t)},300);setTimeout(function(){clearInterval(t)},8000)}})();
;
/* ==== assets/js/no-sparkle.js ==== */
(function(){function f(){[].forEach.call(document.querySelectorAll('#tarot-card .card-glyph'),function(g){if(g.textContent.trim()==='\u2726')g.style.display='none'})}
function go(){var t=document.getElementById('tarot-card');if(!t)return setTimeout(go,500);new MutationObserver(f).observe(t,{childList:true,subtree:true});f()}
go()})();
;
/* ==== assets/js/aq-person-card.js ==== */
/* بطاقة بيانات الشخص الموحدة (عنابية) أعلى نتيجة الخرائط: تحل محل شريط رجوع/الرئيسية. */
(function () {
  'use strict';
  var IC = {
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s7-6 7-11.5A7 7 0 0 0 5 9.5C5 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(id) { var e = document.getElementById(id); if (!e) return ''; if (e.tagName === 'SELECT') { var o = e.options[e.selectedIndex]; return o ? o.text.trim() : ''; } return (e.value || '').trim(); }
  function build(kicker, title, pills, onEdit) {
    var d = document.createElement('div'); d.className = 'aq-pcard';
    d.innerHTML = '<span class="aq-pc-k">' + esc(kicker) + '</span><h2>' + esc(title) + '</h2><div class="aq-pc-pills">' +
      pills.filter(function (p) { return p[1]; }).map(function (p) { return '<span class="aq-pc-pill">' + ic(p[0]) + '<span>' + esc(p[1]) + '</span></span>'; }).join('') +
      '</div><div class="aq-pc-act"><button type="button" class="aq-pc-btn">' + ic('edit') + '<span>تعديل البيانات</span></button></div>';
    d.querySelector('button').addEventListener('click', onEdit);
    return d;
  }
  function natal() {
    var sec = document.getElementById('chart'); if (!sec) return;
    if (sec.querySelector('.nr-result-card')) return;
    var root = sec.querySelector('.nd-root:not(.pd-root)'), old = sec.querySelector('.aq-pcard');
    if (!root) { if (old) old.remove(); sec.classList.remove('aq-has-pcard'); return; }
    var chips = {}; root.querySelectorAll('.nd-chip').forEach(function (c) { var s = c.querySelector('small'), b = c.querySelector('b'); if (s && b) chips[s.textContent.trim()] = b.textContent.trim(); });
    var nm = val('f-name'), title = nm ? 'خريطة ' + nm : 'خريطة الولادة';
    var sig = title + '|' + JSON.stringify(chips);
    if (old && old.getAttribute('data-sig') === sig) return;
    if (old) old.remove();
    var card = build('خريطة الميلاد', title, [['cal', chips['تاريخ الميلاد']], ['clock', chips['وقت الميلاد']], ['pin', chips['مكان الميلاد']]], function () { var b = sec.querySelector('.btn-edit-chart'); if (b) b.click(); });
    card.setAttribute('data-sig', sig);
    var anchor = sec.querySelector('.ntx-wrap') || root; anchor.parentNode.insertBefore(card, anchor);
    sec.classList.add('aq-has-pcard');
  }
  function vedic() {
    var sec = document.getElementById('astro-maps'), r = document.getElementById('eam-result'); if (!sec) return;
    var old = sec.querySelector('.aq-pcard'), show = r && !r.hidden && r.children.length;
    if (!show) { if (old) old.remove(); sec.classList.remove('aq-has-pcard'); return; }
    var ge = document.getElementById('eam-b-gender'), g = ge ? ge.value : '', gt = g === 'female' ? 'أنثى' : g === 'male' ? 'ذكر' : '';
    var t = document.getElementById('eam-b-time'), unk = document.getElementById('eam-b-unknown');
    var time = unk && unk.checked ? 'وقت غير معروف' : val('eam-b-time');
    var pills = [['cal', val('eam-b-date').replace(/-/g, '/')], ['clock', time], ['pin', val('eam-b-city')], ['user', gt]];
    var sig = (sec.dataset.eamPage||'')+JSON.stringify(pills);
    if (old && old.getAttribute('data-sig') === sig) return;
    if (old) old.remove();
    var hh=sec.querySelector('.eam-hero h2'),ee=sec.querySelector('.eam-hero .eyebrow');var PT=[ee?ee.textContent.split('·').pop().trim():'الخريطة الفيدية',hh?hh.textContent.trim():'خريطتك الفيدية'];
    var card = build(PT[0], PT[1], pills, function () { var b = sec.querySelector('.eam-back'); if (b) b.click(); });
    card.setAttribute('data-sig', sig);
    var c = document.getElementById('eam-content'); c.insertBefore(card, c.firstChild);
    sec.classList.add('aq-has-pcard');
  }
  var t;
  function run() { try { natal(); vedic(); } catch (e) {} }
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('click', function () { setTimeout(run, 400); });
  run();
})();
;
/* ==== assets/js/aq-wheel-sky.js ==== */
/* كل عجلات الخرائط الفلكية (الخريطة المتقدمة، التوافق، العبور...) بنفس عجلة صفحة السماء. */
(function () {
  'use strict';
  var W = window.AqeeqAstroWheel; if (!W) return;
  var NS = 'http://www.w3.org/2000/svg';
  var ORIG = { chart: W.renderChartWheel, syn: W.renderSynastryWheel };
  var KM = { conj: 'conj', sext: 'sext', sq: 'square', tri: 'trine', opp: 'opp' };
  var PK = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var NM = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var UG = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇' };
  function kind(a) { return (a.asp && a.asp.k) || a.k || ''; }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function ok(ch) { return ch && ch.known && Array.isArray(ch.cusps) && ch.cusps.length === 12 && isFinite(ch.asc) && window.__swcWheel; }
  function items(ch) {
    var o = [], node = null;
    (ch.bodies || []).forEach(function (b) {
      if (PK.indexOf(b.key) >= 0) o.push({ k: b.key, n: NM[b.key], lon: norm(b.lon), sign: Math.floor(norm(b.lon) / 30), retro: !!b.retro });
      else if (!node && (b.key === 'truenode' || b.key === 'node')) node = { k: 'node', n: 'العقدة الشمالية', lon: norm(b.lon), sign: Math.floor(norm(b.lon) / 30) };
    });
    return { items: o, node: node };
  }
  function asp(list, keys) {
    return (list || []).filter(function (a) { return keys[a.a] && keys[a.b] && KM[kind(a)]; }).sort(function (x, y) { return x.orb - y.orb; }).slice(0, 12);
  }
  function legend(host, rows) {
    var d = document.createElement('div'); d.className = 'aq-wheel-legend';
    rows.forEach(function (r) { var s = document.createElement('span'), i = document.createElement('i'); i.className = r[0]; s.append(i, document.createTextNode(r[1])); d.append(s); });
    host.append(d);
  }
  function make(ch, st, label) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-4 -4 548 548'); svg.setAttribute('class', 'nd-wheel nd-wheel-sky'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label);
    svg.innerHTML = window.__swcWheel(st);
    return svg;
  }
  function pt(ch, lon, r) { var a = (180 + (lon - ch.asc)) * Math.PI / 180; return [270 + r * Math.cos(a), 270 - r * Math.sin(a)]; }
  function dot(ch, lon, r, fill, title, glyph) {
    var p = pt(ch, lon, r);
    return '<g><title>' + title + '</title><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (glyph ? 10 : 6) + '" fill="' + fill + '" stroke="#FFFDF9" stroke-width="1.4"/>' +
      (glyph ? '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4.2).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFDF9" font-family="\'Noto Sans Symbols\',\'Segoe UI Symbol\',serif">' + glyph + '</text>' : '') + '</g>';
  }
  W.renderChartWheel = function (host, chart, aspects, label, opts) {
    if (!host || !ok(chart)) return ORIG.chart.apply(this, arguments);
    try {
      opts = opts || {};
      var it = items(chart), keys = {}; it.items.forEach(function (x) { keys[x.k] = 1; });
      var st = { ch: { asc: chart.asc, mc: chart.mc, cusps: chart.cusps }, items: it.items, node: it.node,
        asp: asp(aspects, keys).map(function (a) { var x = it.items.filter(function (p) { return p.k === a.a; })[0], y = it.items.filter(function (p) { return p.k === a.b; })[0]; return { A: { lon: x.lon, k: x.k }, B: { lon: y.lon, k: y.k }, t: [KM[kind(a)]] }; }) };
      st.w = host.clientWidth || 0;
      var svg = make(chart, st, label || 'خريطة فلكية');
      var extra = (opts.markers || []).filter(function (m) { return isFinite(m.lon); }).map(function (m) { return dot(chart, m.lon, 214, '#B8892B', m.title || '', ''); }).join('');
      if (extra) svg.insertAdjacentHTML('beforeend', extra);
      host.replaceChildren(svg);
      legend(host, [['a', 'مواضع الكواكب']].concat(opts.markers && opts.markers.length ? [['b', opts.markerLegend || 'نقاط الحدث']] : []).concat([['h', 'اتصال منسجم'], ['c', 'اتصال ضاغط']]));
    } catch (e) { return ORIG.chart.apply(this, arguments); }
  };
  W.renderSynastryWheel = function (host, A, B, aspects, names) {
    if (!host || !ok(A) || !B) return ORIG.syn.apply(this, arguments);
    try {
      var ia = items(A), ib = items(B), ka = {}, kb = {}; ia.items.forEach(function (x) { ka[x.k] = 1; }); ib.items.forEach(function (x) { kb[x.k] = 1; });
      var st = { ch: { asc: A.asc, mc: A.mc, cusps: A.cusps }, items: ia.items, node: ia.node, asp: [] };
      st.w = host.clientWidth || 0;
      var svg = make(A, st, 'عجلة التوافق');
      var cross = (aspects || []).filter(function (a) { return ka[a.a] && kb[a.b] && KM[kind(a)] && KM[kind(a)] !== 'conj'; }).sort(function (x, y) { return x.orb - y.orb; }).slice(0, 8), lines = '', marks = '';
      cross.forEach(function (a) {
        var x = ia.items.filter(function (p) { return p.k === a.a; })[0], y = ib.items.filter(function (p) { return p.k === a.b; })[0], p1 = pt(A, x.lon, 88), p2 = pt(A, y.lon, 88), hard = kind(a) === 'sq' || kind(a) === 'opp';
        lines += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + (hard ? '#B5233B' : '#1E78A8') + '" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>';
      });
      ib.items.forEach(function (p) { marks += dot(A, p.lon, 88, '#B8892B', (names && names.b || 'الطرف الثاني') + ' · ' + p.n, UG[p.k]); });
      svg.insertAdjacentHTML('beforeend', lines + marks);
      host.replaceChildren(svg);
      legend(host, [['a', (names && names.a) || 'الطرف الأول · داخل الحلقة'], ['b', (names && names.b) || 'الطرف الثاني · الدوائر الذهبية'], ['h', 'اتصال منسجم'], ['c', 'اتصال ضاغط']]);
    } catch (e) { return ORIG.syn.apply(this, arguments); }
  };
})();
;
/* ==== assets/js/home-cardswap.js ==== */
/* Home: swap the system cards with the compatibility cards.
   Smooth carousel: the slides follow the finger, a flick or a pull past a fifth of the width
   commits, and the loop is continuous (last -> first keeps moving the same way, it never runs
   backwards through the other slides). Auto 10s + swipe + dots. */
(function () {
  var wrap = document.getElementById('aqh-cardswap');
  var track = document.getElementById('aqh-cardswap-track');
  if (!wrap || !track) return;
  var slides = Array.prototype.slice.call(track.children);
  var dots = Array.prototype.slice.call(wrap.querySelectorAll('.aqh-cardswap-dots button'));
  var N = Math.max(1, slides.length);
  var v = 0;                 /* virtual index: grows without wrapping, so motion is always continuous */
  var stopped = false, timer = null, AUTO_MS = 10000;
  var start = null, swallowClick = false, dragging = false;
  var DUR = 520, EASE = 'cubic-bezier(.22,.7,.2,1)';

  function sgn() { return getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1; }
  function width() { return wrap.getBoundingClientRect().width || 1; }

  /* put each slide at the virtual position nearest to v, so both neighbours are always in place */
  function place() {
    var s = sgn();
    slides.forEach(function (el, k) {
      var wraps = Math.round((v - k) / N);
      el.style.translate = wraps ? (-s * N * wraps * 100) + '% 0' : '';
    });
  }
  function paint(extraPx, animate) {
    track.style.transition = animate ? 'transform ' + DUR + 'ms ' + EASE : 'none';
    track.style.transform = 'translate3d(calc(' + (sgn() * v * 100) + '% + ' + extraPx + 'px),0,0)';
    var cur = ((v % N) + N) % N;
    dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
  }
  function go(to, animate) {
    v = to;
    place();
    paint(0, animate !== false);
  }
  function startAuto() {
    if (stopped || timer) return;
    timer = setInterval(function () { go(v + 1); }, AUTO_MS);
  }
  function stop() {
    stopped = true;
    if (timer) { clearInterval(timer); timer = null; }
  }

  dots.forEach(function (d, k) {
    d.addEventListener('click', function () {
      stop();
      var cur = ((v % N) + N) % N;
      var diff = k - cur;
      if (diff > N / 2) diff -= N; else if (diff < -N / 2) diff += N;
      go(v + diff);
    });
  });

  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  track.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    stop();
    place();
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: Date.now(), locked: false };
    dragging = false;
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
  });

  track.addEventListener('pointermove', function (e) {
    if (!start || e.pointerId !== start.id) return;
    start.lx = e.clientX; start.ly = e.clientY;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragging) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) dragging = true;
      else return;
    }
    paint(dx, false);          /* the cards follow the finger */
  }, { passive: true });

  function finish(e, cancelled) {
    if (!start || (e && e.pointerId !== undefined && e.pointerId !== start.id)) return;
    var x = (e && e.clientX) || start.lx, y = (e && e.clientY) || start.ly;
    var dx = x - start.x, dy = y - start.y;
    var dt = Math.max(1, Date.now() - start.t);
    start = null;
    var wasDragging = dragging;
    dragging = false;
    var horizontal = Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * (cancelled ? 2 : 1);
    if (!horizontal) { if (wasDragging) go(v); return; }
    swallowClick = true;
    setTimeout(function () { swallowClick = false; }, 400);
    var fast = Math.abs(dx) / dt > 0.35;
    var far = Math.abs(dx) > width() * 0.2;
    if (fast || far) go(dx * sgn() > 0 ? v + 1 : v - 1);   /* RTL: the next card waits on the left, so the finger pulls it in by moving right */
    else go(v);
  }
  track.addEventListener('pointerup', function (e) { finish(e, false); });
  track.addEventListener('pointercancel', function (e) { finish(e, true); });
  wrap.addEventListener('lostpointercapture', function () { if (start && !dragging) start = null; });

  wrap.addEventListener('click', function (e) {
    if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; }
  }, true);

  window.addEventListener('resize', function () { paint(0, false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
    else startAuto();
  });

  place();
  paint(0, false);
  if (/[?&]aqswap=([0-9])\b/.test(location.search)) { stopped = true; go(+RegExp.$1, false); }
  startAuto();
})();
;
/* ==== assets/js/journey-intro.js ==== */
(function(){
  var ICO={
    chart:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="8"/><path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5 36 36M36 12l-3.5 3.5M15.5 32.5 12 36"/><circle cx="24" cy="24" r="1.8" fill="currentColor"/>',
    vedic:'<circle cx="24" cy="24" r="16"/><path d="M24 8l16 16-16 16L8 24z"/><path d="M24 15l9 9-9 9-9-9z" stroke-opacity=".55"/>',
    matrix:'<path d="M24 5l19 19-19 19L5 24z"/><path d="M24 14l10 10-10 10-10-10z"/><path d="M24 5v38M5 24h38" stroke-opacity=".55"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
    child:'<circle cx="24" cy="24" r="16"/><path d="M24 13l9 11-9 11-9-11z"/><path d="M24 19l4 5-4 5-4-5z" stroke-opacity=".55"/>',
    lifepath:'<circle cx="11" cy="38" r="3.5"/><path d="M11 34.5V30a7 7 0 0 1 7-7h12a7 7 0 0 0 7-7v-3"/><circle cx="37" cy="9" r="3.5"/><circle cx="24" cy="23" r="2" fill="currentColor"/>',
    karmic:'<circle cx="24" cy="9" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="24" cy="39" r="4"/><path d="M24 13v7M24 28v7"/><path d="M15 9h-4M33 39h4" stroke-opacity=".6"/>',
    saju:'<rect x="7" y="8" width="7" height="32" rx="1.5"/><rect x="17" y="8" width="7" height="32" rx="1.5"/><rect x="27" y="8" width="7" height="32" rx="1.5"/><path d="M37 8h4v32h-4" stroke-opacity=".55"/>',
    kigaku:'<rect x="9" y="9" width="8" height="8" rx="1.5"/><rect x="20" y="9" width="8" height="8" rx="1.5"/><rect x="31" y="9" width="8" height="8" rx="1.5"/><rect x="9" y="20" width="8" height="8" rx="1.5"/><rect x="20" y="20" width="8" height="8" rx="1.5"/><rect x="31" y="20" width="8" height="8" rx="1.5"/><rect x="9" y="31" width="8" height="8" rx="1.5"/><rect x="20" y="31" width="8" height="8" rx="1.5"/><rect x="31" y="31" width="8" height="8" rx="1.5"/>',
    ziwei:'<rect x="7" y="7" width="34" height="34" rx="4"/><path d="M24 7v34M7 24h34" stroke-opacity=".5"/><circle cx="24" cy="24" r="5"/>',
    compat:'<circle cx="18" cy="24" r="11"/><circle cx="30" cy="24" r="11"/><path d="M24 15v18" stroke-opacity=".45"/>',
    sky:'<path d="M30 9a15 15 0 1 0 9 25 12 12 0 0 1-9-25z"/><path d="M12 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M37 34l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    signs:'<circle cx="24" cy="24" r="16"/><path d="M24 8v5M24 35v5M8 24h5M35 24h5M13 13l3.5 3.5M31.5 31.5 35 35M35 13l-3.5 3.5M16.5 31.5 13 35"/>',
    year:'<rect x="8" y="12" width="32" height="28" rx="4"/><path d="M8 21h32M16 8v8M32 8v8"/><path d="M24 26v9M19.5 30.5h9"/>',
    book:'<path d="M24 14c-4-3-9-4-14-4v24c5 0 10 1 14 4 4-3 9-4 14-4V10c-5 0-10 1-14 4z"/><path d="M24 14v24"/>'
  };
  var T=[
   ['chart','الخريطة الفلكية','سماء يوم ميلادك كما كانت: مواقع الكواكب والبيوت والزوايا بينها.'],
   ['vedic','الخرائط الفيدية والداشا','خرائطك في علم الفيدا وفترات الداشا التي تمر بها الآن.'],
   ['matrix','مصفوفة القدر','الدرس الذي يتكرر في حياتك، محسوبًا من تاريخ ميلادك.'],
   ['child','مصفوفة الطفل','المصفوفة نفسها لطفلك، لتفهم طبعه وطريقه.'],
   ['lifepath','مسار الحياة','إلى أين يقودك رقم ميلادك.'],
   ['karmic','الذيل الكارمي','ما الكارما التي تحملها؟ قراءة من ثلاثة أرقام: الجذر والظل والنتيجة.'],
   ['saju','الساجو','الأعمدة الأربعة في التقليد الكوري والصيني.'],
   ['kigaku','تسع النجوم','نجمتك من 1 إلى 9 وسنتك معها.'],
   ['ziwei','زي وي دو شو','النجمة البنفسجية وبيوت حياتك الاثنا عشر.'],
   ['compat','التوافق','ماذا تقول السماء عنكما معًا؟ ثلاث طرق للمقارنة.'],
   ['sky','السماء الآن','حركة الكواكب الحية وأثرها اليوم.'],
   ['signs','الأبراج','صفات كل برج وتوقعاته.'],
   ['year','قراءة سنتك 2027','تقرير سنوي مفصل لسنتك القادمة.'],
   ['book','المحتوى المميز','مقالات تشرح الكواكب والأبراج وأدوات الموقع.']
  ];
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
  function build(){
    var d=document.createElement('div');d.className='aqj';d.id='aqj';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','ابدأ رحلتك');
    var h='<div class="aqj-in">'+
     '<div class="aqj-intro"><i class="aqj-emblem" data-r aria-hidden="true"></i><div class="aqj-eyebrow" data-r style="--d:140ms">عقيق أسترو</div>'+
     '<h2 data-r style="--d:280ms">أنت <em>مميز</em>…<br>وصل إليك عقيق</h2>'+
     '<p class="aqj-lead" data-r style="--d:440ms">عقيق يجمع لك خرائط الفلك والأرقام والتقاليد الشرقية في مكان واحد، محسوبةً من تاريخ ميلادك.</p>'+
     '<div class="aqj-hint" data-r style="--d:680ms">مرّر لأسفل</div></div>'+
     '<section class="aqj-blk aqj-b1" data-r><span class="aqj-bn">1</span><h3>كل الخرائط في مكان واحد</h3><p>جمعنا لك أهم خرائط الفلك والأرقام والتقاليد الشرقية في مكان واحد، وكلها تُحسب من تاريخ ميلادك.</p></section>'+
     '<section class="aqj-blk aqj-b2" data-r><span class="aqj-bn">2</span><h3>كل شيء في موضعه</h3><p>أدواتك مرتّبة وواضحة: تنتقل من خريطة إلى أخرى بسهولة، وتعود إلى مكانك متى شئت.</p></section>'+
     '<section class="aqj-blk aqj-b3" data-r><span class="aqj-bn">3</span><h3>اكتشفها بنفسك</h3><p>ابدأ من خريطتك الأولى، ثم تابع ما يشدّك: هنا تعرف نفسك أكثر.</p></section>'+
     '<div class="aqj-end"><p class="aqj-p" data-r>رحلتك تبدأ من هنا.</p><button class="aqj-go" type="button" data-r style="--d:100ms">ابدأ رحلتك</button><button class="aqj-closebtn" type="button" data-r style="--d:200ms">إغلاق</button></div></div>';
    d.innerHTML=h;document.body.appendChild(d);
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{root:d,threshold:.18,rootMargin:'0px 0px -6% 0px'});
    return d;
  }
  var el,io;
  function close(){if(!el)return;el.classList.remove('is-open');document.body.classList.remove('aqj-lock')}
  function open(){if(!el)el=build();el.scrollTop=0;
    /* الحركة تتعاد في كل فتحة: نشيل حالة الظهور ونراقب من جديد */
    io.disconnect();var rs=el.querySelectorAll('[data-r]');rs.forEach(function(x){x.classList.remove('in')});
    document.body.classList.add('aqj-lock');
    requestAnimationFrame(function(){el.classList.add('is-open');requestAnimationFrame(function(){rs.forEach(function(x){if(x.classList.contains('aqj-hint')){x.classList.add('in')}else{io.observe(x)}})})})}
  document.addEventListener('click',function(e){
    var cta=e.target.closest&&e.target.closest('a.aqh-cta[href="#chart"]');
    if(cta){e.preventDefault();e.stopPropagation();open();return}
    if(!el)return;
    if(e.target.closest('.aqj-closebtn')){close();return}
    if(e.target.closest('.aqj-go')){close();location.hash='#individual';return}
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  /* فتح مباشر للمعاينة عبر #aqj-open (مع تمرير اختياري #aqj-open@600) */
  var __aqm=location.hash.match(/^#aqj-open(?:@(\d+))?$/);
  if(__aqm){try{open()}catch(e){} if(__aqm[1])setTimeout(function(){if(el)el.scrollTop=+__aqm[1]},700)}
})();
;
/* ==== assets/js/overlay-fix.js ==== */
/* إصلاح نافذتي «ابدأ رحلتك» و«استثمر في ذاتك»:
   1) قفل حقيقي لسكرول الهوم الخلفي أثناء فتح النافذة.
   2) الرجوع/الإغلاق يرجّع الهوم لنفس مكانه.
   3) زر الرجوع في الموبايل يقفل النافذة بدل ما يطلعك من الهوم. */
(function () {
  if (window.__aqOverlayFix) return;
  window.__aqOverlayFix = 1;
  var LOCK = /(^|\s)(aqj-lock|aqv-lock)(\s|$)/;
  var homeY = 0, locked = false, savedY = 0, openHash = '', pushed = false;
  var de = document.documentElement;

  function secOpen() { try { return !!document.querySelector('.sec:target'); } catch (e) { return false; } }
  function jump(y) {
    var prev = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    de.style.scrollBehavior = prev;
  }

  /* نتتبع مكان الهوم طالما مفيش نافذة أو صفحة مفتوحة */
  window.addEventListener('scroll', function () {
    if (locked || secOpen() || LOCK.test(document.body.className)) return;
    homeY = window.pageYOffset || 0;
  }, { passive: true });

  function lock() {
    if (locked) return;
    locked = true;
    savedY = homeY || window.pageYOffset || 0;
    openHash = location.hash;
    var b = document.body.style;
    b.position = 'fixed'; b.top = (-savedY) + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
    try { history.pushState({ aqOv: 1 }, '', location.href); pushed = true; } catch (e) { pushed = false; }
  }

  function unlock() {
    if (!locked) return;
    locked = false;
    var b = document.body.style;
    b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = '';
    var sameHash = location.hash === openHash;
    jump(savedY);
    if (sameHash) { homeY = savedY; setTimeout(function () { jump(savedY); }, 60); }
    if (pushed) {
      pushed = false;
      if (sameHash && history.state && history.state.aqOv) { try { history.back(); } catch (e) {} }
    }
  }

  new MutationObserver(function () {
    var on = LOCK.test(document.body.className);
    if (on) lock(); else unlock();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* زر الرجوع في الموبايل */
  window.addEventListener('popstate', function () {
    if (!locked) return;
    pushed = false;
    var btn = document.querySelector('.aqj.is-open .aqj-closebtn, .aqv.is-open [data-aqv-close]');
    if (btn) btn.click();
  });

  /* قفل صفحة (#individual وغيرها) والرجوع للهوم: نرجّع مكانه */
  window.addEventListener('hashchange', function () {
    if (secOpen()) return;
    var h = location.hash;
    if (h && h !== '#home' && h !== '#') return;
    var y = homeY;
    if (!y) return;
    jump(y); setTimeout(function () { jump(y); }, 80); setTimeout(function () { jump(y); }, 300);
  });
})();
;
/* ==== assets/js/invest-intro.js ==== */
/* استثمر في ذاتك — صفحة تقديم مميزة قبل صفحة التقارير المدفوعة (#invest).
   ملف مستقل تمامًا عن journey-intro (ملفات مختلفة) حتى لا يتعارض العمل عليهما.
   الحركة تعمل في كل فتحة، مش أول مرة بس. */
(function () {
  if (window.__aqvInvestIntro) return;
  window.__aqvInvestIntro = 1;

  var ar = function (n) { return String(n); };

  var ORN = '<div class="aqv-orn" aria-hidden="true"><i></i><i></i></div>';

  var BENEFITS = [
    ['ترى نمطك', 'نقاط قوتك، وما تكرّره دون أن تشعر، ومفتاح الخروج منه.'],
    ['تفهم علاقاتك', 'لماذا تقترب من نوع معين من الناس، وأين يتكرر السيناريو نفسه، وكيف تتعامل معه.'],
    ['تعرف توقيتك', 'أفضل أوقات القرار، والفترات التي تحتاج إلى هدوء، وما تقوله سنتك القادمة.'],
    ['يبقى معك مكتوبًا', 'تقرير كامل تقرؤه على الموقع، وتنزّله بصيغة PDF، وترجع إليه متى شئت.']
  ];

  var STEPS = [
    ['سجّل دخولك', 'وأكمل بيانات الميلاد مرة واحدة.'],
    ['اختر تقريرك', 'الخريطة الكاملة، أو رقمك الكارمي، أو قراءة سنتك.'],
    ['حوّل المبلغ', 'عبر محفظة أو PayPal بحسب بلدك، ثم نؤكد الطلب ويصلك على بريدك.']
  ];

  function html() {
    var h = '<div class="aqv-bar" aria-hidden="true"><i></i></div><div class="aqv-in">';
    h += '<section class="aqv-hero"><i class="aqv-emblem" data-r aria-hidden="true"></i>' + ORN +
      '<span class="aqv-eyebrow" data-r>عقيق أسترو · تقارير مميزة</span>' +
      '<h2 data-r style="--d:120ms">استثمر<br><em>في ذاتك</em></h2>' +
      '<p class="aqv-lead" data-r style="--d:300ms">هنا لا تقرأ عن برجك، بل عن نفسك: <b>تقرير محسوب من خريطتك أنت</b>، مكتوب لك وحدك، وليس كلامًا لكل الناس.</p>' +
      '<div class="aqv-meta" data-r style="--d:460ms"><span>محسوب من تاريخ ميلادك</span><span>مكتوب بالعربية</span><span>نسخة PDF على بريدك</span></div>' +
      '<div class="aqv-hint" data-r style="--d:640ms">مرّر لأسفل<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>' +
      '</section>';

    h += '<section class="aqv-sec aqv-s1"><span class="aqv-n" data-r>01</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">سؤال واحد قبل كل شيء</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">لو سُئلت: <b>ما الذي يتكرر في حياتك ولا تستطيع إيقافه؟</b> فبماذا تجيب؟<br>التقرير يجيب عن هذا السؤال من خريطتك: النمط الذي تعيده، والوقت الذي تقوى فيه، والقرار الذي تؤجله.</p>' +
      '<div class="aqv-cmp" data-r style="--d:260ms">' +
        '<div class="aqv-them"><h3>توقعات البرج</h3><p>كلام عام للجميع، يتغير كل يوم وينتهي عند آخر سطر.</p></div>' +
        '<div class="aqv-you"><h3>تقريرك</h3><p>محسوب من خريطتك، مكتوب لك وحدك، ويبقى معك.</p></div>' +
      '</div></section>';

    h += '<section class="aqv-sec aqv-s2"><span class="aqv-n" data-r>02</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">ما الفائدة التي ستشعر بها؟</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">لا نبيعك أوراقًا، بل وضوحًا في أمر تعيشه كل يوم ولا تجد له تفسيرًا.</p>' +
      '<ul class="aqv-list">' + BENEFITS.map(function (b, i) {
        return '<li data-r style="--d:' + (200 + i * 90) + 'ms"><span class="aqv-i">' + ar(i + 1) + '</span><div><strong>' + b[0] + '</strong><span>' + b[1] + '</span></div></li>';
      }).join('') + '</ul></section>';

    h += '<section class="aqv-sec aqv-s3"><span class="aqv-n" data-r>03</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">ليس كلامًا يُقال لكل الناس</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">نحسب خريطتك من تاريخ ميلادك وساعته ومكانه: الكواكب والبيوت والزوايا بينها. ثم نكتب القراءة بالعربية بلغة واضحة، دون تعقيد ودون وعود.</p>' +
      '<p class="aqv-p aqv-quote" data-r style="--d:240ms">القراءة تريك الاحتمال والوقت، والقرار يبقى قرارك أنت.</p></section>';

    h += '<section class="aqv-sec aqv-s4"><span class="aqv-n" data-r>04</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">كيف يصلك التقرير؟</h3>' +
      '<ol class="aqv-steps">' + STEPS.map(function (s, i) {
        return '<li data-r style="--d:' + (160 + i * 110) + 'ms"><b>' + ar(i + 1) + '</b><div><strong>' + s[0] + '</strong><small>' + s[1] + '</small></div></li>';
      }).join('') + '</ol></section>';

    h += '<section class="aqv-end" data-r>' + ORN +
      '<h3>هل أنت مستعد؟</h3>' +
      '<p>كل التقارير في مكان واحد، وكل تقرير يبدأ بمعاينة مجانية. يظهر السعر بحسب بلدك وقت الطلب.</p>' +
      '<button type="button" class="aqv-go" data-aqv-go>شاهد التقارير المميزة<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>' +
      '<button type="button" class="aqv-shut" data-aqv-close>إغلاق</button>' +
      '<p class="aqv-note">الدفع بتحويل مباشر، دون بيانات بطاقة.</p></section>';

    h += '</div>';
    return h;
  }

  var el, io, bar, opener = null;

  function build() {
    if (el) return;
    el = document.createElement('div');
    el.className = 'aqv';
    el.id = 'aqv';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'استثمر في ذاتك');
    el.tabIndex = -1;
    document.body.appendChild(el);
    el.addEventListener('scroll', function () {
      var max = el.scrollHeight - el.clientHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
    }, { passive: true });
  }

  /* إعادة بناء المحتوى في كل فتحة: عناصر جديدة = الحركة تبدأ من الأول كل مرة */
  function mount() {
    el.innerHTML = html();
    bar = el.querySelector('.aqv-bar i');
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { root: el, threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  }

  function reveal() {
    var nodes = el.querySelectorAll('[data-r]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    nodes.forEach(function (n) { if (n.classList.contains('aqv-hint')) { n.classList.add('in'); } else { io.observe(n); } });
  }

  function open(from) {
    build();
    opener = from || null;
    mount();
    el.scrollTop = 0;
    if (bar) bar.style.transform = 'scaleX(0)';
    document.body.classList.add('aqv-lock');
    el.classList.add('is-open');
    /* إطارين قبل تشغيل المراقب: الصفحة ترسم الحالة المخفية، فالحركة تتعاد في كل مرة */
    requestAnimationFrame(function () { requestAnimationFrame(reveal); });
    setTimeout(function () { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }, 60);
  }

  function close() {
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    document.body.classList.remove('aqv-lock');
    if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
  }

  function toReports() {
    close();
    if (location.hash === '#invest') {
      /* لو الصفحة مفتوحة بالفعل، نرجّعها لأولها */
      var s = document.getElementById('invest');
      if (s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      location.hash = '#invest';
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var cta = t.closest('#aqh-invest-cta');
    if (cta) { e.preventDefault(); e.stopPropagation(); open(cta); return; }
    if (!el || !el.classList.contains('is-open')) return;
    if (t.closest('[data-aqv-go]')) { e.preventDefault(); toReports(); return; }
    if (t.closest('[data-aqv-close]')) { e.preventDefault(); close(); return; }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el && el.classList.contains('is-open')) close();
  });
  /* فتح مباشر للمعاينة عبر #aqv-open (مع تمرير اختياري #aqv-open@600) */
  var __aqm2 = location.hash.match(/^#aqv-open(?:@(\d+))?$/);
  if (__aqm2) { try { open(null); } catch (e) {} if (__aqm2[1]) setTimeout(function () { if (el) el.scrollTop = +__aqm2[1]; }, 700); }
})();
;
/* ==== assets/js/home-cue-motion.js ==== */
/* سهم «كل باب يكشف جزءاً منك»: بينزل بهدوء لتحت وبيخفت وبيتكرر (زي سكرول داون). الجملة ثابتة، بدون توهج.
   Web Animations API لأن @keyframes على صفحة الهوم بيتعطّل بعد التحميل. */
(function () {
  function apply() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var g = document.querySelector('.aqh-cue svg');
    if (!g || g.getAnimations().length) return;
    g.animate(
      [{ transform: 'translateY(-4px)', opacity: 0 },
       { transform: 'translateY(0)', opacity: 1, offset: .3 },
       { transform: 'translateY(9px)', opacity: 0 }],
      { duration: 3200, iterations: Infinity, easing: 'ease-in-out' });
  }
  if (document.readyState === 'complete') { apply(); } else { addEventListener('load', apply); }
  [800, 2000, 4000, 7000].forEach(function (t) { setTimeout(apply, t); });
})();
;
/* ==== assets/js/transit-articles.js ==== */
/* مقالات العبورات: تظهر تلقائيًا في وقت العبور. تُحسب من محرك الموقع (window.Astro).
   كل مقال له قاعدة "متى يكون فعّالًا" ونافذة بداية ونهاية تُعرض في وسم البطاقة.
   للمعاينة فقط: أضف ?dfxdate=YYYY-MM-DD إلى الرابط لتجربة تاريخ آخر. */
(function () {
  'use strict';
  var SIGNS = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var MOODS = ['المبادرة والصراحة', 'الحسّ والاستقرار', 'الكلام والفضول', 'الحنين والاحتواء', 'الظهور والكرم', 'التفاصيل والإصلاح', 'العلاقة والميزان', 'العمق والصدق', 'الأفق والحقيقة', 'الجدّ والمسؤولية', 'الاستقلال والفكرة', 'الحدس والرحمة'];
  function dayStart(ms) { return Math.floor(ms / 864e5) * 864e5; }
  (function () {
    if (window.AqDay) return;
    var subs = [], cur = null, qm = (location.search || '').match(/[?&]dfxdate=(\d{4})-(\d{2})-(\d{2})/); if (qm) cur = Date.UTC(+qm[1], +qm[2] - 1, +qm[3], 9);
    window.AqDay = { get: function () { return cur == null ? Date.now() : cur; }, isSet: function () { return cur != null; },
      set: function (ms) { cur = ms; subs.forEach(function (f) { try { f(); } catch (e) { } }); }, on: function (f) { subs.push(f); } };
  })();
  function simNow() {
    if (window.AqDay && window.AqDay.isSet()) return window.AqDay.get();
    var m = (location.search || '').match(/[?&]dfxdate=(\d{4})-(\d{2})-(\d{2})/);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 9) : Date.now();
  }
  var BC = {};
  function bodies(ms) {
    if (BC[ms]) return BC[ms];
    var r = bodies0(ms); BC[ms] = r; return r;
  }
  function bodies0(ms) {
    var ch = window.Astro.chart({ utcMs: ms, lat: 30, lon: 31, known: false }), o = {};
    (ch.bodies || []).forEach(function (b) { o[b.key] = { lon: ((b.lon % 360) + 360) % 360, retro: !!b.retro }; });
    return o;
  }
  function fold(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  /* يوسّع النافذة حول اللحظة الحالية: يرجع [بداية, نهاية] بالميلي ثانية */
  function windowOf(pred, now, step, max) {
    var s = now, e = now, i;
    for (i = 0; i < max && pred(s - step); i++) s -= step;
    for (i = 0; i < max && pred(e + step); i++) e += step;
    return [s, e];
  }
  function fmt(ms) { return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); }
  function span(w) { return fmt(w[0]) + ' – ' + fmt(w[1]); }

  var ARTICLES = [
    {
      id: 'tr-mercury-retro', img: 'clock',
      test: function (now) { return bodies(now).mercury.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).mercury.retro; }, now, 864e5, 40); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).mercury.lon / 30)];
        return {
          tag: span(w) + ' · عطارد متراجع', title: 'عطارد يتراجع في برج ' + sg,
          lead: 'ثلاثة أسابيع يلتفت فيها الفكر إلى الوراء. ليست فترةً للخوف من الأعطال، بل لإعادة قراءة ما مرّ بسرعة.',
          more: [
            'حين يبدو عطارد وكأنه يمشي إلى الخلف، ينبغي أن نفهم أن هذه صورةٌ من الأرض لا حركةٌ حقيقية في السماء. غير أن أثرها في الناس مألوف: يتباطأ الكلام، ويعود الماضي من الباب الخلفي، وتُعاد أشياء ظننتها انتهت.',
            '# ما الذي يعود إليك',
            'رسالةٌ من شخصٍ قديم، أو فكرةٌ أجّلتها، أو حوارٌ لم يكتمل. لا تفسّر عودته كعلامة، بل كفرصةٍ لتقول ما لم تقله، أو لتغلقه بهدوء.',
            '# أين ينبغي أن تبطئ',
            'التوقيع على الأوراق، وإرسال الرسائل في لحظة الغضب، وفهم الناس بسرعة. الخطأ في هذه الأسابيع غالبًا خطأ تسرّع لا خطأ نية، فاقرأ مرتين قبل أن ترد.',
            '# ما الذي تفعله جيدًا',
            'راجع، ورتّب، وأعد النظر في خطةٍ كتبتها على عجل. هذه الفترة كريمة مع من يحسّن ما عنده أكثر مما هي كريمة مع من يبدأ شيئًا جديدًا.',
            'وإذا ظهر أمامك سوء فهمٍ مع أحدهم فلا تتعجل الحكم. اسأله ما الذي قصده، ثم اسمع الجواب كاملًا قبل أن تحضّر ردك.'
          ]
        };
      },
      q: 'ما الحوار القديم الذي ما زال يتردد في رأسك، وماذا كنت تريد أن تقول فيه؟'
    },
    {
      id: 'tr-venus-retro', img: 'mirrorfaces',
      test: function (now) { return bodies(now).venus.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).venus.retro; }, now, 864e5, 60); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).venus.lon / 30)];
        return {
          tag: span(w) + ' · الزهرة متراجعة', title: 'الزهرة تتراجع في برج ' + sg,
          lead: 'تراجع الزهرة يعيد فتح أسئلة الحب والقيمة: ماذا أستحق؟ ومن يستحقني؟ ولماذا قبلت بما قبلت به؟',
          more: [
            'الزهرة هي ما نحبّه وما نقدّره في أنفسنا وفي الآخرين. وحين تتراجع، يتحول الانتباه من الخارج إلى الداخل: ما الذي أريده فعلًا، وهل ما أملكه هو ما أريده؟',
            '# علاقاتك',
            'قد يظهر شخصٌ من الماضي، أو يعود شعورٌ ظننته انتهى. هذه ليست دعوةً للرجوع، بل فرصةٌ لترى بوضوح لماذا افترقتما، وماذا كان ينقصك أو ينقصه.',
            'وإن كنت في علاقة قائمة فهذه فترة تظهر فيها الأمور المسكوت عنها: اختلاف الاحتياج، أو قلة التقدير، أو الشكوى التي تأجلت. تحدّث بهدوء، فالوقت يسمح بمصارحة أعمق.',
            '# مالك وذوقك',
            'ما تشتريه الآن قد لا يرضيك بعد أسابيع. أجّل القرارات الكبيرة المتعلقة بالمظهر والممتلكات، وراجع ما يستنزف مالك دون أن يعطيك قيمةً حقيقية.',
            '# سؤال هذه الفترة',
            'هل تحبّ لأنك تريد، أم لأنك تخشى الوحدة؟ الجواب الصادق يغيّر طريقة اختيارك لمن حولك.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-mars-retro', img: 'bonfire',
      test: function (now) { return bodies(now).mars.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).mars.retro; }, now, 864e5, 120); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).mars.lon / 30)];
        return {
          tag: span(w) + ' · المريخ متراجع', title: 'المريخ يتراجع في برج ' + sg,
          lead: 'تبدو الطاقة وكأنها تتعثر. ما تدفعه بالقوة يبطئ، وما تنساه من غضبٍ قديم يطلب أن يُفهم.',
          more: [
            'المريخ هو الدافع والغضب والرغبة في الفعل. وحين يتراجع، قد تشعر أن الحماسة لا تنهض كما تعوّدت، وأن الأبواب التي كانت تُفتح بدفعةٍ واحدة صارت تحتاج صبرًا.',
            '# الغضب الذي لا تعبّر عنه',
            'ما كتمته من غضب يجد طريقه إلى الخارج في هذه الفترة، بصورة انفعالٍ مفاجئ على أمرٍ صغير. إذا انفجرت في موقفٍ بسيط، فاسأل نفسك: ما الغضب القديم الذي وجد الآن فرصته؟',
            '# طريقة التعامل مع الطاقة',
            'لا تبدأ مشروعًا يحتاج اندفاعًا طويلًا. أكمل ما بدأته، وأصلح ما تعطّل. والجسد يحتاج حركةً منتظمة تفرّغ التوتر بدل أن يتحوّل إلى جدال.',
            '# في العلاقات',
            'الخلافات في هذه الفترة تدور كثيرًا حول من يقرّر ومن يتنازل. ابتعد عن معارك الإثبات، واختر ما يستحق أن تدافع عنه فعلًا.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-full-moon', img: 'fullmoon',
      test: function (now) { var b = bodies(now); return fold((b.moon.lon - b.sun.lon + 360) % 360, 180) <= 15; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t); return fold((b.moon.lon - b.sun.lon + 360) % 360, 180) <= 15; }, now, 6 * 36e5, 20); },
      step: 6 * 36e5,
      card: function (now, w) {
        var m = bodies(now).moon, i = Math.floor(m.lon / 30), sg = SIGNS[i];
        return {
          tag: span(w) + ' · البدر', title: 'اكتمال القمر في برج ' + sg,
          lead: 'ما كان ينمو في الظل يظهر الآن. القمر في ' + sg + ' يضيء جانب ' + MOODS[i] + '.',
          more: [
            'يكتمل القمر حين يقابل الشمس، فتجتمع في السماء قوتان متقابلتان: ما نعرفه عن أنفسنا، وما نشعر به دون أن نقول. ولهذا يكون الشعور في ليالي البدر أوضح وأحدّ.',
            '# ما الذي يظهر',
            'قد تنتبه إلى فكرةٍ كنت تدفعها بعيدًا، أو تنفجر عاطفةٌ كانت مكتومة. لا يعني هذا أنك أصبحت أكثر هشاشة، بل أن ما كان غير مرئي صار مرئيًا.',
            '# في برج ' + sg,
            'يتجه هذا البدر إلى موضوع ' + MOODS[i] + '. اسأل نفسك أين تجد هذا المعنى في حياتك الآن، وأين تفتقده.',
            '# كيف تقضي هذه الليلة',
            'خفّف الضوء والشاشات، واكتب ثلاثة أشياء أنهيتها خلال الأسابيع الماضية، وثلاثةً تريد أن تتركها. وتجنب القرارات الحاسمة في ذروة الانفعال، فالصباح يعطيك وضوحًا أهدأ.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-new-moon', img: 'candlestar',
      test: function (now) { var b = bodies(now); return fold((b.moon.lon - b.sun.lon + 360) % 360, 0) <= 15; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t); return fold((b.moon.lon - b.sun.lon + 360) % 360, 0) <= 15; }, now, 6 * 36e5, 20); },
      step: 6 * 36e5,
      card: function (now, w) {
        var m = bodies(now).moon, i = Math.floor(m.lon / 30), sg = SIGNS[i];
        return {
          tag: span(w) + ' · المحاق', title: 'قمر جديد في برج ' + sg,
          lead: 'ليلةٌ بلا قمر، وبداية هادئة. القمر الجديد في ' + sg + ' يفتح بابًا صغيرًا نحو ' + MOODS[i] + '.',
          more: [
            'في المحاق يختفي القمر لأنه يقف بين الأرض والشمس. وكأن السماء تترك لنا صفحةً بيضاء لنكتب فيها شيئًا بصدق.',
            '# ما معنى البداية',
            'ليست كل البدايات احتفالًا. أحيانًا هي قرارٌ صغير: أن تتصل بمن اشتقت إليه، أو تتوقف عن عادةٍ تستنزفك، أو تسمح لنفسك أن تريد شيئًا بوضوح.',
            '# في برج ' + sg,
            'يرتبط هذا القمر بـ' + MOODS[i] + '. فكّر في المجال الذي تشعر أنه ينتظر بداية جديدة، ولا تطلب منه كثيرًا في اليوم الأول.',
            '# طريقة بسيطة',
            'اكتب ما تريد في جملة واحدة، لا في قائمة. الجملة الواحدة أصدق، لأنها تُجبرك على الاختيار.',
            'ثم دعها أسبوعين قبل أن تحكم على جديتها. ما يبقى حيًّا بعد هذه المدة يستحق أن تعطيه وقتك.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-sun-saturn', img: 'walker',
      test: function (now) { var b = bodies(now), d = fold(b.sun.lon, b.saturn.lon); return d <= 3 || Math.abs(d - 90) <= 3 || Math.abs(d - 180) <= 3; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t), d = fold(b.sun.lon, b.saturn.lon); return d <= 3 || Math.abs(d - 90) <= 3 || Math.abs(d - 180) <= 3; }, now, 864e5, 12); },
      step: 864e5,
      card: function (now, w) {
        var b = bodies(now), d = fold(b.sun.lon, b.saturn.lon), kind = d <= 3 ? 'يلتقي' : Math.abs(d - 90) <= 3 ? 'يضغط على' : 'يقابل';
        return {
          tag: span(w) + ' · الشمس وزحل', title: 'الشمس ' + kind + ' زحل',
          lead: 'أيامٌ تطلب الجدّ. الطاقة أقل، والمسؤولية أوضح، وما أجّلته يطلب جوابًا.',
          more: [
            'الشمس هي ما نريد أن نكونه، وزحل هو ما يجب أن نتحمّله لنصل. وحين يلتقيان، تقف الرغبة في الظهور أمام الحدود الواقعية.',
            '# ما قد تشعر به',
            'ثقلٌ في الصدر، وشعورٌ بأن الجهد لا يظهر، وميلٌ إلى النقد القاسي لنفسك. هذا الثقل ليس عقابًا، بل سؤالٌ عن الأساس: هل ما تبنيه يحتمل الوزن؟',
            '# أين يحتاج الأمر منك',
            'التزامٌ أجّلته، أو حدٌّ لم تضعه، أو تعبٌ ظننت أنه يمكنك تجاهله. أعطِ ما هو ضروري منها اهتمامك، ولا تحاول إصلاح كل شيء في هذه الأيام.',
            '# عن القسوة الداخلية',
            'إذا ارتفع صوت اللوم داخلك فتذكّر أن الانضباط لا يحتاج إلى قسوة. يمكنك أن تكون صارمًا مع العمل ولطيفًا مع نفسك.',
            'وأعطِ جسدك راحةً كافية، فالإرهاق في هذه الأيام يتحول بسرعة إلى يأس غير مبرر.'
          ]
        };
      },
      q: ''
    }
  ];

  var EXTRA = [];
  var T0 = window.AqTransit = {
    now: simNow, bodies: bodies, fold: fold, windowOf: windowOf, span: span, SIGNS: SIGNS,
    register: function (d) { EXTRA.push(d); },
    active: function (at) {
      if (!window.Astro || typeof window.Astro.chart !== 'function') return [];
      var now = Number.isFinite(at) ? at : simNow(), out = [];
      ARTICLES.filter(function (a) { return !/retro$|^tr-(full|new)moon/.test(a.id) && a.id.indexOf('moon') < 0 && a.id !== 'tr-sun-saturn'; }).concat(EXTRA).forEach(function (a) {
        try {
          if (!a.test(now)) return;
          var w = a.win(now), c = a.card(now, w);
          var DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
          function full(ms) { var d = new Date(ms); return 'يوم ' + DN[d.getDay()] + ' ' + d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); }
          var days = Math.max(1, Math.round((w[1] - w[0]) / 864e5) + 1), mid = (w[0] + w[1]) / 2, left = Math.max(0, Math.round((w[1] - now) / 864e5));
          var t1 = 'يدخل هذا العبور ' + full(w[0]) + '، وينتهي ' + full(w[1]) + '. أي أن مدته نحو ' + (days > 59 ? Math.round(days / 30) + ' أشهر' : days + ' يومًا') + '، وتقدير ذروته حول ' + full(mid) + '.' + (left > 0 ? ' وفي التاريخ الذي تنظر إليه الآن يتبقى منه نحو ' + (left > 59 ? Math.round(left / 30) + ' أشهر' : left + ' يومًا') + '.' : '');
          var t2 = 'في البداية يكون الأثر خفيفًا ومتقطعًا، وتشعر به كتغيّر في المزاج أو في ما يشغل بالك. ثم يشتد حتى يبلغ ذروته في المنتصف، وهناك تتضح الأمور وتُطلب القرارات. وفي الأيام الأخيرة ينحسر تدريجيًا، ويبقى أثره في ما اخترته أثناء الذروة. لذلك لا تحكم على العبور من أول يوم فيه ولا من آخر يوم.';
          c.more = c.more.slice(0, 1).concat(['# متى يبدأ ومتى ينتهي', t1, t2], c.more.slice(1), T0.longExtra ? T0.longExtra(a.id, c, now, w) : []);
          out.push({ id: a.id, tag: c.tag, title: c.title, lead: c.lead, more: c.more, cover: 'assets/images/daily/' + a.img + '.jpg', locked: true, pre: c.pre });
        } catch (e) { }
      });
      function pri(id) { return /ecl-/.test(id) ? 1 : /moon-/.test(id) ? 2 : /-rx$/.test(id) ? 3 : /asp-sun/.test(id) ? 4 : /asp-/.test(id) ? 5 : /slow-/.test(id) ? 7 : /-in-/.test(id) ? 6 : 8; }
      out.sort(function (a, b) { return pri(a.id) - pri(b.id); });
      return out;
    }
  };
})();
;
/* ==== assets/js/transit-lib.js ==== */
/* مكتبة مقالات العبورات (الجزء 1): الشمس في كل برج. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T) return;
  var SG = T.SIGNS;
  /* لكل برج: العنوان، الخلاصة، ما يُضاء، الظل، العلاقات، المواضيع الحساسة، التوجيه، الصورة */
  var SUN = [
    { lead: 'يبدأ العام الفلكي من جديد. تشتدّ الرغبة في أن تبدأ وأن تكون أول من يتحرك، وتضيق بالانتظار.',
      lit: 'الشجاعة تعود إليك بعد فترة تردّد. الأمور المؤجلة تطلب قرارًا الآن، والجسد يريد حركة، والكلمة تخرج مباشرة بلا زخرفة. من كان عالقًا بين خيارين يجد أن الشعور الأول كان صادقًا.',
      sh: 'الاندفاع هو ثمن هذه الطاقة. قد تقول ما لا تعيده، أو تقطع علاقةً في لحظة غضب كان يكفيها يومٌ من الصمت. الغيرة والتحدي يرتفعان، ويظهر معهما الميل إلى الفوز في كل نقاش.',
      rel: 'في الحب تميل إلى المطاردة والوضوح السريع. يعجبك من يقول نعم أو لا. ويضجرك الغموض والمجاملة الطويلة، فاحذر أن تحكم على شخصٍ بطيء بأنه غير مهتم.',
      sens: 'الجسد في هذه الفترة حاد الحرارة: صداع وتوتر عضلي وأرق وسهر. والغضب إذا لم يجد مخرجًا يتحول إلى قرارات متسرعة في المال والعلاقات. ومن ينجذب إلى المخاطرة السريعة أو الربح السهل، فهذا وقت يُغريه ويخدعه معًا.',
      adv: 'اختر معركةً واحدة تستحق، ووجّه إليها طاقتك. وأجّل كل قرارٍ نهائي في الغضب إلى الصباح.', img: 'rainbowaura' },
    { lead: 'تهدأ الوتيرة ويطلب الجسد والبيت والمال أن يُعاملوا بجدية. موسم البناء البطيء والتمسك بما هو ثابت.',
      lit: 'الأمان المادي والحسي يصبح أولوية. تلتفت إلى ما تملكه فعلًا، وما يستحق أن يبقى، وما كنت تحتفظ به خوفًا لا حبًا. هذا وقت جيد لتثبيت الروتين ولإصلاح العلاقة مع الطعام والنوم والمال.',
      sh: 'العناد وهو أقرب ظلالك الآن. تتمسك برأي أو علاقة لا لأنها صحيحة بل لأنك لا تحب التغيير. والامتلاك يظهر في أثقل صوره: غيرة صامتة ورغبة في أن يبقى الجميع في أماكنهم.',
      rel: 'تحتاج إلى حضور حقيقي، وقتٍ مشترك ولمسةٍ وهدوء. لا تقنعك الوعود، بل ما يتكرر كل يوم. وإن كنت في علاقة، فالسؤال هو هل تشعر فيها بالأمان أم بالتعوّد.',
      sens: 'ارتفاع الشهية والتعلق بالراحة والإفراط في الأكل أو السهر أو التدخين، كلها أشكال لتهدئة قلقٍ لا تسميه. وفي المال: شراء للتعويض، أو الدخول في التزام طويل لأن الأمر يبدو مضمونًا. الشيء المضمون جدًا يستحق مراجعة إضافية.',
      adv: 'ثبّت عادةً واحدة تغذي جسدك حقًا. وراجع بنودًا مالية كنت تؤجلها.', img: 'pearlsea' },
    { lead: 'يتسع العقل وتكثر الأسئلة والمحادثات. موسم الفضول والتنقل وتشعب الاهتمامات.',
      lit: 'تتحدث وتكتب وتتعلم بسرعة. تتصل بأناسٍ فقدت الاتصال بهم، وتلتقط معلومة تغيّر رأيك. من كان منعزلًا يجد في هذه الفترة بابًا إلى الناس.',
      sh: 'التشتت هو الكلفة: عشر بدايات بلا نهاية. والكلام الكثير الذي يخفي ما تشعر به حقًا. وقد تقول لكل شخص ما يحب أن يسمعه، ثم تتعب من الأقنعة.',
      rel: 'يجذبك الذكاء والخفة والمزاح. تنشأ ارتباطات عبر الرسائل والمحادثات الطويلة. لكن الحديث ليس هو القرب. اسأل نفسك هل يعرفك هذا الشخص أم يستمتع بصوته معك.',
      sens: 'القلق الذهني والأرق وكثرة التفكير. ومن ينجرف إلى الشائعات أو الكلام عن الناس قد يفتح بابًا لمشكلة. الرسائل التي تُرسل بسرعة قد تُحفظ طويلًا، وبعضها يرجع في وقتٍ غير مناسب.',
      adv: 'اكتب أفكارك قبل أن تقولها. واختر موضوعًا واحدًا تتعمق فيه.', img: 'bubblefigures' },
    { lead: 'تتجه الشمس إلى الداخل: البيت والعائلة والجذور والمشاعر القديمة. موسم الحنين والاحتماء.',
      lit: 'يعود الاحتياج إلى المكان الآمن وإلى من يعرفك بلا شرح. يصبح البيت أهم من الخارج، وتشعر بالامتنان أو بالحزن على ما مضى. وهذا وقت جيد للاعتناء بمن تحب بأفعال صغيرة.',
      sh: 'التأثر الشديد وتقلب المزاج يظهران بلا سبب واضح. وتميل إلى الانسحاب والصمت بدل الكلام، ثم تنتظر من الآخرين أن يخمّنوا. وجرح قديم يمكن أن يُفتح بكلمة عابرة.',
      rel: 'تحتاج إلى احتواء ويصعب عليك طلبه. تنجذب إلى من يشبه البيت، وقد تتعلق بمن يعيد جرحًا عائليًا قديمًا لأنه مألوف. المألوف ليس دائمًا الصحيح.',
      sens: 'الحزن المتراكم والبكاء المفاجئ والذكريات الثقيلة. ومن يعتمد على الطعام أو النوم أو الصمت للتخدير سيلاحظ ازدياد ذلك. وفي العلاقات قد تلتصق بشخص غير مناسب فقط لأنه يمنحك شعور الانتماء.',
      adv: 'اسمح لنفسك بيومٍ هادئ في البيت. واتصل بشخص من العائلة إن كان ذلك يريحك.', img: 'meditatepastel' },
    { lead: 'تقف الشمس في بيتها. موسم الظهور والكرم والفرح، وطلب أن يراك الناس كما أنت.',
      lit: 'تشعر بحرارة الثقة، وبالرغبة في الإبداع واللعب والتعبير. يعود إليك الدفء الذي ظننت أنك فقدته، ويلتفت إليك الناس. هذا وقت جيد للظهور وللعمل الذي يحتاج شجاعة وحضورًا.',
      sh: 'الكبرياء الجريح. تحتاج إلى التقدير فتتألم إذا لم تجده، وقد تمثّل القوة لتخفي الحاجة. والمبالغة في العطاء لتحصل على الإعجاب شكل من التعلق أيضًا.',
      rel: 'تحب بكل قلبك وتريد أن تُحَب بالقدر نفسه. تجذبك الرومانسية الكبيرة والإشارات الواضحة. لكن لا تتعلق بمن يمدحك فقط، بل بمن يراك حين لا تلمع.',
      sens: 'الإنفاق لإثبات الذات، والمجازفة في المال لأجل المظهر، والإفراط في السهر والكحول والمناسبات. وقد تُغريك علاقة جذابة سريعة تُشعرك أنك مميز. اسأل ماذا ستبقى منها حين ينطفئ الضوء.',
      adv: 'افعل شيئًا إبداعيًا واحدًا بإخلاص، وتحدث بصراحة عن حاجتك للتقدير.', img: 'starhands' },
    { lead: 'يميل الضوء إلى التفاصيل والعمل والجسد والإصلاح. موسم الترتيب والتنقية والعودة إلى الواقع.',
      lit: 'ترى بوضوح ما يحتاج إلى إصلاح: عادة، عمل، علاقة، جدول. تتحسن قدرتك على التنظيم وعلى الاهتمام بالصحة. من كان مبعثرًا يجد في هذه الفترة نظامًا.',
      sh: 'النقد الذاتي القاسي والبحث عن العيب في كل شيء. لا شيء يكفي، وكل إنجاز يبدو ناقصًا. والقلق من الأخطاء الصغيرة قد يُعطّل الخطوة الكبيرة.',
      rel: 'تُظهر الحب بالخدمة: تساعد وتصلح وتهتم. لكنك قد تنتقد من تحب بحجة التحسين، فيشعر أنه غير كافٍ. الحب لا يحتاج إلى قائمة مراجعة.',
      sens: 'القلق على الصحة والوسواس في التفاصيل واضطراب الهضم والنوم. وفي العمل: الاستغلال الصامت بحجة أنك مسؤول. وإذا عرض عليك أحد ربحًا مبهمًا فمن الحكمة أن تطلب التفاصيل كلها كتابةً.',
      adv: 'اختر ثلاث مهام فقط وأنجزها جيدًا. وخفّف من كلمة «كان يجب».', img: 'meditatepastel' },
    { lead: 'يعود الميزان إلى الكفّتين. موسم العلاقات والاتفاقات والجمال، وإلى السؤال: ماذا أريد وماذا يريد الآخر.',
      lit: 'تتحسن لغة التفاهم، وتنفتح أبواب الشراكة والصلح. تبحث عن الانسجام والجمال، وقد تقرر ترتيب علاقة أو التفاوض على اتفاق. وهذا وقت جيد للحوار الذي كان مستحيلًا.',
      sh: 'التردد وإرضاء الجميع. تؤجل القرار لأنك تخشى أن يغضب أحد، فتخسر وقتك. وقد تُجامل حتى تفقد صوتك، ثم تغضب في صمت.',
      rel: 'العلاقة هي مرآتك الآن. تُظهر لك ما تتجنبه في نفسك. قد تعود علاقة قديمة أو تنتهي أخرى، والسؤال دائمًا: هل أنا حر في هذه العلاقة أم معلق بها.',
      sens: 'الاعتماد العاطفي والبقاء في علاقة لتجنب الوحدة. وفي الاتفاقات والعقود: لا توقّع لأنك تشعر بالحرج من الرفض. والعلاقات التي تقوم على المظهر والإعجاب السريع تحتاج إلى وقت قبل أن تُسمّى حبًا.',
      adv: 'قل «لا» مرةً واحدة بلطف، وراجع اتفاقًا يضغط عليك.', img: 'couplepink' },
    { lead: 'تغوص الشمس إلى العمق. موسم الأسرار والحقيقة والتحول، حين تسقط الأقنعة وما نخفيه يطلب أن يُرى.',
      lit: 'تتقد البصيرة، وترى النوايا خلف الكلام. تنتهي علاقات أو أنماط لم تعد تخدمك، ويظهر فيك استعداد لمواجهة ما كنت تهرب منه. وهذا موسم القوة النفسية.',
      sh: 'الشك والسيطرة وحب التحكم، والصمت العقابي، والرغبة في الانتقام أو في اختبار الناس. تُخفي جرحك بالبرود، ثم تغضب أن لا أحد انتبه.',
      rel: 'الحب في هذه الفترة إما عميق أو لا شيء. تنجذب إلى الشدة والأسرار، وقد تتعلق بمن يُشعرك بالخطر لأنه يوقظك. اسأل نفسك هل هذا حب أم إدمان على الشدة.',
      sens: 'هذا الموسم يلمس المواضيع التي يخجل منها الناس: الرغبة والغيرة والمال المشترك والأسرار والمراقبة. احذر من علاقات فيها غموض في المال أو وعود بربح سريع أو إخفاء. وإن شعرت بالانجذاب الشديد لشخص لا تعرف عنه شيئًا فاعتبره سببًا للتمهل.',
      adv: 'اكتب الحقيقة التي تتجنبها على ورقة لا يراها أحد. وحدّد ما تتخلى عنه.', img: 'mountainangel' },
    { lead: 'تتجه الشمس إلى الأفق. موسم الأمل والسفر والمعنى والحرية، والرغبة في أن ترى أبعد.',
      lit: 'تعود الحماسة والثقة بأن هناك طريقًا. يصبح السفر أو التعلم أو الإيمان بفكرة كبيرة مصدر طاقة. هذا وقت جيد لتوسيع الدائرة ولقول الحقيقة بروح طيبة.',
      sh: 'المبالغة في الوعود والتقدير المتفائل أكثر من الواقع. تقول «سأفعل» وتنسى، وتصدر أحكامًا مطلقة. والحرية قد تتحول إلى هروب من الالتزام.',
      rel: 'تحتاج إلى شريك يوسّع عالمك لا يقيّده. ينجذب القلب إلى المختلف والبعيد. لكن لا تخلط بين الإثارة والمستقبل المشترك.',
      sens: 'الإنفاق على السفر والمغامرة، والمراهنات والفرص «المذهلة» التي تعد بالكثير. وقد يظهر شخص يبيعك حلمًا كبيرًا بثمن صغير. تذكّر أن الأفق يُغري، لكن الأرض هي التي تحمل خطواتك.',
      adv: 'ضع خطة صغيرة لهدف كبير. وتحقق من أي وعد يبدو أجمل من الواقع.', img: 'rainbowaura' },
    { lead: 'يشتد الجد. موسم الواجب والبناء والمسؤولية، وحساب ما استثمرته فعلًا.',
      lit: 'تتضح الأولويات، وتنظر إلى حياتك كمشروع طويل. يمكنك الالتزام بخطة والصبر عليها. وهذا وقت لبناء السمعة ولترتيب المال والعمل بصرامة هادئة.',
      sh: 'القسوة على النفس والعمل حتى الإنهاك، والبرود العاطفي. تحبس مشاعرك لأنها «غير عملية»، ثم تشعر بالوحدة ولا تعرف السبب.',
      rel: 'تحب بالالتزام لا بالكلام. تتقدم ببطء ولكن بثبات. قد تنتهي علاقات لم تعد قائمة على التزام حقيقي، وتبدأ أخرى أكثر نضجًا.',
      sens: 'الاكتئاب الصامت والإرهاق وآلام الظهر والمفاصل التي تأتي من الحمل الطويل. وفي المال: الصبر جيد، لكن لا تُقدم على قرضٍ أو التزام ضخم بدافع الخوف من التأخر. ومن يستغل واجبك العاطفي ليأخذ منك أكثر مما يعطيك يستحق أن تضع له حدًا.',
      adv: 'أنهِ مهمة مؤجلة واحدة، وخصص ساعة للراحة بلا شعور بالذنب.', img: 'mountainangel' },
    { lead: 'ينفتح الأفق على المستقبل والجماعة والأفكار الجديدة. موسم الاستقلال والغرابة والتحرر من القوالب.',
      lit: 'تتضح رؤيتك، وتجد نفسك مع أناس يشبهونك أخيرًا. وتتقبل أنك مختلف. هذا وقت جيد للأفكار غير التقليدية وللمجتمعات والصداقات التي تفتح بابًا.',
      sh: 'البرود والانفصال عن المشاعر باسم الحرية. تتراجع حين يقترب أحد، وتقول «أحتاج مساحة» حين تقصد «أخاف». وقد تتمرد لمجرد التمرد.',
      rel: 'تحتاج إلى صداقة داخل الحب. لا تحتمل التملك. والانجذاب يكون للعقل المختلف. غير أن الابتعاد المتكرر يرسل رسالة لا تقصدها.',
      sens: 'الارتباط بجماعات أو أفكار تَعِد بالخلاص السريع، والتجارب التي تتجاوز الحدود. وفي المال: العملات والمشاريع الغريبة والفرص الجديدة تحتاج إلى حذر مضاعف. ما يبدو ثوريًا قد يكون خدعة جيدة التسويق.',
      adv: 'تواصل مع صديق قديم، وتحقق من أي مشروع جديد قبل أن تلتزم.', img: 'blurpeople' },
    { lead: 'يغلق الدورة ويذيب الحدود. موسم الحدس والتعاطف والخيال، وأيضًا موسم الضباب والنهايات.',
      lit: 'تتضاعف الحساسية والقدرة على الفهم بلا كلام. الفن والموسيقى والصلاة والتأمل أقرب إليك. وهذا وقت جيد للغفران ولإغلاق ما كان مفتوحًا.',
      sh: 'التلاشي: تذوب في هموم الآخرين وتنسى نفسك. الهروب إلى الخيال أو النوم أو الشاشة، والوعود الغامضة، وإنقاذ من لا يريد النجاة.',
      rel: 'ينجذب قلبك إلى الإنقاذ والحب المثالي. قد ترى في شخص ما صورة من أحلامك لا ما هو عليه. اسأل ما الذي أعرفه فعلًا عنه، وما الذي أتخيله.',
      sens: 'هذا أكثر موسم يُستغل فيه الحالمون: الخداع العاطفي والاحتيال الذي يلعب على الشفقة، والإدمان والهروب بالكحول أو المهدئات. وأي علاقة فيها كذب خفيف أو غموض متكرر لا تُحسب حبًا مهما كان الإحساس قويًا.',
      adv: 'نم جيدًا، وابتعد عمّن يُربكك. واكتب ما تشعر به قبل أن تُقرر.', img: 'pearlsea' }
  ];
  T.SUN = SUN;
  SUN.forEach(function (d, i) {
    T.register({
      id: 'tr-sun-' + i, img: d.img,
      test: function (now) { return Math.floor(T.bodies(now).sun.lon / 30) === i; },
      win: function (now) { return T.windowOf(function (t) { return Math.floor(T.bodies(t).sun.lon / 30) === i; }, now, 864e5, 40); },
      card: function (now, w) {
        return {
          tag: T.span(w) + ' · الشمس في ' + SG[i],
          title: 'الشمس في برج ' + SG[i],
          lead: d.lead,
          more: [
            'تنتقل الشمس من برجٍ إلى برج كل شهر تقريبًا، فتتغير النغمة العامة للأيام. الشمس هي الوعي والحيوية والمكان الذي ينصرف إليه الانتباه. وحين تدخل ' + SG[i] + ' تتغير طريقتنا في الشعور والتصرف: ما نراه مهمًا، وما نتحمله، وما نتعب منه.',
            '# ما الذي يضيء في هذه الفترة', d.lit,
            '# الظل الذي ينبغي أن تنتبه له', d.sh,
            '# في العلاقات والمشاعر', d.rel,
            '# مواضيع حساسة في هذا الوقت', d.sens,
            '# ما يُنصح به', d.adv
          ]
        };
      }
    });
  });
})();
;
/* ==== assets/js/transit-lib2.js ==== */
/* مكتبة مقالات العبورات (الجزء 2): التراجعات الكوكبية. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T) return;
  var SG = T.SIGNS;
  var R = {
    mercury: { n: 'عطارد', img: 'clock', max: 40, day: 'ثلاثة أسابيع',
      what: 'عطارد كوكب الفكر والكلام والرسائل والسفر القصير والاتفاقات. وحين يتراجع ظاهريًا يتبدل اتجاه الانتباه: بدل أن تتقدم الأفكار إلى الأمام، تعود لتفحص ما قيل وما كُتب وما وُعد به.',
      mean: 'هذه الفترة تكشف ما كان مبنيًا على استعجال. الرسالة التي لم تُفهم، والاتفاق الذي لم يُقرأ جيدًا، والعلاقة التي كانت تعيش على كلام لم يُقل. كل هذا يعود إلى السطح ليُصحَّح، لا لتُعاقَب.',
      eff: 'تتأخر المواعيد وتُلغى الخطط وتصل الرسائل بمعنى غير الذي قصدته. وتعود أشخاص من الماضي، حبيب سابق أو زميل أو صديق، يسألون أو يظهرون فجأة. الأفكار تدور في الرأس وتطلب إعادة ترتيب.',
      sens: 'الشخص الذي يعود فجأة في هذه الأسابيع ليس بالضرورة قدرًا. قد يعود لأن الفراغ أو الحنين أو الحاجة تحركه. اسمع ما يقوله، لكن احكم بما يفعله لا بما يقوله. وفي المال: لا توقّع عقدًا أو تحوّل مبلغًا لشخص جديد قبل أن تقرأ كل شيء مرتين، فالأخطاء في هذه الفترة هي الأغلى. واحذر الرسائل التي تعد بربح سريع أو تطلب سرعة القرار.',
      adv: 'راجع، أعد القراءة، وانتظر قبل الإرسال. كل ما يُنجز بهدوء الآن يُوفّر عليك شهرًا من التصحيح.' },
    venus: { n: 'الزهرة', img: 'mirrorfaces', max: 60, day: 'ستة أسابيع',
      what: 'الزهرة كوكب الحب والقيمة والرغبة والمال والجمال. حين تتراجع تبدأ مراجعة داخلية لما نحبه وما نستحقه وما نقبل به.',
      mean: 'هذه ليست فترة لبدء الحب بقدر ما هي فترة لفهمه. تسأل نفسك لماذا تحب ما تحب، ولماذا تبقى حيث تبقى، وهل قيمتك ما يقوله الآخرون أم ما تعرفه أنت.',
      eff: 'تعود علاقات قديمة أو مشاعر لم تُحسم. وتشعر بقلة الانجذاب إلى ما كان يغريك. وقد تنتهي علاقة لم تكن متوازنة أو يعود شريك ليطلب فرصة.',
      sens: 'هذا الوقت لا يصلح لقرارات كبيرة في العلاقات أو الشراء أو التجميل أو الارتباط. والعودة إلى شريك سابق تحتاج إلى سؤال صريح: ما الذي تغيّر فعلًا؟ فإن كانت الإجابة «لا شيء» فاعتبرها إجابة. وانتبه من الانجذاب الحاد إلى شخص جديد، فقد يكون مرآة لجرح قديم لا لحب جديد. ومن يحتاج إلى مبالغ أو مساعدة مالية من شخص يعرفه حديثًا، فهذا وقت الحذر.',
      adv: 'اكتب ما تريده من الحب بوضوح، ولا تدخل علاقة جديدة قبل أن تنتهي من القديمة.' },
    mars: { n: 'المريخ', img: 'pinkflame', max: 120, day: 'شهرين أو أكثر',
      what: 'المريخ كوكب الفعل والرغبة والغضب والشجاعة. وحين يتراجع تتباطأ الطاقة وتنقلب إلى الداخل، فتشعر أن الجهد لا يوصل بسرعة، وأن الغضب لا يجد مخرجًا.',
      mean: 'تتعلم كيف تتصرف بدل أن تتفاعل. تراجع ما تريده حقًا، وما الذي تحاربه لأنه صعب لا لأنه خطأ.',
      eff: 'تتأخر المشاريع ويقلّ الحماس، وتنفجر النزاعات المؤجلة، ويشعر الجسد بالإرهاق أو بالتوتر الذي لا يجد مخرجًا. قد تعود معارك قديمة بنفس الشكل.',
      sens: 'الغضب المكبوت يجد طريقه إلى الجسد أو إلى العلاقات الحميمة أو إلى المخاطرة. لا تدخل في معركة لا تريدها فقط لأنك متوتر. والرغبة في هذه الفترة قد تكون ملتبسة، فتختلط الحاجة إلى القرب بالحاجة إلى التفريغ. اسأل نفسك ما الذي أبحث عنه حقًا. وفي المال: لا تقدم على مخاطرة سريعة لتعويض الإحباط.',
      adv: 'حرّك جسدك يوميًا. وأجّل الهجمات الجديدة إلى ما بعد انتهاء التراجع.' },
    jupiter: { n: 'المشتري', img: 'rainbowaura', max: 150, day: 'أربعة أشهر',
      what: 'المشتري كوكب النمو والحظ والمعنى. وفي التراجع ينقلب نموه إلى الداخل: فرص أقل بريقًا، وأسئلة أكثر عمقًا.',
      mean: 'تراجع ما وعدت به نفسك، وما تؤمن به حقًا، وأين تبالغ في التفاؤل.',
      eff: 'تتأجل التوسعات والسفر، وتعود إليك فرص كنت قد تركتها. ويتجه النمو إلى الفهم لا إلى المكاسب.',
      sens: 'التفاؤل المفرط يصبح خطرًا: وعود كبيرة، استثمارات تبدو مضمونة، إنفاق بدافع الثقة. وفي العلاقات تميل إلى المثالية فتتجاهل علامات واضحة. وإذا بدت فرصة جميلة جدًا فاسأل ما المطلوب منك مقابلها.',
      adv: 'عمّق ما بدأته بدل أن تبدأ شيئًا جديدًا.' },
    saturn: { n: 'زحل', img: 'mountainangel', max: 160, day: 'أربعة أشهر ونصف',
      what: 'زحل كوكب الحدود والبناء والمسؤولية والوقت. وفي التراجع يطلب منك أن تفحص الأساس قبل أن تضيف طابقًا جديدًا.',
      mean: 'يظهر ما بنيته على خوف أو مجاملة أو التزام لا يخصك. ويصبح السؤال: ما الذي أتحمل مسؤوليته حقًا وما الذي أحمله عن غيري.',
      eff: 'تعود دروس لم تُتقن، وتتضح الحدود المفقودة، وقد يتباطأ ما يعتمد على السلطة أو الأوراق. ومن عمل بجد يرى ثمرة، ومن تجنب يواجه فاتورة.',
      sens: 'الشعور بالثقل أو الاكتئاب أو الوحدة قد يزداد. ولا تسمِّ كل ثقل علامة فشل. وفي العلاقات: قد تنكشف علاقة تقوم على الواجب لا المحبة. وفي المال والعمل: تجنّب الديون الجديدة وقرارات اللحظة الأخيرة.',
      adv: 'رتّب التزاماتك وأعد التفاوض على ما لا يعدل.' },
    uranus: { n: 'أورانوس', img: 'blurpeople', max: 200, day: 'خمسة أشهر',
      what: 'أورانوس كوكب التغيير المفاجئ والتحرر. وفي التراجع يعمل التغيير داخليًا: ما كان يريد أن يتمرد يطلب أن يُفهم.',
      mean: 'تسأل أي جزء منك يريد الحرية فعلًا، وأي جزء يخاف من الاستقرار.',
      eff: 'أفكار غير متوقعة، وانقطاعات في الروتين، وإحساس بالقلق غير المبرر. ويصبح الاستقلال سؤالًا شخصيًا.',
      sens: 'القفز إلى تغييرات جذرية، وقطع العلاقات فجأة، والتجارب الصادمة. وفي المال: المشاريع الغريبة والعملات والرهانات الثورية. اترك الأمور تنضج قبل أن تقرر.',
      adv: 'غيّر شيئًا صغيرًا بدل أن تهدم كل شيء.' },
    neptune: { n: 'نبتون', img: 'pearlsea', max: 220, day: 'خمسة أشهر',
      what: 'نبتون كوكب الحلم والتلاشي والروحانية. وحين يتراجع ينقشع بعض الضباب، فترى ما كنت تتخيله بدل ما هو موجود.',
      mean: 'ينكشف الوهم، وتتضح الأسطورة التي رويتها عن شخص أو مشروع أو نفسك. هذا مؤلم قليلًا لكنه تحرير.',
      eff: 'تظهر حقائق كانت غائبة، وتنكشف الأكاذيب الخفيفة، ويقلّ الحماس لأحلام لا أساس لها.',
      sens: 'قد يزداد الميل إلى الهروب بالمهدئات أو الكحول أو العلاقات الغامضة. وإذا اكتشفت أن شخصًا كان يخدعك فلا تجلد نفسك: الخداع يستعمل ثقتك لا غباءك. وراجع أي التزام مالي بُني على وعد غير مكتوب.',
      adv: 'اسأل نفسك: ما الذي رأيته وتجاهلته؟' },
    pluto: { n: 'بلوتو', img: 'mountainangel', max: 220, day: 'خمسة أشهر',
      what: 'بلوتو كوكب التحول والسلطة والأسرار. وفي التراجع تتحرك الأعماق بصمت: ما كان يتحكم بك من الداخل يظهر بصورة أوضح.',
      mean: 'يعاد فحص موضوعات القوة والسيطرة والخوف من الفقد والغيرة. هذا ليس وقت المواجهة بل وقت الفهم.',
      eff: 'ذكريات قديمة، ومشاعر قوية بلا سبب، وصور من الماضي، وإحساس بالضغط الداخلي.',
      sens: 'قد يرتفع التعلق الشديد والغيرة والرغبة في السيطرة، والانجذاب إلى علاقات فيها قوة غير متكافئة. اقرأ ذلك على أنه إشارة داخلية لا طلبًا لتنفيذه. وفي الأسرار والمال المشترك: تأكد أن كل شيء واضح ومكتوب.',
      adv: 'اكتب، وتكلم مع شخص موثوق، ولا تحوّل الشدة الداخلية إلى قرار خارجي.' }
  };
  /* زرار الاستماع: صوت القراءة لكل تراجع. الملفات في assets/audio/tr-<planet>-rx.mp3 */
  var DUR = { mercury: '١:٢٠', venus: '١:٠٨', mars: '١:٠٠', jupiter: '٠:٤٧', saturn: '١:٠١', uranus: '٠:٤٨', neptune: '٠:٤٥', pluto: '٠:٥٢' };
  function PLAYER(k, dur) {
    return '<div class="tra-ap" data-src="assets/audio/tr-' + k + '-rx.mp3"><button type="button" class="tra-pl" aria-label="تشغيل"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>' +
      '<div class="tra-m"><b>استمع إلى القراءة</b><small>' + dur + ' دقيقة · بصوت هادئ</small><div class="tra-tr"><i></i></div></div></div>';
  }
  if (!document.getElementById('tra-css')) {
    var st = document.createElement('style'); st.id = 'tra-css';
    st.textContent = '.tra-ap{display:flex;align-items:center;gap:14px;background:#5a1426;color:#fff3ea;border-radius:18px;padding:12px 16px;margin:6px 0 18px;box-shadow:0 6px 18px rgba(90,20,38,.25)}' +
      '.tra-pl{width:46px;height:46px;border-radius:50%;background:#f7e3d4;border:0;display:grid;place-items:center;flex:none;padding:0;cursor:pointer}' +
      '.tra-pl svg{width:18px;height:18px;fill:#5a1426}.tra-m{flex:1}.tra-m b{display:block;font-size:15px;font-weight:600}.tra-m small{opacity:.75;font-size:12px}' +
      '.tra-tr{height:3px;background:rgba(255,243,234,.25);border-radius:3px;margin-top:8px;overflow:hidden}.tra-tr i{display:block;height:100%;width:0;background:#f7e3d4}';
    document.head.appendChild(st);
    var PLAY = '<path d="M7 4l13 8-13 8z"/>', PAUSE = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', cur = null;
    function reset(box) { var a = box && box._a; if (a) a.pause(); if (box) box.querySelector('svg').innerHTML = PLAY; }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.tra-pl'); if (!b) return;
      var box = b.parentNode, svg = b.querySelector('svg');
      if (!box._a) {
        var a = box._a = new Audio(box.getAttribute('data-src')), bar = box.querySelector('.tra-tr i');
        a.addEventListener('timeupdate', function () { if (a.duration) bar.style.width = (a.currentTime / a.duration * 100) + '%'; });
        a.addEventListener('ended', function () { svg.innerHTML = PLAY; bar.style.width = '0'; });
      }
      if (box._a.paused) { if (cur && cur !== box) reset(cur); cur = box; box._a.play(); svg.innerHTML = PAUSE; } else { box._a.pause(); svg.innerHTML = PLAY; }
    });
    new MutationObserver(function () { if (cur && !document.body.contains(cur)) { reset(cur); cur = null; } }).observe(document.body, { childList: true });
  }
  Object.keys(R).forEach(function (k) {
    var d = R[k];
    T.register({
      id: 'tr-' + k + '-rx', img: d.img,
      test: function (now) { return T.bodies(now)[k].retro; },
      win: function (now) { return T.windowOf(function (t) { return T.bodies(t)[k].retro; }, now, 864e5, d.max); },
      card: function (now, w) {
        var sg = SG[Math.floor(T.bodies(now)[k].lon / 30)];
        return {
          tag: T.span(w) + ' · ' + d.n + ' متراجع',
          title: d.n + ' يتراجع في برج ' + sg,
          lead: 'مدة هذا التراجع نحو ' + d.day + '. يتجه فيه ' + d.n + ' إلى الداخل ليُراجع ما مرّ.',
          more: [
            'التراجع ظاهرةٌ تُرى من الأرض: يبدو الكوكب كأنه يمشي إلى الخلف لأن الأرض تتجاوزه في مدارها. لكن الأثر النفسي حقيقي، فهذه الفترات تعيد الانتباه إلى الداخل.',
            '# ما هو هذا العبور', d.what,
            '# ماذا يعني في هذا الوقت', d.mean + ' والكوكب الآن في برج ' + sg + '، فيتلوّن كل ذلك بموضوعات هذا البرج.',
            '# كيف يظهر أثره', d.eff,
            '# مواضيع حساسة', d.sens,
            '# ما يُنصح به', d.adv
          ],
          pre: PLAYER(k, DUR[k])
        };
      }
    });
  });
})();
;
/* ==== assets/js/article-audio.js ==== */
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
;
/* ==== assets/js/transit-lib3.js ==== */
/* مكتبة مقالات العبورات (الجزء 3): عطارد والزهرة والمريخ في الأبراج، والقمر الجديد والمكتمل في كل برج. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T || !T.SUN) return;
  var SG = T.SIGNS, S = T.SUN;
  var P = {
    mercury: { n: 'عطارد', img: 'bubblefigures', max: 40,
      intro: 'عطارد هو العقل والكلام وطريقة الفهم. يتنقل بين الأبراج في أسابيع، ويغيّر لغة التواصل بيننا.',
      f: function (i) { return { a: 'تتشكل الأفكار والكلام بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'اختر كلماتك بعناية، فهي في هذه الأسابيع تحمل وزنًا أكبر مما تظن.' }; } },
    venus: { n: 'الزهرة', img: 'couplepink', max: 45,
      intro: 'الزهرة هي الحب والرغبة والقيمة والمال. وفي كل برج تغيّر ما نجده جميلًا وما نقبل به.',
      f: function (i) { return { a: 'يتلون الحب والذوق بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'اسأل نفسك ما الذي تعتبره حبًا، وما الذي تعتبره عادة.' }; } },
    mars: { n: 'المريخ', img: 'pinkflame', max: 80,
      intro: 'المريخ هو الفعل والرغبة والغضب والإرادة. ويقيم في كل برج نحو شهرين تقريبًا، فيغيّر طريقتنا في الدفاع والمطاردة.',
      f: function (i) { return { a: 'تتحرك الإرادة والرغبة بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'وجّه طاقتك إلى هدف واضح، لا إلى من حولك.' }; } }
  };
  Object.keys(P).forEach(function (k) {
    for (var i = 0; i < 12; i++) (function (i) {
      var d = P[k], f = d.f(i);
      T.register({
        id: 'tr-' + k + '-in-' + i, img: S[i].img,
        test: function (now) { return Math.floor(T.bodies(now)[k].lon / 30) === i; },
        win: function (now) { return T.windowOf(function (t) { return Math.floor(T.bodies(t)[k].lon / 30) === i; }, now, 864e5, d.max * 4); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + d.n + ' في ' + SG[i],
            title: d.n + ' في برج ' + SG[i],
            lead: d.intro,
            more: [
              d.intro + ' ' + f.a,
              '# ماذا يعني هذا الآن', f.b,
              '# الجانب الذي يحتاج إلى انتباه', f.c,
              '# في العلاقات', f.d,
              '# مواضيع حساسة', f.e,
              '# ما يُنصح به', f.g
            ]
          };
        }
      });
    })(i);
  });
  /* القمر الجديد والمكتمل لكل برج */
  function lun(now, off) { var b = T.bodies(now); return T.fold((b.moon.lon - b.sun.lon + 360) % 360, off) <= 15; }
  [['new', 0, 'القمر الجديد', 'بداية دورة جديدة. الظلمة التي تسبق الضوء، حين تسأل ما الذي أريد أن أزرعه.', 'يصلح لوضع نية واضحة لا لوعود كبيرة. ما تبدأه الآن يتشكل خلال الأسابيع الثلاثة التالية. وهذا ليس وقت الحماس السريع بل وقت الاختيار.', 'clock'],
   ['full', 180, 'القمر المكتمل', 'ذروة الدورة. ينكشف ما كان خفيًا، وتظهر المشاعر المكبوتة بوضوح.', 'يكشف القمر المكتمل ما وصل إلى نهايته: علاقة أو فكرة أو عادة. وأحيانًا يأتي بمشاعر عالية ودموع أو غضب. لا تقرر قراراتك الكبرى تحت ضوئه، بل لاحظ ما ظهر.', 'moonlight']].forEach(function (L) {
    for (var i = 0; i < 12; i++) (function (i) {
      T.register({
        id: 'tr-' + L[0] + 'moon-' + i, img: S[i].img,
        test: function (now) { return lun(now, L[1]) && Math.floor(T.bodies(now).moon.lon / 30) === i; },
        win: function (now) { return T.windowOf(function (t) { return lun(t, L[1]); }, now, 6 * 36e5, 14); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + L[2] + ' في ' + SG[i],
            title: L[2] + ' في برج ' + SG[i],
            lead: L[3],
            more: [
              L[3] + ' وحين يقع في برج ' + SG[i] + ' يأخذ نغمة هذا البرج.',
              '# ما معنى هذا الوقت', L[4],
              '# ما الذي يضيء', S[i].lit,
              '# الظل', S[i].sh,
              '# في العلاقات', S[i].rel,
              '# مواضيع حساسة', S[i].sens,
              '# ما يُنصح به', S[i].adv
            ]
          };
        }
      });
    })(i);
  });
})();
;
/* ==== assets/js/transit-lib4.js ==== */
/* مكتبة مقالات العبورات (الجزء 4): الزوايا بين الكواكب البطيئة، والشمس مع الكواكب البطيئة. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T) return;
  var PL = {
    sun: { n: 'الشمس', w: 'الوعي والهوية والحيوية', gift: 'أن تعرف من أنت وما تريد', trap: 'الكبرياء وإثبات الذات', rel: 'الحضور الصادق في العلاقة', slow: false },
    jupiter: { n: 'المشتري', w: 'النمو والفرص والمعنى', gift: 'التوسع والكرم والثقة', trap: 'المبالغة والوعود الكبيرة', rel: 'الانفتاح والتفاؤل في الحب', slow: true },
    saturn: { n: 'زحل', w: 'الحدود والبناء والمسؤولية', gift: 'الثبات والنضج والالتزام', trap: 'الخوف والقسوة والبرود', rel: 'الجدية والالتزام الذي يُختبر', slow: true },
    uranus: { n: 'أورانوس', w: 'التغيير المفاجئ والتحرر', gift: 'الاستقلال والتجديد', trap: 'القطع المفاجئ والقلق', rel: 'الحاجة إلى الحرية داخل القرب', slow: true },
    neptune: { n: 'نبتون', w: 'الحلم والحدس والتلاشي', gift: 'التعاطف والإلهام', trap: 'الوهم والهروب والخداع', rel: 'المثالية التي تخفي الحقيقة', slow: true },
    pluto: { n: 'بلوتو', w: 'التحول والسلطة والأسرار', gift: 'القوة الداخلية والتجدد', trap: 'السيطرة والغيرة والتعلق الشديد', rel: 'الشدة التي تكشف جراحًا قديمة', slow: true }
  };
  var AS = {
    conj: { n: 'اقتران', deg: 0, orb: 3, d: 'يلتقي الكوكبان في نقطة واحدة فتمتزج طاقتاهما. هذه بداية دورة جديدة بينهما، تتضح ملامحها خلال السنوات التالية.',
      m: 'يبدأ فصل جديد في هذا الموضوع. وما تقرره الآن يتشكل ببطء ويبقى.', k: 'new' },
    sq: { n: 'تربيع', deg: 90, orb: 3, d: 'زاوية توتر بين الكوكبين، فكل منهما يشدّ في اتجاه. لا تمنح راحة بل تفرض قرارًا.',
      m: 'يظهر خلاف داخلي أو خارجي لا يمكن تأجيله. والتوتر هنا ليس عقابًا، بل يدفعك إلى تغيير ما صار ضيقًا.', k: 'tense' },
    opp: { n: 'مقابلة', deg: 180, orb: 3, d: 'يقف الكوكبان على طرفي السماء، فيشعر الإنسان أنه يرى الأمر من خلال شخص آخر أو من خلال موقف يواجهه.',
      m: 'تظهر الأمور عبر العلاقات: شخص يعكس ما تتجنبه أو موقف يفرض التوازن. والعمل هنا أن تجمع الطرفين لا أن تختار أحدهما فقط.', k: 'tense' },
    tri: { n: 'تثليث', deg: 120, orb: 3, d: 'زاوية انسجام يتدفق فيها الطاقتان بسهولة. وتعطي فرصة لا تُفرض، بل تُغتنم.',
      m: 'تتيسر أمور كانت متعبة، ويظهر دعم أو قدرة على المضي. ويجب أن تتحرك لتستفيد، فالانسجام بلا فعل يمر بصمت.', k: 'easy' }
  };
  T.PL = PL; T.AS = AS;
  var keys = Object.keys(PL);
  function ok(a, b, deg, orb) { return function (t) { var B = T.bodies(t); return Math.abs(T.fold(B[a].lon, B[b].lon) - deg) <= orb; }; }
  function reg(a, b, ak) {
    var A = PL[a], B = PL[b], X = AS[ak], sun = a === 'sun';
    var orb = sun ? 3 : 2.5, step = sun ? 6 * 36e5 : 864e5, max = sun ? 40 : 400;
    var pred = ok(a, b, X.deg, orb);
    var img = X.k === 'tense' ? 'mountainangel' : X.k === 'easy' ? 'pearlsea' : 'starhands';
    T.register({
      id: 'tr-asp-' + a + '-' + b + '-' + ak, img: img,
      test: function (now) { return pred(now); },
      win: function (now) { return T.windowOf(pred, now, step, max); },
      card: function (now, w) {
        var title = A.n + ' ' + X.n + ' ' + B.n;
        return {
          tag: T.span(w) + ' · ' + title, title: title,
          lead: 'يلتقي ' + A.n + ' (' + A.w + ') مع ' + B.n + ' (' + B.w + ') في زاوية ' + X.n + '.',
          more: [
            X.d,
            '# ما هو هذا العبور', A.n + ' يرمز إلى ' + A.w + '، و' + B.n + ' إلى ' + B.w + '. ويحدث بينهما ' + X.n + '، فيتحدث الموضوعان معًا ويؤثر أحدهما في الآخر.',
            '# ماذا يعني في هذا الوقت', X.m,
            '# الهدية والفخ', 'الهدية التي يحملها هذا العبور: ' + A.gift + ' و' + B.gift + '. أما الفخ فهو ' + A.trap + '، و' + B.trap + '. اختر أيهما تتبع.',
            '# في العلاقات', 'في الحب والقرب يظهر الأثر عبر ' + A.rel + ' و' + B.rel + '. قد يعود شخص أو يتغير مستوى الالتزام أو تنكشف الحاجة الحقيقية.',
            '# مواضيع حساسة', 'هذه الفترات تحرك مواضيع يتحرج منها الناس: الرغبة والغيرة، والتمسك بمن لا يستحق، والمال الذي يأتي بسرعة، والوعود المغرية. إذا ظهر لك عرض أو علاقة أو فرصة تبدو مثالية أو مستعجلة في هذه الأيام، فاعتبر السرعة نفسها علامة تحتاج إلى فحص. اسأل عن التفاصيل واطلب كل شيء مكتوبًا، ولا تدفع ولا تعد قبل أن تفهم.',
            '# ما يُنصح به', X.k === 'easy' ? 'تحرك نحو ما انفتح لك، ولو بخطوة صغيرة.' : X.k === 'new' ? 'ضع نية واضحة وابدأ بخطوة واحدة ثابتة.' : 'خذ وقتك قبل أي قرار كبير، وواجه ما يظهر بهدوء بدل الهروب منه.'
          ]
        };
      }
    });
  }
  keys.forEach(function (a, i) {
    keys.forEach(function (b, j) {
      if (j <= i || (a !== 'sun' && !PL[b].slow) || (a === 'sun' && !PL[b].slow)) return;
      Object.keys(AS).forEach(function (ak) { reg(a, b, ak); });
    });
  });
})();
;
/* ==== assets/js/transit-long1.js ==== */
/* نصوص موسّعة: لكل برج ولكل كوكب. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T) return;
  T.SX = [
    { work: 'في العمل والمال تتقدم بالمبادرة: اطرح الفكرة قبل أن يطرحها غيرك، وفاوض بصوت مباشر. لكن لا توقّع شيئًا وأنت غاضب، ولا تنفق لأنك تريد إثبات شيء. المال الذي يخرج بسرعة في هذا الموسم يعود ببطء.',
      body: 'الجسد حارّ ومتوتر: الرأس والفكّ والكتفان أكثر ما يحمل. المشي السريع والرياضة العنيفة يفرّغان ما لا تفرّغه الكلمات، والنوم يتأخر فلا تستسلم للسهر.',
      scene: 'تخيّل رسالة وصلتك فأغضبتك. في هذا الموسم تكتب الرد في دقيقة وتندم عليه في ساعة. اترك المسودة حتى الصباح ثم اقرأها كأنها من شخص آخر.', q: 'ما الشيء الذي أؤجله لأنني أخاف من نتيجته، وليس لأنه غير مهم؟' },
    { work: 'في العمل والمال يكافئ هذا الموسم الصبر والإنجاز المرئي. راجع ميزانيتك وأوقف ما يستنزفك بصمت. والقرار الذي تبنيه على أرقام واضحة أقوى من ألف إحساس.',
      body: 'الجسد يطلب الراحة والطعام الجيد واللمس والدفء. العنق والحلق نقطة الحساسية، ومعها الميل إلى الأكل لأجل المواساة. نظّم وجباتك ونومك فهما أساس مزاجك كله.',
      scene: 'تجلس في مساء هادئ وتشعر بدافع لشراء شيء يريحك. اسأل: هل أحتاجه، أم أحتاج أن أشعر بالأمان؟ إذا كان الثاني فحاجتك أبسط وأرخص مما في السلة.', q: 'ما الذي أحتفظ به في حياتي خوفًا من الفقد لا حبًا فيه؟' },
    { work: 'في العمل تنجح الكتابة والتفاوض والتسويق والتعلم السريع. لكن لا تفتح عشرة ملفات معًا. وعقدٌ مكتوب بسرعة يحتاج إلى قراءة ثانية بعين هادئة.',
      body: 'الأعصاب واليدان والرئتان أكثر حساسية. يزداد التفكير فيسوء النوم، والتنفس العميق والمشي بلا هاتف يخفّفان الضجيج في الرأس.',
      scene: 'تتحدث مع شخص ساعتين ثم تكتشف أنك لم تقل له ما أردت. قبل كل حديث مهم اكتب جملة واحدة تلخص ما تريده منه، وارجع إليها.', q: 'ما الذي أقوله للجميع ولا أقوله لنفسي؟' },
    { work: 'في العمل تتقدم الأمور عبر الثقة والعلاقات الشخصية والبيت. وقد تفكر في السكن أو العائلة أو ملف يخص الأهل. لا تخلط العاطفة بالمال: من يطلب منك مالًا باسم القرابة يستحق الوضوح الكتابي.',
      body: 'المعدة والصدر والمزاج مرتبطان بشدة. ما لا يُقال يُهضم بصعوبة. الطعام البيتي والنوم المبكر والماء الدافئ أكثر ما يخدمك.',
      scene: 'تسمع جملة عابرة من قريب فتتجمد. هذا ليس مبالغة منك، بل جرح قديم يُلمس. خذ نفسًا قبل أن ترد، واسأل نفسك كم عمر هذا الشعور حقًا.', q: 'أي مكان أو شخص يجعلني أشعر بأنني في بيتي، وهل أعطيه ما يستحق؟' },
    { work: 'في العمل تلمع حين تظهر وتقود وتبدع، ويلاحظك الكبار. لكن لا تتحدث بوعود أكبر من قدرتك. والمال الذي يُنفق لأجل الصورة يعود فاتورة في الشهر القادم.',
      body: 'القلب والظهر والحيوية العامة. الإفراط في السهر والحفلات يستنزفك. امنح جسدك شمسًا وحركة ونومًا منتظمًا.',
      scene: 'تدخل قاعة فيراك الجميع، ثم تعود إلى البيت وحدك وتشعر بالفراغ. هذا الفراغ هو السؤال الحقيقي: هل أحب نفسي بلا جمهور؟', q: 'من يراني حين لا أستعرض، وهل أنا قريب منه؟' },
    { work: 'في العمل هذا موسمك: التنظيم والتحليل وإصلاح الأخطاء والعقود والخدمات. اطلب الأرقام والتفاصيل. وانتبه ألا تتحول إلى من يعمل عن الجميع ولا يطلب شيئًا.',
      body: 'الأمعاء والأعصاب والجلد. القلق الصحي يتضخم أمام أعراض بسيطة. نظّم الأكل والنوم، وزر طبيبًا بدل أن تبحث في الإنترنت ليلًا.',
      scene: 'تنهي مهمة بشكل ممتاز ثم تسأل: ماذا كان ينقص؟ جرّب أن تقول «جيد بما يكفي» بصوت عالٍ مرةً واحدة.', q: 'أين أستخدم الكمال كعذر حتى لا أبدأ أو لا أنتهي؟' },
    { work: 'في العمل تنجح الشراكات والاتفاقات والتفاوض والعمل مع الناس. اجعل كل اتفاق مكتوبًا، فالمجاملة تُنسي التفاصيل. والمال المشترك يحتاج إلى وضوح حتى مع من تحب.',
      body: 'الكلى وأسفل الظهر والتوازن العام. الإفراط في السكر والمجاملات الاجتماعية يتعب. الجمال والموسيقى والمشي في الهواء تعيد إليك توازنك.',
      scene: 'يسألك أحدهم ما رأيك فتجيب بما يريحه، ثم تحمل ضيقًا لا تعرف مصدره. قل رأيك مرةً واحدة بهدوء، وراقب كيف أن العلاقة لا تنهار.', q: 'ما الذي أقبله في علاقة لأنني أخاف أن أبقى وحدي؟' },
    { work: 'في العمل والمال يظهر ما هو مخفي: مال مشترك، ديون، عقود، شراكات. افحص كل شيء مرتين. ومن يغريك بربح كبير سري فهذه علامة قوية على أن تتراجع.',
      body: 'الجهاز الهضمي والتناسلي والجهاز العصبي العميق. الضغط النفسي المكبوت يخرج في الجسد. الماء والحمّام الدافئ والبكاء الصادق أقوى مما تتصور.',
      scene: 'تلاحظ أنك تراقب شخصًا أو تفتش عن دليل. توقف لحظة وسل نفسك: ما الذي أخاف أن أجده، وما الذي سأفعله به؟', q: 'ما الحقيقة التي أعرفها ولا أجرؤ على قولها لنفسي؟' },
    { work: 'في العمل تتسع الآفاق: دراسة، سفر، نشر، تعليم، مشاريع بعيدة المدى. لكن لا توقّع على وعود كبيرة بلا تفاصيل. والفرصة التي تُعرض عليك بحماس مفرط تحتاج إلى سؤال عن الشروط.',
      body: 'الوركان والكبد والفخذان. الإفراط في الأكل والشرب في المناسبات والسفر. الحركة في الهواء الطلق تعيد إليك صفاءك.',
      scene: 'تقول لصديق «سأفعل» وأنت صادق. بعد أسبوع تنسى. اكتب كل وعد في ملاحظة قصيرة، ولا تعد إلا بما تستطيع.', q: 'ما الهدف الكبير الذي أحبه، وما أصغر خطوة ملموسة نحوه اليوم؟' },
    { work: 'في العمل تتقدم بالجد والانضباط وحسن التخطيط، وتعود مسؤوليات كبيرة إليك. لا تقبل أكثر مما تحتمل، ولا تدخل في دين طويل بلا حساب دقيق.',
      body: 'العظام والركبتان والأسنان والجلد. الإجهاد المزمن يظهر هنا. خذ راحة حقيقية بلا شعور بالذنب، ودفّئ جسدك وتناول ما يقوّيه.',
      scene: 'تعمل حتى المساء ثم تجلس ولا تشعر بشيء. هذا ليس نجاحًا بل برودًا. أضف إلى يومك شيئًا لا فائدة منه، مجرد لأنك تحبه.', q: 'ما الذي أحمله عن غيري وليس لي؟' },
    { work: 'في العمل تتفتح الأفكار الغريبة والتقنية والمجتمعات والمشاريع المشتركة. لكن اختبر كل فكرة جديدة بحساب بسيط قبل أن تتحمس. وتحقق من أي مشروع يعد بثورة سريعة.',
      body: 'الأعصاب والساقان والدورة الدموية. القلق غير المبرر وتقطع النوم. الحركة والمشي في الخارج وتقليل المنبهات تفيد.',
      scene: 'تبتعد عن أحدهم وتقول إنك تحتاج مساحة. بعد أسبوع تفتقده وتخجل أن تعود. أرسل رسالة قصيرة صادقة بدل الصمت الطويل.', q: 'أين أستخدم الحرية للهروب من القرب؟' },
    { work: 'في العمل ينجح الإبداع والعمل الخلفي والخدمة والفن والمجال الروحي. لكن لا تدع الغموض يدخل المال: كل اتفاق مكتوب وكل مبلغ مسجل. وتجنّب من يعدك بكل شيء ولا يكتب شيئًا.',
      body: 'القدمان والجهاز المناعي والنوم. الحساسية للمواد والكحول والأدوية تزداد. نم في ظلام تام وابتعد عن الشاشة قبل النوم.',
      scene: 'يشكو لك شخص حزينًا فتأخذ همّه كله. بعد ساعة أنت من يحتاج إلى مساعدة. ضع حدًا: أصغي ثم قل ما تستطيعه فقط.', q: 'من أنقذه الآن ولم يطلب أن يُنقذ؟' }
  ];
  T.PX = {
    sun: 'الشمس هي مركز الوعي. حين تغيّر برجها تتحرك الصبغة العامة للأيام: ما يُحمَد وما يُستثقل وما يشغل الناس. وقد تلاحظ أن من حولك يتحدثون في الموضوع نفسه في الأسبوع نفسه.',
    mercury: 'عطارد يحكم الرسائل والأوراق والعقود والتنقل والمحادثات. أخطاء الكلام والفهم هي أكبر ما يتأثر في دورته، وهي أيضًا ما يمكن إصلاحه بسرعة إذا انتبهت.',
    venus: 'الزهرة تحكم الانجذاب والتقدير والمال الصغير والذوق. وفي دورتها تتبدل الأشياء التي تعجبك والأشخاص الذين تنجذب إليهم وما تدفعه من أجل الراحة.',
    mars: 'المريخ يحكم الدافع والغضب والرغبة والمنافسة. وإذا لم يجد الغضب مخرجًا مباشرًا فإنه يخرج في الجسد أو في العلاقات أو في الإنفاق السريع.',
    jupiter: 'المشتري يكبّر كل ما يلمسه: الأمل والمال والوزن والوعود والثقة. وهو يعطي حين يُعمل، لكنه يوسّع الأخطاء أيضًا إن لم تنتبه.',
    saturn: 'زحل يختبر ما بنيته: هل هو أساس حقيقي أم واجهة. وهو لا يعاقب، لكنه يطلب الحساب. ومن عمل بصدق يشعر بالارتياح، ومن تهرب يشعر بالثقل.',
    uranus: 'أورانوس يكسر القوالب فجأة: وظيفة، علاقة، فكرة، عادة. وهو يحرر لكنه يوتّر، وتظهر نتائجه بعد شهور.',
    neptune: 'نبتون يذيب الحدود ويرفع الغشاوة أو يزيدها. هو الإلهام والتعاطف، وهو أيضًا الوهم والتخدير. وكل ما يبدو ضبابيًا في هذه الفترة يحتاج إلى ضوء.',
    pluto: 'بلوتو يعمل في العمق ببطء: يهدم ما انتهى ويبني ما يبقى. وأثره في العلاقات والسلطة والمال المشترك والأسرار هو الأوضح.'
  };
})();
;
/* ==== assets/js/transit-long2.js ==== */
/* تجميع الأقسام الموسّعة لكل مقال عبور. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T || !T.SX) return;
  var REL = {
    sun: ['إن كنت وحدك: ستجد نفسك أقرب إلى الاختيار الواضح، فلا تقبل علاقة غامضة لتملأ فراغًا. والشخص الذي ينجذب إليك الآن ينجذب إلى حضورك، فاسأل ما الذي يحبه فيك فعلًا.', 'إن كنت في علاقة: ينعكس مزاج الشمس على البيت كله. اجلسا معًا واتفقا على ما يهم الشهر القادم بدل أن تتركا الأمور تحدث بالصدفة.', 'إن كنت خارجًا من علاقة: تعود الأسئلة القديمة بأسلوب جديد. لا تراسل من انتهى الأمر معه بدافع الحنين وحده، وانتظر أسبوعًا قبل أن ترسل أي شيء.'],
    mercury: ['إن كنت وحدك: كلمة تُقال في الوقت المناسب تفتح بابًا، وكلمة تُقال في الغضب تغلقه. الرسائل والمحادثات الطويلة هي أرض التعارف الآن، لكن لا تحكم على شخص من رسائله وحدها.', 'إن كنت في علاقة: تظهر سوء الفهم الصغيرة. لا تفترض النوايا. اسأل «ماذا قصدت؟» قبل أن تردّ.', 'إن كنت خارجًا من علاقة: قد تصلك رسالة أو يعود حديث. اقرأ بين الأسطر لكن لا تبنِ عليها قصرًا. اطلب وضوحًا بسؤال واحد مباشر.'],
    venus: ['إن كنت وحدك: ينشط الانجذاب وتكثر المجاملات، فاحذر أن تخلط الإعجاب بالمستقبل. أحبب ما تراه عبر الزمن لا عبر الأسبوع الأول.', 'إن كنت في علاقة: وقت جيد للمفاجآت الصغيرة والحنان وإعادة الاعتبار للتفاصيل. ما أهملته يطلب أن يُلتفت إليه.', 'إن كنت خارجًا من علاقة: يظهر الحنين، ويشتد الإغراء بالرجوع. اكتب ما كان يؤلمك فيها وما كنت تتمناه، ثم اقرأه قبل أن تتخذ أي خطوة.'],
    mars: ['إن كنت وحدك: ترتفع الجرأة والرغبة في المطاردة. قدّر ما تريده من علاقة قبل أن تبدأ، وراقب كيف يتصرف الشخص حين تقول «لا».', 'إن كنت في علاقة: تزداد الحدة والمنافسة، وقد تتحول الخلافات الصغيرة إلى عراك. اتفقا على كلمة توقف الحديث حين يشتد.', 'إن كنت خارجًا من علاقة: يشتد الغضب أو الحاجة إلى إثبات القوة. لا ترد على أحد وأنت غاضب، ولا تدخل في علاقة جديدة لتنتقم من القديمة.'],
    newmoon: ['إن كنت وحدك: اكتب بوضوح ما تريده من الحب في الأشهر القادمة، وما لا تريده. القمر الجديد يحب النوايا المحددة لا الأحلام الغامضة.', 'إن كنت في علاقة: وقت لبداية جديدة داخل العلاقة: اتفاق، طقس مشترك، حديث مؤجل. ابدأ بشيء صغير يمكن تكراره.', 'إن كنت خارجًا من علاقة: هذا ابتداء لا يحتاج إلى شخص. ابدأ بعادة تعتني بنفسك، فهي أول بذرة.'],
    fullmoon: ['إن كنت وحدك: قد تشعر بالوحدة بأعلى صوتها، أو تنجذب إلى شخص بقوة. انتظر يومين قبل أي قرار، فالضوء الزائد يخدع.', 'إن كنت في علاقة: تظهر الحقيقة المؤجلة وتخرج المشاعر المكبوتة. تحدثا بهدوء، ولا تحكما على العلاقة من ليلة واحدة.', 'إن كنت خارجًا من علاقة: تبلغ الذكريات ذروتها. هذه ليلة للبكاء أو الكتابة لا للإرسال.'],
    eclipse: ['إن كنت وحدك: قد يدخل شخص حياتك أو يخرج منها بشكل سريع. ما يأتي في الكسوف له أثر طويل، فاسأل عن الاتجاه لا عن الإحساس.', 'إن كنت في علاقة: تُختبر العلاقة بما لا يمكن تجنبه: قرار، انتقال، حقيقة. ما كان قائمًا على الصدق يقوى، وما كان قائمًا على التعوّد يهتز.', 'إن كنت خارجًا من علاقة: قد تُغلق نهائيًا صفحة كانت مفتوحة، أو ينتهي ارتباط ذهني. لا تقاوم النهاية ولا تستعجل البداية.'],
    slow: ['إن كنت وحدك: ما تعتبره حبًا سيتغير خلال هذه السنوات. تنضج توقعاتك، وتتضح لك أنماط كنت تكررها.', 'إن كنت في علاقة: يتغير معنى الالتزام معكما على مهل. اسألا بصدق: هل ما نبنيه يناسب ما نكبر إليه؟', 'إن كنت خارجًا من علاقة: لا تستعجل أن تعوّض. أنت تتعلم حاليًا درسًا بطيئًا، وسيجعل علاقتك التالية مختلفة.'],
    rx: ['إن كنت وحدك: يعود شخص أو فكرة من الماضي. اسمعه، لكن لا تعده بشيء قبل أن ينتهي التراجع.', 'إن كنت في علاقة: وقت لمراجعة ما اتفقتما عليه، لا لعقد اتفاقات جديدة كبيرة.', 'إن كنت خارجًا من علاقة: يشتد إغراء الرجوع. اسأل: ما الذي تغيّر فعلًا غير شعوري؟ إن لم تجد جوابًا فانتظر.'],
    conj: ['إن كنت وحدك: قد تبدأ دورة جديدة ترى فيها شخصًا بشكل مختلف أو تفهم ما تريد. تعامل معها كبداية لا كحكم.', 'إن كنت في علاقة: وقت جيد لإعادة التعريف: ماذا نريد من هذه العلاقة في السنوات القادمة؟', 'إن كنت خارجًا من علاقة: تغلق دورة وتفتح أخرى. خذ وقتك حتى تتضح.'],
    sq: ['إن كنت وحدك: ينشأ توتر بين ما تريده وما تخافه. لا تحل التوتر بالاندفاع إلى أول عرض.', 'إن كنت في علاقة: تظهر خلافات تحتاج إلى حلول حقيقية لا إلى تأجيل. اجلسا وقسّما المشكلة إلى أجزاء صغيرة.', 'إن كنت خارجًا من علاقة: يظهر الغضب والشك. اكتب ما تشعر به بدل أن ترسله.'],
    opp: ['إن كنت وحدك: ستلتقي بشخص يعكس صفة فيك تتجنبها. انتبه لمن يثير فيك ردّ فعل قويًا، فقد يكون مرآتك.', 'إن كنت في علاقة: يطلب كل منكما شيئًا مختلفًا. الحل ليس أن ينتصر أحدكما، بل أن تجدا صيغة تحتمل الاثنين.', 'إن كنت خارجًا من علاقة: تُدرك دورك في ما حدث، وهذا مؤلم لكنه يحرر.'],
    tri: ['إن كنت وحدك: تتيسر لقاءات وفرص. لا تنتظر أن تأتي وحدها، فالتثليث يكافئ من يتحرك.', 'إن كنت في علاقة: وقت جيد للتخطيط المشترك وللأمور التي كانت صعبة. استثمر الأيام اللطيفة في حلّ ما يؤجل.', 'إن كنت خارجًا من علاقة: يعود إليك الاتزان. تقبّل الدعم ممن حولك.']
  };
  var AVOID = {
    sun: 'تجنّب أن تعرّف نفسك بدور واحد في هذه الفترة، وأن تختار ما يرضي الناس على ما يشبهك. وتجنّب القرارات الكبيرة المبنية على مزاج يوم واحد.',
    mercury: 'تجنّب إرسال الرسائل الحادة، والتوقيع دون قراءة، والاعتماد على الكلام الشفوي في الاتفاقات، والحديث في أسرار الآخرين.',
    venus: 'تجنّب الإنفاق للتعويض العاطفي، وقبول من لا يعطيك قيمتك، وتجميل الواقع بكلمات لطيفة.',
    mars: 'تجنّب العراك المجاني، والقيادة المتهورة، والمقامرة، والرغبات الطارئة التي تتحول إلى ندم، والتحرك بدافع الانتقام.',
    newmoon: 'تجنّب أن تضع عشر نوايا معًا، أو أن تنتظر أن يتحقق الأمر وحده دون خطوة. وتجنّب القرارات التي تحتاج إلى معلومات لم تصلك بعد.',
    fullmoon: 'تجنّب الحسم في العلاقات تحت الانفعال، والسهر المفرط، والمواجهات الطويلة في الليل. ما يُقال في ليلة الاكتمال يُسمع أكبر مما قيل.',
    eclipse: 'تجنّب بدء مشروع ضخم أو التوقيع على التزام طويل في أيام الحدث. وتجنّب تفسير كل صدفة على أنها قدر، فالكسوف يضخّم الإحساس.',
    slow: 'تجنّب الاستعجال، فهذا تغيير يتشكل على سنوات. وتجنّب أن تقارن نفسك بمن في جيلك، فلكلٍّ علاقته الخاصة بهذا العبور.',
    rx: 'تجنّب بدء الأمور الكبيرة، والتوقيع على الجديد، وإعادة الاتصال بمن تعرف أنه يؤذيك. والتراجع ليس وقتًا للإلغاء بل للمراجعة.',
    conj: 'تجنّب أن تعتبر هذه البداية حكمًا نهائيًا، وأن تتسرع في الالتزام لمجرد أن الإحساس قوي.',
    sq: 'تجنّب الهروب من التوتر. ما تتجنبه الآن يرجع بشكل أكبر. وتجنّب أيضًا اتخاذ قرار لا رجعة فيه بدافع الغضب.',
    opp: 'تجنّب إسقاط ما تكرهه في نفسك على الآخرين، وتجنّب معاركة من يعكس لك شيئًا لا تحب رؤيته.',
    tri: 'تجنّب الكسل أمام الفرص، فالسهولة تُنسي الحاجة إلى الجهد. وتجنّب أن تفترض أن كل شيء سيأتي وحده.'
  };
  function kindOf(id) {
    var m;
    if ((m = id.match(/^tr-sun-(\d+)$/))) return { k: 'sun', i: +m[1], pl: ['sun'] };
    if ((m = id.match(/^tr-(mercury|venus|mars)-in-(\d+)$/))) return { k: m[1], i: +m[2], pl: [m[1]] };
    if ((m = id.match(/^tr-(new|full)moon-(\d+)$/))) return { k: m[1] + 'moon', i: +m[2], pl: ['sun'] };
    if ((m = id.match(/^tr-ecl-(solar|lunar)-(\d+)$/))) return { k: 'eclipse', i: +m[2], pl: ['sun'] };
    if ((m = id.match(/^tr-slow-(\w+)-(\d+)$/))) return { k: 'slow', i: +m[2], pl: [m[1]] };
    if ((m = id.match(/^tr-(\w+)-rx$/))) return { k: 'rx', i: -1, pl: [m[1]] };
    if ((m = id.match(/^tr-asp-(\w+)-(\w+)-(\w+)$/))) return { k: m[3], i: -1, pl: [m[1], m[2]] };
    return null;
  }
  T.longExtra = function (id, c, now, w) {
    var K = kindOf(id); if (!K) return [];
    var out = [], X = K.i >= 0 ? T.SX[K.i] : null, R = REL[K.k] || REL.sun;
    K.pl.forEach(function (p) { if (T.PX[p] && p !== 'sun' || K.k === 'sun') out.push('# عن ' + (T.PL[p] ? T.PL[p].n : '') , T.PX[p]); });
    if (X) { out.push('# العمل والمال', X.work, '# الجسد والنوم', X.body, '# مشهد من هذه الفترة', X.scene); }
    out.push('# العلاقات بحسب حالتك', R[0], R[1], R[2], '# ما يُستحسن تجنبه', AVOID[K.k] || AVOID.sun);
    if (X) out.push('# سؤال لنفسك', X.q);
    out.push('# كلمة أخيرة', 'العبور لا يقرر مصيرك، بل يضيء ما كان ينتظر أن تلتفت إليه. اقرأ ما سبق بعين تسأل «ما الذي يخصني من هذا؟» لا بعين تقول «هذا ما سيحدث لي». وعد إلى هذه الصفحة في منتصف المدة، ثم عند نهايتها، وانظر ما الذي تغيّر.');
    return out;
  };
})();
;
/* ==== assets/js/transit-long3.js ==== */
/* أقسام التعمق النفسي والمواضيع الحساسة لكل نوع عبور. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T) return;
  var D = {
    sun: ['حين تتغير الشمس من برج إلى برج يبدو كأن الغرفة تغيّر إضاءتها. لا تتغير الأثاث، لكن ما تراه فيها يختلف. ما كان بارزًا يتراجع، وما كان في الظل يخرج. لذلك تشعر في أول أسبوع بأن شيئًا في داخلك يعيد ترتيب نفسه، وقد لا تعرف السبب. هذا طبيعي، فالجسد والمزاج يتفاعلان مع الإيقاع قبل أن يفهمه العقل.', 'وفي منتصف الموسم يظهر السؤال الذي يحمله البرج: ما الذي أفعله حين أُترك لطبيعتي؟ والإجابة تظهر في تصرفاتك الصغيرة: كيف تردّ على رسالة، كيف تنفق نقودك، ماذا تأكل حين تتعب، من تتصل به حين تحزن. راقب هذه التفاصيل فهي أصدق من أي نية.', 'وفي نهاية الموسم تحصد ما فعلته: فإن كنت قد أصغيت إلى ما أضاءه البرج صار لديك قرار أو عادة أو علاقة أوضح، وإن تجاهلته عاد في صورة تعب أو ضجر. لا تعتبر ذلك عقابًا، بل تذكيرًا.'],
    mercury: ['عطارد هو الجسر بين الفكرة والكلمة. وحين يعبر برجًا جديدًا يتبدل أسلوب هذا الجسر: بعض الأبراج تجعله سريعًا وسطحيًا، وبعضها بطيئًا وعميقًا. وما تلاحظه أنك تتحدث بطريقة مختلفة قليلًا، وتفهم بطريقة مختلفة، ويسيء إليك أو يسرّك ما كنت لا تلتفت إليه.', 'ينبغي أن تفهم أن سوء الفهم ليس دائمًا من الطرف الآخر. أحيانًا تقول ما لا تقصد لأنك متعب، وأحيانًا تسمع ما تخاف أن تسمعه. فإن شعرت أن أحدهم يهاجمك، اسأل نفسك: هل قال ذلك فعلًا أم أنني سمعت صدى خوفي؟', 'استعمل هذه الأسابيع لتكتب. الكتابة تجعل العقل يرتب نفسه، وما تكتبه الآن يعيد إليك وضوحًا كنت تظن أنك فقدته. حتى المسودات التي لا ترسلها تؤدي وظيفة العلاج.'],
    venus: ['الزهرة تسأل: ماذا أستحق وماذا أقبل؟ وحين تعبر برجًا جديدًا تتبدل الإجابة. قد تجد نفسك فجأة ترفض ما كنت تقبله، أو تريد ما كنت تسخر منه. لا تحكم على نفسك بالتناقض، بل اعتبره علامة على أن معيارك يتحرك نحو شيء أنضج.', 'وفي الحب، تتحرك الأمور بالتفاصيل: نبرة صوت، رسالة في الوقت المناسب، تذكّر عادة صغيرة. من يعتني بهذه التفاصيل يربح قلبك. ومن يحتاج إلى مبالغة ليُظهر حبه قد يخفي شيئًا. راقب الاتساق لا الدراما.', 'وفي المال الصغير: تشتري لتطيّب خاطرك، تدفع لتبهر، أو تمسك لتشعر بالأمان. لاحظ دافعك قبل أن تدفع. السؤال «هل هذا لي فعلًا؟» يوفر عليك كثيرًا.'],
    mars: ['المريخ هو الوقود. وحين يدخل برجًا جديدًا يتغير نوع الوقود: يصبح أسرع أو أبطأ، أشد أو أهدأ، أكثر جرأة أو أكثر حذرًا. ستلاحظ أن لديك طاقة للبدء بأشياء، ثم غضبًا حين تتعطل. وكلاهما رسالة من الجسد: أنت تحتاج إلى فعل واضح لا إلى كبت.', 'الرغبة في هذه الفترة ليست دائمًا حبًا. قد تكون حاجة إلى الإثبات أو إلى التفريغ أو إلى الشعور بأنك حي. افصل بين هذه الدوافع قبل أن تتخذ قرارات في العلاقات. السؤال الأمين: ماذا سأشعر بعد الحدث بأسبوع؟', 'والغضب إذا لم تعبّر عنه صراحة وبحدود واضحة، يخرج في سلوك عابر: قيادة سريعة، كلمة جارحة، قرار مالي متهور. ضع لنفسك طقسًا بسيطًا: المشي ثلاثين دقيقة، أو الجري، أو رفع الأثقال قبل أن ترد على أحد.'],
    newmoon: ['القمر الجديد لحظة سكون: لا ضوء ولا ضجيج. ولهذا يشعر كثيرون فيه بالفراغ أو الارتباك. هذا ليس غيابًا، بل مساحة تُترك لك لتقرر ما الذي تزرعه. فإن لم تضع نية، فسيملأ المكان ما كان موجودًا بالعادة.', 'النية الجيدة قصيرة ومحددة وتقع تحت سيطرتك. لا تكتب «أريد أن أكون سعيدًا»، بل «سأتصل بفلان وأحل الخلاف» أو «سأوفر هذا المبلغ». اكتبها بخط اليد، وضع لها موعدًا يمكن أن تراجعه عند اكتمال القمر.', 'وتجنّب أن تحمّل القمر ما لا يحتمل: هو لا يعطيك ما تريد، بل يعطيك لحظة صافية لتقرر. وما يأتي بعد ذلك هو عملك أنت.'],
    fullmoon: ['القمر المكتمل ضوء ساطع على ما كان في الظل. تتضخم المشاعر وتظهر الحقيقة بلا تجميل. لذلك يكثر فيه البكاء والغضب والحنين والأرق وقرارات الانفصال أو الاعتراف. هذه ليست علامة على أن حياتك سيئة، بل على أن شيئًا بلغ ذروته ويحتاج إلى أن يُرى.', 'ما يظهر الآن غالبًا نتيجة لما بدأ في القمر الجديد السابق. فاسأل: ما الذي بدأ قبل أسبوعين وأثمر أو انكشف أمره؟ وما الذي لم يعد يحتمل أن أحمله؟ ثم اكتب الإجابة ولا تتخذ قرارًا نهائيًا قبل ثلاثة أيام.', 'وللجسد رأي: نوم متقطع وشهية متغيرة وتوتر. نم مبكرًا، وخفّف الكافيين والسكر، وابتعد عن النقاشات الثقيلة في المساء. فالحدّة الليلية تبدو في الصباح أصغر بكثير.'],
    eclipse: ['الكسوف والخسوف أقوى لحظات الدورة القمرية، فهما يحدثان حين تقع الشمس والقمر على محور العقدتين، وهو محور القدر في الفلك القديم. لذلك يُنظر إليهما كأبواب: تفتح وتغلق بسرعة، وتترك أثرها نحو ستة أشهر.', 'قد تحدث في الأسابيع المحيطة بالحدث أمور تبدو صغيرة لكنها تغيّر الاتجاه: مكالمة، رفض، عرض، خبر، لقاء. لا تحاول أن تفهم كل شيء على الفور، فالمعنى يتضح بعد شهور.', 'والكسوف حساس على مستوى المشاعر: قد تبكي بلا سبب، أو تشعر بدهشة أو بخوف. هذا جزء من العبور. احرص على أن تكون حولك روتين بسيط ثابت: الأكل والنوم والمشي، فهي مرساتك وسط الاضطراب.'],
    slow: ['الكواكب البطيئة لا تغيّر أيامك بل تغيّر عصرك. وجودها في برج ما يعني أن جيلًا كاملًا يشعر بالأسئلة نفسها: عن العمل والحب والمال والحرية والمعنى. وقد تشعر أنك لست وحدك في ما تعيشه، وهذا صحيح.', 'والأثر هنا يظهر على مدى سنوات: قيم تتبدل، مهن تظهر وتختفي، أسلوب جديد في العلاقات. فإن شعرت بقلق عام لا تعرف مصدره، فربما هو صدى هذه الحركة البطيئة.', 'عِش هذا العبور بالصبر: لا تنتظر أن تتغير حياتك في شهر. ابنِ عادة صغيرة تعبّر عن القيمة التي يطلبها البرج، وكررها، فالتكرار هو لغة الكواكب البطيئة.'],
    rx: ['في التراجع يتحول الانتباه من الخارج إلى الداخل. ما كان يندفع إلى الأمام يعود ليفحص ما خلّفه. ولهذا تظهر في هذه الفترة أشياء كنت قد تركتها: أشخاص، مهام، أفكار، مشاعر.', 'القاعدة الذهبية: راجع ولا تبدأ. أعد القراءة، أعد التفكير، أعد الترتيب، وأصلح ما كُسر. فالطاقة هنا تخدم الإتقان لا الانطلاق.', 'وحين ينتهي التراجع ويعود الكوكب إلى الأمام ستشعر بأن الأمور تتحرك، وستفهم لماذا كان عليك أن تنتظر. فاحتفظ بما أنجزته أثناء المراجعة، فهو أساس الخطوة التالية.'],
    conj: ['الاقتران لحظة تلاقٍ: كوكبان في نقطة واحدة يعنيان أن موضوعين يلتقيان في حياتك ولا يمكنك أن تفصلهما. ويبدأ بينهما فصل جديد يدوم سنوات. لذلك يشعر الناس بأنهم عند عتبة.', 'وتشعر في هذه الأيام بزخم كبير ثم بحاجة إلى قرار. لا تتجاهل ما يلحّ عليك، فهو ما يريد أن يبدأ. وإن لم تعرف ما هو فاسأل: ما الذي صار ضيقًا وما الذي يريد أن يتسع؟', 'ابدأ بخطوة صغيرة محددة، فالاقتران يكافئ من يضع لبنة أولى أكثر مما يكافئ من يحلم ببناء كامل.'],
    sq: ['التربيع احتكاك. كوكبان يشدّان في اتجاهين مختلفين، فتشعر بالتوتر والضيق، ويلحّ عليك قرار لا يمكن تأجيله. هذه ليست علامة سوء حظ، بل علامة على أن شيئًا قديمًا لم يعد مناسبًا.', 'والتوتر هنا مفيد إن عرفت كيف تستعمله: اسأل ما الذي يحتاج إلى أن يتغير؟ ولا تحاول أن تُسكته بالأكل أو الشراء أو السهر. اكتب، وتحرك، وتحدث، وافعل خطوة تحسّن شيئًا واحدًا.', 'وإن واجهت شخصًا يثير فيك الغضب فانتبه: قد يكون يمثل النقطة التي لم تعالجها. لا يعني هذا أنه محق، لكنه مرآة.'],
    opp: ['المقابلة توازن بين قطبين: كل كوكب في طرف، وأنت في الوسط. ولهذا تظهر الأمور عبر العلاقات: شريك، زميل، منافس، صديق، يمثل أحد القطبين، وأنت تمثل الآخر.', 'قد تقع في فخ الاختيار: إما أنا أو أنت. لكن العبور يطلب منك صيغة ثالثة: كيف نعيش معًا برغبتين مختلفتين؟ ومن يتقن ذلك يخرج أقوى.', 'وإن شعرت أن علاقة ما ثقيلة، فاسأل: ما الذي أطلبه منه ولا أستطيع أن أعطيه لنفسي؟ وما الذي يطلبه مني ولا أريد أن أعطيه؟'],
    tri: ['التثليث يعطي سهولة: الطاقتان تتحدثان بلغة واحدة. تتيسر أمور، ويظهر دعم، وتأتي فرص بلا جهد كبير. وهذا يمنحك راحة، ويمنحك أيضًا خطر الكسل.', 'استثمر هذه الأيام في ما كان صعبًا: مقابلة مؤجلة، محادثة ثقيلة، مشروع يحتاج انطلاقة. فالتثليث يدعم من يتحرك، ولا يفرض شيئًا على من ينتظر.', 'وسجّل ما يتحسن، فسيكون لك مرجعًا حين يأتي وقت أصعب.']
  };
  var SENS = {
    sun: 'في المواضيع الحساسة، ينبغي أن تنتبه في هذا الموسم لما يخص الجسد والنوم والمزاج: ما تتناوله وما تدخّنه وما تشربه، وكيف تتعامل مع الرغبة والقرب. لا تسمح لحاجة مؤقتة بأن تقرر لك. وإن عُرضت عليك علاقة أو صفقة تبدو سهلة جدًا فتمهل وتحقق.',
    mercury: 'أكثر ما يحدث في هذه الفترة هو التلاعب بالكلام: وعود بلا ضمان، رسائل مغرية، عروض مال سريعة، محتالون يطلبون بيانات أو تحويلات. لا ترسل مالًا أو معلومات لأحد لم تلتقِ به، ولا تتحدث عن أسرارك مع من لا تعرف.',
    venus: 'ينتشط الميل إلى العلاقات السريعة والإنفاق على الرغبات والمجاملات الكاذبة. وقد يظهر من يستغل حاجتك للتقدير. اختبر الاتساق بالوقت: من يعطيك قيمة حقيقية لا يطلب منك إثباتًا ولا يحتاج إلى سرعة.',
    mars: 'الرغبة والغضب والمخاطرة أكثر ما يحتاج إلى حذر: قيادة، مقامرة، شجارات، أو علاقات عابرة ملتبسة. إن كانت الحاجة جسدية فعبّر عنها بطريقة تحترم نفسك وتحترم الآخر، وبوضوح وموافقة صريحة ودون ضغط أو مقايضة.',
    newmoon: 'وقت البدايات يجذب أيضًا من يريد استغلالها: مشروع مغرٍ، شراكة سريعة، علاقة مثالية. ابدأ بالتحقق: من هم الناس؟ ما العقد؟ ماذا لو فشل؟ وإن طُلب منك مال مقدمًا بلا ضمانات فاعتبر ذلك إنذارًا.',
    fullmoon: 'الضوء الشديد يكشف أيضًا ما نخفيه: الخيانة والكذب والإدمان والمال المخفي. إن ظهرت حقيقة مؤلمة فلا تعاقب نفسك ولا تنتقم. خذ وقتًا قبل أن تواجه، واجمع الوقائع، واختر الصياغة الهادئة.',
    eclipse: 'الكسوف يحرك المواضيع الثقيلة: انفصال، فقد، مال مفاجئ، أسرار قديمة. وقد يستغل ذلك من يعرض عليك «خلاصًا سريعًا». تذكر أن العلاج الحقيقي للأحداث الكبيرة بطيء، ومن يعد بالسرعة يبيع وهمًا.',
    slow: 'التغيرات الكبرى تجلب أسواق الوهم: مشاريع تعد بالثراء والخلاص وطرق مختصرة وجماعات تعد بالمعنى. اسأل دائمًا: ماذا سيكلفني هذا بعد سنة؟ وماذا إن لم ينجح؟ وهل من يعرضه يتحمل شيئًا مما أتحمله؟',
    rx: 'التراجع يعيد الأشخاص والأخطاء: حبيب سابق يعود، صديق يطلب مالًا، شريك قديم يريد فرصة. لا تحكم من ذكرى، بل من وقائع: ماذا فعل خلال الفترة الماضية؟ هل تغير؟ وإن شككت فاكتفِ بكلمات لطيفة بلا التزام.',
    conj: 'عند الاقتران تظهر رغبات قوية ومغرية: بدايات حماسية وعلاقات شديدة وفرص كبيرة. اعتبر الحماس دعوة للتحقق لا للتوقيع. وإن حملت العلاقة شدة غير معتادة فاسأل نفسك عما إذا كانت حبًا أم إدمانًا على الشدة.',
    sq: 'التربيع يحرك أكثر ما نخجل منه: الغيرة، الغضب، الحاجة إلى السيطرة، الرغبة في الهروب. هذه مشاعر بشرية، لا تُخفها ولا تنفذها. وإن حدث توتر في علاقة فلا تحوّله إلى اختبارات أو عقاب.',
    opp: 'المقابلة تجذب علاقات استقطابية: من يثيرك بشدة أو من يعارضك بشدة. وقد يختلط الانجذاب بالعداء. لا تدخل علاقة لأنها تُشعرك بالإثارة فقط، ولا تنهِ أخرى لأنها تُشعرك بالانزعاج فقط.',
    tri: 'السهولة هنا قد تخدعك: فرصة سهلة، علاقة بلا جهد، مال يأتي بلا تعب. استمتع بها، لكن اقرأ التفاصيل ولا تدع الراحة تنيمك عن الحذر.'
  };
  var old = T.longExtra;
  T.longExtra = function (id, c, now, w) {
    var base = old(id, c, now, w), m = id, k =
      /^tr-sun-/.test(m) ? 'sun' : /^tr-mercury-in/.test(m) ? 'mercury' : /^tr-venus-in/.test(m) ? 'venus' : /^tr-mars-in/.test(m) ? 'mars' : /^tr-newmoon/.test(m) ? 'newmoon' : /^tr-fullmoon/.test(m) ? 'fullmoon' : /^tr-ecl/.test(m) ? 'eclipse' : /^tr-slow/.test(m) ? 'slow' : /-rx$/.test(m) ? 'rx' : /-conj$/.test(m) ? 'conj' : /-sq$/.test(m) ? 'sq' : /-opp$/.test(m) ? 'opp' : /-tri$/.test(m) ? 'tri' : null;
    if (!k) return base;
    var deep = ['# كيف يُعاش هذا العبور من الداخل'].concat(D[k]).concat(['# المواضيع الحساسة بالتفصيل', SENS[k]]);
    return deep.concat(base);
  };
})();
;
/* ==== assets/js/transit-lib5.js ==== */
/* مكتبة مقالات العبورات (الجزء 5): الكسوف والخسوف، والكواكب البطيئة في الأبراج. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T || !T.PL) return;
  var SG = T.SIGNS, S = T.SUN, PL = T.PL;
  function node(ms) { var c = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525; return (((125.04452 - 1934.136261 * c) % 360) + 360) % 360; }
  var EC = {};
  function peakNear(t, off) {
    var A = window.Astronomy; if (!A) return null;
    var k = off + ':' + Math.floor(t / (4 * 864e5));
    if (k in EC) return EC[k];
    var r = null;
    try {
      var e = off === 0 ? A.SearchGlobalSolarEclipse(new Date(t - 6 * 864e5)) : A.SearchLunarEclipse(new Date(t - 6 * 864e5));
      if (e && e.peak) r = e.peak.date.getTime();
    } catch (x) { }
    EC[k] = r; return r;
  }
  function ecl(t, off) {
    var b = T.bodies(t), el = T.fold((b.moon.lon - b.sun.lon + 360) % 360, off);
    if (el > 12) return false;
    var pk = peakNear(t, off);
    if (pk != null) return Math.abs(t - pk) <= 2 * 864e5;
    var n = node(t), d = T.fold(b.moon.lon, n); d = Math.min(d, 180 - d);
    return d <= 14;
  }
  T.eclAt = ecl;
  [['solar', 0, 'كسوف الشمس', 'كسوف الشمس يقع في القمر الجديد حين يمر القمر أمام الشمس. هو بداية قوية ومفاجئة، تفتح بابًا وتغلق آخر، ويمتد أثره نحو ستة أشهر.', 'ما يبدأ في الكسوف لا يمكن إيقافه بسهولة. قد تأتيك أخبار أو فرصة أو نهاية تعيد ترتيب أولوياتك. ويشعر الناس بأنهم يُدفعون إلى طريق لم يختاروه، ثم يفهمون لاحقًا لماذا.'],
   ['lunar', 180, 'خسوف القمر', 'خسوف القمر يقع في القمر المكتمل حين يمر ظل الأرض على القمر. هو ذروة عاطفية تنكشف فيها الحقائق وتغلق فصول.', 'ما يكتمل في الخسوف يُطوى. علاقة أو مرحلة أو عادة تصل إلى نهايتها، وتظهر المشاعر المكبوتة بقوة، فقد تبكي أو تغضب أو تشعر بارتياح مفاجئ.']].forEach(function (L) {
    for (var i = 0; i < 12; i++) (function (i) {
      var pr = function (t) { return ecl(t, L[1]) && Math.floor(T.bodies(t).moon.lon / 30) === i; };
      T.register({
        id: 'tr-ecl-' + L[0] + '-' + i, img: S[i].img, test: pr,
        win: function (now) { return T.windowOf(function (t) { return ecl(t, L[1]); }, now, 6 * 36e5, 20); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + L[2] + ' في ' + SG[i], title: L[2] + ' في برج ' + SG[i],
            lead: L[3],
            more: [
              L[3],
              '# ماذا يعني في هذا الوقت', L[4] + ' وبما أنه في برج ' + SG[i] + ' فالموضوع يدور حول ما يلي.',
              '# ما الذي يضيء', S[i].lit,
              '# الظل', S[i].sh,
              '# في العلاقات', S[i].rel,
              '# مواضيع حساسة', S[i].sens + ' والأسابيع حول الكسوف والخسوف أكثر وقتٍ تُتخذ فيه قرارات عاطفية متهورة، فأجّل أي قرار نهائي في الحب أو المال حتى يهدأ الضوء.',
              '# ما يُنصح به', 'لا تبدأ مشاريع كبيرة في يوم الحدث نفسه، ولاحظ ما ينتهي وما يبدأ. ' + S[i].adv
            ]
          };
        }
      });
    })(i);
  });
  /* الكواكب البطيئة في الأبراج */
  var yrs = { jupiter: '', saturn: '', uranus: '', neptune: '', pluto: '' };
  var maxd = { jupiter: 400, saturn: 1100, uranus: 2800, neptune: 5000, pluto: 8000 };
  var stepd = { jupiter: 864e5 * 10, saturn: 864e5 * 30, uranus: 864e5 * 90, neptune: 864e5 * 150, pluto: 864e5 * 200 };
  Object.keys(yrs).forEach(function (k) {
    for (var i = 0; i < 12; i++) (function (i) {
      var d = PL[k], pr = function (t) { return Math.floor(T.bodies(t)[k].lon / 30) === i; };
      T.register({
        id: 'tr-slow-' + k + '-' + i, img: S[i].img, test: pr,
        win: function (now) { return T.windowOf(pr, now, stepd[k], Math.ceil(maxd[k] * 864e5 / stepd[k])); },
        card: function (now, w) {
          var long = k === 'jupiter' ? 'نحو عام' : k === 'saturn' ? 'نحو عامين ونصف' : k === 'uranus' ? 'نحو سبع سنوات' : k === 'neptune' ? 'نحو أربع عشرة سنة' : 'من اثنتي عشرة إلى ثلاث وثلاثين سنة';
          return {
            tag: T.span(w) + ' · ' + d.n + ' في ' + SG[i], title: d.n + ' في برج ' + SG[i],
            lead: 'يقيم ' + d.n + ' في كل برج ' + long + '. هذه ليست أيامًا عابرة بل جوّ جيلٍ كامل يتغير.',
            more: [
              d.n + ' هو كوكب ' + d.w + '. وإقامته الطويلة في برج ' + SG[i] + ' تلوّن هذه الموضوعات بطبع هذا البرج، فتتغير القيم والخوف والمطالب الجماعية.',
              '# ما معنى ذلك على مستوى الحياة', 'تتجه ' + d.w + ' نحو موضوعات ' + SG[i] + '. ' + S[i].lit,
              '# الظل', S[i].sh + ' وهنا يظهر الفخ المعروف لهذا الكوكب: ' + d.trap + '.',
              '# في العلاقات', S[i].rel + ' وبما أن الكوكب بطيء، فالتغيير في العلاقات يحدث على مدى سنوات لا أسابيع.',
              '# مواضيع حساسة', S[i].sens,
              '# ما يُنصح به', S[i].adv + ' واصبر: ما يتغير بسرعة بطيئة يُبنى بسرعة بطيئة.'
            ]
          };
        }
      });
    })(i);
  });
})();
;
/* ==== assets/js/home-daily-moonly.js ==== */
/* Home: "توقعات اليوم" story cards (Moonly-style layout). Sky events are computed live from the site engine;
   relationship cards use existing articles (hook + body). Two seasonal cards carry new short texts. */
(function () {
  'use strict';
  var D = 'ar-EG', done = false, DATA = [], cards = [];
  var SIGNS = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var PL = [['Sun', 'sun', 'الشمس'], ['Mercury', 'mercury', 'عطارد'], ['Venus', 'venus', 'الزهرة'], ['Mars', 'mars', 'المريخ'], ['Jupiter', 'jupiter', 'المشتري'], ['Saturn', 'saturn', 'زحل'], ['Neptune', 'neptune', 'نبتون']];
  var ARTX = {
    'synastry-karmic-soulmate': ['«كأنني أعرفك من قبل»', 'ألفةٌ سابقة لأوانها، تأتي لتعلّمك لا لتُريحك.', ['بعض اللقاءات تُشعرك بأنك تعرف الشخص منذ زمن، فيسبق الشعورُ المعرفة.', 'هذه الألفة تستحق الإصغاء، ثم الأناة قبل أن نسمّيها قدرًا.']],
    'twin-flame-soulmate-karmic': ['علاقةٌ تهزّك من الجذور', 'بعض الصلات لا تشبه غيرها، وتترك أثرًا لا يُمحى.', ['حين تهزّنا علاقة بعمق، نبحث لها عن اسم كبير يفسّر ما جرى.', 'الاسم يخفّف الحيرة، لكنّ الفهم الحقيقي يبدأ حين نسأل: ماذا كشفت فيّ؟']],
    'soulmate-choice-not-test': ['الحبّ قرارٌ لا امتحان', 'لا يحتاج الحبّ إلى شهادة قدر كي يكون صادقًا.', ['كثيرون يطلبون من الشريك يقينًا لا يستطيع أحد أن يمنحه.', 'وحين نتوقف عن الاختبار، نرى الشخص كما هو، لا كما أردنا أن يكون.']],
    'star-crossed-venus-transformation': ['حبٌّ يتعلّم عبر الألم', 'عاشقان يقف الظرفُ بينهما، فيصير الحبّ معلّمًا قاسيًا.', ['لكل ثقافة حكايتها عن قلبين لم يُسمح لهما بالتلاقي.', 'وفي هذه التجارب يتعلّم المرء ما يستحقه، وما لم يعد يحتمله.']],
    'emotional-vs-physical-compatibility': ['من تأنس به، ومن تشتهيه', 'الأمان والرغبة قد يسكنان قلبين مختلفين.', ['بعض الثنائيات تتحدث ساعاتٍ ولا تنجذب، وبعضها ينجذب ولا يجد سكينته.', 'الفرق بين الأنس والاشتهاء يشرح حيرةً طالما ظننّاها عيبًا فينا.']],
    'desire-rhythms-differ': ['إيقاعان مختلفان للقرب', 'اختلاف الرغبة ليس بالضرورة خللًا في الحبّ.', ['أحدهما يشتاق فيسأل، والآخر يضيق فيبتعد، وكلاهما يحمل وجعًا صادقًا.', 'الحوار الهادئ يفتح بابًا لا يفتحه اللوم، والضغط ليس إيقاعًا أسرع بل مشكلة أخرى.']],
    'eighth-house-synastry': ['الغرفة التي لا يدخلها أحد', 'العمق الحميم يُكشف حين نأمن لمن أمامنا.', ['في كل علاقة منطقة نخفيها: الخوف، والحاجة، وما لا نقوله على مائدة العشاء.', 'ومن يدخلها بلطف يغيّر شكل العلاقة كلها.']],
    'synastry-attraction-chemistry': ['الشرارة الأولى', 'شدٌّ يسبق المعرفة، ويطرح السؤال: لماذا هو؟', ['تدخل غرفةً فتنجذب إلى شخص لم تكلّمه بعد.', 'الانجذاب إشارة تستحق الانتباه، لكنه لا يغني عن الاختبار الهادئ بالوقت.']],
    'synastry-obsession-intensity': ['حين يصعب الرحيل', 'تعرف أن العلاقة تؤلمك، ومع ذلك تعود.', ['التعلّق الشديد ليس ضعفًا بالضرورة، بل حاجةٌ قديمة وجدت من يوقظها.', 'فهمُ هذه الحاجة أرحمُ بك من الحكم على نفسك.']],
    'why-ex-comes-back': ['رسالةٌ بعد أن بدأت تنسى', 'تصل في اللحظة التي هدأت فيها، وتبدو مدروسة.', ['العودة المفاجئة توقظ ذكريات لم تُحسم، وتختبر ما ظننته انتهى.', 'قبل أن تردّ، اسأل نفسك: هل أريد الشخص، أم أريد أن يُغلق الباب بإتقان؟']],
    'same-type-attraction': ['قصةٌ تتكرر', 'وجوه مختلفة، ونهاية واحدة.', ['حين تتشابه النهايات رغم اختلاف الأشخاص، فالمشترك بينها غالبًا ما نحمله نحن.', 'ملاحظة النمط هي الخطوة الأولى لكسره بلا قسوة على النفس.']],
    'love-bombing-early-excess': ['حين يكثر الاهتمام أكثر من اللازم', 'قد يكون حماسًا صادقًا، وقد يكون ضغطًا متنكرًا.', ['الفرق ليس في حجم الاهتمام بل في الضغط المرافق له.', 'الودّ الحقيقي يحتمل الإيقاع البطيء، ولا يعاقبك عليه.']],
    'jealousy-signal': ['الغيرة رسالة', 'شعورٌ نخجل منه، ويحمل مع ذلك معلومةً عنّا.', ['الغيرة تخبر عن خوفٍ أو حاجةٍ لم تُقل بعد.', 'حين نفهم ما وراءها نتحدث بدل أن نتهم.']],
    'mars-venus-love-archetype': ['كيف تُحبّ فعلًا', 'طريقتان في الحبّ: واحدة تظهر أولًا وأخرى تتكشّف مع الوقت.', ['في البداية نلاحق أو نُلاحَق بنمط معين، ومع الأيام يظهر نمط أعمق.', 'معرفة النمطين تجعلنا أصدق مع أنفسنا ومع من نحب.']],
    'hook-and-third-person-doubts': ['الشكّ يتغذى على الصمت', 'هل يُبقيك معلّقًا؟ والوضوح يقطع الجوع.', ['الغموض الطويل يُنهك القلب، ويملأ الفراغ بأسوأ الاحتمالات.', 'السؤال المباشر الهادئ يمنحك جوابًا، أو يمنحك حقك في أن ترحل.']],
    'when-longing-becomes-preoccupation': ['حين يصير الشوق انشغالًا', 'رسالةٌ واحدة تقلب يومك فرحًا أو وجعًا.', ['في علم النفس اسمٌ لهذه الحالة: الـ limerence، وهو يصف التجربة ولا يحكم عليها.', 'الانتباه إلى ما تعنيه لك أهمّ من الاسم نفسه.']],
    'what-makes-you-fall-in-love': ['ما الذي يوقعك في الحبّ', 'لا أحد يقع في الحبّ مصادفة.', ['لكل قلب مفتاحٌ يفتحه: كلمة، أو إحساس، أو طريقة نظر.', 'ومعرفة شكل هذا المفتاح تحميك من أن يفتحه أيّ أحد.']],
    'partner-you-need-vs-want': ['ما تريده وما تحتاجه', 'الأول يُثيرك، والثاني يُريحك.', ['قد لا يكون الشخصان واحدًا في البداية، وهذا لا ينقص من أحدهما.', 'الحكمة أن تعرف أيّهما تطلب حين تتعب.']],
    'why-stability-scares-you': ['حين يُقلقك الهدوء', 'استقرارٌ لا تعرفه، أم هدوءٌ لا يناسبك؟', ['من اعتاد الاضطراب قد يقرأ السكينة فتورًا.', 'لا تتعجل الحكم على نفسك ولا عليه، وامنح الأمر وقتًا تفحصه فيه.']]
  };
  var EXTRA = {
    'synastry-karmic-soulmate': ['# لماذا تبدو مألوفة إلى هذا الحد', 'الألفة المفاجئة لا تعني دائمًا أن الطريق سهل. أحيانًا نألف ما يشبه جرحًا قديمًا أكثر مما نألف ما يشبه الطمأنينة.', 'والعقل يحب أن يجد للأمر سببًا كبيرًا، فيسمّيه قدرًا ليهدأ.', '# كيف تتعامل معها بهدوء', 'لاحظ ما يوقظه هذا الشخص فيك: الحنين، أو الخوف، أو الرغبة في الإثبات. ثم اسأل نفسك: هل أحبّ هذا الشخص، أم أحبّ ما تذكّرني به الألفة؟', 'العلاقة التي تُعلّمك لا يلزم أن تُنهيها ولا أن تتمسّك بها بأي ثمن. يكفي أن تبقى صادقًا مع ما تشعر به، وأن تمنح الوقت حقّه.'],
    'twin-flame-soulmate-karmic': ['# حين يكون الأثر أكبر من الاسم', 'الأسماء الكبيرة تمنح التجربة معنى، لكنها قد تحجب الأسئلة الصغيرة الأصدق: كيف أعيش مع هذا الشخص كل يوم؟ وماذا يفعل بي حضوره؟', '# ما الذي يستحق الانتباه', 'العلاقة العميقة تهزّنا لأنها تلمس ما نخفيه عن أنفسنا. وهذا لا يجعلها مناسبة تلقائيًا، ولا يجعلها خطأً تلقائيًا.', 'اسأل: هل أنا أنمو هنا، أم أتعلّق بالاضطراب؟ جواب هذا السؤال أنفع من أي تسمية.'],
    'soulmate-choice-not-test': ['# اليقين الذي لا يملكه أحد', 'نبحث أحيانًا عن علامة تقول لنا: هذا هو الشخص. ولا يستطيع أي إنسان أن يمنحنا هذه العلامة كاملة، لأن الحياة تُبنى بالأيام لا بالإشارات.', '# من الاختبار إلى الاختيار', 'حين نتوقف عن امتحان الشريك، نبدأ بملاحظته: كيف يصغي، وكيف يعتذر، وكيف يبقى حين يصعب الحال.', 'والحبّ الذي يُختار كل يوم قد يكون أهدأ من حبّ القدر، لكنه أقدر على البقاء.'],
    'star-crossed-venus-transformation': ['# حين يقف الظرف بين قلبين', 'الحبّ الذي تعطّله الظروف يترك في صاحبه شوقًا أكبر من العلاقة نفسها، لأن ما لم يكتمل يظل يُكمله الخيال.', '# ما الذي تعلّمه التجربة', 'قد تكشف لك هذه العلاقة ما تحتاجه فعلًا من الحبّ: الأمان، أو الحرية، أو أن تُرى كما أنت.', 'وهذا الفهم ثمين حتى لو لم تكتمل القصة. خذ منه ما يخدمك، وأبقِ قلبك مفتوحًا للقادم بلا مرارة.'],
    'emotional-vs-physical-compatibility': ['# سكينة وشغف لا يتفقان دائمًا', 'قد تجلس مع شخص ساعات فتشعر بالأمان، ولا تشعر بالانجذاب. وقد تنجذب بقوة إلى من لا تجد معه راحة. هذا ليس تناقضًا في شخصيتك، بل اختلاف في ما يطلبه القلب وما يطلبه الجسد.', '# كيف تقرأ الحيرة', 'اسأل نفسك بصدق: ما الذي يهمّني الآن، الطمأنينة أم الاشتعال؟ وهل يمكن أن يتجاور الاثنان مع الوقت؟', 'بعض العلاقات تنمو فيها الرغبة من الأنس، وبعضها يخبو بعد الاشتعال. لا قاعدة هنا، بل ملاحظة صبورة.'],
    'desire-rhythms-differ': ['# حين يختلف السؤال عند كل طرف', 'الأول يسأل: لماذا لا يريدني كما أريده؟ والثاني يسأل: لماذا يُطلب مني ما لا أحتمل؟ وكلا السؤالين صادق.', '# كيف يُفتح الحوار', 'ابدأ بما تشعر به أنت، لا بما يفعله هو. «أشتاق إلى قربك» أرحم من «أنت لا تهتم».', 'واحترام الحدود لا يعني الانسحاب من العلاقة، بل يعني أن يجد الاثنان إيقاعًا يحتمله الجسدان والقلبان.'],
    'eighth-house-synastry': ['# الأمان قبل الانكشاف', 'لا يدخل أحد منطقة الخوف والحاجة فينا إلا إذا شعرنا أنه سيعاملها بلطف. وهذا هو الاختبار الحقيقي للقرب.', '# ما الذي يتغيّر', 'حين يلامس شخص ما هذه المنطقة، تتغيّر العلاقة: تصير أعمق وأخطر في آن واحد.', 'اسأل: هل أنكشف هنا بإرادتي؟ وهل يُصان ما أقوله؟ الجواب يحدّد إن كان العمق نعمة أو عبئًا.'],
    'synastry-attraction-chemistry': ['# ما الذي ينجذب إليه الجسد والروح', 'الانجذاب السريع غالبًا مزيج من الصوت، والحضور، وما يوقظه فينا من ذكريات لا نعرف اسمها.', '# من الشرارة إلى المعرفة', 'الشرارة بداية لا حكم. تعرّف على الشخص بصبر، وراقب: هل يبقى الانجذاب حين يظهر الإنسان العادي خلف الصورة الأولى؟', 'وما يدوم هو ما يجمع الشرارة بالاحترام والارتياح.'],
    'synastry-obsession-intensity': ['# بين الحاجة والتعلّق', 'التعلّق الشديد يشتدّ حين تلامس العلاقة جرحًا قديمًا: الهجر، أو الفقد، أو الحاجة إلى أن تكون الأهمّ.', '# ما الذي يخفّف الشدّة', 'ابدأ بملاحظة الأيام التي تشتدّ فيها الرغبة في العودة، وما قبلها: وحدة، أو تعب، أو رسالة.', 'ثم ابنِ حولك ما يسندك: أصدقاء، وروتين، وحديث صادق مع مختص إن ثقل الأمر. القرار لك، وفهمك هو أول أبوابه.'],
    'why-ex-comes-back': ['# لماذا تصل الرسالة الآن', 'قد يعود الشخص لأنه اشتاق، وقد يعود لأنه وحيد، وقد يعود لأنه يطمئن إلى أنك ما زلت هناك. لا تعرف الدافع من الرسالة وحدها.', '# قبل أن تردّ', 'اسأل: ما الذي أريده فعلًا من هذا الرد؟ جوابًا، أم إغلاقًا، أم عودة؟', 'تمهّل. لا شيء يُفقد بساعة تفكير، ويُكسب بها وضوح كثير.'],
    'same-type-attraction': ['# حين يتشابه الأشخاص دون أن يتشابهوا', 'قد لا يتطابق الأشخاص في الشكل والاسم، لكنهم يتطابقون فيما يوقظونه فينا: الاهتمام المتقطّع، أو الحاجة إلى الإنقاذ، أو الغموض.', '# كسر النمط بلطف', 'لاحظ ما الذي يجذبك في البداية، ثم ما الذي يتعبك في النهاية. بين النقطتين غالبًا خيط واحد.', 'وحين ترى الخيط، تستطيع أن تختار بوعي، لا أن يُختار لك.'],
    'love-bombing-early-excess': ['# الفرق بين الحرارة والضغط', 'الحماس الحقيقي يتسع للبطء. أما الضغط فيطلب الجواب سريعًا، ويغضب إن تأخرت، ويتحدث عن المستقبل قبل أن يعرفك.', '# كيف تحمي نفسك', 'لا تحتاج إلى اتهام أحد. يكفي أن تضع إيقاعك: «أحتاج وقتًا». وانظر كيف يستقبل ذلك.', 'من يحترم إيقاعك يستحق فرصة، ومن يعاقبك عليه يخبرك بما تحتاج أن تعرفه.'],
    'jealousy-signal': ['# ما الذي تقوله الغيرة', 'الغيرة ليست دليلًا على أن الشريك أخطأ، ولا على أنك مخطئ. هي إنذار داخلي يقول: هناك شيء يخيفني.', '# من الاتهام إلى الحديث', 'اسأل نفسك: ما الذي أخاف أن أخسره؟ وما الذي أحتاجه من هذه العلاقة كي أشعر بالأمان؟', 'ثم قل ذلك بهدوء. الاحتياج المعلن أخفّ على العلاقة من الاتهام المكتوم.'],
    'mars-venus-love-archetype': ['# وجهان للحبّ', 'الأول ما تفعله حين ترغب: كيف تقترب، وكيف تُظهر الاهتمام. والثاني ما تحتاجه حين تحبّ فعلًا: كيف تُطمأن، وكيف تُحتضن.', '# حين يتّفق الوجهان ويختلفان', 'قد يبدو الشخص جريئًا ويحتاج في العمق إلى الرفق. وقد يبدو هادئًا ويحمل شغفًا كبيرًا.', 'معرفة الوجهين تعلّمك أن تحبّ نفسك أولًا كما أنت، ثم أن تُعرّف بها من تحب.'],
    'hook-and-third-person-doubts': ['# الشك والغموض', 'حين لا تُعطى جوابًا واضحًا، يملأ العقل الفراغ بأسوأ الاحتمالات. وهذا يستنزف أكثر مما تستنزف الحقيقة نفسها.', '# سؤال واحد واضح', 'اسأل عمّا تحتاجه بجملة بسيطة: «أريد أن أفهم أين نحن». ثم أصغِ لما يُقال، ولما يُترك دون قول.', 'من حقّك أن تعرف، ومن حقّك أن ترحل إن لم يتضح شيء.'],
    'when-longing-becomes-preoccupation': ['# حالة لها اسم', 'وصفت عالمة النفس دوروثي تينوف هذه الحالة بعد مقابلات واسعة، ولا تُعدّ تشخيصًا طبيًا. هي وصف لتجربة يعرفها كثيرون.', '# الأفكار والأفعال', 'ما تشعر به يخصّك ولا يُحاكم. أما الأفعال فلها حدود: احترام خصوصية الآخر، وعدم الإلحاح.', 'وإن ضاق بك الأمر، فالضيق وحده سبب كافٍ للدعم، من شخص قريب أو مختص.'],
    'what-makes-you-fall-in-love': ['# مفتاحك الخاص', 'لا يقع الناس في الحبّ بالمصادفة. لكلٍّ ما يفتح قلبه: الاهتمام الدقيق، أو الفكاهة، أو الشعور بأنه مفهوم.', '# لماذا تعرفه', 'من يعرف مفتاحه يستطيع أن يميّز بين من يلمسه بصدق ومن يقلّده.', 'اكتبه لنفسك ببساطة: ما الذي جعلني أنجذب في المرات التي أحببت فيها؟ وما الذي بقي منه بعد شهور؟'],
    'partner-you-need-vs-want': ['# بين الإثارة والراحة', 'ما نريده يوقظنا، وما نحتاجه يريحنا. وكلاهما مشروع، لكن الحياة اليومية تُبنى على الثاني.', '# كيف تفرّق', 'اسأل: كيف أشعر بعد أسبوع من اللقاء، لا في أول يوم؟ هل أنا أهدأ أم أقلق؟', 'قد تجمع العلاقة الاثنين مع الوقت، وقد لا. المهم أن تعرف ما تطلبه حين تتعب.'],
    'why-stability-scares-you': ['# حين يبدو الهدوء غريبًا', 'من اعتاد القلق قد يقرأ السكينة فتورًا. والعقل يبحث عن الإشارة المعتادة، فإن لم يجدها ظنّ أن شيئًا ناقصًا.', '# فحص بدل الحكم', 'اسأل: هل أفتقد الشخص، أم أفتقد الإثارة؟ وهل أشعر بالأمان معه، أم بالملل؟ هذان شعوران مختلفان.', 'امنح الأمر وقتًا، وراقب ما يتغيّر في جسدك حين تكون معه.']
  };
  var VIRAL = { id: 'a-moon-cycle', tag: 'الجسد والقمر', title: 'دورتك الشهرية والقمر: صدفة أم إيقاع قديم؟', lead: 'تسجّلين موعد دورتك في تطبيق، وتكتشفين ذات شهر أنها بدأت مع البدر تمامًا. ثم تتكرر المصادفة.', img: 'candlestar', more: [
    'في إحدى الليالي تنظرين إلى السماء قبل النوم، فترين قمرًا كاملًا، وتشعرين بثقل مألوف في أسفل البطن. تفتحين التطبيق: اليوم الأول من الدورة.',
    '# الرقم الذي يثير الدهشة',
    'متوسط الدورة الشهرية عند كثير من النساء قريب من تسعة وعشرين يومًا ونصف. وهو بالضبط طول الشهر القمري بين بدر وبدر.',
    'هذا التقارب سحر العلماء والعامة قرونًا، ثم كاد العلم الحديث ينفيه حين لم تجد دراسات كبيرة رابطًا ثابتًا بين الاثنين.',
    '# ما وجدته دراسة طويلة',
    'في عام 2021 نشرت مجلة Science Advances دراسة بقيادة العالمة شارلوت هلفريش فورستر. تتبّع الباحثون سجلات اثنتين وعشرين امرأة، دوّنّ مواعيد دوراتهن سنوات طويلة، وبعضهن إلى اثنتين وثلاثين سنة.',
    'لاحظ الفريق أن النساء اللواتي تزيد دورتهن على سبعة وعشرين يومًا توافقت دوراتهن مع دورة القمر في فترات متقطعة، مرة مع ضوء القمر، ومرة مع جاذبيته.',
    '# حين يضيع الإيقاع',
    'مع التقدم في العمر، قصرت الدورات وفقد هذا التوافق. وكذلك عند التعرّض للضوء الصناعي ليلًا.',
    'تفترض الباحثة أن الإنسان القديم كان يعيش تحت ضوء القمر الحقيقي، وأن حياتنا تحت المصابيح غيّرت شيئًا في ساعة الجسد.',
    '# ما الذي لا تقوله الدراسة',
    'لا تقول إن القمر يتحكم بدورتك، ولا إن عليك أن تتوافقي معه. المجموعة صغيرة، والتوافق جاء متقطعًا لا دائمًا.',
    '# ما الذي يمكنك أن تلاحظيه',
    'دوّني بداية كل دورة لعدة أشهر، واكتبي بجانبها طور القمر. قد ترين نمطًا، وقد لا ترين شيئًا.',
    'ولا تنسي ما هو أقرب إلى يدك: النوم في ظلام كامل أكثر ليالي الشهر، وإطفاء الشاشات قبل النوم. هذان أمران يعرف الجسد أثرهما.'] };
  var KARMIC = ['synastry-karmic-soulmate', 'twin-flame-soulmate-karmic', 'soulmate-choice-not-test', 'star-crossed-venus-transformation'];
  var BOND = ['emotional-vs-physical-compatibility', 'desire-rhythms-differ', 'eighth-house-synastry', 'synastry-attraction-chemistry', 'synastry-obsession-intensity'];
  var LOVE = ['why-ex-comes-back', 'same-type-attraction', 'love-bombing-early-excess', 'jealousy-signal', 'mars-venus-love-archetype', 'hook-and-third-person-doubts', 'when-longing-becomes-preoccupation', 'what-makes-you-fall-in-love', 'partner-you-need-vs-want', 'why-stability-scares-you'];
  /* نصوص جديدة لأحداث السماء. المفتاح: الكوكب:النوع:رقم البرج. التواريخ تُحسب من محرك الموقع. */
  var EVT = {
    'Venus:in:7': { img: 'rose', theme: 'عمقٌ قبل الوعود', title: 'الزهرة تدخل برج العقرب', lead: 'ينتقل كوكب الحب والقيمة إلى برجٍ لا يرضى بأنصاف المشاعر. يميل القلب في هذه الأسابيع إلى الصدق العميق، ولو كلّفه ذلك شيئًا من الراحة.', more: ['العقرب برجٌ يلتقط ما لا يُقال: نبرة الصوت، وطول الصمت، وما يختبئ بين السطور. وحين تعبر الزهرة فيه قد تلاحظ أنك لم تعد تحتمل قربًا مجاملًا، وأن انجذابك يتجه إلى من يرى فيك ما يحرص الآخرون على تجاهله.', 'قد تُوقظ هذه الفترة رغباتٍ لم تسمِّها بعد. والرغبة التي لا نعترف بها تتحول عادةً إلى غيرةٍ أو انسحاب. فاسأل نفسك بهدوء: ماذا أحتاج ممن أحب؟ أمانًا، أم شغفًا، أم أن أُفهم دون شرح؟ في الجواب بداية علاقةٍ أصدق.'] },
    'Mercury:in:8': { img: 'glass', theme: 'اتساعُ الكلام', title: 'عطارد يدخل برج القوس', lead: 'يمضي كوكب الفكر والكلام إلى برجٍ يحب الأفق المفتوح. تتسع الأفكار، ويصير ما كنت تؤجله قابلًا للقول.', more: ['القوس يضيق بالتفاصيل الصغيرة ويحنّ إلى المعنى الأكبر. وفي هذه الأيام قد تجد نفسك تفكر في سفرٍ أو دراسةٍ أو قناعةٍ جديدة، وتقول بصراحة ما اختزنته طويلًا.', 'لكن الصراحة حين تسبق الحذر قد تجرح من لم يُرد أحد جرحه. جملةٌ قيلت بحماسة قد تعيش في ذاكرة غيرك أطول مما عشتَ فيها. فاجمع بين صدقك ولطفك، فالحقيقة تُسمع أكثر حين تأتي رفيقة.'] },
    'Saturn:direct:0': { img: 'walk', theme: 'خطوةٌ بعد المراجعة', title: 'زحل يعود إلى الحركة المباشرة في الحمل', lead: 'تنتهي شهورٌ من المراجعة الهادئة لعلاقتك بالاعتماد على نفسك. يعود زحل إلى الأمام، ويعود معه سؤال: ماذا أنا مستعدٌّ لأن أبدأ؟', more: ['في الأشهر الماضية ربما راجعت المواضع التي تقف فيها وحدك، والمواضع التي تنتظر فيها من غيرك أن يتحرك. الحمل برج المبادرة، وزحل فيه يعلّمك أن البدء لا يحتاج إذنًا من أحد.', 'مع استقامته قد تشعر أن ما توقف في داخلك يستعيد إيقاعه. وما تعلمته من التأجيل لم يضِع، بل يصلح الآن أن يصير فعلًا بطيئًا وثابتًا.'] },
    'Jupiter:retro:4': { img: 'sun', theme: 'ما الذي يستحق النور؟', title: 'المشتري يبدأ تراجعه في الأسد', lead: 'يتجه التوسع نحو الداخل. وبدل أن يكون السؤال كيف يراني الناس، يصير: ما الذي أحبه حقًا فأمنحه حضوري؟', more: ['الأسد برج القلب والظهور والفرح بما نصنع. وفي تراجع المشتري قد تفتر الرغبة في الإعلان عن نفسك، ويظهر فرقٌ دقيق بين ما نفعله طلبًا للتصفيق وما نفعله لأننا نحبه.', 'ليست هذه مرحلة ضيق، بل مرحلة تنقية. تُصفّي فيها مصدر فرحك، وتعرف أي بابٍ يستحق أن يُفتح حين يعود المشتري إلى الأمام.'] },
    'Neptune:direct:0': { img: 'catwin', theme: 'ينقشعُ الضباب', title: 'نبتون يعود إلى الحركة المباشرة في الحمل', lead: 'ما بدا ملتبسًا في حدسك وأحلامك يميل إلى الوضوح. يسهل الآن أن تفرّق بين ما تتمناه وما تراه.', more: ['في أشهر التراجع يتجه الخيال إلى الداخل، وقد شعرتَ أن صورًا في رأسك لا تطابق الواقع تمامًا. ومع الاستقامة يخفّ ذلك الالتباس شيئًا فشيئًا.', 'هذا وقتٌ مناسب لتحويل حلمٍ غامض إلى خطوة صغيرة محددة، وللإصغاء إلى حدسك دون أن تُحمّله رجاءً.'] },
    'Sun:in:9': { img: 'snowhouse', theme: 'الجدّ بعد الضجيج', title: 'الشمس تدخل برج الجدي', lead: 'يبدأ موسم الشتاء، ويرجع الاهتمام من الأسئلة الواسعة إلى البناء والمسؤولية وما يدوم.', more: ['الجدي يقيس الأشياء بثباتها. وفي هذه الأسابيع ينتبه كثيرون إلى أعمارهم وأهدافهم ويسألون: ماذا بنيتُ فعلًا، وماذا بقي ينتظر؟', 'قد تشعر بثقلٍ لطيف، كمن يجمع أوراقه قبل بداية جديدة. استعمله لترتيب ما تريد حمله إلى ٢٠٢٧، وترك ما لم يعد يشبهك.'] },
    'Mercury:in:9': { img: 'clock', theme: 'كلامٌ موزون', title: 'عطارد يدخل برج الجدي', lead: 'يهدأ الكلام ويصير أدق. تميل الأفكار إلى الجدوى والخطة، ويصير الإصغاء أثمن من الإقناع.', more: ['بعد اتساع القوس يطلب الجدي من الكلمة أن تكون واضحة وقابلة للتنفيذ. هو وقتٌ جيد لكتابة أهدافك، وللحديث الهادئ في العمل والمال.', 'وإن وجدتَ جفافًا في التعبير عن مشاعرك، فاعتبره طبعَ الموسم لا حكمًا عليك، وامنح قلبك جملةً صادقة واحدة كل يوم.'] }
  };
  var SEASON = [
    { id: 'season-sag', img: 'butterfly', tag: '٢٢ نوفمبر – ٢١ ديسمبر · ثِقْ بالهمس', title: 'الشمس في برج القوس',
      lead: 'دخلت الشمس برج القوس. هي أسابيع تسأل فيها نفسك: كم أنا جريء في مواجهة حياتي؟ القوس يفتش عن حقيقته هو، لا عن الطريق الذي مشى فيه غيره.',
      more: ['الجانب المعتم من هذا الموسم أن تشكّ في حدسك. تعرف الجواب، ثم تسأل خمسة أشخاص ليؤكدوه لك، وكل رأيٍ جديد يبعدك قليلًا عن أول شعورٍ خطر لك.', 'لاحظ الفكرة التي تعود إليك بهدوء ولا تُلحّ. هذا الهمس لا يريد أن تقنع به الآخرين، يريد فقط أن تثق به.'] },
    { id: 'season-2027', img: 'door', tag: 'ديسمبر ٢٠٢٦ · عتبة ٢٠٢٧', title: 'تخرج من عام وتدخل عهدًا لا يشبهه',
      lead: 'قبل أن يبدأ العام الجديد تبدّلت مواقع كواكب بطيئة، وشعر كثيرون أن القديم لم يعد يسعهم.',
      more: ['حين تتغير مواقع الكواكب البطيئة تتغير معها أشياء من نمط الحياة، ومن العمل والناس، ومن طريقة الحديث عن الأحلام. وفي أزمنة كهذه تكثر الأصوات التي تخبرك بما ينبغي أن تفعل.', 'لك دائمًا أن تمشي مع الجماعة لأنها أسهل، أو أن تُصغي إلى صوتك. وصوتك مهم، فالعالم الذي سيتشكل بعد هذه الفترة يتكوّن من اختيارات أفرادٍ مثلك.', 'أثمن ما تحمله إلى ٢٠٢٧ أن تتصل بحقيقتك الداخلية، وأن تثق بنفسك دون أن تتعلق بموافقة أحد. وما منعك هذا العام من سماع حدسك، فاتركه خلفك لتدخل العهد الجديد خفيفًا.'] }
  ];
  var SIGNIMG = ['redcomet','woodgrain','creamsilk','waterrings','emberface','olivebranch','whitedrape','tealsilk','firedancers','darkleaf','sageswirl','harbordusk'], PLIMG = {moon:'moonhands',mercury:'goldfold',venus:'pinkflower',sun:'goldrays',mars:'flamehands',jupiter:'goldcoins',saturn:'amberdune',uranus:'bluebutterfly',neptune:'fairylake',pluto:'blackholehands'};
  var POOL = { k: ['bonfire', 'candle2', 'lamp', 'madonna', 'facefire', 'glasslight', 'blinds', 'clock', 'snowhouse', 'birdsman', 'prayer', 'spiderweb', 'witch', 'bonfire2', 'lamp2', 'enfance', 'walker', 'colorflames', 'radianteye', 'galaxywalk', 'mirrorfaces', 'heartswords', 'yellowwalker', 'camel', 'cave', 'firefaces', 'burnrose', 'forest', 'stainedglass', 'moonswing', 'phones', 'doorblue', 'flowerwalk', 'redweb', 'bonfire', 'purplecandle', 'moonwitch', 'blackholehands', 'fairydeer', 'fairylake', 'fairywand', 'gardendoor', 'pinkforest', 'swingforest', 'pinkhand', 'mountainangel', 'orangeeye', 'pinkflame', 'prayersmoke', 'pinkcrown', 'pinkcloudfig'], b: ['handsblue', 'bonfire', 'hands', 'glow', 'embrace', 'blurkiss', 'catlight', 'kitchen', 'hands2', 'windowglow', 'pastelfig', 'glowcat', 'stretchcat', 'pinkhand', 'shadowkiss', 'blurfigures', 'pinkaura', 'catstairs', 'hughaze', 'blurkiss2', 'mistcouple', 'bluebody', 'winglow', 'lampillus', 'bluebutterfly', 'eyescat', 'vaseprism', 'pastelspirits', 'beachlight', 'rainbowsit', 'rainbowaura', 'hexaglow', 'mandalalilac', 'bubblefigures', 'blurpeople', 'catstairs'], l: ['doves', 'candlestar', 'pinkfig', 'glow', 'roseflame', 'meadow', 'roselight', 'triptych', 'kimono', 'candlepurple', 'fullmoon', 'butterfly', 'meditator', 'pinkflame', 'pinkcouple', 'dovehands', 'pinkcrown', 'dovewoman', 'pinkglow', 'pinkcloud', 'roselight2', 'pastelfig', 'pearlshell', 'templedolphins', 'madonnacosmos', 'starhands', 'merkaba', 'meditatepastel', 'pearlsea', 'couplepink', 'shadowkiss', 'swingmoon', 'heartswords'] };
  (function () { function mix(a, n) { var r = a.slice(), m = n.length; for (var j = m - 1; j >= 0; j--) r.splice(Math.floor((j + 0.5) * a.length / m), 0, 'ref-' + n[j]); return r; }
    POOL.k = mix(POOL.k, ['handsun', 'redsun', 'bluefold', 'redglow', 'pinkhaze', 'orangeblur', 'fan', 'prayhands', 'rock', 'blurface', 'bokehflw', 'greenwave', 'marble', 'copperblur']);
    POOL.b = mix(POOL.b, ['harbor', 'gerbera', 'leaves', 'orangeflw', 'darkflw', 'felt', 'moss', 'shadowhand', 'cloak', 'sagesand', 'water', 'creamflow']);
    POOL.l = mix(POOL.l, ['motionskin', 'gerbera', 'orangeflw', 'leaves', 'creamflow', 'shadowhand', 'cloak', 'sagesand']); })();
  var LOCK = [['الحب والعلاقات', 'M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10z'], ['العمل والإنجاز', 'M4 8h16v11H4zM9 8V5h6v3'], ['المال', 'M12 3v18M16 7.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5S10 10 12 10.5s4 1.3 4 2.7-1.8 2.5-4 2.5-4-1.1-4-2.5'], ['القرارات الكبيرة', 'M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5'], ['العناية بالنفس', 'M12 4c3 3 5 5.5 5 8.5a5 5 0 0 1-10 0C7 9.500 9 7 12 4z'], ['الروحانية', 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z'], ['السفر والتغيير', 'M3 12l18-8-7 17-3-7-8-2z'], ['الناس والصداقات', 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 2.7-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5M17 15c2.5.3 4 2 4 4.5']];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function seed() { var d = new Date(window.AqDay ? forecastClock() : Date.now()); return Math.floor(d.getTime() / 864e5 - d.getTimezoneOffset() / 1440); }
  function pick(arr, n, s) { var a = arr.slice(), out = [], x = s * 2654435761 % 4294967296; while (out.length < n && a.length) { x = (x * 1103515245 + 12345) % 2147483648; out.push(a.splice(x % a.length, 1)[0]); } return out; }
  function fmt(d) { return d.toLocaleDateString(D, { day: 'numeric', month: 'long' }); }
  function skyEvents() {
    var A = window.Astro, out = [], last = null, now = (window.AqDay ? forecastClock() : Date.now()), keys = {};
    PL.forEach(function (p) { keys[p[0]] = p; });
    if (!A || typeof A.chart !== 'function') return out;
    for (var h = 0; h <= 24 * 170; h += 12) {
      var ch; try { ch = A.chart({ utcMs: now + h * 36e5, lat: 30, lon: 31, known: false }); } catch (e) { return out; }
      var cur = {}; (ch.bodies || []).forEach(function (b) { var k = b.key.charAt(0).toUpperCase() + b.key.slice(1); if (keys[k]) cur[k] = { s: Math.floor((((b.lon % 360) + 360) % 360) / 30), r: !!b.retro }; });
      if (last) for (var k in cur) {
        if (!last[k]) continue; var at = new Date(now + h * 36e5);
        if (last[k].s !== cur[k].s) { out.forEach(function (o) { if (o.k === k && o.t === 'in' && !o.end) o.end = at; }); out.push({ k: k, t: 'in', sign: cur[k].s, at: at, key: k + ':in:' + cur[k].s }); }
        if (last[k].r !== cur[k].r) out.push({ k: k, t: cur[k].r ? 'retro' : 'direct', sign: cur[k].s, at: at, key: k + ':' + (cur[k].r ? 'retro' : 'direct') + ':' + cur[k].s });
      }
      last = cur;
    }
    return out.filter(function (o) { return o.at.getTime() - now > 0; }).sort(function (a, b) { return a.at - b.at; });
  }
  function byslug(sl) { return DATA.filter(function (a) { return a.slug === sl; })[0]; }
  function range(e) { return e.end ? fmt(e.at) + ' – ' + fmt(new Date(e.end.getTime() - 864e5)) : fmt(e.at); }
  function build() {
    var s = seed(), evs = skyEvents().filter(function (e) { return EVT[e.key]; }).slice(0, 5);
    var evc = evs.map(function (e) { var t = EVT[e.key]; return { id: 'ev-' + e.key, tag: range(e) + ' · ' + t.theme, title: t.title, lead: t.lead, more: t.more, cover: 'assets/images/daily/' + t.img + '.jpg', locked: true }; });
    function art(sl, tag) { var a = byslug(sl), x = ARTX[sl]; return a && x && { id: 'a-' + sl, tag: tag, title: x[0], lead: x[1], more: x[2].concat(EXTRA[sl] || []), cover: a.coverImage, slug: sl }; }
    var k = pick(KARMIC, 2, s).map(function (x) { return art(x, 'علاقات كرمية'); }), b = pick(BOND, 2, s + 1).map(function (x) { return art(x, 'الانجذاب والقرب'); }), l = pick(LOVE, 2, s + 2).map(function (x) { return art(x, 'الحب والعلاقات'); });
    var seas = SEASON.map(function (x) { return { id: x.id, tag: x.tag, title: x.title, lead: x.lead, more: x.more, cover: 'assets/images/daily/' + x.img + '.jpg', locked: true }; });
    var vir = { id: VIRAL.id, tag: VIRAL.tag, title: VIRAL.title, lead: VIRAL.lead, more: longer(VIRAL.id, VIRAL.more), cover: 'assets/images/daily/' + VIRAL.img + '.jpg' };
    return ([seas[0], vir, evc[0], k[0], evc[1], b[0], seas[1], l[0], evc[2], k[1], evc[3], b[1], l[1], evc[4]]).filter(Boolean);
  }
  var AR_DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  function dayName(d) { return AR_DAYS[(d.getDay() + 1) % 7]; }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  var mainN = 0, calMonth = null;
  function elong(ms) { var B = window.AqTransit.bodies(ms); return (B.moon.lon - B.sun.lon + 360) % 360; }
  function moonSvg(e, id, kind) {
    var sp = (Math.min(e, 360 - e) < 7 || Math.abs(e - 180) < 7);
    var pts = []; for (var i = 0; i < 16; i++) { var r = i % 2 ? 7 : 14, an = Math.PI * i / 8 - Math.PI / 2; pts.push((16 + r * Math.cos(an)).toFixed(2) + ',' + (16 + r * Math.sin(an)).toFixed(2)); }
    return '<svg class="dfx-star' + (sp ? ' sp' : '') + '" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><defs><linearGradient id="sg' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3ab"/><stop offset="1" stop-color="#c8963a"/></linearGradient></defs><polygon points="' + pts.join(' ') + '" fill="' + (sp ? 'url(#sg' + id + ')' : 'none') + '" stroke="#b98a35" stroke-width="1.3" stroke-linejoin="round"/><circle cx="16" cy="16" r="2.2" fill="' + (sp ? '#7a1f3a' : '#b98a35') + '"/></svg>';
  }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime(); }
  function endToday() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1).getTime(); }
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function chips() {
    var sel = new Date(forecastClock()), today = new Date(), out = '';
    for (var k = -3; k < 2; k++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + k), lock = d.getTime() >= endToday(), on = d.getFullYear() === sel.getFullYear() && d.getMonth() === sel.getMonth() && d.getDate() === sel.getDate();
      out += '<button type="button" class="dfx-chip' + (on ? ' on' : '') + (lock ? ' lock' : '') + '" data-ms="' + (d.getTime() + 9 * 36e5) + '"' + (lock ? ' disabled aria-disabled="true"' : '') + '><b>' + d.getDate() + '</b></button>';
    }
    return out;
  }
  /* v51 layers: three extra layers per transit page (10 planets, order = PK) */
  var PNO = [
    'ما لا يقوله أحد عن القمر أنه لا يكذب عليك. حين تبكي لأمر صغير فالأمر ليس صغيرًا، هو فقط الوعاء الذي طفح. القمر يفتح الدرج الذي أغلقته بإحكام ثم يتركك أمام ما فيه، ولهذا نكره أيامه الثقيلة ونحتاجها في الوقت نفسه.',
    'ما لا يقوله أحد عن عطارد أن أخطر كلماتك ليست التي قلتها، بل التي أعدت صياغتها في رأسك مئة مرة ثم أرسلتها بنبرة هادئة. عطارد يُظهر الفرق بين من يتكلم ليُفهَم ومن يتكلم ليُنقذ نفسه من الصمت.',
    'ما لا يقوله أحد عن الزهرة أنها لا تطلب الجمال فقط، بل تطلب أن تكون مرغوبًا بصدق. وراء كل ذوق نختاره سؤال قديم: هل أستحق أن أُختار؟ وحين تمرّ الزهرة بمكان حساس فينا يخرج هذا السؤال إلى العلن دون استئذان.',
    'ما لا يقوله أحد عن الشمس أنها تكشف ولا تواسي. حيث تقف تظهر الصورة كما هي: ما كبرتَ عنه وما ما زلت تتشبث به. ولهذا يشعر بعضهم في مواسمها بتعب غريب، فالنور المباشر يُنهك من اعتاد الظل.',
    'ما لا يقوله أحد عن المريخ أن غضبك في الغالب ليس موجّهًا إلى من أمامك. هو طاقة تأخرت كثيرًا عن موعدها، قرارٌ لم تتخذه ورغبةٌ لم تعترف بها. فإذا مرّ المريخ بك فاسأل: ماذا أؤجّل حتى صار يطرق الباب بعنف؟',
    'ما لا يقوله أحد عن المشتري أن الوفرة تكشف أيضًا. حين يتسع الباب يدخل منه ما تتمنى وما تخاف، ويصير السؤال عن قدرتك على الاحتمال لا عن حظك. المشتري يكبّر كل ما تغذّيه، فانتبه إلى ما تُطعمه.',
    'ما لا يقوله أحد عن زحل أنه ليس عدوّ أحد. هو المعلّم الصامت الذي لا يمدح ولا يهدّد، يكتفي بأن يعيد إليك الحساب كاملًا. من بنى على أساس متين شعر معه بالطمأنينة، ومن تجاوز الأساس شعر بثقل المبنى كله.',
    'ما لا يقوله أحد عن أورانوس أن التحرر يبدأ بخسارة. قبل أن تتنفس بحرية تفقد شيئًا كنت تسميه أمانًا. وهو لا يسأل إن كنت جاهزًا، يأتي في صورة حدث مفاجئ ثم يترك لك مهمة تفسيره.',
    'ما لا يقوله أحد عن نبتون أنه يجعل الصدق أصعب. حين يصير الضباب سيّد المشهد نرى في الآخرين ما نحتاج أن نراه لا ما هم عليه. ومن أجمل ما يفعله ومن أخطره أنه يغذي الحلم قبل أن تتأكد أن الأرض تحته صلبة.',
    'ما لا يقوله أحد عن بلوتو أن التحول لا يطلب موافقتك. هو يعمل تحت السطح زمنًا طويلًا، ثم تلاحظ ذات صباح أنك لم تعد قادرًا على احتمال ما كنت تحتمله بسهولة. وهذا ليس ضعفًا، هذا هو التحول وقد اكتمل داخلك قبل أن تراه.'];
  var PSC = [
    'مشهد من هذه الأيام: تجلس مساءً والبيت هادئ، ويخطر لك وجه أو جملة قديمة فجأة، فيرتفع في صدرك ما لا تجد له سببًا. لا تفتّش عن الأسباب كلها. اشرب شيئًا دافئًا واترك الشعور يمرّ كما يمرّ السحاب أمام القمر.',
    'مشهد من هذه الأيام: يصلك سؤال بسيط في العمل أو في البيت، فتجد لسانك أسرع من فكرتك. بعد دقائق تعرف أنك قلت أكثر مما أردت أو أقل. جرّب أن تتأخر بالرد ثلاثين ثانية، فهذه الثواني هي مساحة عطارد.',
    'مشهد من هذه الأيام: تقف أمام المرآة أطول من العادة ولا تعرف لماذا، أو تلاحظ أنك تنتظر رسالة بنبرة لا تعترف بها. هذا ليس ضعفًا، هو الزهرة تسألك: ما الذي تحتاجه حقًا من القرب؟',
    'مشهد من هذه الأيام: يدعوك أحد إلى الحديث عن نفسك فتجيب جوابًا مختلفًا عن جوابك قبل سنة. تلاحظ أن الصورة التي كنت ترسمها لنفسك صارت ضيقة قليلًا، وأن لك صوتًا لم تستعمله بعد.',
    'مشهد من هذه الأيام: تقرأ خبرًا أو رسالة فتشعر بحرارة تصعد إلى وجهك، وتكتب ردًّا قاسيًا ثم تمسحه. هذه الحرارة ليست عدوًّا. اكتب الجملة التي تحميك، لا الجملة التي تجرح.',
    'مشهد من هذه الأيام: يعرض عليك باب جديد، فتفرح ثم تحصي ما سيكلفك. الصدق مع نفسك هنا أثمن من الحماس. اسأل: هل هذا ما أريده، أم ما يبدو لامعًا؟',
    'مشهد من هذه الأيام: تجد نفسك تُعيد ترتيب أمر طال تأجيله: ورقة أو اتفاقًا أو عادة. والعمل ثقيل، لكنك تشعر بعد كل خطوة بأن كتفيك أخفّ قليلًا. هكذا يعمل زحل: يعطيك المكافأة بعد الجهد لا قبله.',
    'مشهد من هذه الأيام: تتغير خطتك فجأة، وفي لحظة الانزعاج تلاحظ أن جزءًا منك تنفّس. لقد كان الروتين يخنقك من غير أن تعترف. اسأل نفسك أي جزء من حياتك ينتظر هذا الهواء.',
    'مشهد من هذه الأيام: تسمع أغنية أو ترى مكانًا فيغمرك حنين بلا اسم، وتتخيل حياة أخرى بتفاصيل كاملة. دع الخيال يمرّ، لكن لا توقّع عقدًا وأنت فيه. الحنين صادق، والقرار يحتاج صباحًا صافيًا.',
    'مشهد من هذه الأيام: تُدرك فجأة أنك لم تعد تحتمل علاقة أو عادة أو دورًا كنت تؤديه بإتقان. لا يحتاج الأمر إلى ضجة. يكفي أن تسمّي الأمر باسمه أمام نفسك، فالتحول يبدأ من هذا الاعتراف.'];
  var PDO = [
    'ماذا تفعل: اجعل لليوم إيقاعًا ألطف، ونم مبكرًا إن استطعت، وأجّل الحوارات الكبرى إلى ما بعد أن يهدأ المزاج. اكتب ما تشعر به في ثلاثة أسطر دون شرح، فالقمر يحب الأشياء التي تُقال ببساطة.',
    'ماذا تفعل: اقرأ ما تكتبه مرتين قبل أن ترسله، ودوّن أفكارك في مكان واحد حتى لا تتزاحم. وإن كنت تنتظر جوابًا فلا تفسّر الصمت قبل أن يتكلم صاحبه.',
    'ماذا تفعل: اعتنِ بما يمنحك الإحساس بالدفء: رائحة تحبها، طعام جيد، لقاء قصير مع من يرتاح قلبك له. واطلب ما تريد بوضوح لطيف بدل أن تنتظر أن يخمّنه الآخرون.',
    'ماذا تفعل: اختر شيئًا واحدًا تُظهره للعلن بدل أن تكتفي بأن تنوي. الشمس تكافئ الخطوة الواضحة. ولا تقارن نفسك بأحد، فضوءك لا يُقاس بضوء غيرك.',
    'ماذا تفعل: وجّه الطاقة إلى حركة جسدية أو مهمة صعبة أجّلتها. وإذا كنت في خلاف فاحتفظ بالجملة الأولى في فمك حتى يهدأ الدم. القوة الحقيقية قرارٌ تتخذه، لا صوتٌ ترفعه.',
    'ماذا تفعل: ازرع بدل أن تنتظر. ابدأ بخطوة صغيرة نحو ما تريد، وقل نعم لما يتسق مع قيمك لا لكل ما يعرض عليك. وكن كريمًا، فالمشتري يردّ الكرم أضعافًا بطرقٍ لا تتوقعها.',
    'ماذا تفعل: ضع حدًّا واضحًا لأمر يستنزفك، وأنجز المهمة المملة التي تؤجلها. لا تطلب من نفسك الكمال، اطلب الثبات. خطوة صغيرة كل يوم تبني أكثر من اندفاعة كبيرة تنتهي بالانهيار.',
    'ماذا تفعل: اترك مساحة للمفاجأة في جدولك، ولا تتمسك بالخطة حتى الاختناق. وإن جاءك تغيير فاسأل: ماذا يحرّرني هذا منه؟ قبل أن تسأل: لماذا حدث لي؟',
    'ماذا تفعل: تحقق من الواقع قبل أن تقول نعم، واكتب ما وعدت به، وامنح نفسك وقتًا من الصمت يوميًا. الخيال هبة، لكن الأرض الصلبة هي التي تجعل الهبة مفيدة.',
    'ماذا تفعل: تخلّص بهدوء مما انتهى دوره: علاقة أو فكرة أو عادة. ولا تحاول أن تفهم كل شيء قبل أن تتحرك. دع العمق يعمل، وأنت اعتنِ بنفسك وبمن تحب خلال ذلك.'];
  /* v51 bold section: new readings (period & moon, fertility, intimacy, unsaid things), moon-driven */
  var ELM = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];
  var BOLDNEW = [
    { id: 'b-pull', tag: 'الجذب', title: 'الجاذبية التي لا تُفسَّر', lead: 'تلتقي بشخص فيسبق جسدُك عقلَك، وتسأل: لماذا هو بالذات؟', img: 'pinkflame', more: [
      'تدخل غرفةً مزدحمة فتلتقط عيناك شخصًا واحدًا. لم يقل شيئًا ولم يفعل شيئًا، لكن شيئًا في الهواء حولك تغيّر. هذا ما نسميه الجذب، ونحن نعرف أنه لا يُفسَّر بالمنطق وإن حاولنا.',
      '# ما الذي يجري في داخلك', 'الجسد يقرأ قبل العقل: نبرة الصوت، إيقاع الحركة، الطريقة التي ينظر بها، وما توقظه هذه التفاصيل من ذكريات لا تعرف اسمها. ولهذا قد ينجذب المرء إلى من يشبه ما فقده أو ما اشتاق إليه، لا إلى من يناسبه.',
      '# حين يشتد الجذب', 'الشدّة لا تعني الصلاح، ولا تعني الخطر. هي معلومة تقول: هنا شيء يستحق الانتباه. اسأل نفسك بعد الدهشة: كيف أشعر حين يغيب؟ وهل أنا أنا معه، أم نسخة أُجهدت لتلائمه؟',
      '# ما لا يقال', 'كثيرون يخفون أن أقوى جذب عاشوه كان لمن لم يُحسن معاملتهم. الألفة المضطربة تُشعل ما لا يُشعله الهدوء، وهذا درس مهم عن قلبك وعن ماضيك، لا عن الشخص أمامك.',
      '# ماذا تفعل', 'خذ وقتك. تحدث مع من يعرفك جيدًا، وراقب سلوك الشخص لا مشاعرك وحدها. الجذب بداية جميلة، والاستمرار يصنعه الاحترام والصدق وإيقاع متقارب.'] },
    { id: 'b-intim', tag: 'القرب الحميم', title: 'ما يطلبه الجسد ولا يقوله اللسان', lead: 'في القرب الحميم لغة كاملة من الإشارات، وأصعب ما فيها أن نسمّيها.', img: 'pinkangel', more: [
      'في كل علاقة قريبة غرفة لا تُفتح بالكلام. نعرف أن هناك ما نحتاجه وما نخجل منه، ونظن أن الآخر سيخمّن. وغالبًا لا يخمّن، فيتراكم الصمت حتى يصير مسافة.',
      '# الأمان أولًا', 'لا يكشف أحد هشاشته لمن لا يأمنه. قبل أي قرب جسدي هناك قرب آخر: أن تكون قادرًا على قول «لا أحب هذا» أو «أحتاج إلى بطء» دون أن تخاف من العقاب. هذا هو أساس كل ما بعده.',
      '# إيقاعان مختلفان', 'قد يحتاج أحدهما إلى الكلام ليقترب، ويحتاج الآخر إلى القرب ليتكلم. ولا أحد منهما مخطئ. المشكلة تبدأ حين يفسّر كل طرف إيقاع الآخر على أنه رفض.',
      '# ما لا يقال', 'كثيرون يمارسون القرب وهم غائبون بأفكارهم، أو يتظاهرون بالحماس حفاظًا على السلام. هذا الغياب يُرى في العينين قبل أن يُسمع، ويكلّف العلاقة أكثر مما يكلّفها الاعتراف.',
      '# ماذا تفعل', 'ابدأ بجملة صغيرة صادقة في وقت هادئ، بعيدًا عن لحظة التوتر: «أحب حين...» و«أحتاج أحيانًا إلى...». هذه الجمل تفتح الباب أكثر مما تفعله الشكاوى.'] },
    { id: 'b-fert', tag: 'الخصوبة والقمر', title: 'طاقة الخصوبة: حين يتكلم الجسد بلغة الدورة', lead: 'في الدورة أيام يزداد فيها الحضور والحيوية، وأيام تطلب الانسحاب.', img: 'pinkcrown', more: [
      'تلاحظ بعض النساء أن لأيام الشهر طعمًا مختلفًا: أيام ينفتح فيها الوجه ويخفّ الجسم ويكثر الكلام، وأيام يتقلّص فيها العالم ويصير الصمت أقرب. هذا إيقاع طبيعي، لا عيب فيه ولا يحتاج إلى تبرير.',
      '# ما يحدث في منتصف الدورة', 'في الأيام القريبة من الإباضة ترتفع هرمونات بعينها، فتشعر كثيرات برغبة أكبر في الناس، وبثقة أعلى، وبحضور يلاحظه الآخرون. هذا وصف عام قد يختلف من امرأة لأخرى، وليس قاعدة ثابتة.',
      '# القمر والمعنى', 'منذ القدم ربط الناس بين القمر والخصوبة والنمو، وسمّوا فترات الدورة بأسماء أطواره. وهذا الربط تقليدي أكثر مما هو علمي، لكنه يمنح اللغة التي تحتاجها كثيرات لتسمين ما يشعرن به.',
      '# ما لا يقال', 'ليست كل امرأة تشعر بهذه الطاقة، وليس من الضروري أن تشعر. وأحيانًا يكون الجسد مرهقًا أو متألمًا أو قلقًا، ولهذا لا ينبغي أن يتحول الإيقاع إلى مقياس تحاسب به نفسها.',
      '# ماذا تفعل', 'دوّني ما تشعرين به يومًا بيوم لثلاثة أشهر، وستكتشفين نمطك أنتِ لا نمطًا مكتوبًا في كتاب. وإن كان الأمر يتعلق بالإنجاب أو بألم مستمر، فالطبيب هو المرجع لا النجوم.'] },
    { id: 'b-unsaid', tag: 'ما لا يُقال', title: 'ما لا يقوله أحد عن الاشتياق في الليل', lead: 'الاشتياق لا يشبه نفسه في النهار.', img: 'moonswing', more: [
      'في النهار نملك ألف شاغل، فنبدو أقوياء. وحين يهدأ البيت يصير الهاتف أثقل من العادة، ويصير الاسم الذي لا نقوله أوضح من أي وقت.',
      '# لماذا يشتدّ بالليل', 'لأن العقل يفقد وسائل إلهائه، ولأن التعب يخفّض الحراسة. فيخرج ما أخّرناه: وجهٌ وصوتٌ وجملة قديمة. هذا لا يعني أن الأمر عاد، بل أن الشوق وجد وقتًا ليتكلم.',
      '# الخطأ الشائع', 'أن نرسل رسالة في ساعة ضعف ثم نندم في ساعة الصباح. الرسالة ليست جريمة، لكنها تُكتب بلغة الليل وتُقرأ بلغة النهار، وهما لغتان مختلفتان.',
      '# ما لا يقال', 'أحيانًا لا نشتاق إلى الشخص نفسه بل إلى النسخة التي كنا عليها حين كان معنا: أكثر ضحكًا، أكثر انتظارًا، أكثر شبابًا. وفهم هذا الفرق يخفّف الألم أكثر مما تفعل أي نصيحة.',
      '# ماذا تفعل', 'اكتب الرسالة ولا ترسلها، وضعها في مكان واحد. وفي الصباح اقرأها وأنت تعرف أنك صرتَ أقوى مما ظننت. وإن أصررت بعد ثلاثة أيام فالأمر يستحق التفكير الجاد لا الاندفاع.'] },
    { id: 'b-period', tag: 'الدورة والمزاج', title: 'أيام الثقل: ماذا يحدث قبل الدورة', lead: 'لا تشبه نفسك قبل الدورة بأيام، وهذا ليس ضعفًا.', img: 'purplecandle', more: [
      'تفتحين الباب وتتنهدين دون سبب. تصير الكلمة العادية جارحة، ويصير الضوء أعلى مما ينبغي، ويصير الحمل اليومي أثقل. وتقولين لنفسك: ما بي؟ ثم تفتحين التقويم فتفهمين.',
      '# ما الذي يحدث', 'تنخفض هرمونات بعينها في الأيام التي تسبق الدورة، فيتأثر المزاج والنوم والطاقة. بعض النساء يشعرن بذلك خفيفًا، وبعضهن بشدة تستحق عناية طبية. والأمران طبيعيان في حدود معينة.',
      '# والقمر؟', 'يرى بعضهم في هذه الأيام قمرًا يتناقص، أي وقتًا للانسحاب وإنهاء ما لا يلزم. قد لا يكون في هذا أثر فلكي مثبت، لكنه إطار حنون يسمح لك أن تتباطئي دون أن تشعري بالذنب.',
      '# ما لا يقال', 'كثيرات يُلمن على كلام قلنه في هذه الأيام وكان صدقًا مؤجلًا. المزاج لا يخلق الحقيقة، لكنه يزيل القناع الذي يؤخر قولها. فانظري ماذا كشف لا ماذا أفسد.',
      '# ماذا تفعلين', 'خفّفي الالتزامات إن استطعتِ، وأكثري من الماء والدفء والنوم، وقولي لمن حولك ما تحتاجينه بوضوح. وإن كان الألم يعطلك أو المزاج ينهار فلا تنتظري، استشيري طبيبة.'] },
    { id: 'b-karma', tag: 'علاقات كرمية', title: 'كيف تعرف أن العلاقة كرمية؟', lead: 'علاقة تعلّمك أكثر مما تريحك.', img: 'harbordusk', more: [
      'تسمع الناس يقولون: هذه علاقة كرمية. وتسأل: ماذا يعني ذلك؟ لا يوجد فحص دقيق يثبته، لكن هناك علامات يصفها كثيرون ممن مرّوا بها.',
      '# العلامات التي يذكرونها', 'ألفة مفاجئة تسبق المعرفة. شدة عاطفية تتجاوز حجم الوقت. تكرار الحوار نفسه والخلاف نفسه بأشكال مختلفة. وشعور بأنك تخرج من العلاقة شخصًا مختلفًا، سواء بقيت أم رحلت.',
      '# ما الذي تعنيه', 'في قراءة الخريطة هي علاقة تفتح جرحًا قديمًا ليُرى. وفي لغة النفس هي علاقة تشغّل نمط التعلق الذي تكوّن في طفولتك. وكلا التفسيرين يقولان إن الدرس يخصك أنت قبل أن يخص الطرف الآخر.',
      '# ما لا يقال', 'ليست كل علاقة مؤلمة كرمية، وليس الألم دليلًا على القدر. أحيانًا تكون العلاقة غير صالحة فحسب، والاسم الكبير يعطيها قيمة تؤخر الخروج منها.',
      '# ماذا تفعل', 'اسأل: ما النمط الذي يتكرر؟ ما الذي أتجاهله؟ وهل أنا أعيش الاحترام أم أعيش الأدرينالين؟ الإجابة الصادقة عن هذه الأسئلة أهم من أي تسمية.'] }];
  var MOODV = [
    ['نار', 'رغبة تتحرك بسرعة: تريد أن تقترب وأن تُرى، ولا تحتمل الانتظار. اجعل جرأتك لطيفة، فاللمعة السريعة تنطفئ إن لم يرافقها صدق.'],
    ['تراب', 'رغبة تحتاج إلى حواس هادئة: رائحة وملمس وراحة. أنت اليوم أقرب إلى القرب البطيء الواثق، فلا تستعجل ولا تجعل الإنجاز مقياسًا للمشاعر.'],
    ['هواء', 'رغبة تبدأ من الكلام: رسالة ذكية أو سؤال غير متوقع يحرّكها أكثر من أي لمسة. استمتع بالحوار، ولا تجعل العقل يحلّل ما يريد القلب أن يعيشه.'],
    ['ماء', 'رغبة تتغذى من الأمان والحنين: القرب هذا اليوم عاطفي قبل أي شيء. اختر من يحتويك، وتجنب من يتركك معلقًا بين ردّ وردّ.']];
  function boldMoon() {
    var ms = forecastClock(), m = window.AqTransit.bodies(ms).moon, sg = Math.floor(m.lon / 30), v = MOODV[ELM[sg]], pk = POOL.l;
    var sx = DS[sg];
    return { id: 'b-moon', tag: 'القمر في ' + sx + ' · اليوم', title: 'رغبة اليوم: القمر في ' + sx, lead: 'القمر يلوّن ما تشتهيه اليوم وما تحتاجه من القرب.', cover: 'assets/images/daily/' + pk[(sg * 3 + 1) % pk.length] + '.jpg', more: longer('b-moon', [
      'يمرّ القمر اليوم في برج ' + sx + '، وهو من أبراج ال' + v[0] + '. وهذا يضبط إيقاع الشعور والجذب خلال هذه الساعات.', '# ما يتحرك فيك', v[1], '# ما لا يقال', 'القمر لا يقرر عنك. هو يُظهر مزاجًا عامًا، وتبقى أنت صاحب الاختيار: ماذا تفعل بهذه الرغبة، ومع من، وبأي مقدار من الوضوح.', '# ماذا تفعل', 'اسأل نفسك هذا المساء: ماذا أحتاج الآن، لا ماذا أريد أن أُثبت؟ ثم قل الجواب لمن يستحق سماعه.']) };
  }
  var LONGX = {"a-twin-flame-soulmate-karmic":["# مشهد قد تعرفه","تجلس في المساء وهاتفك على ركبتك، وتفتح محادثة قديمة لا لتكتب شيئًا، بل لتتأكد أنها ما زالت هناك. تقرأ جملة قالها قبل شهور، فيدق قلبك كأنها قيلت الآن. ثم تسأل نفسك بصوت منخفض: لماذا يفعل بي هذا الشخص ما لا يفعله أحد؟","# ما قد يدور في داخلك","حين تهتز العلاقة من جذورها، يميل العقل إلى البحث عن تفسير بحجم الاهتزاز. فكرة القدر تريحك لأنها تقول: ما حدث أكبر منك فلا تلم نفسك. لكن الراحة وحدها لا تجيب عن السؤال الأصعب: هل أعيش مع هذا الشخص حياة تشبهني؟ قد يكون الأثر عميقًا والعلاقة مع ذلك مرهقة، وقد يكون الأثر هادئًا والعلاقة صالحة. العمق لا يساوي الصلاح دائمًا.","# ما قد ينفعك","جرّب أن تكتب في ورقة ثلاثة أشياء تغيّرت فيك منذ عرفته: ما صار أجمل وما صار أثقل. ثم اقرأها كأنها تخص صديقًا لك، وانظر ماذا كنت ستنصحه. وإن وجدت أن الثقل يزيد على الجمال، فهذه ملاحظة تستحق أن تُسمع، لا أن تُدفن تحت اسم كبير. وإن كان الألم شديدًا ومستمرًا، فالحديث مع مختص نفسي يخفف عنك أكثر مما يخفف التفسير."],"a-soulmate-choice-not-test":["# مشهد من الحياة اليومية","يتأخر عن الرد ساعتين، فتبدأ حسابك الصغير: هل هذه علامة؟ ثم يصل ومعه كلمة دافئة فتقول لنفسك: كنت أبالغ. وفي المساء يختلف معك على أمر بسيط، فتسأل: هل هو الشخص الذي ظننته؟ هكذا يتحول يومك إلى امتحان مفتوح، وأنت المصحح والمُمتحَن معًا.","# لماذا نحب الاختبارات","الاختبار يعطينا إحساسًا بالسيطرة. إن نجح الشريك، ارتحنا، وإن فشل، وجدنا سببًا للانسحاب قبل أن نتأذى. لكن الحب لا يُقاس بأسئلة تُصحَّح، بل بأيام تُعاش. وقد يفشل أحدنا في اختبار صنعناه نحن، ثم ينجح في ألف موقف لا نلتفت إليه لأننا ننتظر الإشارة الكبيرة.","# ما قد يخفف عنك","بدل أن تسأل: هل هو الشخص الصحيح؟ جرّب أن تسأل: كيف أشعر حين أكون معه في يوم عادي؟ وكيف يتصرف حين يتعب أو يخطئ؟ هذه الأسئلة الصغيرة أصدق من مئة علامة. واترك لنفسك الحق في التغيّر، ولهما الحق في أن يتعلما بعضهما ببطء، فالقرار الذي يُتخذ كل صباح قد يكون أثبت من قرار اتُّخذ مرة واحدة تحت وهج البدايات."],"a-star-crossed-venus-transformation":["# مشهد قد يشبه قصتك","تمرّان في الشارع نفسه بعد سنوات، أو يصلك اسمه في خبر عابر، فتشعر بشيء يهبط في صدرك ثم يعود إلى مكانه. تقول لنفسك إن القصة انتهت منذ زمن، لكن جسدك يتذكر أسرع منك. هكذا تبقى بعض الحكايات: لا حاضرة ولا غائبة.","# لماذا تبقى القصة التي لم تكتمل","العقل يحب الحكايات المنتهية، وحين تنقطع واحدة في منتصفها يظل يكتب لها نهايات متخيلة: لو بقينا، لو قلت، لو لم يحدث ما حدث. ومع الوقت تصير هذه النهايات أجمل من أي واقع، لأن الخيال لا يختلف مع أحد ولا يتعب. وهذا يفسر لماذا نشتاق أحيانًا إلى ما لم نعشه أكثر مما نشتاق إلى ما عشناه.","# ما قد تأخذه معك","اسأل نفسك ما الذي كشفته لك هذه العلاقة عن حاجتك: هل كنت تطلب أن يُرى جهدك؟ أن يُحتمل ضعفك؟ أن تكون حرًا؟ ما تجيب به هو بوصلتك للقادم. وإن بقي الحزن ثقيلًا وأثّر في نومك وعملك فترة طويلة، فلا حرج أبدًا في طلب مساعدة مختص، فالحنين يخف حين يجد من يصغي إليه."],"a-emotional-vs-physical-compatibility":["# مشهد من حياتين","مع الأول تقضي سهرة طويلة تتحدثان فيها عن كل شيء، وتعود إلى البيت مطمئنًا كأنك شربت شايًا دافئًا. ومع الثاني تتبادلان نظرة عابرة في ممر، فتنسى ما كنت تقوله. أيهما أقرب إلى ما تريد؟ والسؤال الأصعب: هل يمكن أن يجتمعا في شخص واحد؟","# لماذا ينفصلان أحيانًا","الراحة تأتي من الألفة والقدرة على التنبؤ: أعرف كيف سيرد، وأعرف أنه سيبقى. أما الاشتعال فيأتي من الجديد والمجهول: لا أعرفه تمامًا فأريد أن أعرفه. وهكذا قد يطفئ أحدهما الآخر، فالأمان الكبير يخفف التشويق، والتشويق الكبير يقلق الأمان. ولا أحد يخطئ هنا، هذه طبيعة ما يطلبه الإنسان من علاقاته.","# ما قد يساعدك على الفهم","لاحظ كيف تتغير مشاعرك بعد شهرين لا بعد أسبوعين. هل تهدأ الرغبة أم تتعمق؟ وهل يتحول الأنس إلى قرب أوسع أم يبقى صداقة؟ وتحدث بصدق مع من يعنيك الأمر، فبعض الثنائيات تكتشف أن الجسد يتعلم أن يشتاق إلى من أمنه القلب. وإن لم يحدث، فهذا أيضًا جواب، ولا يُنقص من قيمة أحدكما."],"a-desire-rhythms-differ":["# مشهد من بيت ما","في آخر اليوم تقترب منه فيقول إنه متعب، فتفهمها رفضًا لك. وفي اليوم التالي يقترب هو، فتكون أنت مثقلًا بالعمل، فيفهمها هو رفضًا له. وهكذا يتبادلان الجرح ويحمل كل منهما قصة مختلفة عمّا جرى، مع أن أحدًا منهما لم يقصد أن يؤذي.","# ما وراء الإيقاعين","الرغبة تتأثر بالتعب والضغط والمزاج والجسد والهرمونات والأفكار، وليست مقياسًا مباشرًا للحب. قد يحب أحدهما أكثر مما يظهر، وقد يريد الآخر القرب لأنه الطريق الوحيد الذي يشعر فيه بأنه محبوب. حين يحمل كل طرف تفسيرًا قاسيًا للصمت، يتسع الفرق بينهما أكثر مما يتسع بسبب الرغبة نفسها.","# ما قد ينفع في الحديث","اختر وقتًا بعيدًا عن لحظة القرب، لا قبلها ولا بعدها مباشرة. ابدأ بجملة تصف شعورك بلا اتهام، واسأل: ما الذي يريحك؟ وما الذي يثقل عليك؟ وقد يفتح الحوار طرقًا للقرب لا تمر بالرغبة وحدها، كالعناق والمشي معًا والكلام قبل النوم. وإن استمر الأمر مؤلمًا لكما، فمعالج الأزواج أو الطبيب قد يوضحان ما لا تراه العين."],"a-eighth-house-synastry":["# مشهد من ليلة هادئة","تجلسان في آخر الليل، وتقول له شيئًا لم تقله لأحد: خوفًا قديمًا، أو حاجة تخجل منها. تتوقف بعدها وأنت تنتظر ردّه كأنك واقف على حافة شيء. يسكت لحظة، ثم يقول جملة بسيطة: أنا هنا. وتشعر أن شيئًا في العلاقة تغيّر ولا يمكن إعادته إلى ما كان.","# لماذا نحرس هذه الغرفة","لأن ما بداخلها قابل للأذى. وكل من دخلها يملك أن يعتني بها أو يجرحها. ولهذا لا نفتح بابها بالكلام وحده، بل بتجارب صغيرة متكررة: حين قلت شيئًا حساسًا، هل صانه؟ وحين أخطأت، هل بقي؟ العمق في العلاقات يُبنى من هذه الأدلة الصغيرة، ولا يُمنح دفعة واحدة.","# ما قد يحميك وأنت تقترب","افتح الباب تدريجيًا: شيء صغير أولًا، ثم انظر كيف يُعامل. وأنصت أنت أيضًا لما يقوله الطرف الآخر بالرفق نفسه، فالأمان يسير في الاتجاهين. وإن شعرت أن شيئًا يضغط عليك أن تكشف أكثر مما تريد، فمن حقك أن تتوقف، فالقرب الحقيقي لا يُنتزع."],"a-synastry-attraction-chemistry":["# مشهد من لقاء أول","في مقهى مزدحم يرفع رأسه وتلتقي عيناكما لحظة قصيرة، فتشعر أن الضجيج خفت. لا تعرف اسمه ولا ما يعمل، لكنك تلاحظ طريقة جلوسه ونبرة ضحكه. وحين تغادر تقول لنفسك: ما هذا؟ ولماذا ظل في بالي؟","# ما قد يفسر الشدّ","قد يكون صوتًا يشبه صوتًا أحببته، أو حضورًا هادئًا يوقظ فيك شيئًا نسيته، أو مجرد توقيت جعل قلبك مفتوحًا أكثر من العادة. والجسد يقرر بسرعة ما لا يستطيع العقل شرحه. لهذا يتحدث الناس عن الكيمياء كأنها سر، وهي غالبًا مزيج من إشارات صغيرة نقرؤها دون وعي.","# من الانجذاب إلى المعرفة","أعطِ الشرارة فرصة أن تتحول إلى معرفة: اسأل أسئلة حقيقية واستمع، وراقب كيف يعامل الناس من حوله. وانتبه إلى جسدك أيضًا: هل تهدأ معه أم تتوتر؟ الانجذاب مرحب به، لكنه ليس قرارًا. ودع الأيام تجيب: هل بقي الشدّ حين ظهر الإنسان العادي خلف الصورة الأولى؟"],"a-synastry-obsession-intensity":["# مشهد من ليلة صعبة","قررت ألا تكتب له، وأغلقت الهاتف ووضعته في الغرفة الأخرى. بعد عشرين دقيقة تقوم لتحضره بحجة أنك تريد معرفة الوقت. تنظر إلى الشاشة فلا شيء، ويخف قلبك قليلًا ويثقل في الوقت نفسه. تعرف ما يحدث وتعرف أنك لا تريده، ومع ذلك تقف عند الباب.","# ما قد يحرك هذا الشدّ","حين تلامس علاقة جرحًا قديمًا، يشتد التعلق لأن القلب يظن أن هذه فرصة لإصلاح ما كُسر قبل سنوات: هذه المرة سأكون الأهم، هذه المرة لن أُترك. ولهذا تصبح العلاقة أكبر من حجمها، ويصبح الرحيل أصعب مما يبدو. وهذا لا يعني أنك ضعيف، بل أن ما فيك قديم ويطلب الانتباه.","# ما قد يخفف عنك","جرّب أن تؤجل الرد على رغبة العودة عشر دقائق ثم ساعة، وأن تمشي أو تكلم صديقًا في هذا الوقت. اكتب ما تشعر به دون أن ترسله. وإذا كان التعلق يمنعك من النوم أو العمل أو يدفعك إلى ما لا تريد، فمختص نفسي قد يساعدك على فهم الجرح نفسه، وهذا أنفع من محاربة الرغبة وحدها."],"a-why-ex-comes-back":["# مشهد يشبه ما يحدث","كنت قد بدأت تستعيد عادتك القديمة: تشرب قهوتك دون أن تفكر، وتنام دون أن تراجع المحادثة. ثم يومض الهاتف باسمه، وتشعر أن الأرض مالت قليلًا. تقرأ الرسالة مرتين: كلمات قليلة، ونبرة تبدو عادية جدًا، لكنها فتحت بابًا كنت تظنه أغلقته بإتقان.","# لماذا قد تأتي في هذا التوقيت","قد يعود لأن الوحدة ثقلت، أو لأن شيئًا ذكّره بك، أو لأنه شعر بأنك بعيد فجأة. وأحيانًا يعود المرء ليطمئن أن مكانه ما زال محفوظًا لا ليعود فعلًا. لا يمكنك أن تعرف الدافع من الرسالة، لكنك تعرف دافعك أنت إن سألت نفسك بصدق.","# قبل أي رد","اكتب ما تشعر به في ورقة قبل أن ترد: هل أنت فرحان؟ غاضب؟ فضولي؟ وما الذي ستحتاجه حتى تعود إن عدت: اعتذار؟ تغيير محدد؟ وقت؟ فإن ردّيت فاجعل ردك قصيرًا وصادقًا، وإن لم تردّ فهذا قرار لا يحتاج إلى تبرير. ولا حرج أن تمنح نفسك يومًا كاملًا قبل أن تقرر."],"a-same-type-attraction":["# مشهد يتكرر بوجوه مختلفة","تبدأ العلاقة الجديدة بحماس هادئ تقول فيه: هذه المرة مختلفة. بعد أسابيع، تسمع نفسك تقول جملة قلتها لشخص آخر قبل سنتين، وتشعر بالأرض نفسها تحت قدميك. تضحك بمرارة وتسأل: كيف وقعت في الشيء نفسه مرة أخرى؟","# لماذا قد يحدث هذا","نميل إلى ما نعرفه، حتى لو كان مؤلمًا، لأن المألوف يعطي إحساسًا بالقدرة على التوقع. فإذا كان الحب في بيوتنا يرتبط بالغياب أو بالقلق أو بالإنقاذ، فقد يبدو لنا هذا الإحساس هو الحب نفسه، وما عداه فتورًا. وهكذا ننجذب إلى من يوقظ الإحساس المألوف دون أن نعلم.","# كيف قد تلاحظ الخيط","ارجع إلى بدايات علاقاتك الثلاث الأخيرة واكتب ما جذبك أولًا، ثم ما أتعبك لاحقًا. غالبًا ستجد كلمة تتكرر: غموض، سرعة، حاجة، إعجاب. حين تعرف الكلمة، يمكنك أن تتمهل عندها في العلاقة القادمة، لا لتهرب، بل لتختار بعينين مفتوحتين. وإن رأيت أن النمط عميق، فالعلاج النفسي مكان مناسب لفك خيوطه."],"a-love-bombing-early-excess":["# مشهد من الأسبوع الأول","يرسل لك صباحًا رسالة طويلة، وفي الظهر صورة، وفي المساء يخبرك أنه لم يشعر هكذا من قبل. تبتسم وتشعر بالدفء، ثم تتأخر في الرد فتأتيك رسالة تسأل: هل أنت بخير؟ ثم أخرى فيها عتاب خفيف. وتكتشف أنك تتحدث أسرع مما ترتاح.","# كيف تفرّق بين الحماس والضغط","الحماس يترك لك مساحة: يسعد بك ولا يغضب حين تحتاج بعض الوقت. أما الضغط فيحوّل الاهتمام إلى دين عليك: لقد أعطيتك كثيرًا فأعطني. لاحظ كيف تشعر بجسدك بعد الرسائل: هل ينفتح صدرك أم ينقبض؟ جسدك غالبًا أسرع من عقلك في هذه الإشارة.","# ما قد يحميك دون أن تجرح أحدًا","ضع إيقاعك بلطف: أحب الحديث معك، لكني أحتاج وقتًا بين الرسائل. ثم راقب كيف يستقبل ذلك دون أن تحكم عليه مسبقًا. من يستمر باحترام هذا الإيقاع، فالأمر على الأرجح حماس صادق. ومن يضغط أكثر، فقد تحتاج أن تبتعد أو تقلل الاتصال. وإن شعرت بالخوف أو الإكراه فتحدث إلى شخص تثق به."],"a-jealousy-signal":["# مشهد صغير","يضحك على رسالة في هاتفه ولا يخبرك عن ماذا. لحظة واحدة فقط، لكن صدرك ضاق وتغيّر وجهك. تقول لنفسك إنك تبالغ، فتبتسم، وفي داخلك شيء يسجّل الأمر على أنه سؤال مفتوح. وفي المساء تسأل بنبرة أخف مما تشعر.","# ما تحاول الغيرة أن تقوله","قد تقول إنك تحتاج أن تشعر بأنك مهم، أو أنك تخاف من التبدل، أو أن شيئًا قديمًا في تاريخك مرتبط بالترك. الغيرة لغة مختصرة لخوف أطول، ولا تعني بالضرورة أن أحدًا أخطأ. لكن الحاجة التي تقف خلفها حقيقية، وتستحق أن تُسمع.","# كيف تُقال دون اتهام","جرّب أن تتحدث بصيغة «أشعر» بدل «أنت فعلت»: أشعر بالقلق حين لا أعرف ما يحدث، وأحتاج منك كلمة تطمئنني. هذه الجملة تفتح باب الحوار بينما الاتهام يغلقه. وإن كانت الغيرة شديدة ومستمرة وتؤثر في حياتك، فهذا سبب وجيه للحديث مع مختص، لا لأنك مخطئ، بل لأنك تستحق راحة أكبر."],"a-mars-venus-love-archetype":["# مشهد من لقاءين","في أول موعد يبدو واثقًا، يبادر ويتكلم ويضحك. وبعد أسابيع، حين يتعب، تراه يصمت ويحتاج وقتًا، وتكتشف أن الشخص الذي أمامك أعمق وأهدأ مما ظننت. أو العكس: تبدو أنت متحفظًا في البداية، ثم يرى من يحبك شغفًا لم تُظهره لأحد.","# الوجهان","ما يظهر أولًا هو طريقتنا في الاقتراب: نبادر أو ننتظر، نمزح أو نراقب. وما يظهر لاحقًا هو ما نحتاجه حين نحب فعلًا: أن نُطمأن، أن يُحتمل ضعفنا، أن نشعر بأن لنا مكانًا آمنًا. ولا يتناقض الوجهان، لكنهما قد يُربكان من يظن أن الوجه الأول هو الصورة الكاملة.","# ما قد ينفعك","اسأل نفسك: ما الذي أفعله حين أريد شخصًا؟ وما الذي أحتاجه حين أحبه؟ وأخبر من تحب بالجواب الثاني، فهو أصدق وأندر. وانتبه أيضًا إلى الوجه الثاني عند من حولك: قد يكون الهدوء الذي تراه خوفًا من الأذى، وقد تكون الجرأة غطاءً لحاجة إلى الحنان."],"a-hook-and-third-person-doubts":["# مشهد من ليلة طويلة","آخر ما قاله: سنتحدث لاحقًا. مرّ يومان، وأنت تعيد الجملة بنبرات مختلفة: هل كان يقصد الرفض؟ هل كان مشغولًا؟ هل هناك شخص آخر؟ تبني حكايات متعددة، وكل حكاية تحمل سيناريو أصعب من الأخرى، وجسدك يتعب كأنك ركضت.","# لماذا يشتد الشك في الغموض","العقل لا يحب المناطق الرمادية، فيحاول أن يملأها. وحين لا توجد معلومات، يملأها بالاحتمالات الأسوأ لأنه يريد أن يستعد. لكن هذا الاستعداد المستمر يستهلك طاقتك دون أن يعطيك جوابًا. وكثيرًا ما تكون الحقيقة أبسط وأقل دراما مما بنيته.","# ما قد يقطع الدوران","اكتب سؤالًا واحدًا واضحًا لا يحمل اتهامًا: أحتاج أن أعرف أين نقف، متى يناسبك أن نتحدث؟ وإن جاء الرد غامضًا مرة بعد مرة، فالغموض نفسه معلومة. وفي أثناء الانتظار، اعتنِ بنومك وغذائك وانشغل بما يشدك، فالقلق يخفّ حين يجد الجسد ما يفعله."],"a-when-longing-becomes-preoccupation":["# مشهد من يوم عادي","تجلس في العمل وتعد الدقائق بين رسالة وأخرى. يأتيك إشعار فيقفز قلبك، ثم تكتشف أنه إعلان. وفي الدقيقة التالية تفكر فيما كان سيقول لو رآك الآن، وتضيع نصف الاجتماع في حوار متخيل. وحين تنتبه، تضحك من نفسك ولا تستطيع أن تتوقف.","# ما قد يحدث في الداخل","في هذه الحالة يتحول الشخص إلى مصدر لشعور قوي لدرجة أن بقية اليوم تبدو باهتة. الأفكار تتكرر، والمزاج يتبع إشارات صغيرة: رسالة، صمت، نظرة. وهذا مرهق لأن راحتك صارت في يد شيء لا تتحكم فيه. وكثيرون يمرون بهذه التجربة، وليس فيها ما يدعو للخجل.","# ما قد يساعد","لاحظ متى تشتد الأفكار، وجرّب أن تضع لها وقتًا محددًا في اليوم، ثم تنتقل لشيء يشغل يديك أو جسدك. وحافظ على روتينك: الأكل والنوم والمشي. ومن حقك أن تشاركها صديقًا تثق به. وإن أثّرت الحالة في عملك أو نومك لأسابيع، فالاستعانة بمختص نفسي خطوة حكيمة وليست ضعفًا."],"a-what-makes-you-fall-in-love":["# مشهد قد يخصك","تتذكر المرة الأولى التي شعرت فيها بأنك وقعت: لم تكن هدية ولا جملة كبيرة، بل لحظة صغيرة، كأن ينتبه أنك لم تأكل منذ الصباح، أو أن يتذكر تفصيلة قلتها عابرة. وفجأة شعرت أنك مرئي. ومن يومها صار هذا الإحساس هو الميزان الذي تقيس به الآخرين.","# لماذا يختلف المفتاح","لكل واحد منا تاريخ يحدد ما يلمسه: من نشأ في بيت صاخب قد يقع في الهدوء، ومن عاش اهتمامًا متقطعًا قد ينجذب إلى من يعطيه حضورًا ثابتًا، ومن تعب من الجدية قد يحب من يضحكه. المفتاح ليس صدفة، بل صدى لما نحتاجه أو نفتقده.","# كيف تستفيد من معرفته","اكتب ثلاث لحظات في حياتك أحسست فيها أن قلبك مال، وابحث عن العنصر المشترك بينها. وحين يظهر شخص جديد، اسأل: هل هذا حب لما هو عليه، أم لأنه يلمس ذلك المفتاح؟ كلاهما مشروع، لكن الوعي يجعلك تستمتع بالانجذاب دون أن يقودك وحده."],"a-partner-you-need-vs-want":["# مشهد من مفترق","أمامك شخصان: الأول يجعل أيامك مشتعلة، لكنك لا تعرف ما سيحدث غدًا. والثاني يجعل أيامك هادئة، لكنك تتساءل أحيانًا إن كان هذا هو كل شيء. وفي ليلة مرهقة، تجد نفسك تفكر في من منهما كنت ستتصل به لو انكسر شيء في داخلك.","# ما يقوله كل منهما عنك","ما تريده يكشف ما يوقظك، وربما ما حُرمت منه أو اشتقت إليه. وما تحتاجه يكشف ما يسندك حين تتعب. ولا يعني هذا أن الإثارة مضرة أو أن الراحة مملة، بل أن اللحظات الصعبة هي التي تُظهر أيهما يحمل وزنك فعلًا.","# ما قد يساعدك على الاختيار","تخيل نفسك مريضًا أو متعبًا أو خائفًا، ومن تريد أن يكون بجانبك. ثم تخيل نفسك في ليلة جميلة، ومن تريد أن يشاركك الضحك. وانظر كم من الاسمين يتكرر. وتذكّر أن بعض العلاقات تنضج فتجمع الاثنين، وبعضها يبقى على أحدهما، فاختر ما تستطيع أن تعيشه بسلام."],"a-why-stability-scares-you":["# مشهد من أسبوع هادئ","أسبوع كامل بلا خلاف ولا رسائل مبهمة. يسأل عن يومك ويصغي، ويتصل في الوقت الذي قال إنه سيتصل فيه. وأنت تجلس مساء وتشعر بشيء غريب في صدرك، ليس سعادة تمامًا وليس ضيقًا، بل فراغ يشبه صمت ما بعد العاصفة. فتسأل: لماذا لا أشعر بما كنت أتوقع؟","# ما قد يقف وراء هذا الإحساس","إن كان الحب في تجاربك السابقة مقرونًا بالترقب والتقلب، فقد يعتاد جسدك على اليقظة المستمرة، وحين تهدأ الأمور يظن أن شيئًا ناقصًا. وليس هذا حكمًا على الشخص الهادئ ولا عليك. هو ببساطة جهاز إنذار قديم يحتاج وقتًا ليتعلم أن الأمان ليس خطرًا.","# كيف تفرّق بين الملل والسكينة","الملل يشعرك بأنك تريد أن تهرب أو تفتعل شيئًا، أما السكينة فتشعرك بأنك تتنفس أعمق وتقدر على أن تكون على طبيعتك. جرّب أن تمنح الأمر شهرًا من الصدق مع نفسك: ماذا تشعر قبل اللقاء وبعده؟ وإن وجدت القلق شديدًا، فحديث مع مختص قد يساعد جسدك على تعلم الهدوء."],"b-lastlook":["# مشهد يعرفه كثيرون","تقف عند الباب وقد أخذت معطفك، وتقول إنك ستتأخر. يقول: لا بأس، ثم ينظر إليك نظرة تتأخر قليلًا عن الجملة. تنزل الدرج وتشعر بها على كتفك كأنها يد. وفي السيارة تعيدها مرتين، ثم تضحك من نفسك وتقول إنك تبالغ.","# لماذا تعلق هذه اللحظة","لأن الكلام في الوداع يصير أخف، فتبقى العين وحدها تقول ما حرسه اللسان طوال السهرة. ولأن الوداع نفسه يرفع القيمة: ما سيغيب يصبح أثمن. لهذا تبدو النظرة الأخيرة أكبر من حجمها، وقد تكون كذلك فعلًا، وقد تكون تعب يوم طويل. لا شيء يلزمك أن تعرف الليلة."],"b-safehouse":["# مشهد صغير","تدخل بيته في مساء بارد فتخلع حذاءك قبل أن يقول شيئًا، وتضع هاتفك على الطاولة وتنساه. يمر ساعة وأنت متمدد على الأريكة تضحك على كلام لا تذكره. وعند عودتك تلاحظ أنك لم تنظر إلى الساعة مرة واحدة.","# ما يصنع هذا الشعور","غالبًا هو تفاصيل صغيرة متراكمة: أنه لا يقاطعك، ولا يسخر مما يخيفك، ولا يجعلك تدفع ثمن أي خطأ. المكان الذي نتخفف فيه من الحذر يُبنى بالأيام، وقد يحدث في بيت متواضع أكثر مما يحدث في قصر. وإن لم تجده بعد في مكان أحببت أهله، فلا تلم نفسك، فبعض الأمان يحتاج وقتًا ليظهر."],"b-touch":["# مشهد قد يمر بك","في مطعم صغير تمد يدك إلى كوب الماء فتلمس يده التي كانت تقترب منه. تتراجع قليلًا، ثم لا تتراجع. لا أحد يقول شيئًا، لكن الطاولة بأكملها تغيّر معناها. تنظر إلى القائمة كأنك تقرؤها وأنت لا ترى حرفًا.","# ما يقوله الجسد قبل الجملة","اللمسة تتجاوز طبقات التفكير، فيصل أثرها قبل أن نقرر ما نفعل بها. لكنها لغة تحتمل أكثر من قراءة: قد تكون رغبة، وقد تكون ألفة، وقد تكون صدفة صافية. لا تحكم عليها وحدها، وانتبه إلى ما يلحقها: هل يلتفت إليك بعدها؟ هل يبتسم؟ وهل تأتي مرة أخرى؟"],"b-jealousy":["# مشهد من أمسية عادية","تجلسان معًا، فيرتفع هاتفه ويضحك على شيء. تقول: ما الأمر؟ فيجيب: لا شيء، مقطع ظريف. وتبتسم وتدير وجهك، لكن شيئًا ضاق بجانب صدرك. بعد دقائق تسأل: من أرسله لك؟ بنبرة كأنها سؤال عابر، وأنت تعرف أنها ليست كذلك.","# لماذا نتنكر لها","لأن الاعتراف بالغيرة يبدو اعترافًا بالضعف. فنسميها فضولًا أو حرصًا أو مزحة. والمشكلة أن ما لا يُسمّى لا يُعالج، فيعود في صورة أسئلة ملتوية ونبرات حادة. حين تقول لنفسك بصدق: أنا أغار، يهدأ جزء منها لأنك لم تعد تخفيها، ويصير الكلام عنها ممكنًا بلا اتهام."],"b-latenight":["# مشهد بعد منتصف الليل","آخر الشاي بارد، والبيت كله نائم، وهاتفك مضاء في يدك. تكتب له جملة ثم تمحوها، ثم تكتبها أخف، ثم تتركها في المسودة. أنت لا تريد شيئًا كبيرًا، فقط أن يعرف ما لم تقله. وحين ينتصف الليل تشعر أن الجملة صارت أقرب إلى الحقيقة مما كانت في النهار.","# بين الصدق والتعب","في تلك الساعة يخف الحياء ويثقل الحزن، فتخرج المشاعر عارية وكبيرة. بعضها حق وبعضها أثر التعب. والطريقة اللطيفة أن تحفظ ما شعرت به دون أن ترسله فورًا، وتقرأه في الصباح: ما الذي بقي صالحًا للقول؟ وما الذي كان الليل يضخمه؟ كلاهما معلومة نافعة عنك."],"b-return2":["# مشهد من صباح هادئ","كنت تضع ملعقة السكر في قهوتك حين وصلت الرسالة: مرحبًا، كيف حالك؟ شيء بسيط جدًا، لكن الملعقة ظلت معلقة في يدك. قرأتها ثلاث مرات، ثم وضعت الهاتف، ثم أخذته. وسرت في صدرك أشياء متضاربة: فرح، غضب، حيرة، ورغبة غريبة في أن تبدو غير مبالٍ.","# ما قد يوضح الصورة","لا تستعجل تفسير العودة، وانتبه إلى ثلاثة أشياء: هل ذكر ما حدث؟ هل يسأل عنك فعلًا أم يريد أن يطمئن؟ وهل يعرض شيئًا مختلفًا أم يطلب العودة كما كانت؟ هذه الأجوبة تظهر مع الوقت، وليس عليك أن تردّ بسرعة. وإن كان في ذاكرتك ما يؤلمك، فمن حقك أن تضع شروطك أو تكتفي بالصمت."],"b-friendlove":["# مشهد قد يعرفه قلبك","كنتما تسخران من كل شيء، وفي ليلة كنت فيها متعبًا جلس بجانبك بلا كلام. وحين قام، شعرت بمكانه البارد. في الصباح كتبت له رسالة ثم حذفتها لأنها بدت أكثر دفئًا مما اعتدتما. وبدأت تلاحظ ضحكته أكثر مما يليق بصديق.","# كيف تتعامل مع الخوف","الخوف من خسارة الصداقة طبيعي، فهي أحيانًا أنفع ما في حياتك. ولا يحتاج الأمر قفزة، بل خطوات تُسمّي ما يتغير ببطء: أن تقول له شيئًا دافئًا خارج المعتاد وتنظر كيف يرد، أو تقترح مشوارًا مختلفًا. فإن اتسع الأمر فحسن، وإن بقي ما بينكما صداقة، فقد كنت صادقًا ولم تخسر شيئًا."],"b-selfdesire":["# مشهد أمام المرآة","بعد أسابيع من الحزن، تقف أمام المرآة وترى وجهًا متعبًا. تتذكر جملة قيلت لك يومًا عن شكلك، فتشدّ كتفيك دون وعي. وفجأة ترى في عينيك شيئًا قديمًا لم يتبدل: دفئًا ما زال يشبهك. تبتسم نصف ابتسامة، وتلاحظ أنها ليست غريبة تمامًا.","# كيف تعود الثقة","لا تعود بخطبة طويلة أمام المرآة، بل بأفعال صغيرة تقول لجسدك إنه يستحق العناية: وجبة تحبها، قميص مريح، مشي بلا غاية، ونوم كافٍ. وتتراجع الأحكام القديمة حين تتراكم أدلة جديدة. وإن لاحظت أن نظرتك لنفسك قاسية جدًا وتؤثر في أكلك أو نومك أو علاقاتك، فاطلب دعمًا نفسيًا دون تردد."],"b-quietfight":["# مشهد من بيت بعد خلاف","يحضّر كل منكما شاي نفسه فقط، ويمر كل منكما بجانب الآخر بخطوات أخف من المعتاد. وحين يقع شيء من يده تقول: سلامتك، بصوت منخفض ثم تصمت. وتشعر أن الجملة فتحت نافذة صغيرة، لكن أحدًا لا يجرؤ على العبور منها.","# ما يحتاجه الصمت ليصير كلامًا","يحتاج غالبًا إلى لحظة أمان: ألا يُحاسب أحد على ما سيقوله. ابدأ بما تشعر به: كنت متضايقًا ولم أعرف كيف أقولها. هذه الجملة أرق من الاتهام، وتدعو الآخر إلى أن يقول ما عنده. وإن لم تكن جاهزًا للكلام بعد، فقل: أحتاج ساعة ثم نتحدث. فالمهلة المعلنة غير الصمت المبهم."],"b-inherited":["# مشهد يخص كثيرين","يرتفع صوت شريكك قليلًا، فتجد نفسك تصمت كما كانت أمك تصمت، وتغادر الغرفة كأنك لا تريد أن ترى ما يحدث. بعد ساعة تسأل نفسك: متى تعلمت هذا؟ ثم تتذكر مشهدًا في طفولتك لم تفكر فيه منذ سنوات.","# لماذا نكرر ما رأينا","لأن أول درس في الحب نتلقاه ونحن صغار، قبل أن نملك كلمات لنقيّمه. وهو يستقر في الجسد كأنه الطريقة الوحيدة. لكن ما تعلمناه يمكن أن يتعدل: لا بقرار حاد، بل بانتباه لطيف في كل مرة يظهر فيها، ثم تجربة اختيار مختلف ولو لخطوة صغيرة. التغيير هنا بطيء ويستحق الصبر."],"b-newmoon":["# مشهد من ليلة مظلمة","تنظر إلى السماء فلا ترى قمرًا، فتشعر بأن شيئًا غاب معه. تجلس على الشرفة وتفكر في أسماء قديمة، وفي ما لم تقله لأحد. لا حزن حاد ولا فرح، بل هدوء فيه ثقل خفيف. وتفكر: ربما هذه الأيام تريدني أن أجلس مع نفسي قليلًا.","# كيف يمكن أن تستفيد","سواء صدقت أن للقمر أثرًا أم رأيته مجرد إيقاع جميل، فالفكرة تمنحك إذنًا بالتباطؤ. اجعل هذه الليالي وقتًا لمراجعة هادئة: ما الذي أريده في علاقاتي؟ وما الذي أتعبني؟ دوّن الجواب بلا استعجال، ولا تبنِ عليه قرارًا كبيرًا. وحين يعود الضوء، أعد القراءة وانظر ما بقي صادقًا."],"b-lovebody":["# مشهد من صباح غريب","تستيقظ قبل المنبه بساعة وأنت بكامل يقظتك، وقلبك يسرع بلا سبب. تشرب الماء وتنظر في الهاتف، وتعرف أن وراء هذا اسمًا واحدًا. ثم تأكل نصف إفطارك وتضحك لأن شهيتك لا تطيعك. جسدك يعترف قبل لسانك.","# ما يجدر بك ملاحظته","التعلق يحرك الجهاز العصبي كما يفعل التشويق والقلق، لذلك تتشابه الأعراض. ويجب ألا ننسب كل عارض إلى الحب: خفقان متكرر، أو ألم في الصدر، أو أرق طويل، أو نقص ملحوظ في الوزن، كلها تستحق فحصًا عند طبيب. وحين يطمئن الجسد، يصير الحب أخف على القلب وأسهل على النوم."],"b-vanish":["# مشهد قد يبقى طويلًا","آخر محادثة بينكما قصيرة وعادية، تنتهي بعبارة لطيفة. ثم لا شيء. تعيد قراءتها وتبحث عن علامة تنبئ بما جرى، فلا تجد. وفي الأيام التالية تلتفت كل مرة يضيء فيها الهاتف، ثم تتعب من الالتفات وتخفض الصوت.","# كيف تحمل غيابًا بلا تفسير","الصمت الطويل لا يصبح جوابًا عنك، بل هو جواب عن قدرة الطرف الآخر على المواجهة. لا يمكنك أن تعرف ما دار في رأسه، ولا يلزمك أن تعرف لتتعافى. اسمح لنفسك أن تغضب وأن تحزن وأن تشتاق، ثم ضع حدًا لتتبع صفحاته. وإن شعرت أن الأمر يستهلك أيامك، فتحدث مع صديق أو مختص، فالخاتمة قد تأتي منك أنت."],"b-unspoken":["# مشهد من سهرة","في آخر السهرة يبقى كلاكما، ويقول أحدكما إنه سيذهب ثم لا يذهب. يطول الحديث عن موضوع لا يهم أحدًا، لأنه سقف يتخفى تحته شيء آخر. تلتقيان بالنظر ثم تهربان إلى الكوب. وحين تنهضان أخيرًا، يبقى في المكان شيء يشبه جملة لم تكتمل.","# بين الصمت والكلمة","الصمت الجميل له عمر قصير. بعد وقت يصير سؤالًا مؤلمًا: هل أنا الوحيد؟ ولا يحتاج الأمر إلى اعتراف مسرحي، بل إلى خطوة صغيرة تختبر الأرض: دعوة إلى مشوار، أو جملة صريحة هادئة. وإن جاء الرد دافئًا فقد فتحتما بابًا، وإن جاء متحفظًا، فقد عرفت من غير أن تفقد كرامتك."],"b-hidden":["# مشهد في الظل","تجلسان في مكان بعيد عن الوجوه المعروفة، وتلاحظ أنه يلتفت كلما فتح أحد الباب. تضحك لتخفف التوتر، لكن شيئًا فيك ينقبض. وفي طريق العودة تفرح بصحبته وتحزن لأنك لن تستطيع أن تحكي لأحد عن هذه الليلة.","# ما تقوله الأيام","الإخفاء الذي له سبب مؤقت وواضح يختلف عن الإخفاء الذي لا نهاية له. اسأل نفسك: هل يوجد خطة لأن نصير معلنين؟ وهل أتحمل شهورًا هكذا؟ ولا تقبل أن يكون الحب كله محفوظًا في سر لا يعرف أحد حتى متى. وإن اخترت الانتظار، فاختره بعينين مفتوحتين وبحدّ زمني تضعه لنفسك."],"b-calm":["# مشهد من عشاء هادئ","تحكي له عن يوم ثقيل، فيستمع ويومئ برأسه ويقول: أفهم. تنتظر أن يضيف شيئًا فلا يضيف. وفي البيت تتساءل: هل ما قلته وصل؟ هل يهمه؟ ثم تلاحظ أنه يحضّر لك الشاي الذي تحبه دون أن تطلب، فتحتار: هل هذا حب صامت أم عادة؟","# كيف تقرأ الهدوء","الهدوء الحقيقي يظهر في أفعال صغيرة ثابتة: يتذكر، يحضر، يبقى. أما الانسحاب فيظهر في غياب متكرر وإجابات مقتضبة وبعد حين يحتاج القرب. جرّب أن تسأله أسئلة محددة وأن تمنحه وقتًا للإجابة، وأن تخبره كيف تشعر بلا لوم. فبعض الهادئين ينفتحون حين يشعرون أن الكلام آمن."],"b-notideal":["# مشهد قد يبتسم له قلبك","كنت تتخيل شخصًا طويلًا وجادًا، فجاء قصيرًا ومرحًا. كنت تريد من يحب الكتب، فجاء يحب الطبخ. وفي أول مرة سمعته يضحك على نكتة قديمة، شعرت أن لا شيء من قائمتك يهم. تعجبت من نفسك، ثم أخفيت ابتسامتك في الكوب.","# كيف تفرق بين ما يهم وما لا يهم","القيم كالصدق واللطف والاحترام تستحق أن تقف عندها. أما التفاصيل مثل الشكل والهوايات فهي أقل ثباتًا مما نظن، ويتعلم الناس من بعضهم أشياء جديدة. اسأل نفسك: هل أنا أتخلى عن شيء أحتاجه فعلًا؟ أم أتخلى عن صورة رسمتها وأنا لا أعرف ما سيجعلني سعيدًا؟"],"b-midweek":["# مشهد عادي جدًا","الأربعاء بعد الظهر، والعمل يسير كالمعتاد. تفتح نافذة المتصفح فتتذكر شيئًا قاله قبل شهور، وتبتسم دون أن تشعر. ثم يغلق الاشتياق على صدرك كبلل بارد خفيف. تنظر حولك لترى إن كان أحد لاحظ، ثم تعود إلى الجدول كأن شيئًا لم يكن.","# لماذا يأتي في هذا الوقت","قد يكون سببه فراغ مفاجئ في اليوم، أو تعب الأسبوع، أو رائحة وأغنية وضوء يشبه لحظة قديمة. وقد يكون القلب يطلب فقط أن يُرى. فلا تحمل الاشتياق أكثر مما يحتمل: امنحه دقيقة اعتراف، ثم اشرب شيئًا دافئًا وارجع إلى يومك. إن بقي الشوق يومًا بعد يوم، فهو حينها يستحق أن تفكر فيه بجدية."],"b-fast":["# مشهد من أسبوع مشتعل","في اليوم الثالث يقول لك إنه لم يقابل من يشبهك. وفي اليوم الخامس يتحدث عن سفر مشترك. وفي اليوم الثامن يقل ردّه، ثم يصمت. تجلس في غرفتك تحاول أن تفهم كيف انتقلتما من كل شيء إلى لا شيء في أسبوع واحد.","# ما قد يكون خلف السرعة","قد يكون صاحبها متحمسًا لفكرة الحب أكثر من تحمسه لمعرفة إنسان حقيقي، وحين يظهر الواقع بتفاصيله يخاف. وقد يكون يهرب من القرب الذي بدأ يشعر به. وقد يكون ببساطة لا يعرف كيف يسير ببطء. في كل الحالات، تمهّل أنت: اجعل الأفعال المتكررة هي ميزانك، لا قوة الجمل الأولى."],"b-smallbetray":["# مشهد صغير لكنه مؤلم","تعرف بالصدفة أنه حكى لصديق ما قلته له بالسر، أو أنه كان يبتسم لمحادثة لا يحب أن تراها. لا شيء يدخل في قائمة الخيانات، لكن في صدرك حجر صغير. تقول لنفسك: ربما أبالغ، ثم تجد أنك تراقب نبرة صوته أكثر من قبل.","# لماذا يعمّق الصغير أثره","لأن الثقة تُبنى من تفاصيل، ولا تنكسر دائمًا بحدث كبير. وحين لا نسمّي ما أوجعنا، يتراكم في الداخل كغبار. ولأن الطرف الآخر قد لا يدرك ما فعل، فهو يحتاج منك جملة واضحة تعطيه فرصة للفهم أو الاعتذار. وإن تكررت الأمور رغم وضوح كلامك، فهذا بحد ذاته معلومة تستحق أن تقف عندها."],"b-winterold":["# مشهد من ليلة طويلة","في آخر ديسمبر، تفتح صندوقًا قديمًا أو تتصفح صورًا لم تنظر إليها منذ سنوات. تتوقف عند صورة فيها شخص تخلصت من رقمه. يدق قلبك دقة غريبة، وتفكر: لو كان شيء مختلف. ثم تغلق الشاشة وتشعر أن الغرفة صارت أوسع مما ينبغي.","# ما يجري في الداخل","نهاية السنة تجعلنا نلخص ونحاسب، فتعود الأشياء غير المكتملة لتطلب موقعًا في الحساب. والذاكرة تنتقي الجميل لأنها في الليل ألين. لا بأس أن تزور هذه الأماكن، لكن لا تسلّم لها قرارات الغد. دوّن ما اشتقت إليه بالتحديد، وستجد أنه غالبًا شعور يمكن أن يُصنع من جديد."],"b-sayno":["# مشهد يتكرر","يطلب منك خدمة وأنت متعب. تقول: طبعًا، دون تفكير. وفي الطريق تلاحظ أن صدرك ثقيل وأنك غاضب من نفسك أكثر مما أنت غاضب منه. ثم تفكر: لماذا لا أستطيع أن أقول لا؟ والجواب غالبًا لأنك خفت أن يظن أنك لا تحبه.","# لا تعني أنني لا أحبك","الرفض الدافئ لا يخرب العلاقة، بل يحميها، لأنه يجعل الطرف الآخر يثق بأن نعمك حقيقية. ولا تحتاج إلى تبرير طويل ولا إلى اعتذار مبالغ فيه. وإن كان رد الفعل غاضبًا في البداية، فذلك لا يعني أنك أخطأت، بل أن العلاقة تتعلم إيقاعًا جديدًا. ومن يحبك سيفهم مع الوقت."],"b-darkroom":["# مشهد قبل النوم","في الظلام يهمس لك بشيء لم يقله في وضح النهار: أنه كان خائفًا من أن تغادر. وتجيب أنت بشيء لا تقوله عادة. ثم يصمت الاثنان، ويتنفس كل منكما بصوت أخف. وفي الصباح تتبادلان نظرة قصيرة كأن شيئًا مُحي وبقي أثره.","# كيف نحفظ ما قيل","ما قيل في الظلمة ليس أقل صدقًا ولا أكثر، لكنه قيل بلا دروع. وأفضل ما تفعله أن تعامله باحترام: لا تذكّره به في خصام، ولا تتجاهله كأنه لم يكن. اذكره بلطف في النهار: كلامك الليلة الماضية بقي معي. فهذه الجملة تجعل الصدق عبورًا مأمونًا بين الليل والنهار."],"b-mystery":["# مشهد من علاقة غامضة","يجيب بنصف جملة، ويغيب بلا تفسير، ويعود بابتسامة تجعلك تنسى. تحاول أن تفهم ما يخفيه، فتجمع الإشارات كمن يركب قطعًا ناقصة. وفي ليلة تتعب وتسأل نفسك: هل أحب شخصًا أم لغزًا؟","# متى ينقلب الجاذب إلى مرهق","الغموض يجذب لأن العقل يحب المطاردة. لكن الحب يحتاج في النهاية إلى أن تعرف شيئًا ثابتًا عن الآخر: ماذا يريد؟ وما الذي يخشاه؟ وإن كان يمنحك الفتات دون أن يقترب، فربما الغموض ستار لقلق من القرب. ولا حرج أن تطلب قدرًا من الوضوح وتراقب كيف يتصرف، فحاجتك للفهم ليست ضعفًا."],"b-habit":["# مشهد من أسبوع بلا رسائل","اعتدت أن تجد رسالته في الصباح، فاستيقظت أمس ولم تجدها. أمسكت الهاتف مرتين دون سبب، ثم وضعته. وفي ساعة الغداء، لاحظت أنك تجلس إلى المقعد نفسه لتنتظر رنينًا لا يأتي. تساءلت: أهذا حب أم أنني اعتدت صوته فقط؟","# كيف تميّز بينهما","الاعتياد يشتاق إلى الروتين، والحب يشتاق إلى الشخص نفسه بكل ما فيه، حتى عيوبه. اسأل نفسك: هل أفتقد حديثه الخاص أم أفتقد وجود أحد يحدثني؟ وهل أفرح بتفاصيله أم بالطمأنينة التي يمنحها؟ ولا يلغي الاعتياد وجود الحب، لكنه يخلط الألوان، وتحتاج وقتًا بلا روتين لترى كل لون على حدة."],"b-touchnotwords":["# مشهد من مساء ثقيل","عدت من يوم مرهق، وسألك: ما بك؟ لم تجد كلمات. جلست بجانبك ولم يضغط عليك، ثم وضع يده على كتفك. بعد دقيقة شعرت أن الجدار الذي كان في صدرك ارتخى قليلًا، ودون أن تتكلم، شعرت أنك أخف.","# لماذا ينفع الصمت الدافئ","حين يتعب الإنسان، يصير الكلام عبئًا إضافيًا: يحتاج أن يرتب ويشرح ويبرر. أما القرب الهادئ فيخبره أنه ليس وحده دون أن يطلب منه شيئًا. إن كنت أنت من يحتاج، فقل ذلك لمن تثق به. وإن كنت أنت من يقدم، فاسأل فقط: هل تريد أن أبقى؟ ثم أصغِ لجسده قبل جوابه."],"b-firstlaugh":["# مشهد من مقهى","تجلس مع صديق قديم يحكي عن موقف سخيف حدث له، فتضحك من صدرك، ضحكة حقيقية خرجت قبل أن تسمح لها. تتوقف فجأة، وتنظر حولك كأن أحدًا سيحاسبك. ثم تدرك أن صدرك أخف قليلًا، وأن الدنيا لم تنهَر لأنك ضحكت.","# عن الذنب والتعافي","كثيرون يشعرون بذنب غريب حين يفرحون بعد فراق، كأن الحزن مقياس الوفاء. لكن الحزن ليس شرطًا للحب، والضحكة ليست خيانة له. هي إشارة إلى أن النفس بدأت تلتقط أنفاسها. وقد يعود الحزن بعدها، وهذا عادي. ولا تقارن سرعتك بسرعة غيرك، فلكل قلب إيقاع. وإن طال الحزن وأثر في حياتك، فلا تتردد في طلب مختص."],"b-unsent":["# مشهد قد يخصك","كتبتها بعد منتصف الليل، ثم قرأتها فوجدتها أصدق من كل ما قلته له في سنة. تركتها في المسودة. وفي كل مرة تفتح فيها الهاتف تمر عليها عينك، كأنها نافذة صغيرة مضاءة في بيت مغلق.","# ما تفعله الرسائل غير المرسلة","الكتابة تخرج ما يثقل الصدر، حتى حين لا يصل لأحد. وبعض الرسائل كُتبت لتفهم نفسك، لا ليقرأها هو. ويمكنك أن تقرر كل مرة: هل أرسلها؟ هل أحتفظ بها؟ هل أحرقها بطقس صغير؟ وكل خيار مشروع، ما دمت تفعله بعد هدوء وليس تحت وهج الألم. وإن بقي الأمر يؤرق نومك، فحديث مع مختص قد يخفف عنك."],"b-pull":["# مشهد من لقاء قصير","تقف في طابور عادي وتسمع صوتًا خلفك يضحك، فتلتفت دون سبب. لا تعرف اسمه ولا تفاصيله، لكن شيئًا في نبرة الضحك جعل كتفيك ينزلان قليلًا. ثم تقول لنفسك إنك تتخيل، وتعود إلى الأمام وفي صدرك فضول صغير لا يهدأ.","# كيف قد تفهمه دون أن تحبسه","الجذب لا يحتاج إلى تفسير كي يكون حقيقيًا، لكنه لا يحتاج أيضًا إلى أن يصير قصة كاملة منذ اللحظة الأولى. تتبعه بفضول لطيف: ما الذي يوقظه فيك؟ هل هو الصوت أم الحضور أم شيء يشبه ذكرى؟ وراقب كيف يتغير الإحساس حين تعرف الشخص أكثر، فهذا ما يفرق بين شرارة تمر وجذب يتحول إلى قرب."],"b-intim":["# مشهد من لغة بلا كلمات","تقترب منه في آخر اليوم، فيرفع يده ثم يتردد، وأنت ترى التردد ولا تفهمه. هل هو تعب؟ هل هو خجل؟ هل ضايقته؟ كلاكما يترجم الصمت بطريقته، وكلاكما يخاف أن يسأل. فيمر المساء بلطف ظاهر وبسؤال معلق.","# ما قد يخفف الحيرة","القرب الحميم يحتاج لغة هادئة خارج لحظته: وقت تتحدثان فيه عن ما يريحكما وما يرهقكما دون ضغط. جملة بسيطة مثل: أحب أن أعرف ما يجعلك مرتاحًا، قد تفتح بابًا أوسع من سنوات من التخمين. ولا بأس أن يكون الحديث محرجًا في البداية، فالإحراج يخف مع الصدق. وإن ظهرت صعوبات متكررة، فاستشارة مختص في العلاقات أو طبيب قد تفيد."],"b-fert":["# مشهد من أيام خفيفة","تستيقظين فتجدين نفسك تحبين ما ترين في المرآة، وتمشين بخطوة أسرع دون قصد. تقبلين دعوة كنت سترفضينها قبل أسبوع، وتضحكين أكثر من المعتاد. ثم تتساءلين: ما الذي تغير؟ ولا تجدين جوابًا غير أن جسدك يبدو أخف.","# كيف تستثمرين هذه الأيام بلطف","يحكي كثير من النساء عن ارتفاع الحيوية والرغبة في الناس في بعض أيام الدورة، لكن الأجسام تختلف، ولا يتشابه شهر مع آخر. لاحظي إيقاعك أنت بتدوين بسيط لعدة أشهر، فهذا أصدق من أي قاعدة عامة. وإن كنتِ تخططين لحمل أو تحاولين تجنبه، فالمعتمد هو استشارة الطبيب لا الاعتماد على الإحساس وحده."],"b-unsaid":["# مشهد من آخر الليل","تغلق الأنوار وتتمدد، فيهدأ البيت، ويقوم شيء في صدرك كأنه كان ينتظر هذا الصمت. تتذكر ضحكة، وتتذكر جملة قيلت في مكان ما، وتشعر أن المسافة بينكما أقصر من الغرفة التي أنت فيها. وفي الصباح تبدو الأشياء كلها أصغر.","# ما يخفف الليل","كتابة ما تشعر به قبل النوم في سطرين تخرج جزءًا منه من رأسك. وتعوّد أن تقول لنفسك: هذا شوق الليل، وسأنظر فيه صباحًا. فالصباح يعيد الأشياء إلى حجمها، ويعطيك القدرة على أن تقرر هل ما شعرت به يستحق رسالة أو خطوة أو مجرد دفء يمر."],"b-period":["# مشهد من أيام ثقيلة","تنتبهين فجأة إلى أنك أجبت زميلة بنبرة حادة، وتشعرين بالأسف في اللحظة نفسها. وفي المساء تبكين لسبب صغير ثم تضحكين من نفسك. تعرفين أن جسدك يمر بأيام قبل الدورة، ومع ذلك لا يسهل أن تفرقي بين ما تشعرين به وما يقوله الجسد.","# كيف تعتنين بنفسك","قللي الالتزامات إن استطعتِ، ونامي كفايتك، واكتبي ما يضايقك ثم أجلي الحكم عليه إلى ما بعد الدورة بأيام. وإن اشتدت الأعراض إلى حد يعطل حياتك: حزن عميق أو غضب شديد أو ألم لا يحتمل، فاستشيري طبيبة، فهناك علاجات تخفف كثيرًا. والتعب في هذه الأيام ليس ضعفًا ولا مزاجًا يُلام عليه."],"b-karma":["# مشهد من علاقة تعلّمك","تمر بين كل نقاش ونقاش بفترة هدوء قصيرة، ثم يعود الخلاف بالشكل نفسه. وفي كل مرة تخرج منه وقد عرفت عن نفسك شيئًا جديدًا: أنك تخاف من الهجر، أو تتحمل أكثر من اللازم، أو تحتاج إلى حدود لم تضعها. وتسأل: هل هذه علاقة أم درس؟","# كيف تفكر فيها دون أن تحبس نفسك في اسم","التسمية بالكارمية تعطي معنى مريحًا، لكن السؤال العملي أهم: هل أنا أتغير للأفضل أم أستنزف؟ ضع لنفسك علامات ملموسة: نومك، صحتك، علاقاتك الأخرى، شعورك عن نفسك. إن رأيت أن الثمن يزيد، فمن حقك أن تتوقف أو تطلب دعمًا نفسيًا. المعنى الذي تأخذه من التجربة لا يلزمك بالبقاء فيها."],"b-bodymem":["# مشهد من رائحة","تمر بجانبك امرأة أو رجل يضع العطر نفسه، فيتوقف قلبك لحظة. لا تلتفت، لكن جسدك كله يتذكر: يد على كتف، وصوت في أذنك، ودفء مقعد قديم. تنهد وتكمل طريقك، وفي داخلك ثقل خفيف يشبه ما بعد الحلم.","# لماذا يتذكر الجسد","الحواس ترتبط بالذكريات ارتباطًا عميقًا، فتستحضر الرائحة والصوت واللمسة ما لا تستحضره الأفكار. وهذا لا يعني أن عليك العودة أو أن الحب ما زال حيًا، بل أن الذاكرة تعمل. دع اللحظة تمر دون أن تحاسب نفسك، وامنح جسدك تجارب جديدة تحمل عطورًا ووجوهًا جديدة، فهكذا تتسع الذاكرة."],"b-dream":["# مشهد من الصباح","تستيقظ وفي ذهنك صورة وجه لم تفكر فيه منذ سنوات. لم يكن الحلم دراما، بل مجرد جلسة هادئة بينكما. وطوال الصباح تشعر بشيء غريب، كأن شيئًا قديمًا مرّ على باب ولم يطرقه. تتساءل: ما الذي أراد أن يقوله لي هذا الحلم؟","# ما قد يكون وراءه","الأحلام مزيج من ذكريات وأحاسيس وبقايا اليوم، وقد يظهر فيها شخص بسبب أغنية سمعتها أو رائحة أو تعب. لا تحمّل الحلم رسالة خارقة ولا تتجاهل ما تشعر به أثناءه: هل كنت مرتاحًا أم حزينًا؟ فهذا يخبرك عن حاجتك الحالية أكثر مما يخبرك عن الشخص. ودوّنه إن شئت، وانظر هل يتكرر."],"b-cantstay":["# مشهد من علاقة تتأرجح","يقول لك إنه يريد أن يكون قريبًا، ثم يتأخر عن موعد دون اعتذار. يعد بحديث طويل ثم يرسل رسالة قصيرة. وأنت تقف في المنتصف: تحاول أن تفهم ثم تتعب من الفهم، وتقول لنفسك إنك ستنتظر قليلًا بعد.","# بين الحب والاستنزاف","الحب لمن لا يستطيع أن يبقى قد يكون صادقًا، لكنه يرهق إذا صرت أنت المسؤول عن سد المسافة وحدك. اسأل نفسك: ما الذي أستطيع أن أحتمله وما الذي لا أحتمله؟ وحدّد موعدًا لمراجعة العلاقة. وتذكر أن الصبر على من يريد أن يبقى ويتعلم يختلف عن الانتظار الأبدي لمن لا يعد بشيء."],"b-pastlover":["# مشهد من بحث صغير","تقول لنفسك إنك ستنظر نظرة واحدة، فتفتح الصورة، ثم الصورة التي بعدها. وبعد نصف ساعة تجد أنك تعرف شيئًا عن شخص لا يخصك، وتشعر بوخزة صغيرة لا تعرف لماذا سببتها. ثم تغلق الشاشة وتحاول أن تبدو طبيعيًا.","# ما تبحث عنه فعلًا","غالبًا لا تبحث عن المعلومة بل عن اطمئنان: هل أنا مختلف؟ هل ما بيننا أصدق؟ والمعلومات الإضافية لا تعطيك ذلك، بل تفتح أسئلة جديدة. حاول أن تسأل نفسك: ما الذي أريد أن أسمعه الآن؟ وقله لشريكك بطريقة مباشرة، فالاطمئنان الذي يأتي من الكلام أطول عمرًا من الاطمئنان الذي يأتي من التفتيش."],"b-shame":["# مشهد من حديث لا يحدث","في ليلة هادئة تفكر في أن تخبره بشيء تحبه أو تخافه، ثم تبتلع الجملة وتقول: لا بأس. تبتسم، ويقترب هو، وتبقى الجملة في صدرك. وبعد أسابيع تجد أن ما بينكما أصبح مهذبًا أكثر من اللازم.","# كيف تقترب من الكلام","ابدأ بلغة بسيطة ومحترمة بعيدة عن التفاصيل المحرجة: أحب أن نتحدث عما يريحنا معًا. وتذكر أن الرغبة جزء طبيعي من الإنسان لا يستدعي الخجل، لكن الحدود والرضا والراحة شروط لا غنى عنها. وإن كان الخجل ثقيلًا جدًا ويمنعك من العلاقة، فمختص نفسي أو معالج متخصص يمكن أن يعطيك مساحة آمنة."],"b-pushpull":["# مشهد من أسبوع متقلب","يوم الأحد يرسل لك رسالة طويلة يقول فيها كم هو سعيد بك. يوم الثلاثاء يختفي. يوم الخميس يعود بنكتة كأن شيئًا لم يكن. وتقف أنت أمام الهاتف تسأل: أي نسخة هي الحقيقية؟ ثم تقرر أن تتصرف كأن شيئًا لم يحدث، وتحمل في داخلك دفتر حسابات صغير.","# كيف تحمي نفسك","لا يمكنك أن تغير إيقاعه، لكن يمكنك أن تحدد ما تستطيع أن تتحمله: ما عدد المرات التي أقبل فيها أن يختفي؟ وماذا أحتاج لأطمئن؟ قل له ذلك بلغة هادئة، وراقب كيف يتصرف. فإن تغيّر، فهذا بداية. وإن بقي الإيقاع نفسه، فالقرار قرارك: أن تبقى بشروطك أو تمضي. ولا تنتظر منه أن يفهمك قبل أن تفهم أنت نفسك."],"b-cycleup":["# مشهد من صباح جديد","تنتبهين إلى أن الدرج لم يعد ثقيلًا، وأن الصوت في رأسك صار ألطف. تلبسين شيئًا كنتِ تؤجلينه وتعجبك صورتك. وفي الطريق تلاحظين أنك تبتسمين للناس أكثر، وأنك تريدين أن تفعلي شيئًا، أي شيء. فتشعرين أن شيئًا ما عاد إلى مكانه.","# كيف تستفيدين دون ضغط","استعملي هذه الأيام لما يحتاج طاقة: ترتيب أو بدء مشروع أو لقاء صديقات أو رياضة لطيفة. لكن لا تحمّلي نفسك فوق طاقتك، فالجسد يستمتع بالخفة ويحتاج الراحة. ودوّني ما تشعرين به عبر الأشهر لتعرفي إيقاعك. وإن لاحظتِ تغيرات كبيرة غير معتادة في الدورة أو الشعور، فاستشيري طبيبة."],"b-secret":["# مشهد من لقاء مخفي","تغادر البيت بحجة عادية، ويتسارع قلبك في الطريق. وفي المكان الذي تلتقيان فيه، يشعر كل شيء أكثر حدة: النظرة، والضحكة، والوقت الذي يمر أسرع. ثم تعود وحدك، ويثقل الصمت، وتفكر: لماذا لا أستطيع أن أحكي هذا لأحد؟","# حين يصير السر عبئًا","السر يعطي إحساسًا بالتميز، لكنه يحرم من الدعم. ولا أحد يستطيع أن يحمل علاقة كاملة وحده دون أن يتعب. فكّر في ثمن الإخفاء وفي مدته، وفي ما سيحدث إن انكشف السر. وإن كان ما تعيشه يؤذي طرفًا ثالثًا أو يهدد أمانك، فاسأل نفسك بصدق هل تريده أن يستمر، واستعن بشخص تثق به أو مختص."],"b-unavail":["# مشهد من اشتياق مستحيل","يبتسم لك في مجلس ثم ينسحب إلى حياته، وتبقى ابتسامته مثل رائحة عطر ثقيل في الغرفة. تفكر فيه أكثر مما تفكر في من يهتم بك فعلًا، وتقول لنفسك إنه مجرد فضول، ثم تفتح الصورة مرة أخرى.","# ما قد يقوله هذا الشوق عنك","الاشتهاء لمن لا يتاح يعطي المخيلة مساحة بلا حدود، فتزين الصورة. وربما يوقظ فيك حاجة قديمة إلى أن تُختار. اسأل نفسك: ما الذي يمنحه لي هذا الشخص في خيالي ولا أجده في الواقع؟ ثم انظر هل يمكن أن تجده في مكان آخر أو داخل نفسك. وإذا شعرت أن الأمر يستنزفك، فخذ مسافة وانشغل بما يغذيك."],"b-trust":["# مشهد من بعد الاعتذار","قال إنه آسف، وقلت إنك سامحته، وبدا كل شيء مرتبًا. ثم في مساء عادي تأخر عشر دقائق عن الرد، فتحرك في صدرك حجر قديم. تعرف أنك لا تريد أن تتهمه، لكن جسدك قرأ التأخير بنبرة لا تحبها، وتجد نفسك تراقب كل تفصيل.","# ما قد يبني الثقة من جديد","الثقة تعود بتكرار صغير موثوق: أن يقول ما سيفعله ويفعله، وأن يخبرك بما يحدث قبل أن تسأل، وأن يتحمل غضبك بلا دفاع. وأنت أيضًا تحتاج أن تقول ما يخيفك بدل أن تتحول إلى مراقب. وإن مرت الأشهر ولم يهدأ الصوت الصغير، فهذه معلومة تستحق الاحترام. وفي الجروح الكبيرة، قد يساعدكما معالج أزواج."],"b-wait":["# مشهد من انتظار طويل","تمر عليك أيام تتحدثان فيها عن كل شيء عدا ما يؤرقكما: هل سيأتي ما تنتظران؟ يضحك أحدكما ليخفف التوتر، ويصمت الآخر. وفي الليل يلتفت كل منكما إلى جانبه من السرير ويتظاهر بالنوم، كأن الصمت اتفاق غير معلن.","# كيف يخف الحمل","قولا الجملة الصعبة بصوت منخفض: أنا خائف وأنا معك. فالمشاركة تخفف الوحدة التي يصنعها الانتظار. وانتبها لجسديكما: النوم، والأكل، والخروج، فالانتظار يستهلك الطاقة. وخصصا وقتًا في الأسبوع لا يُذكر فيه الموضوع. وإن طال الانتظار أو ثقل، فاطلبا دعمًا من أصدقاء أو مختص، فلا أحد يستحق أن يحمل هذا وحده."],"a-synastry-karmic-soulmate":["# مشهد من لقاء أول","تجلس إلى جانبه في اجتماع صغير، وتلاحظ أنك تعرف كيف سيقول جملته قبل أن يقولها، وأن ضحكته تشبه صوتًا يخطر لك من قبل. تقول لنفسك إنه تأثير التعب، لكن شعورًا خفيفًا يبقى: كأنك رأيت هذا المشهد في مكان ما.","# ما قد يفسّر هذه الألفة","قد يكون وراءها تشابه في طريقة الكلام أو الجلوس أو ما يذكرك بشخص أحببته، أو صدفة في توقيت لقاء يجعل قلبك مفتوحًا. وبعضهم يفسرها بفكرة اللقاء القديم، وهو معنى جميل لمن يحبه. لكن الألفة وحدها لا تثبت أن العلاقة مناسبة، فاتركها تقودك إلى أن تتعرف عليه بصبر: كيف يعامل الناس؟ وكيف يتصرف في الخلاف؟ وما شعورك بعد أسابيع؟"],"b-moon":["# مشهد من مساء هذا اليوم","تعود إلى البيت متعبًا قليلًا، وتجد نفسك تفتح محادثة ثم تغلقها، أو تنظر إلى شخص أطول مما ينبغي. لا شيء كبير حدث، لكن المزاج مال إلى جهة ما. وهذا بالضبط ما يلوّنه القمر: ميلًا هادئًا لا قرارًا.","# كيف تستعمل هذا الميل","اترك الرغبة تخبرك بما تحتاجه دون أن تحاسبها. إن كانت تطلب قربًا فاختر قربًا يريحك، وإن طلبت هدوءًا فامنحها إياه. وإن جاءتك فكرة جريئة، فأجّلها ساعة، ثم انظر هل ما زالت تعجبك."],"a-moon-cycle":["# مشهد من شهر كامل","في الأسبوع الأول من الدورة القمرية تبدأ بأشياء صغيرة وتشعر بحماس خفيف. في منتصفها تصير الأمور أوضح وأعلى صوتًا، وتجد من حولك أكثر انفعالًا أو أكثر دفئًا. ثم في الأيام الأخيرة يميل كل شيء إلى الهدوء، وتحتاج أن تسحب يدك قليلًا من الزحام. وإذا دوّنت ما تشعر به كل يوم لثلاثة أشهر، فقد ترى نمطًا يخصك أنت.","# كيف تستفيد منها دون أن تقيد نفسك","اعتبر القمر مرآة للإيقاع لا قائدًا له. ابدأ ما تريد بدؤه حين تشعر بالحماس، وأنهِ ما يحتاج إنهاءً حين تميل إلى الهدوء. ولا تجعل الطور سببًا في قرار كبير، فالقرارات تحتاج معطيات واقعية. وإن لاحظت أن مزاجك يتغير بحدة تعطل حياتك، فاستشر مختصًا ولا تكتف بالتفسير الفلكي."]};
  function longer(id, more) { var add = LONGX[id]; if (!add) return more; var m = (more || []).slice(), k = -1, i; for (i = m.length - 1; i >= 0; i--) { if (/^# /.test(m[i])) { k = i; break; } } if (k < 0) return m.concat(add); return m.slice(0, k).concat(add, m.slice(k)); }
  function boldList(all) {
    var ids = KARMIC.concat(BOND, LOVE), out = [];
    out.push(boldMoon());
    BOLDNEW.concat(BOLDNEW2, BOLDNEW3, BOLDNEW4).forEach(function (x) { out.push({ id: x.id, tag: x.tag, title: x.title, lead: x.lead, more: longer(x.id, x.more), cover: 'assets/images/daily/' + x.img + '.jpg' }); });
    var vir = { id: VIRAL.id, tag: VIRAL.tag, title: VIRAL.title, lead: VIRAL.lead, more: VIRAL.more, cover: 'assets/images/daily/' + VIRAL.img + '.jpg' };
    out.push(vir);
    var grp = function (s) { return KARMIC.indexOf(s) > -1 ? 'علاقات كرمية' : BOND.indexOf(s) > -1 ? 'الانجذاب والقرب' : 'الحب والعلاقات'; };
    var seen = {}; cards.forEach(function (c) { seen[c.id] = 1; });
    ids.forEach(function (sl) { var a = byslug(sl), x = ARTX[sl]; if (a && x) out.push({ id: 'a-' + sl, tag: grp(sl), title: x[0], lead: x[1], more: longer('a-' + sl, x[2].concat(EXTRA[sl] || [])), cover: a.coverImage, slug: sl }); });
    if (all) return out;
    var rest = out.slice(1), st = (vday() * 5) % rest.length, pick = [];
    for (var q = 0; q < 17; q++) pick.push(rest[(st + q) % rest.length]);
    return [out[0]].concat(pick);
  }
  function chipsRow(ts) {
    if (document.documentElement.hasAttribute('data-aq-home-stable')) return;
    if (document.getElementById('dfx-chips')) return;
    var IC = {
      sky: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>',
      fc: '<path d="M12 3l2.1 5.2 5.4.4-4.1 3.5 1.3 5.3L12 14.5 7.3 17.4l1.3-5.3L4.5 8.6l5.4-.4z"/>',
      tr: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20c.6-3.8 3.4-6 7-6s6.4 2.2 7 6"/>' };
    var L = [['#sky', 'sky', 'تأثير السماء عليك'], ['/?forecast=today#signs', 'fc', 'توقعات البرج'], ['/signs/', 'tr', 'صفات الأبراج']];
    var d = document.createElement('div'); d.id = 'dfx-chips'; d.className = 'aqhc-categories';
    d.innerHTML = L.map(function (x) { return '<a class="aqhc-category" href="' + x[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[x[1]] + '</svg><span>' + x[2] + '</span></a>'; }).join('');
    ts.parentNode.insertBefore(d, ts);
  }
  /* v55 text library: variants (index 0 of every pick is the original text, which stays untouched) */
  var MO2 = [
    ['تستيقظ على رغبة في أن تتحرك قبل أن تفهم السبب، وكأن في صدرك شرارة تنتظر إذنًا.', 'اليوم تسبق مشاعرك كلماتك، فيخرج ما في قلبك مباشرة بلا زخرفة.'],
    ['يميل مزاجك إلى البطء والدفء، وتحتاج أن تلمس شيئًا ثابتًا: وجبة جيدة أو مكانًا مألوفًا.', 'تتمسك اليوم بما يمنحك الأمان، وتضيق بأي استعجال يُقحمه عليك أحد.'],
    ['يتقافز ذهنك بين فكرتين وثلاث، ويصير الحديث مع شخص مناسب أفضل دواء لك.', 'تشعر بحاجة إلى أن تقول وأن تسمع، وقد تغيّر رأيك مرتين قبل الظهر دون أن يكون ذلك ضعفًا.'],
    ['يرق قلبك للتفاصيل الصغيرة: نبرة صوت، أو رائحة بيت قديم، أو جملة سمعتها في صغرك.', 'تحتاج اليوم إلى أن تشعر بأنك في مكان آمن، ويثقل عليك أي جو بارد أو متعالٍ.'],
    ['يميل قلبك إلى الدفء والظهور، وتريد أن يُرى جهدك لا أن يُمرّ عليه مرور الكرام.', 'تشعر بحاجة إلى التقدير، وكلمة صادقة من شخص تحترمه ترفع يومك كله.'],
    ['يلتفت عقلك إلى ما ينقص ويحتاج إصلاحًا، فتصير التفاصيل ملعبك وعبئك معًا.', 'تجد راحتك في ترتيب صغير: درج، أو ورقة، أو قائمة مهام تخفف عنك الضجيج الداخلي.'],
    ['تبحث عن انسجام حولك، ويزعجك أن يكون في الجو توتر لم يُسمَّ بعد.', 'يميل مزاجك إلى اللطف والموازنة، وقد يتعبك قرار يرضي الجميع.'],
    ['يعمق شعورك اليوم، فتلتقط ما وراء الكلام وتقرأ الصمت أكثر مما تقرأ الجمل.', 'تحس بشدة في مشاعرك لا تعرف أين تضعها، وتفضّل ألا تشرح كل شيء لكل أحد.'],
    ['يتسع صدرك لفكرة جديدة أو رحلة قريبة، وتضيق بالأماكن التي تشعرك بالحبس.', 'يميل مزاجك إلى التفاؤل والصراحة، وقد تقول ما في نفسك أسرع مما ينبغي.'],
    ['تميل اليوم إلى الجدية والمسؤولية، وقد تنسى أن تسأل نفسك: وماذا أحتاج أنا؟', 'يغلب على مزاجك الانضباط، ويصعب عليك أن تُظهر ضعفك حتى لمن يحبك.'],
    ['تشعر برغبة في مسافة ورحابة، وفي أن تفعل الأمر على طريقتك لا على طريقة المعتاد.', 'يشدّك الفضول إلى الفكرة الغريبة والشخص المختلف، وتنفر من كل ما يشبه القوالب.'],
    ['تتسع حساسيتك فتمتص مزاج من حولك، ويصعب أن تعرف أي مشاعر هي لك وأيها لغيرك.', 'يحن قلبك اليوم إلى الصمت والموسيقى والأحلام، وتحتاج مساحة تذوب فيها الحدود قليلًا.']];
  var HS2 = [
    ['يتركز الشعور على نفسك: كيف تبدو وكيف تدخل الأماكن، فاهتم بما يعيد إليك ثقتك.', 'تحس اليوم أنك في الواجهة، وأن ما تشعر به يظهر على وجهك قبل أن تقوله.'],
    ['يلتفت قلبك إلى الأمان المادي، فراجع ما تملكه وما تنفقه بهدوء.', 'تسأل نفسك اليوم عن قيمتك، وكيف ينعكس ذلك على ما تقبله من أجر ومن معاملة.'],
    ['تكثر الرسائل والمحادثات القصيرة، وتحتاج أن تختار كلماتك قبل إرسالها.', 'يشتد فضولك بما حولك: الجيران، والأخبار، وأخ أو أخت قد يطلبان منك وقتًا.'],
    ['ينجذب الشعور إلى البيت والأصل، وقد تتذكر شخصًا من عائلتك أو مكانًا نشأت فيه.', 'يطلب منك اليوم ركنًا هادئًا في البيت، وأحاديث الأسرة تحمل أكثر مما تبدو عليه.'],
    ['يميل القلب إلى المتعة والإبداع، فاترك لنفسك وقتًا للعب أو لما تحب بلا غاية.', 'تظهر اليوم رغبة في الحب والمرح، ومن يبادلك الدفء يلفت انتباهك أكثر من المعتاد.'],
    ['يهتم عقلك بروتينك وصحتك، ويفرحك أن ترى شيئًا من الفوضى يتحول إلى نظام.', 'يتجه الانتباه إلى العمل اليومي وإلى جسدك، فاسمع تعبه قبل أن يرفع صوته.'],
    ['يتركز الحديث حول الشريك والعلاقات الثنائية، وتشعر بما يُقال وما لا يُقال بينكما.', 'تحتاج اليوم إلى حوار صريح مع شخص قريب، فالأمور المؤجلة تطلب اسمًا.'],
    ['يفتح القمر باب العمق: ما تخفيه، وما تشاركه مع غيرك، وما تخاف أن تفقده.', 'تشعر بأن مشاعرك أعمق من أن تُحكى، وقد يظهر موضوع مالي مشترك أو حاجة إلى ثقة أكبر.'],
    ['يتسع الأفق: فكرة بعيدة، أو دراسة، أو رحلة تحلم بها تعود إلى ذهنك.', 'تبحث عن معنى أكبر لما تعيشه، وقد يلهمك كتاب أو حديث مع شخص من خلفية مختلفة.'],
    ['يتجه الانتباه إلى عملك وسمعتك، وتشعر بأن هناك من يراقب ما تفعله.', 'تحس بثقل المسؤولية في العمل، ويفيدك أن ترتب أولوياتك قبل أن تبدأ.'],
    ['يلمع في ذهنك وجه صديق أو حلم مشترك، وقد تصلك دعوة أو فكرة من جماعة تنتمي إليها.', 'يسأل قلبك: من هم أهلي الحقيقيون؟ وما الذي أريده فعلًا للمستقبل؟'],
    ['يميل القلب إلى الانسحاب والصمت، وتحتاج ساعة تخلو فيها بنفسك دون شاشة.', 'تطفو اليوم مشاعر لم تأخذ وقتها، فامنحها صفحة في دفتر بدل أن تحبسها.']];
  var ADV2 = [
    ['خذ نفسًا قبل أن تقول نعم أو لا.', 'حرّك جسدك بمشي أو رياضة قصيرة قبل أن تواجه أحدًا.'],
    ['اصنع لنفسك طعامًا بسيطًا تحبه، وكن بطيئًا مع نفسك.', 'لا تقرر أمرًا ماليًا كبيرًا وأنت متعب.'],
    ['اكتب فكرتين على ورقة بدل أن تحتفظ بهما في رأسك.', 'اتصل بصديق يضحكك، فالحديث دواؤك اليوم.'],
    ['كن لطيفًا مع نفسك قبل أن ترعى غيرك.', 'اتصل بمن تشتاق إليه من أهلك بدل أن تؤجل.'],
    ['امدح شخصًا بصدق، وسيعود إليك دفء.', 'اطلب ما تريد دون أن تنتظر أن يخمّنه الناس.'],
    ['رتّب شيئًا واحدًا صغيرًا ثم توقف، فلا حاجة إلى ترتيب العالم.', 'كفّ عن لوم نفسك على تفصيلة لم تكتمل.'],
    ['قل ما تريد بصيغة لطيفة، ولا تبتلع الجملة.', 'اختر قرارًا صغيرًا واحسمه اليوم.'],
    ['تحدث عن مشاعرك مع شخص تثق به بدل أن تعيدها في رأسك.', 'لا تختبر أحدًا، اسأله.'],
    ['اخرج للهواء، وازرع في نفسك فكرة جديدة.', 'تأكد أن وعدك اليوم يتسع له وقتك.'],
    ['خذ استراحة من الواجبات واسأل: ماذا أحتاج أنا؟', 'اطلب مساعدة في أمر واحد.'],
    ['اترك لنفسك ساعة بلا التزامات.', 'شارك فكرتك الغريبة مع من يقدّرها.'],
    ['نم باكرًا واشرب الماء، وتجنب ما يرهق حواسك.', 'اسمع موسيقى تهدّئك وامنح أحلامك وقتها.']];
  var AF = { 0: ['اقتران القمر مع {p} يضخّم شعورك في {d}، فاحذر أن تظنه الحقيقة كلها.', 'يلتقي القمر مع {p} في السماء، فيمتزج مزاجك بباب {d} حتى يصعب الفصل بينهما.', 'في اقتران القمر مع {p} يعلو صوت {d} داخلك أكثر من العادة، فاسمعه دون أن تطيعه فورًا.'],
    60: ['تسديس القمر مع {p} يفتح بابًا صغيرًا في {d}، ويكفيه أن تخطو نحوه.', 'بين القمر و{p} تسديس لطيف، فتجد في {d} فرصة تحتاج مبادرة صغيرة لا أكثر.', 'يتناغم مزاجك مع {p} في تسديس هادئ، فيسهل عليك أن تتحرك في شأن {d}.'],
    120: ['تثليث القمر مع {p} يجعل {d} تنساب بلا جهد، فاستثمر هذه السهولة.', 'ينسجم القمر مع {p} في تثليث دافئ، فيتفق ما تشعر به مع ما تريده في {d}.', 'في تثليث القمر و{p} راحة تخص {d}، وهي لحظة مناسبة لإنجاز ما كان ثقيلًا.'],
    90: ['تربيع القمر مع {p} يشدّ على {d}، فتشعر بضغط يطلب منك وعيًا لا مواجهة.', 'بين القمر و{p} تربيع يوقظ توترًا في {d}، فخفّف السرعة وانتبه لما تقوله.', 'يضع التربيع بين القمر و{p} حجرًا في طريق {d}، وهو دعوة لأن تنظر بصدق إلى ما يزعجك.'],
    180: ['مقابلة القمر مع {p} تجعلك ترى طرفين في {d}، فلا تتعجل اختيار أحدهما.', 'في مقابلة القمر و{p} تشعر بشدّ بين ما تحتاجه وما يُطلب منك في {d}.', 'تقابل القمر مع {p} يكشف لك في {d} ما كنت تتجاهله، فانظر إليه بهدوء.'] };
  var PDM = { sun: ['هويتك وما تريد إثباته', 'حضورك وثقتك بنفسك', 'ما تعدّه مهمًا في حياتك'], mercury: ['الكلام والرسائل', 'طريقة تفكيرك وتقديرك للأمور', 'قراراتك الصغيرة اليومية'], venus: ['الحب والقرب', 'ذوقك وما تقدّره', 'ما تحتاجه من اللطف في علاقاتك'], mars: ['دافعك وحدّتك', 'رغبتك في الفعل', 'طاقتك وصبرك'], jupiter: ['ثقتك وتفاؤلك', 'الفرص والتوسع', 'ما تريد أن تنميه في حياتك'], saturn: ['المسؤولية والالتزام', 'الحدود التي تحتاجها', 'الجدية والتعب'] };
  /* v60: aspect templates with varied openings, more domain phrases */
  var AF2 = { 0: ['يقف {p} عند القمر في نقطة واحدة، فيعلو شأن {d} على غيره من أمورك.', 'ما تشعر به اليوم ممزوج بـ{p} حتى لا تفرق بينهما، وأوضح ما يظهر ذلك في {d}.', 'يبدو أمر {d} أكبر من حجمه اليوم لأن {p} ملاصق للقمر، فأمهل نفسك قبل أن تحكم.', 'قد تلتبس عليك مشاعرك مع {p} في أمر {d}، فاسأل نفسك أيّ الصوتين صوتك.', 'يقترب {d} من جلدك اليوم لأن القمر ملتصق بـ{p}.', 'يعلو في داخلك ما يخص {d}، فالقمر و{p} معًا في موضع واحد.'],
    60: ['فرصة صغيرة تلوح في {d}، والقمر و{p} يتبادلان إيماءة ودّ.', 'لا يحتاج {d} اليوم إلى جهد كبير، يكفي أن تمدّ يدك قليلًا نحو {p}.', 'يعين {p} مزاجك على أن يتحرك برفق في {d}، فلا تهمل هذه الإشارة.', 'قد يأتيك في {d} ما لم تطلبه بإلحاح، لأن القمر و{p} على وفاق خفيف.', 'تنفتح نافذة في {d} إن بادرت إليها، وتُغلق بهدوء إن تجاهلتها.', 'ثمة تعاون هادئ بين مزاجك و{p}، يظهر أكثر في {d}.'],
    120: ['ينساب {d} اليوم كما لو كان الطريق مفروشًا، فالقمر و{p} على وفاق عميق.', 'تأتيك الأمور في {d} بلا مقاومة، فاغتنم هذا الصفاء.', 'ما كان عسيرًا في {d} يخفّ اليوم، ويدعمك {p} بصمت.', 'قلبك وعقلك على اتفاق في {d}، وهذا نادر فلا تضيّعه.', 'يتسع صدرك لما يخص {d}، وكأن {p} يفتح لك نافذة على هواء نقي.', 'تجد في {d} سندًا لم تطلبه، فتقبله بامتنان.'],
    90: ['يشدّ {p} حبل مزاجك في {d}، فيظهر في صدرك ما يشبه الاحتكاك.', 'قد يتعثر أمر {d} اليوم لأن القمر و{p} يتجاذبان من جهتين مختلفتين.', 'تحس بشيء يضغط في {d}، ولا يحتاج إلى معركة بل إلى صبر وتروّ.', 'لا تحاول حسم {d} وأنت متوتر، فالتوتر مع {p} يضخّم ما يراه العقل.', 'قد يستفزّك موقف صغير في {d}، فكن لطيفًا مع ردّ فعلك الأول.', 'بين ما تشعر به وما يفرضه {p} مسافة اليوم، وستجدها بوضوح في {d}.'],
    180: ['تقف بين ضفتين في {d}: ما يطلبه قلبك وما يطلبه {p}، ولا يلزم أن تختار الآن.', 'قد يظهر في {d} شخص أو موقف يعكس لك ما تتجنب رؤيته.', 'يتأرجح مزاجك بين القمر و{p}، وأشد ما يظهر ذلك في {d}.', 'في {d} ترى وجهين لأمر واحد، فتمهل قبل أن تنحاز.', 'قد تشعر بأن أحدًا يجذبك إلى جهة بينما تريد جهة أخرى في {d}.', 'يبدو لك {d} مرآة اليوم، ويدعوك {p} إلى أن تنظر فيها بهدوء.'] };
  for (var af in AF2) AF[af] = AF[af].concat(AF2[af]);
  PDM.sun = PDM.sun.concat(['رغبتك في أن يُعترف بك', 'إحساسك بقيمتك الخاصة', 'ما تريد أن تبدأه من نفسك']);
  PDM.mercury = PDM.mercury.concat(['ما تقوله وما تؤجل قوله', 'طريقة فهمك لما يقوله الناس', 'أفكارك التي لا تهدأ']);
  PDM.venus = PDM.venus.concat(['حاجتك إلى الود والاهتمام', 'ما يجعلك تشعر بالجمال', 'صدق مشاعرك في القرب']);
  PDM.mars = PDM.mars.concat(['اندفاعك وردود فعلك السريعة', 'ما تريد أن تفعله فورًا', 'غضبك الصامت وحماستك']);
  PDM.jupiter = PDM.jupiter.concat(['رجاؤك بما هو أفضل', 'ما تؤمن أنه يستحق المحاولة', 'سخاؤك مع نفسك ومع غيرك']);
  PDM.saturn = PDM.saturn.concat(['ما تحمله على كتفيك', 'صبرك على ما يتأخر', 'إحساسك بما يجب وما لا يجب']);
  /* v61: more bold articles (BOLDNEW3) */
  var BOLDNEW3 = [
    { id: 'b-unsent', tag: 'ما لا يُقال', title: 'الرسالة التي كتبتها ولم ترسلها', lead: 'في هاتفك رسالة طويلة لا يعرف أحد بوجودها، تعيد قراءتها كلما اشتد الليل.', img: 'phones', more: [
      'تكتب، وتمحو، وتكتب من جديد. ثم تتركها في المسودات كأنها شيء حي لا تريد أن تؤذيه ولا أن تحرره.',
      '# لمن كُتبت حقًا', 'قد تبدو موجهة إلى شخص بعينه، لكنها في الغالب موجهة إلى نسخة منك كانت تنتظر أن يُسمع صوتها. ما تريد قوله له هو ما تريد أن تسمعه أنت منذ زمن.',
      '# لماذا لا ترسلها', 'يميل كثيرون إلى الاحتفاظ بالكلمات لأن الإرسال يعني احتمال الصمت في الرد. والمسودة، على عكس الرد، لا تخذلك أبدًا.',
      '# ما قد يفيد', 'اقرأها بصوت خافت كما لو كتبها غيرك. فإن وجدت فيها حاجة إلى الإرسال فأرسل جملة واحدة منها فقط. وإن وجدت أنها كانت لك، فاحتفظ بها ثم احذف الاسم من أعلاها.'] },
    { id: 'b-lastlook', tag: 'الانجذاب والقرب', title: 'النظرة التي تسبق الانصراف', lead: 'في لحظة الوداع القصيرة يقول الوجه ما أخفاه الحديث ساعتين.', img: 'mandalalilac', more: [
      'يقف عند الباب ويلتفت مرة أخيرة، فتدرك أن اللقاء لم ينتهِ بعد، وإن انتهى الكلام.',
      '# ما تحمله اللحظة', 'قبل أن يبتعد أحدنا عمن يحب يظهر التردد في العينين: نصف ابتسامة، وبقية جملة، ويد تتأخر عن النزول. هذه اللحظة أصدق من كل ما سبقها.',
      '# قراءة لا تُبنى عليها أحكام', 'قد يكون ما رأيته اشتياقًا، وقد يكون تعبًا أو خجلًا. تذكّر أن العين لا تعد بشيء، وإنما تفتح بابًا يحتاج بعده إلى كلمة.',
      '# ما تفعله بعدها', 'لا تحلل اللحظة طوال الليل. اكتب كلمة دافئة قصيرة، أو انتظر صباحًا يعيد الأشياء إلى حجمها.'] },
    { id: 'b-safehouse', tag: 'ما لا يُقال', title: 'ما الذي يجعل بيت شخص ما بيتك', lead: 'ليست الجدران ولا الأثاث. هو شعورك بأنك تستطيع أن تضع حذرك عند الباب.', img: 'kitchen', more: [
      'تدخل مطبخه فتعرف أين الكؤوس دون أن تسأل، وتفاجأ بأنك لم تعد ضيفًا.',
      '# الأمان قبل الحب', 'كثيرون يظنون أن الحب شرارة. لكن الأعمق منه هو أن يرتخي كتفاك حين تدخل مكانًا. هذا الارتخاء لا يُصطنع، وهو أصدق دليل على أن قلبك قد استقر.',
      '# حين يغيب هذا الشعور', 'قد تحب شخصًا وأنت مشدود الكتفين معه دائمًا. حينها يستحق الأمر أن تسأل: هل أحب أم أتأهب فقط؟',
      '# ما قد يفيد', 'لاحظ كيف يكون جسدك في أول عشر دقائق من لقائه. فهو يخبرك قبل لسانك. وإن لم تجد الأمان، فابنِه معه بالصدق في تفاصيل صغيرة، لا بالوعود الكبيرة.'] },
    { id: 'b-touch', tag: 'الانجذاب والقرب', title: 'لمسة يد تقول أكثر من جملة', lead: 'تلامس أصابعكما فجأة، فيغيب الكلام ويحضر شيء آخر.', img: 'hands2', more: [
      'لا أحد يتفق على أن يبدأ. تمر يده قرب يدك، وتتأخر هي لحظة، وكلاكما يتظاهر بأنه لم يلحظ.',
      '# لغة بلا شرح', 'يقول الناس إن اللمسة العابرة تحمل رسالة قد لا يجرؤ صاحبها على قولها. وغالبًا ما تُقرأ بالجسد قبل العقل، فتشعر بدفء ثم تتساءل لماذا.',
      '# بين الرغبة والعادة', 'ليست كل لمسة اشتياقًا. بعضها عادة وبعضها دفء بريء. والفارق أن اللمسة المشتاقة تتردد قبل أن تحدث وتبقى بعدها.',
      '# ما تفعله', 'لا تسارع إلى التفسير. اترك للأمر وقتًا، وراقب هل يتكرر. التكرار الهادئ أصدق من لحظة واحدة مشتعلة.'] },
    { id: 'b-jealousy', tag: 'ما لا يُقال', title: 'الغيرة التي لا تعترف باسمها', lead: 'تقول إنك لا تهتم، ثم تعيد النظر في صورة ظهرت للحظة على الشاشة.', img: 'spiderweb', more: [
      'ليست كل غيرة سوء ظن. بعضها خوف قديم من أن تكون أقل ممن يقف أمامك.',
      '# ما تخفيه', 'تحت الغيرة غالبًا سؤال لم تجرؤ على طرحه: هل أنا كافٍ؟ فإذا صرنا نغار من شخص، فنحن في الحقيقة نغار مما نظن أننا ينقصنا.',
      '# حين تصبح عبئًا', 'قد يميل الغيور إلى المراقبة، فيخنق ما يحاول حمايته. وكلما شدّد الخناق زاد خوف الآخر وابتعد.',
      '# ما قد يفيد', 'قل الجملة الأصعب بصوت هادئ: أشعر بالخوف حين يحدث كذا. هذه الجملة وحدها تفتح ما تغلقه عشرة أسئلة.'] },
    { id: 'b-latenight', tag: 'ما لا يُقال', title: 'ما نقوله في آخر الليل', lead: 'بعد منتصف الليل تسقط الأقنعة وتصبح الحقيقة أخف على اللسان.', img: 'lamp', more: [
      'حين تهدأ الأصوات، يصبح الكلام أبطأ وأصدق، وتقول لمن تحب ما لم تقله في النهار.',
      '# لماذا نصدق أكثر', 'يتعب العقل فيضعف حارسه. وما تقوله في هذه الساعة قد يكون قريبًا من الحقيقة، لكنه قد يكون أيضًا أكثر حزنًا مما تقصد.',
      '# حذر لطيف', 'لا تحسم أمرًا مصيريًا في هذه الساعة. دوّنه إن أحببت، ثم اقرأه صباحًا. فإن بقي صادقًا في النور، فهو ما تريده حقًا.',
      '# ما تفعله', 'قل جملة دافئة ثم نم. فما لا ينتهي الليلة سيكون هناك غدًا، لكن النوم لا يعوّض.'] },
    { id: 'b-return2', tag: 'علاقات كرمية', title: 'حين يعود من غاب دون اعتذار', lead: 'يظهر اسمه على الشاشة بعد شهور، ويكتب كأن شيئًا لم يكن.', img: 'doorblue', more: [
      'يسألك عن حالك بنبرة قديمة، فيهتز في داخلك ما ظننته استقر.',
      '# ما تعنيه العودة', 'قد يعود لأن قلبه اشتاق، وقد يعود لأن الوحدة ثقيلة. والفارق بين الاثنين لا تعرفه من الرسالة الأولى، بل مما يفعله بعدها.',
      '# ما يستحق أن تسأله لنفسك', 'هل أريده هو أم أريد من كنت معه؟ وهل تغيّر شيء فعلًا، أم عاد الباب مفتوحًا لنفس الريح؟',
      '# ما قد يفيد', 'خذ وقتك في الرد. لا شيء يجبرك على الجواب في اللحظة نفسها. من يعود بصدق يحتمل الانتظار، ومن يعود بدافع الفراغ يستعجل.'] },
    { id: 'b-friendlove', tag: 'الانجذاب والقرب', title: 'الصديق الذي صار أكثر من صديق', lead: 'لا تعرف متى حدث الأمر. فقط صرت تنتظر رسالته أكثر مما تعترف.', img: 'couplepink', more: [
      'كان كل شيء سهلًا بينكما: ضحك وسخرية وصمت مريح. ثم جاءت لحظة غابت فيها السخرية وبقي الصمت.',
      '# لماذا يربكنا هذا النوع', 'لأن ما نخسره إن أخطأنا أكبر: الحب قد ينتهي، لكن الصداقة التي بُنيت عليه قد تنتهي معه.',
      '# علامات قد تدل', 'قد تلاحظ أنك تغار قليلًا ممن يدخل حياته، وتحضّر نفسك لمقابلته أكثر من عادتك، وتحب أن يلاحظ تفصيلة جديدة فيك. لا يثبت ذلك شيئًا، لكنه يستحق أن تنتبه إليه.',
      '# ما تفعله', 'لا تعلن شيئًا في عجلة. ابدأ بجملة صغيرة صادقة، وانظر كيف يستقبلها. العلاقة التي تتحمل الصدق تتسع، وإن لم تتسع فقد حفظت ما بينكما.'] },
    { id: 'b-selfdesire', tag: 'الجسد والذاكرة', title: 'أن ترى نفسك جميلًا من جديد', lead: 'بعد علاقة أنهكتك، يصعب أن تقف أمام المرآة دون أن تسمع تعليقًا قديمًا.', img: 'kimono', more: [
      'تحتاج أحيانًا إلى من يقول لك إنك جميل. لكن الأعمق منه أن تقولها أنت دون أن تنتظر.',
      '# حين يحفظ الجسد حكمًا قاسيًا', 'كلمة عابرة قيلت عنك في وقت ضعف قد تعيش فيك سنوات، وتجعلك تغطي ما تحب أن تُظهره.',
      '# رجوع تدريجي', 'ابدأ بما هو صغير: ثوب تحبه، وعطر تختاره لنفسك لا لغيرك، وساعة تعتني فيها بجسدك بلا هدف سوى الراحة.',
      '# ما قد يفيد', 'إن كان الشعور بالنقص ثقيلًا ومستمرًا، فالحديث مع مختص يخفف أكثر مما تفعل الأيام وحدها.'] },
    { id: 'b-quietfight', tag: 'ما لا يُقال', title: 'ما بعد الشجار الصامت', lead: 'لم يرتفع صوت أحد، لكن البيت صار أضيق من أمس.', img: 'mistcouple', more: [
      'يمر كل منكما بجانب الآخر بحذر، وكأن الهواء بينكما قابل للكسر.',
      '# الصمت كلام آخر', 'قد يكون الصمت جرحًا لم يُسمَّ، وقد يكون محاولة لحماية العلاقة من كلمة تُقال في وقتها الخطأ. ما يكشف حقيقته هو ما يأتي بعده.',
      '# من يبدأ', 'ليس الأقوى من ينتظر الاعتذار، بل من يفتح الباب بجملة بسيطة: لم أقصد أن نصل إلى هذا الصمت.',
      '# ما تفعله', 'اجلسا في مكان محايد، لا غرفة النوم ولا مكان الشجار. وتحدثا عن إحساسكما لا عمن أخطأ.'] },
    { id: 'b-inherited', tag: 'علاقات كرمية', title: 'ما ورثته من بيت أبويك في الحب', lead: 'تحب كما رأيت الحب في طفولتك، وإن أقسمت أنك ستفعل غير ذلك.', img: 'enfance', more: [
      'قد ترى نفسك تكرر صمت أمك، أو غضب أبيك، أو غيابهما الطويل في الغرف المجاورة.',
      '# نمط لا يُرى', 'يختار الإنسان أحيانًا من يعيد مشهدًا قديمًا، لا لأنه يحبه، بل لأن القلب يطمئن لما يعرف حتى وإن آلمه.',
      '# طريق للخروج', 'ليس عليك أن تحارب الماضي، بل أن تلاحظه حين يظهر: ها أنا أنسحب كما كانت أمي تفعل. هذه الملاحظة وحدها تفتح مساحة للاختيار.',
      '# ما قد يفيد', 'اكتب ثلاث عادات ورثتها في الحب، ثم اختر عادة واحدة تريد أن تبدلها هذا الشهر. وإن كان الماضي ثقيلًا، فاستعن بمعالج نفسي.'] },
    { id: 'b-newmoon', tag: 'القمر والدورة', title: 'لماذا نخاف الحب في المحاق', lead: 'في الليالي التي يغيب فيها القمر، يقترب القلب من ظله.', img: 'fullmoon', more: [
      'يقول كثيرون إنهم في أيام المحاق أكثر عزلة وأقل رغبة في الكلام، وأكثر ميلًا إلى مراجعة من أحبوا.',
      '# ما يقوله التراث والتجربة', 'ربط الناس منذ القدم بين غياب القمر والانسحاب إلى الداخل. لا دليل علميًا حاسمًا، لكنها فكرة تساعد بعضهم على تسمية ما يشعرون به.',
      '# وقت للبذر لا للحسم', 'اعتبر هذه الأيام وقتًا لتسأل نفسك عما تريد، لا لتقرر مصير علاقة. فالمشاعر أخف حدة حين يعود الضوء.',
      '# ما تفعله', 'نم باكرًا، واكتب نية صغيرة لعلاقتك أو لنفسك، ثم اتركها حتى يعود القمر.'] },
    { id: 'b-lovebody', tag: 'الجسد والذاكرة', title: 'حين يخبرك جسدك أنك تحب', lead: 'نوم متقطع وشهية تتبدل ونبض يسرع دون سبب، وقد يكون وراء ذلك اسم واحد.', img: 'bluebody', more: [
      'قبل أن تعترف لنفسك، قد يعترف الجسد: يخف أكلك أو يزيد، ويصحو قلبك قبل المنبه.',
      '# ما يحدث', 'يميل الجسد إلى الاستجابة للتعلق والاشتياق كما يستجيب للتوتر: خفقان، وأرق، وارتخاء مفاجئ أو شدّ في الكتفين.',
      '# متى تنتبه', 'إن طال الأرق أو الخفقان أو فقدان الشهية، فلا تنسبه إلى الحب وحده. استشر طبيبًا، فقد تكون وراءه أسباب جسدية تستحق الفحص.',
      '# ما قد يفيد', 'حافظ على نومك وماء جسدك، وامشِ قليلًا كل يوم. الجسد المستقر يحتمل مشاعر أكبر بلا ارتباك.'] },
    { id: 'b-vanish', tag: 'ما لا يُقال', title: 'من اختفى دون كلمة', lead: 'لم يُغلق الباب. فقط توقفت الخطوات ولم تعرف السبب.', img: 'shadowkiss', more: [
      'ما يؤلم في الاختفاء ليس الغياب نفسه، بل أنه لا يترك جملة تستند إليها.',
      '# لماذا يبقى السؤال حيًا', 'العقل لا يحتمل القصة الناقصة، فيكمل الفراغ بتفسيرات قاسية غالبًا ما تدور حولك: ماذا فعلت؟ أين أخطأت؟',
      '# ما قد يكون صحيحًا', 'قد يرتبط الاختفاء بضعف صاحبه في المواجهة أكثر مما يرتبط بقيمتك. وكثيرون يهربون من لحظة لا يعرفون كيف يقفون فيها.',
      '# ما تفعله', 'اكتب لنفسك الخاتمة التي لم يمنحك إياها: جملة واحدة تغلق الصفحة. ثم اصنع لنفسك طقسًا صغيرًا لتودعه، وامضِ.'] }
  ];
  /* v62: more bold articles (BOLDNEW4) */
  var BOLDNEW4 = [
    { id: 'b-unspoken', tag: 'الانجذاب والقرب', title: 'الرغبة التي يعرفها اثنان ولا يقولانها', lead: 'يجلسان متقاربين، ويتحدثان عن كل شيء إلا ما يملأ الغرفة.', img: 'rainbowaura', more: [
      'يضحك أحدهما فيطول النظر بعد الضحكة قليلًا، ثم يعود الحديث إلى مجراه كأن شيئًا لم يحدث.',
      '# ما يقوله الصمت', 'حين يكون الانجذاب متبادلًا، يصير الكلام العادي أبطأ، وتتأخر الأيدي في أماكنها. وكل منهما ينتظر أن يبدأ الآخر.',
      '# لماذا لا يُقال', 'الخوف من أن يُفسد الاعتراف ما هو جميل بالفعل. والغموض، على حلاوته، لا يدوم طويلًا دون أن يتحول إلى قلق.',
      '# ما قد يفيد', 'لا حاجة إلى إعلان كبير. جملة صغيرة صادقة، مثل: أحب وقتي معك، قد تفتح الباب أو تغلقه بلطف، وفي الحالتين تحفظ كرامتك.'] },
    { id: 'b-hidden', tag: 'ما لا يُقال', title: 'العلاقة التي تُخفى عن الجميع', lead: 'تحمل سرًا جميلًا، ثم تكتشف أنه صار أثقل من جماله.', img: 'cave', more: [
      'في البداية يمنحك الإخفاء لذة خاصة: عالم لا يدخله أحد. ثم تبدأ بملاحظة ما تخسره.',
      '# ما يخسره القلب', 'حين لا يعرف أحد بما تعيشه، لا تجد من يشاركك فرحك ولا من يعزّيك. وقد تشعر أنك تحب في الظل وتُعامل في العلن كأنك لا أحد.',
      '# أسباب مختلفة', 'قد يكون الإخفاء حماية، وقد يكون تأجيلًا مريحًا لطرف واحد. والفرق أن الأول يعدك بالنور والثاني يعيد الموعد كل مرة.',
      '# ما تفعله', 'اسأل بوضوح: إلى متى؟ وما الذي ينقص ليُعرف هذا الحب؟ الجواب، حتى إن كان مؤلمًا، أرحم من انتظار بلا نهاية.'] },
    { id: 'b-calm', tag: 'ما لا يُقال', title: 'حين يكون الشريك هادئًا أكثر مما تحتمل', lead: 'لا يغضب ولا يشكو ولا يطلب، فتتساءل: هل هو راضٍ حقًا أم غائب؟', img: 'pearlsea', more: [
      'تحب هدوءه في البداية، ثم تشعر أنك تتحدث إلى سطح ماء لا تعرف عمقه.',
      '# هدوء أم انسحاب', 'بعض الناس هادئون بطبعهم، وبعضهم يتعلم الهدوء لأن التعبير كان مكلفًا في طفولته. والفارق يظهر في الأوقات الصعبة: الهادئ بطبعه يظل قريبًا، والمنسحب يبتعد.',
      '# كيف تدعوه إلى الكلام', 'لا تسأله عن شعوره مباشرة، بل اعرض عليه مشهدًا صغيرًا: ما أحلى جزء في يومك؟ وما أثقل ما مرّ بك؟ فالأسئلة المحددة تفتح أبوابًا لا تفتحها الأسئلة العامة.',
      '# ما قد يفيد', 'اقبل سكوته حين يكون راحة، وانتبه حين يصير حاجزًا. وقلها له بحنان: أحتاج أن أسمعك أحيانًا.'] },
    { id: 'b-notideal', tag: 'الانجذاب والقرب', title: 'أن تحب من لا يشبه ما حلمت به', lead: 'رسمت في خيالك ملامح، ثم جاء الحب بملامح أخرى تمامًا.', img: 'blurpeople', more: [
      'لا يشبه قائمتك، ولا يتحدث كما توقعت، ومع ذلك يقف قلبك أمامه كما يقف أمام بيت قديم.',
      '# ما لا تحسبه القوائم', 'الانجذاب لا يعمل بالعقل وحده. قد يشدك صوت، أو طريقة التفاتة، أو حنان في موقف عابر، فتتجاوز كل ما كتبته على الورق.',
      '# أين تحذر', 'إن كان الاختلاف يخص القيم الكبرى أو الأمان، فاحترمه وفكر فيه. وإن كان يخص الشكل أو العادات الصغيرة، فقد يكون القلب أحكم من القائمة.',
      '# ما قد يفيد', 'اقضِ معه وقتًا بلا هدف، وراقب كيف تشعر بعد اللقاء: أخف أم أثقل؟ فإجابة جسدك أصدق من الصورة التي حملتها.'] },
    { id: 'b-midweek', tag: 'الجسد والذاكرة', title: 'اشتياق منتصف الأسبوع', lead: 'لا مناسبة ولا ذكرى، ومع ذلك يشتد الشوق في عصر يوم عادي.', img: 'lamp2', more: [
      'تمر بك لحظة بين اجتماعين أو في الطريق إلى البيت، فإذا صدرك ممتلئ باسم.',
      '# اشتياق بلا مناسبة', 'قد يكون وراءه تعب يطلب حضنًا، أو إيقاع يوم أفرغ داخلك قليلًا فجاء الشوق يملؤه. ليس كل اشتياق طلبًا للعودة.',
      '# كيف تقرأه', 'اسأل نفسك: هل اشتقت إليه أم إلى ما أشعر به معه؟ فإن كان الثاني، فقد تجد بعضه في شيء تصنعه لنفسك.',
      '# ما تفعله', 'اشرب شيئًا دافئًا، وأرسل رسالة قصيرة إن كان بينكما ما يسمح. ولا تحوّل لحظة عابرة إلى قرار.'] },
    { id: 'b-fast', tag: 'علاقات كرمية', title: 'من يتعلق بسرعة ثم يخاف', lead: 'يحدثك في أسبوع كما لو أنكما عرفتما بعضكما سنوات، ثم يختفي بالسرعة نفسها.', img: 'dovehands', more: [
      'يشتعل كل شيء مبكرًا: الاهتمام، والكلام الكبير، والوعود. ثم يأتي يوم يتراجع فيه كأنه أفاق من حلم.',
      '# لماذا يحدث', 'قد يتعلق بعض الناس بفكرة الحب أكثر من تعلقهم بالشخص، فإذا ظهرت التفاصيل الحقيقية شعروا بالخوف أو الخيبة.',
      '# ما لا يعني', 'ليس تراجعه حكمًا على قيمتك. فقد يكون هروبًا من عمق لم يستعد له.',
      '# ما قد يفيد', 'قدّر السرعة بميزان الأفعال لا الكلمات. وإن أحببت، أبطئ الإيقاع بلطف: أحب أن نعرف بعضنا بهدوء.'] },
    { id: 'b-smallbetray', tag: 'ما لا يُقال', title: 'الخيانة الصغيرة التي لا تُسمّى', lead: 'ليست كذبة كبيرة ولا لقاء سريًا، بل شيء أصغر يوجع أكثر مما يبدو.', img: 'blurfigures', more: [
      'محادثة تخفيها قليلًا، أو إعجاب بصورة، أو مشاركة سر لم يكن لك أن تحكيه.',
      '# حدود لا ينص عليها أحد', 'لكل علاقة خطوطها غير المكتوبة. وحين يتجاوز أحدنا خطًا لا يُعد خيانة في عرف الناس، قد يشعر الآخر أن شيئًا انكسر في الثقة.',
      '# ما يفعله الصمت', 'إن سكتَّ عمّا آلمك، تحول الجرح إلى مسافة. وإن قلته غاضبًا، تحول إلى معركة.',
      '# ما قد يفيد', 'قل ما حدث وما شعرت به دون اتهام: حين رأيت كذا شعرت بكذا. هذه الصيغة تتيح للآخر أن يسمع بدل أن يدافع.'] },
    { id: 'b-winterold', tag: 'علاقات كرمية', title: 'لماذا نشتاق إلى القديم في آخر السنة', lead: 'مع قرب ختام العام تتحرك أسماء ظننتها استقرت في أرشيفك.', img: 'bonfire2', more: [
      'تمر الليالي الطويلة، وتبدأ الأسئلة: ماذا لو؟ ومن كان ليكون معي الآن؟',
      '# موسم المراجعة', 'نهايات الفصول والسنين تدعو الناس إلى الحساب. فيخرج من الذاكرة ما لم يُغلق تمامًا، ويأتي في ثوب حنين جميل.',
      '# حنين أم قرار', 'الحنين يلمع في الليل ويبهت مع النهار. أما القرار فيبقى معك حين تستيقظ وتعرف لماذا تريده.',
      '# ما تفعله', 'اكتب ما تفتقده فعلًا في تلك العلاقة، ثم اسأل: هل يعيده هو، أم يمكن أن تجده في مكان آخر؟ ثم قرر بعد أن يهدأ الليل.'] },
    { id: 'b-sayno', tag: 'ما لا يُقال', title: 'أن تقول لا لمن تحب', lead: 'تخاف إن رفضت طلبًا أن تخسر وده، فتقبل ثم تنطفئ شيئًا فشيئًا.', img: 'handsblue', more: [
      'تقول نعم لأن الجواب الآخر يحتاج شجاعة، ثم تحمل ما وعدت به كحجر في الجيب.',
      '# ثمن الرضا الدائم', 'من لا يقول لا لا يستطيع أن يقول نعم بصدق. وقد يصير الحب ثقيلًا حين يدفع أحد الطرفين ثمنه سرًا.',
      '# كيف تقولها بدفء', 'لا تبرر كثيرًا. جملة قصيرة تحفظ الود: لا أستطيع هذه المرة، لكني أحب أن أفعل شيئًا آخر معك.',
      '# ما قد يفيد', 'ابدأ برفض صغير في أمر لا يهدد العلاقة، وراقب أن شيئًا لم ينهَر. فكل لا تقولها بمحبة تجعل نعمك أصدق.'] },
    { id: 'b-darkroom', tag: 'الانجذاب والقرب', title: 'ما نقوله في العتمة لا نقوله في الضوء', lead: 'تنطفئ الأنوار ويخف الحياء فتخرج أصدق الجمل.', img: 'candlepurple', more: [
      'يهبط الصوت ويصير أقرب، وتظهر على اللسان أشياء كانت تنتظر خلف الباب.',
      '# صدق وهروب', 'قد تكون العتمة مساحة أمان للصدق، وقد تكون ستارًا نهرب خلفه من مواجهة العين. والتفريق بينهما أن الصدق يصمد في الصباح.',
      '# ما يحفظ الثقة', 'لا تقل في العتمة وعدًا لا تقوى على حمله في النهار. ولا تحاسب الآخر على كلمة قالها في لحظة رقة.',
      '# ما قد يفيد', 'إن صدرت منك كلمة صادقة، أعدها في الصباح بهدوء: ما قلته البارحة كنت أعنيه.'] },
    { id: 'b-mystery', tag: 'الانجذاب والقرب', title: 'الغموض الذي يغري ثم يتعب', lead: 'تجذبك العتمة في شخص ما، حتى يأتي يوم تريد فيه أن تعرف شيئًا واحدًا بوضوح.', img: 'eyescat', more: [
      'قليل من الغموض يشعل الفضول. وكثير منه يشبه باب لا يُفتح مهما طرقت.',
      '# لماذا نُفتن به', 'لأن العقل يحب أن يحل الألغاز، ولأن القلب يظن أن وراء الصمت كنزًا. وأحيانًا لا يكون وراءه سوى خوف من القرب.',
      '# حدّ الاحتمال', 'إن أحسست أنك تعطي أكثر مما تأخذ لتفهمه، فاعلم أن العلاقة صارت امتحانًا لا لقاءً.',
      '# ما قد يفيد', 'اطلب قدرًا صغيرًا من الوضوح: ما الذي تريده مني؟ فمن يحبك سيجد جوابًا، ولو كان بسيطًا.'] },
    { id: 'b-habit', tag: 'ما لا يُقال', title: 'اشتياق أم اعتياد', lead: 'يغيب أسبوعًا فتشعر بفراغ، فتسأل: هل هو الحب أم المكان الذي اعتاد أن يشغله؟', img: 'doves', more: [
      'نعتاد الصوت والرسالة الصباحية وصورة الاسم على الشاشة، فإذا غابت شعرنا بنقص يشبه الجوع.',
      '# كيف يختلطان', 'الاعتياد دفء يحمي من الوحدة، والحب اختيار يتجدد. وقد يعيش الاثنان في قلب واحد دون أن يعرف صاحبه أيهما يقود.',
      '# اختبار بسيط', 'تخيل أن يأتيك شخص آخر بالطباع نفسها والمواعيد نفسها. إن شعرت أنه يسد الفراغ نفسه، فقد يكون اعتيادًا. وإن رفضت البديل، فلعله حب.',
      '# ما قد يفيد', 'غيّر روتينك أسبوعًا، وانظر ماذا يبقى من الاشتياق. ما يبقى هو الأصدق.'] },
    { id: 'b-touchnotwords', tag: 'الجسد والذاكرة', title: 'أيام تحتاج فيها إلى لمسة لا إلى كلام', lead: 'لا تريد نصيحة ولا تحليلًا، فقط يدًا تستقر على كتفك.', img: 'hands', more: [
      'يتعب الإنسان أحيانًا من أن يشرح، ويصير أبلغ ما يفهمه هو القرب الصامت.',
      '# لغة الجسد المتعب', 'يقول الناس إن اللمسة الدافئة تهدّئ، وإن العناق الطويل يخفف الشدة. وقد يكون ذلك لأن الجسد يطمئن حين يشعر أنه ليس وحده.',
      '# كيف تطلبها', 'لا يعرف كل من حولك أنك تحتاجها. قل ببساطة: لا أريد حلًا، أريد أن تبقى جانبي قليلًا.',
      '# ما قد يفيد', 'إن لم يكن بقربك من تحب، فاحتضن وسادة دافئة، أو اغسل وجهك بماء دافئ. وإن طال الحزن وثقل، فاستعن بمختص.'] },
    { id: 'b-firstlaugh', tag: 'علاقات كرمية', title: 'أول مرة تضحك بعد الفراق', lead: 'ضحكة مفاجئة في مقهى عادي، ثم لحظة صمت تسأل فيها: هل يحق لي؟', img: 'beachlight', more: [
      'تقول لنفسك إن الحزن لا يزال هنا، فكيف تسمح لشيء خفيف أن يمر.',
      '# الضحكة لا تخون', 'الضحك لا يعني أنك نسيت أو لم تحب. إنه علامة صغيرة على أن الجسد بدأ يتعافى، وإن كان القلب لم يلحق به بعد.',
      '# لماذا نشعر بالذنب', 'لأننا نظن أن الوفاء للحب يقتضي الاستمرار في الألم. والحقيقة أن الشفاء لا ينقص من قيمة ما كان.',
      '# ما قد يفيد', 'دع الضحكة تمر دون تعليق. وإن عاد الحزن بعدها فلا بأس. الشفاء يمشي في موجات، لا في خط مستقيم.'] }
  ];
  /* v59: third round of variants (appended to the pools; originals stay at index 0) */
  var MO3 = [
    ['صدرك اليوم أسرع من خطواتك، فاحذر أن تسبق الأمور وتندم على وعد قطعته على عجل.', 'في داخلك حماسة لا تريد أن تنتظر، وتضيق بكل ما يؤجَّل.', 'ما إن يلمسك الضيق حتى ترد، ثم تهدأ بعد دقائق وكأن شيئًا لم يكن.'],
    ['تحب اليوم أن تُبقي يديك على ما تعرفه، فالجديد يحتاج منك وقتًا قبل أن تثق به.', 'يطلب جسدك راحة قبل أي قرار، وصوتك الداخلي لا يتكلم إلا حين تهدأ.', 'تقترب من الجمال بحواسك: طعم، ولمسة قماش، وضوء الظهيرة على الجدار.'],
    ['فضولك مستيقظ منذ الصباح، وكل باب نصف مفتوح يغريك بأن تدفعه.', 'تتسع لديك الأفكار حتى تكاد تنسى أيها بدأت به.', 'تلتقط في حديث عابر ما يفوت غيرك، وتبتسم لشيء لن تشرحه لأحد.'],
    ['عاطفتك أرق من عادتها، وقد يبكيك مشهد قصير لم تتوقعه.', 'تميل اليوم إلى الانكماش في ركن دافئ، تحيط به من تحب ويحيطون بك.', 'يستدعي قلبك أسماء وأيامًا مضت، فيمنحك ذلك حنينًا لا يؤلم كثيرًا.'],
    ['تدخل اليوم كمن يعرف أن الأعين عليه، وفيك رغبة أن تُرى على حقيقتك لا على صورتك.', 'يشتعل كرمك، وتود أن تهب وقتك وضحكتك لمن حولك.', 'كبرياؤك قريب من السطح، فلا تحمّل كلمة عابرة أكثر مما تحتمل.'],
    ['ينشغل بالك بما يمكن ترتيبه، فتجد راحتك في قائمة صغيرة تُنجزها بندًا بندًا.', 'تنتبه اليوم لما ينقص الأشياء، وتحتاج أن تذكّر نفسك بأن النقص ليس عيبًا فيك.', 'تحب أن تكون نافعًا بصمت، ويؤلمك ألا يلاحظ أحد.'],
    ['يشتد ميلك إلى التوازن، فتقيس كل كلمة قبل أن تقولها كي لا تجرح أحدًا.', 'تحنّ اليوم إلى حضور رفيق هادئ، ولو في الصمت.', 'قد يشق عليك أن تختار، فاترك القرار حتى يميل القلب من تلقاء نفسه.'],
    ['شعورك عميق وقليل الكلام، وتلتقط ما يخفيه الناس خلف ابتساماتهم.', 'تميل اليوم إلى الصمت الطويل، وفي صمتك تدور أسئلة لا تريد أن تعلنها.', 'تقترب رغبتك من الحقيقة المجرّدة، ولا تقبل اليوم نصف الجواب.'],
    ['روحك خفيفة تريد أن تمتد خارج الجدران، وكل ما يضيّق عليك يثقل.', 'تضحك أسرع من عادتك، وتحب أن يكون الغد أرحب من اليوم.', 'يغريك سؤال كبير عن المعنى، تحمله وأنت تقوم بأمور صغيرة.'],
    ['تحمل اليوم جدّيتك كمعطف ثقيل، ولا تخلعه إلا مع من تأمنه.', 'ترى الطريق طويلًا لكنك لا تخافه، وفي عزمك هدوء من يعرف ما يريد.', 'يشغلك ما ينتظره منك الآخرون، فتحتاج أن تسأل ما الذي تنتظره أنت من نفسك.'],
    ['تتسع دائرتك اليوم، ويغريك أن تجرّب شيئًا لم يجرّبه أحد حولك.', 'تشعر بأنك قريب من الجميع وبعيد عنهم معًا، وهذا لا يضيرك.', 'تلمع في رأسك فكرة غريبة، وقد يكون فيها ما يستحق أن يُكتب.'],
    ['يذوب حدّك مع ما حولك، فتتأثر بمزاج كل من يقترب منك.', 'تشتاق اليوم إلى هدوء بعيد عن الضجيج، وإلى موسيقى أو ماء أو ظلام لطيف.', 'تحمل أحلامك إلى النهار، فتبدو الأشياء العادية كأنها ترمز إلى شيء آخر.']
  ];
  var HS3 = [
    ['يقف الانتباه عند صورتك أمام نفسك، وقد تُغريك رغبة في تغيير صغير: قصّة شعر، أو لون، أو طريقة مشي.', 'ما تبدأه اليوم من أجل ذاتك يحمل بصمتك، فلا تنتظر إذنًا من أحد.', 'يظهر مزاجك على ملامحك، ويقرؤه من يعرفك قبل أن تنطق.'],
    ['يلفتك الميزان بين ما تكسب وما تستحق، وقد تفكّر في أمر قديم لم تحسمه.', 'تشعر برغبة في اقتناء شيء يمنحك طمأنينة، لا مجرد متعة عابرة.', 'تذكّرك الأيام بأن قيمتك لا تُحسب بالأرقام وحدها.'],
    ['تدور اليوم أحاديث قصيرة، وبينها جملة واحدة تستحق أن تتوقف عندها.', 'قد تصلك رسالة تعيد إليك ذكرى أو فكرة، فتجيب عنها بعد تردد.', 'يكبر فضولك في تفاصيل الطريق: وجوه، ولافتات، وأحاديث الجيران.'],
    ['يشدّك البيت إليه، وتود أن تقضي ساعة وحدك بين جدرانك دون أن تُسأل.', 'يطفو شيء من العائلة على الذاكرة: صوت أم، أو مقعد قديم، أو طعام الطفولة.', 'حاجتك للجذور تظهر اليوم في أبسط صورها: أن تعود إلى مكان تعرفه.'],
    ['يرقّ جانب اللهو فيك، وتتذكر ما كان يسعدك قبل أن تنشغل بالواجبات.', 'يقترب القلب من أحد، أو من ذكرى أحد، وتلمع عيناك دون أن تقصد.', 'تدعوك الحياة إلى شيء تحبه لذاته لا لنتيجته.'],
    ['يتجه الانتباه إلى يومك العملي: ما بقي معلقًا، وما يستحق أن يُرتّب، وجسدك الذي يطلب رفقًا.', 'تحس بأن التفاصيل اليومية ثقيلة، فاجعلها أخفّ بخطوة واحدة صغيرة.', 'يقول لك جسدك ما لم يقله لسانك، فأصغِ إليه قليلًا.'],
    ['تظهر الصورة الأكبر في وجه آخر: شريك، أو صديق قريب، أو خصم لا يعلن نفسه.', 'ما بينك وبين أحد يطلب وضوحًا ألطف من الصمت.', 'ترى نفسك اليوم في عيني غيرك، فاسأل هل تحب ما ترى.'],
    ['تقترب من منطقة لا يزورها كل أحد: ما تخفيه، وما تخافه، وما تتوق إليه.', 'يشتد الشعور بما هو مشترك مع آخر: مال، أو سر، أو قرب لا يُقال.', 'قد يوقظ اليوم موقفٌ صغير حاجةً قديمة إلى الاحتواء.'],
    ['يتسع الأفق في رأسك: سفر مؤجل، أو دراسة، أو فكرة تعيد ترتيب معنى الأشياء.', 'تحتاج اليوم إلى كلمة تمنحك الأمل أكثر مما تحتاج إلى نصيحة.', 'يغريك طريق بعيد، ولو على الخريطة وحدها.'],
    ['تنظر إلى ما بنيته حتى الآن، وتسأل هل هو ما أردته حقًا.', 'يلتفت إليك من هم أعلى منك أو أكبر، فاظهر على طبيعتك دون تكلف.', 'تشعر بثقل المسؤولية، لكنك تشعر أيضًا بقيمة ما أنجزته.'],
    ['يقترب منك شخص من جماعة تشبهك، وقد يفتح لك حديثه بابًا لم تنتبه له.', 'تتبدّل نظرتك إلى الغد حين تتحدث مع من يشاركونك الحلم.', 'ما كنت تتمناه منذ زمن يلمع اليوم لحظة ثم يختفي، فتتبعه بعينيك.'],
    ['تحتاج اليوم إلى ساعة خلوة لا يراك فيها أحد، تسمع فيها صوتك الحقيقي.', 'تطفو مشاعر مدفونة، وتهدأ إذا سمحت لها أن تمرّ دون أن تقاومها.', 'تميل إلى الانسحاب اللطيف، ولا بأس أن تفعل ذلك دون تفسير.']
  ];
  var ADV3 = [
    ['أجّل الرد إلى أن تهدأ أنفاسك، فالجواب الأجمل يأتي بعد دقيقة.', 'أنجز أصعب ما عندك قبل الظهر، ثم كافئ نفسك.', 'قل ما تريد بجملة واحدة بدل ثلاث.'],
    ['ابقَ قريبًا من شيء ثابت: كوب شاي، أو مكان تعرفه، أو صوت من تثق به.', 'لا تحاسب نفسك على الإنفاق الصغير اليوم، وراجع الكبير غدًا.', 'اجلس إلى وجبة هادئة دون هاتف.'],
    ['اترك لنفسك نصف ساعة بلا شاشة، فذهنك مزدحم أكثر مما تظن.', 'أجب عن الرسالة التي أجّلتها بكلمتين صادقتين.', 'قابل شخصًا يضحكك أو اقرأ شيئًا خفيفًا.'],
    ['كلّم أحد أهلك ولو بدقيقتين، فالقرب الصغير يريح أكثر مما يبدو.', 'رتّب مكان جلوسك قليلًا، فالمكان المرتب يهدّئ القلب.', 'لا تفتح موضوعًا قديمًا وأنت متعب.'],
    ['افعل شيئًا لمجرد المتعة، ولو لعشر دقائق، دون أن تبرره.', 'قل لأحد كلمة طيبة كنت تؤجلها.', 'اترك الكبرياء على العتبة حين تتحدث مع من تحب.'],
    ['اختر أمرًا واحدًا فقط تنهيه اليوم، ودع الباقي دون عتاب.', 'اشرب ماءً كثيرًا وامشِ قليلًا، فجسدك يطلب ذلك أكثر من عقلك.', 'لا تنتقد نفسك حين تنهي عملك دون كمال.'],
    ['قل ما تريده بهدوء ولا تنتظر أن يفهمه الآخر وحده.', 'ابتعد عن مجادلة لا طائل منها، واحفظ جهدك لما يستحق.', 'اختر بين خيارين اليوم ثم دع الندم جانبًا.'],
    ['اكتب ما تشعر به في سطرين، حتى لو مزقت الورقة بعدها.', 'لا تضغط على أحد ليبوح لك، فالثقة تأتي حين تُترك مساحة.', 'امنح نفسك الحق في ألا تجيب فورًا.'],
    ['اخرج لهواء مفتوح ولو لدقائق، فأفكارك أوضح تحت السماء.', 'ابدأ كتابًا أو درسًا كنت تؤجله، ولو بصفحة.', 'لا تجعل الحماسة تضخّم وعدًا لا تقدر عليه.'],
    ['دوّن ثلاثة أشياء أنجزتها هذا الأسبوع قبل أن تنظر فيما ينقص.', 'اطلب المساعدة في أمر واحد، فليس عليك حمل كل شيء.', 'خذ استراحة قصيرة قبل أن تقرر شيئًا في عملك.'],
    ['تحدث مع صديق يفهمك دون شرح طويل.', 'اكتب فكرتك الغريبة قبل أن تنساها.', 'اترك لنفسك مساحة لتجربة صغيرة بلا نتيجة مطلوبة.'],
    ['ضع هاتفك جانبًا ساعة، واسمع موسيقى تحبها أو اجلس قرب ماء.', 'لا تحمل هموم غيرك كأنها همومك، وارحم نفسك.', 'نم مبكرًا إن استطعت، فأحلامك تحتاج راحة.']
  ];
  var PHT = [
    ['ما يتحرك الآن يمسّ صورتك أمام الناس وأمام نفسك، فلا تتعجل في تغيير ما لا تعرف أن تعيده.', 'تشعر أن الأحداث تدور حولك أنت، فاحرص على ألا تحمّل نفسك أكثر من طاقتها.', 'يطلب منك الوقت أن تعرّف نفسك من جديد بكلمات أبسط.'],
    ['يتجه الأثر إلى ما تملكه وما تعدّه ثمينًا، فتتبدل نظرتك إلى المال والراحة.', 'قد تكتشف أن ما كنت تحتاجه أقل مما ظننت، أو أكثر مما اعترفت.', 'يتعلم الجيب والقلب معًا كيف يتحاوران بهدوء.'],
    ['يلمس الأثر كلامك وطريقة وصولك إلى الناس، فتزداد رسائلك وأسئلتك.', 'أفكارك تتحرك بسرعة، وقد تحتاج أن تبطئ قبل أن تلتزم بما تقول.', 'تتبدل علاقتك بإخوتك أو جيرانك أو من يشاركك الطريق كل يوم.'],
    ['يقترب الأثر من بيتك وجذورك، فيعود إليك ما ظننت أنك نسيته.', 'قد تتغير الأجواء داخل العائلة أو في مكان سكنك، ويدعوك ذلك إلى إصلاح صغير.', 'تحتاج أن تسأل أين تشعر بأنك في بيتك حقًا.'],
    ['يمسّ الأثر قلبك المرح والعاشق، فتتحرك أشواق ظننتها هدأت.', 'تدعوك الأيام إلى أن تبدع أو تحب أو تلهو دون خوف من الحكم.', 'قد تقترب منك متعة بسيطة ترد إليك بعضًا من خفتك.'],
    ['يتجه الأثر إلى عملك اليومي وصحتك، فتشعر برغبة في ترتيب ما تبعثر.', 'جسدك يطلب انتباهًا لعاداتك الصغيرة، فاسمعه بلطف.', 'قد يظهر في عملك ما يحتاج صبرًا أكثر من حماسة.'],
    ['يظهر الأثر في علاقاتك القريبة: شريك، أو رفيق، أو من تبادله الثقة.', 'تلاحظ ما كنت تغضّ الطرف عنه في من تحب، وفي نفسك معه.', 'تحتاج أن تقول ما تريد دون أن تغلق الباب على أحد.'],
    ['يغوص الأثر في ما تخفيه وما يجمعك بغيرك من أمور عميقة: ثقة، ومال، وقرب.', 'قد يطلب منك الوقت أن تترك شيئًا قديمًا ليتسع المكان لما هو أصدق.', 'تتحرك مشاعر لا تُقال، وتحتاج إلى مساحة آمنة كي تظهر.'],
    ['يمتد الأثر إلى ما تؤمن به وإلى الأسفار والأفكار الكبيرة.', 'قد تتغير نظرتك إلى معنى ما تفعله، ويفتح ذلك طريقًا لم تفكر فيه.', 'تشعر بحاجة إلى أن ترى أبعد من يومك الصغير.'],
    ['يضغط الأثر على صورتك المهنية ومكانتك، فتراجع ما تبنيه وما تتحمله.', 'قد تلمح فرصة أو مسؤولية، ويحتاج الأمر إلى ثبات لا إلى استعجال.', 'يسألك الوقت عمّا تريد أن تُذكر به.'],
    ['يلمس الأثر دائرة أصدقائك وأحلامك البعيدة، فيقترب منك وجه جديد أو يبتعد قديم.', 'قد تعيد النظر في من تشاركهم الطريق ومن تستحق أن تبقى معه.', 'تتغير صورة الغد عندما يتغير من حولك.'],
    ['يتحرك الأثر في الداخل، في ما لا يراه أحد: أحلامك وخوفك وراحتك الصامتة.', 'قد تحتاج إلى عزلة لطيفة، تسمع فيها ما لا تسمعه في الزحام.', 'تهدأ بعض الأمور حين تتركها تمرّ دون محاولة تفسيرها.']
  ];
  for (var q = 0; q < 12; q++) { MO2[q] = MO2[q].concat(MO3[q]); HS2[q] = HS2[q].concat(HS3[q]); ADV2[q] = ADV2[q].concat(ADV3[q]); }
  function vpick(a, k) { var n = a.length; return a[(((Math.floor(k)) % n) + n) % n]; }
  function vday() { return seed(); }
  var PNO2 = [
    ['القمر وحده بين الكواكب يتبدّل في يومك لا في سنتك. تتغير نبرتك بين الصباح والمساء فتظن أنك مزاجي، وأنت في الحقيقة ماشٍ مع قمر يغيّر بيته كل يومين تقريبًا.', 'ليس كل مزاج تحمله اليوم تقريرًا عن حياتك. بعضه مرور عابر للقمر على باب معين فيك، ومن يعرف ذلك يخفّف حكمه القاسي على نفسه.'],
    ['أسوأ سوء فهم يقع حين يظن كل طرف أنه شرح نفسه بوضوح. عطارد لا يسأل كم تكلمت، يسأل هل وصل ما قصدته أم ما اعتدت قوله.', 'كثير من خصوماتنا ليست خلافًا في الرأي، بل خلاف في الصياغة. وعطارد يجعلك تلتفت إلى هذا الفرق قبل أن تُصدر حكمًا على أحد.'],
    ['الزهرة لا تعدك بالرومانسية، بل بوضوح ما تحتاجه من القرب. وهي تكشف الفرق بين من تعامله بحب ومن تعامله بتهذيب فقط.', 'ما نسميه ذوقًا هو في أصله حنين. نختار اللون والعطر والوجه الذي يشبه راحة مرّت بنا ذات يوم، والزهرة تدلّك على منبعها.'],
    ['الوضوح الذي تجلبه الشمس قد يوجع. حين تنير زاوية تجنبتها طويلًا، لا تؤذيك هي، بل معرفتك بها.', 'موسم الشمس يختبر قدرتك على أن تكون مرئيًا دون اعتذار. وكثيرون لا يتعبون من الجهد، بل من الظهور نفسه.'],
    ['تعبك في هذه الأيام قد لا يأتي من كثرة العمل، بل من كثرة ما كتمته. والغضب المكتوم يستهلك من الطاقة أكثر مما يستهلك الغضب المعلن.', 'المريخ لا يطلب منك أن تنتصر. يطلب أن تتحرك. وأصعب خطوة دائمًا هي الأولى، أما ما بعدها فأخف مما رسمه خيالك.'],
    ['المشتري كريم في وعوده، ومن لا ينتبه يظن الفرصة مضمونة. والتوسع بلا حدود ينقلب في آخره إلى تشتت.', 'الحظ الذي يتحدث عنه الناس هو في أغلبه استعداد سابق. يفتح المشتري الباب، لكن من تهيأ هو الذي يعبر.'],
    ['زحل يكافئ من لا ينتظر مكافأة. من يعمل بصبر ودون تصفيق يكتشف بعد حين أن الأرض ثبتت تحت قدميه.', 'خوفك من زحل هو في العمق خوف ألا تكون جديرًا. وزحل لا يقيس الجدارة بما تحققه، بل بما تصر عليه حين لا ينظر إليك أحد.'],
    ['المفاجأة عند أورانوس ليست غدرًا. هي همسٌ تجاهلته أسابيع فعاد إليك بصوت عالٍ.', 'حاجتك إلى الحرية قد تجرح من يحبك إن لم تشرحها. أورانوس يطلب التغيير، ولا يطلب أن تُغلق الباب بعنف وراءك.'],
    ['يتشابه الحدس والوهم في أول الطريق. الفرق أن الحدس يهدأ معك، أما الوهم فيستعجلك.', 'أجمل ما في نبتون الرحمة، وأخطر ما فيه أن تُنقذ من لا يريد النجاة. فتّش عن المكان الذي تنتهي فيه رحمتك ويبدأ فيه استنزافك.'],
    ['التحول لا يبدو جميلًا وهو يجري. يبدو فراغًا وتفككًا، ثم نفهم لاحقًا أنه كان بناءً جديدًا.', 'بلوتو يكشف مصدر القوة الحقيقي: من لا يحتاج إلى السيطرة على كل شيء. وفي التخلي عنها تجد قوة لم تكن تعرفها.']];
  var PSC2 = [
    ['تجلس بين الناس والجميع يضحك، وتشعر أنك خارج الغرفة. لا داعي لمحاكمة نفسك، فهذا مزاج يمرّ ولا يعني أنك غريب.', 'تفتح الثلاجة بلا جوع، وتتصفح هاتفك بلا هدف. جسدك يبحث عن راحة، فاعرف ما يريده فعلًا: نومًا، أم حضنًا، أم هواءً نظيفًا.'],
    ['تكتب رسالة طويلة ثم تختصرها في كلمتين. حدسك يقول إن الاختصار أصدق، فاحتفظ به.', 'يقول أحدهم جملة عابرة فتبني عليها قصة كاملة. توقف عند الجملة نفسها قبل أن تكمل القصة.'],
    ['تنتقي ثيابك باهتمام زائد، أو تنتظر مكالمة وأنت تدّعي أنك لا تنتظر. القلب يعلن عن نفسه بالتفاصيل الصغيرة.', 'تمرّ بمقهى أو محل فتشتري شيئًا جميلًا لا تحتاجه. أحيانًا نشتري الجمال، وأحيانًا نشتري المواساة، وتعرف أنت أيهما الآن.'],
    ['يتيح لك أحدهم أن تتكلم عن إنجازك فتتلعثم، لأنك لم تعتد أن تُرى. تدرّب على جملة واحدة: هذا ما فعلته.', 'تقرر فجأة أن تبدأ شيئًا أجلته طويلًا. لا تنتظر الحماس، فعشر دقائق من العمل تكفي لتفتح الباب.'],
    ['تقود أو تمشي بسرعة أكبر من المعتاد، ويبدو لك الجميع بطيئين. الطاقة تطلب حركة، فامنحها طريقًا آمنًا.', 'تسمع كلمة تجرحك فتشتعل. ثلاثة أنفاس عميقة تفصل بين ردّ تندم عليه وردّ تفتخر به.'],
    ['تلتقي بمن يحكي بحماس عن فكرته، فيشتعل فيك رغبة في الانضمام. قبل أن تقول نعم، احسب ما سيكلفك من وقتك.', 'تجد نفسك أكرم من المعتاد، فتدفع أو تعطي أو تسامح. الكرم جميل، لكن حذارِ أن تعطي كي تُحَب.'],
    ['تنظر إلى قائمة مهام طويلة فيثقل صدرك. اختر مهمة واحدة وأنجزها، وسترى كيف يتبدل وزن القائمة كلها.', 'تعتذر عن حدودك في كل مرة. جرّب هذا الأسبوع أن تقول جملة واحدة بلا اعتذار، وراقب كيف يتفاعل من حولك.'],
    ['يُلغى موعد أو تتأخر خطة، فتشعر بضيق يخفي ارتياحًا. وهذا الارتياح معلومة عنك تستحق أن تُسمع.', 'تباغتك رغبة في تغيير تسريحتك أو ترتيب غرفتك أو الطريق الذي تسلكه. التغيير الصغير بروفة للأكبر منه.'],
    ['تغمرك رغبة في البكاء أو في الصمت بلا سبب ظاهر. دع الدمعة تمر، فهي في أحيان كثيرة طريق إلى الصفاء.', 'تقابل شخصًا فتحس أنه خرج من حلم. تمهّل قليلًا، فالضباب يجمّل الأشياء قبل أن ينقشع.'],
    ['تكتشف أن شيئًا كنت تتمسك به لم يعد يهمّك. لا تلُم نفسك على هذا الفتور، فقد يكون نضجًا يتخفى.', 'تعود إلى ذهنك ذكرى قديمة بقوة غير معتادة. دعها تقول ما عندها، ثم دعها تمضي.']];
  var PDO2 = [
    ['خذ مساءً هادئًا وأطفئ الضوء الساطع، ثم دوّن ثلاثة أشياء شعرت بها اليوم دون شرح.', 'القرار الكبير في ذروة الشعور يُحمل إلى الصباح، فالصباح يعرف ما لا يعرفه المساء.'],
    ['اجعل رسائلك أقصر وأوضح، وأعد قراءة المهم منها قبل أن تضغط على إرسال.', 'خصص وقتًا للقراءة أو الكتابة بلا مقاطعات، فعقلك اليوم يعمل بأحسن صورة حين يتركز.'],
    ['قل لمن تحب كلمة طيبة بلا مناسبة، وسترى كيف يتبدل الجو.', 'عنايتك بمكان جلوسك، من إضاءة ورائحة وترتيب، تهدّئ ما في داخلك أكثر مما تتوقع.'],
    ['اكتب ما تريد أن تُعرف به بعد سنة، ثم اختر عملًا صغيرًا واحدًا يقربك منه هذا الأسبوع.', 'اسمح لنفسك بفرح لا يحتاج إلى مبرر. الشمس تضيء من يفتح لها نافذة.'],
    ['ابدأ بأصعب مهمة أولًا، فاليوم كله يخف بعدها.', 'امشِ نصف ساعة قبل أي خلاف، ثم تكلم بصوت أخفض مما تريد.'],
    ['تعلّم شيئًا جديدًا أو ساند أحدًا، فالمشتري يكبر مع العطاء المدروس.', 'ضع سقفًا لما تلتزم به حتى لا يتحول الحماس إلى إنهاك.'],
    ['ضع جدولًا بسيطًا والتزم بجزء منه فقط. الاستمرار أثمن من الكمال.', 'خصّص هذا الأسبوع «لا» واحدة لشيء يستنزفك، وقلها بلا شرح طويل.'],
    ['جرّب عادة جديدة لثلاثة أيام فقط، وراقب ما الذي يتغير فيك.', 'حين يتبدل جدولك فجأة، ابحث عن الفرصة المخبأة في التغيير قبل أن تحاسب الظروف.'],
    ['اترك للصمت أو الصلاة أو الموسيقى وقتًا ثابتًا، وقلل ما يشتت حواسك.', 'دوّن أحلامك بدل أن تتركها تتبخر، ثم اختر منها جزءًا واحدًا قابلًا للتنفيذ.'],
    ['تخلص من شيء مادي لم تعد تحتاجه، فما في الخارج يعكس ما في الداخل.', 'دوّن الأنماط التي تتكرر في علاقاتك. الوعي بها أول مسافة تقطعها نحو التغيير.']];
  /* v64: reader sections multiplied (order of PK: moon mercury venus sun mars jupiter saturn uranus neptune pluto) */
  var PEL3 = [
    ['تقف في المطبخ لا تريد شيئًا بعينه، ثم تجد نفسك تأكل ما كانت تطبخه أمك في أيام المرض. القمر يمرّ بك على باب قديم، وليس عليك أن تعرف لماذا.', 'ترد على رسالة بنبرة أبرد مما تقصد، ثم تقضي ساعة في أسف صامت. مزاجك اليوم يسبق كلماتك بخطوة، فاحسب الخطوة قبل أن تتكلم.', 'يبكيك إعلان قصير أو أغنية في سيارة أجرة. لا خلل فيك، فهو فقط أقرب إلى سطحك من العادة.', 'تحتاج إلى سقف تعرفه، فتعود من الشغل أبكر وتغلق الباب على الدنيا. اليوم يعدّ الراحة عملًا لا كسلًا.'],
    ['تكتب الرسالة ثلاث مرات ثم ترسل الأولى. وفي المساء تدرك أن الثالثة كانت الأصح. عطارد يسرع يدك أكثر من حكمتك.', 'تسمع جملة في الحافلة فتبدأ بها أفكارًا عن حياتك كلها. ذهنك اليوم ينسج من أي خيط ثوبًا، فانتبه أي ثوب تلبس.', 'تنسى مفتاحًا أو موعدًا صغيرًا، وتضحك لأن رأسك كان في مكان آخر. التفاصيل تهرب منك حين يجري عقلك.', 'يطول حديث على الهاتف وتنتهي منه أخف. لا شيء يشرح لك نفسك مثل أن تسمعها بصوتك.'],
    ['ترى قميصًا في واجهة فتتوقف أمامه كأنه يعرفك. الزهرة تفتح عينك على ما يليق بك فعلًا، لا على ما يلمع فقط.', 'يمرّ يوم بلا كلمة حب واحدة، ثم يعطيك أحدهم قطعة حلوى بلا مناسبة فتتحسن الدنيا. اللطف الصغير يعمل اليوم ما لا تفعله الوعود.', 'تقف أمام مرآتك أطول من العادة، وتحب ما ترى أكثر مما اعتدت. خذ هذه المحبة معك إلى الخارج.', 'تتحدث مع شخص عزيز فتسمع في صوته ما لم يقله. القرب اليوم يُقرأ من النبرة قبل الكلمات.'],
    ['تدخل غرفة اجتماع فتعرف دون أن تقصد أن الأنظار متجهة إليك. الشمس تعطيك حضورًا، فلا تضيّعه في إثبات ما لا يحتاج إثباتًا.', 'يمرّ عليك مديح فلا تصدقه، ثم تلاحظ أنك كنت تنتظره. حاجتك إلى أن تُرى حاضرة اليوم بلا خجل.', 'تستيقظ بطاقة تكفي ليوم ونصف، فتبدأ مشروعًا مؤجلًا قبل أن تفكر. اغتنم هذا الدفء قبل أن يتبدد.', 'تتراجع خطوة أمام من يرفع صوته، وتشعر بعدها أنك لم تكن أنت. الشمس تذكّرك بأن مكانك ليس بحاجة إلى إذن.'],
    ['تتحرك سيارتك بين الازدحام فتشتعل لأن أحدًا لم يعطك الطريق. المريخ يسخّن الصبر، فتنفّس قبل أن تضغط الزمّور.', 'تنهي في ساعة ما كان يستغرق يومًا، ثم تتساءل ماذا تفعل بباقي الطاقة. اجعلها في جسدك: مشي سريع أو درج.', 'تقول جملة حادة لمن لا يستحقها، وتعتذر بعد خمس دقائق. السرعة اليوم هي العدو، لا الغضب.', 'يغريك تحدٍّ لم تطلبه، فتقبله لأن النار فيك تحب أن تُختبر. اختر معاركك بعد أن تهدأ اليد.'],
    ['تفتح بريدًا فتجد فرصة لم تتوقعها، ثم تفتح آخر فتجد عبئًا. المشتري يوسّع الأمور كلها، حلوها وثقيلها.', 'تقول نعم لأكثر مما تقدر لأن قلبك كريم اليوم. الكرم جميل، لكن الوقت عملة أيضًا.', 'تتذكر أنك كنت واثقًا من نفسك أكثر مما أنت الآن، فتبتسم لأن شيئًا فيك يعود. التفاؤل يطرق الباب هذه الأيام.', 'تفكر في رحلة أو دراسة أو انتقال، ولا تتحرك. الأفق مفتوح، لكنه لا يمشي إليك.'],
    ['تُنجز مهمة طويلة ببطء، ثم تدرك أن البطء كان هو الطريق. زحل لا يستعجلك، لكنه يحاسب على ما لا تتمه.', 'تعود متعبًا وتجد ما تركته مؤجلًا ينتظرك. ما عمله اليوم قد يريح غدك أكثر من أي إجازة.', 'تشعر بثقل مسؤولية لم يحملها أحد معك، فيرق قلبك لمن حملوا مثلها. التعب يكشف لك من كان بجانبك.', 'يقول لك أحدهم لا بهدوء، فتكتشف أن الحدود تريحك أيضًا. زحل يعلّمك أن تقول لا دون عنف.'],
    ['ينقطع الإنترنت أو الكهرباء لحظة، وفي الظلام تخطر لك فكرة لم تخطر منذ سنين. أورانوس يهز الروتين ليرى ما تحته.', 'يقترح عليك أحدهم تغييرًا مفاجئًا، فيصدك خوفك ثم يشدك فضولك. اترك نصف الباب مفتوحًا.', 'تقول شيئًا غير متوقع في اجتماع، فتصمت القاعة ثم يضحك أحدهم. جرّب أن تكون أغرب قليلًا من عادتك.', 'تضيق بنظام وضعته بنفسك قبل شهور. الشيء الذي كان يحميك قد يكون اليوم قيدًا خفيفًا.'],
    ['تغفو على الأريكة فتحلم بمكان لم تزره، وتصحو بحنين غريب إليه. نبتون يمدّ خيوطه بين الواقع والخيال.', 'تسمع قصة حزينة لغريب فتحملها معك إلى المساء. رهافتك اليوم عميقة، فاحمِ نفسك من تيار ليس لك.', 'تؤجل قرارًا لأن الصورة غير واضحة، وهذا صحيح. لا تحسم في الضباب.', 'تتخيل حديثًا مع من فقدت، فتخف همومك قليلًا. الخيال أحيانًا يرمم ما لا يرممه الكلام.'],
    ['تلاحظ في المرآة نظرة لا تعرفها، كأنك قررت شيئًا دون أن تخبر نفسك. بلوتو يعمل في العمق قبل أن يظهر على السطح.', 'يمرّ بك موقف صغير يوقظ غضبًا قديمًا أكبر من الموقف. لا تعاقب الحاضر على ما فعله الماضي.', 'تقرر أن تترك عادة أو علاقة أو فكرة، وتشعر بخفة مخيفة. النهايات عند بلوتو لا تعلن نفسها بالصخب.', 'يأتيك سؤال بلا مقدمة: ماذا أريد حقًا؟ وجوابه ليس ما اعتدت أن تقوله.']
  ];
  var PHG3 = [
    ['تشعر به في صدرك وبطنك قبل رأسك: ثقل لطيف أو خفقة بلا سبب. القمر يتكلم بالجسد أولًا.', 'يظهر في ما تأكله وما تشتهيه، وفي النوم الذي يتأخر أو يطول. راقب جسدك فهو يقرأ المزاج.', 'تلمحه في الأمكنة التي تحبها وتلك التي تتجنبها، فمزاجك يصف لك أين تنتمي اليوم.', 'يأتي في الصور القديمة والأغاني التي تعرفها، وفي رغبة في أن يُسأل عنك.'],
    ['تحس به في رأسك وكتفيك: أفكار لا تتوقف وشد في الرقبة. عطارد يعمل ما بين الأذن والفم.', 'يظهر في يديك: تكتب وتمسح وتفتح تطبيقات بلا هدف. اليدان تعبّران عن عقل لا يستقر.', 'تشعر به في الكلمات التي تفلت منك أو التي تتأخر عليك.', 'يمر في أنفاسك السريعة وفي حاجتك إلى أن تقول ما تفكر فيه لمن يفهم.'],
    ['تلمسه في الحلق والقلب: رغبة في كلمة رقيقة أو في إنصات طويل. الزهرة تحب المحسوس والجميل.', 'يظهر في ذوقك: ما تلبس وما تشتري وما تختاره من موسيقى. اختياراتك اليوم تكشف قلبك.', 'تحسه دفئًا في اليدين حين يلمسك أحد بلطف، أو برودة حين لا يفعل.', 'يمرّ في الجلد والوجه، فتبدو أجمل حين تُحَب وأنهك حين لا.'],
    ['يظهر في الصدر والظهر: نبض أقوى واستقامة تفرضها الشمس حتى على كتفيك.', 'تحسه في عينيك: لمعة حين ترى ما تحب، وانطفاء حين تُهمَل.', 'يصعد في طاقتك حين تعمل شيئًا يشبهك، ويهبط حين تتصنع.', 'يمر في القلب الذي يحب أن يُرى، وفي المفاصل التي تتيبس إن أطلت الجلوس.'],
    ['يظهر في العضلات والفك: شد في الكتفين وحاجة إلى الحركة. المريخ يسكن الجسد قبل الكلام.', 'تحسه حرارة في الوجه ويدين تريدان أن تفعلا شيئًا، فامنحهما مهمة.', 'يظهر في النوم القصير واليقظة السريعة، وفي رغبة في إنهاء كل شيء الآن.', 'يمرّ في الرأس إذا غضبت وفي المعدة إذا كتمت، فاختر طريقًا للتفريغ.'],
    ['يظهر في الكبد والفخذين كما تقول التقاليد، وفي شهية أوسع من العادة. المشتري يملأ ما يلمسه.', 'تحسه انشراحًا في الصدر وبحاجة إلى الهواء الطلق، فاخرج قليلًا.', 'يظهر في الوزن والتعب إن أفرطت، فالسعة تغري بالإفراط.', 'يمر في الضحك الذي يخرج بلا حساب، وفي رغبة في مشاركة ما عندك.'],
    ['يظهر في العظام والركبتين والظهر: ثقل يطلب منك أن تجلس ثم أن تنتصب. زحل يعلّم الجسد الحدود.', 'تحسه برودة في الأطراف وإرهاقًا لا يشبه التعب الجميل. نم أكثر وكثّف الدفء.', 'يظهر في الأسنان والمفاصل عند الإجهاد، فلا تهمل أي ألم يتكرر واستشر طبيبًا.', 'يمر في كتفين تحملان أكثر من اللازم، فحاول أن تنزل عنهما شيئًا.'],
    ['يظهر في الأعصاب: ارتجافة خفيفة وصعوبة في الجلوس. أورانوس يوقظ الجسد كما يوقظ الحياة.', 'تحسه كهرباء في الرأس وأرقًا غريبًا، فخفف المنبهات وامشِ قليلًا.', 'يظهر في الحركات المفاجئة وفي رغبة في تغيير المكان فورًا.', 'يمر في الأطراف والجلد كوخز خفيف، فاسمعه لكن لا تفسّره كله.'],
    ['يظهر في الحواس الرقيقة: صداع لطيف ونعاس ثقيل وحساسية للروائح. نبتون يذيب الحدود الجسدية.', 'تحسه في القدمين والنوم العميق، وفي رغبة في الماء والعزلة.', 'يظهر في تعب غير مفسَّر، وهنا لا تهمل الراحة ولا الفحص الطبي إن طال.', 'يمر في الأحلام المتتابعة التي تسقط حين تستيقظ كأنها ماء بين الأصابع.'],
    ['يظهر في البطن والعمق: شعور بالضغط ثم بتحرر مفاجئ. بلوتو يعمل تحت الجلد.', 'تحسه في النَفَس العميق الذي يبحث عن مكان، وفي رغبة في التخلص من شيء قديم.', 'يظهر في الأرق في ساعات الفجر، وفي الحاجة إلى صمت طويل.', 'يمر في الجسد كقشعريرة حين تقترب من حقيقة تعرفها ولا تقولها.']
  ];
  var PNO3 = [
    ['ما لا يقوله أحد عن القمر أنه يعرف أسرارك قبل أن تعرفها. يرفع إلى السطح ما نسيت أنك دفنته، ثم يتركك تقرر إن كنت ستنظر إليه أو تعيده.', 'القمر لا يطلب منك أن تفهم شعورك، بل أن تسمح له بالمرور. ومن يقاوم المرور يحبس الموج في صدره.'],
    ['ما لا يقوله أحد عن عطارد أن أكثر سوء الفهم في حياتنا ليس عداوة بل سرعة. كلمة قيلت على عجل تسكن سنوات في ذاكرة أحدهم.', 'عطارد لا يقيس ذكاءك بعدد ما تعرف، بل بقدرتك على الانتظار قبل الرد. وفي هذا الانتظار يظهر معنى الجملة كله.'],
    ['ما لا يقوله أحد عن الزهرة أنها لا تعدك بالحب بل بالقيمة. ومن لا يعرف قيمته يقبل الحب أقل من حقه ويظنه كثيرًا.', 'الزهرة تحب البساطة: وردة في الوقت المناسب، ورسالة لم تكن منتظرة. والقلب يمتلئ بالصغير أكثر مما يمتلئ بالكبير.'],
    ['ما لا يقوله أحد عن الشمس أن الحضور ليس ضجيجًا. بعض أقوى الناس حضورًا يدخلون الغرفة فتسكن، لأنهم لا يحتاجون إلى إقناعها.', 'الشمس تضيء ما تحتاج أن تراه عن نفسك، حتى ما تفضل أن تتجنبه. ومن يتحمل ضوءها يكبر.'],
    ['ما لا يقوله أحد عن المريخ أن الغضب غالبًا حزن لم يجد كلمات. يرتدي ثوب القوة لأن الحزن يخجل.', 'المريخ يحب الحسم، لكن الحسم الحقيقي يأتي بعد أن تعرف ماذا تريد. وقبل ذلك هو حركة بلا اتجاه.'],
    ['ما لا يقوله أحد عن المشتري أن السعة أحيانًا تُضيّع ما بين يديك. الكثير من الفرص قد يصير عذرًا لعدم اختيار واحدة.', 'المشتري يكافئ من يفتح ويعمل، لا من يفتح وينتظر. وحظه لا يكره من يتحرك.'],
    ['ما لا يقوله أحد عن زحل أنه أكثر الكواكب إنصافًا. لا يعاقب بل يظهر لك ما بنيت، فإن كان على رمل ظهر الرمل، وإن كان على صخر لمع الصخر.', 'زحل لا يخيف إلا من يهرب منه. ومن جلس معه ثقيلًا في الليل وجده في الصباح أستاذًا هادئًا.'],
    ['ما لا يقوله أحد عن أورانوس أن الحرية التي يطلبها لا تعني أن تهرب بل أن تختار. من لم يجرب البقاء باختياره لا يعرف معنى الرحيل.', 'أورانوس يفتح نافذة في الجدار الذي ظننته مغلقًا، لكنه لا يدخلك منها. عليك أن تمدّ قدمك.'],
    ['ما لا يقوله أحد عن نبتون أن الضباب نعمة أحيانًا، فهو يمنعك من رؤية ما لا تقدر عليه بعد. لكنه يتحول إلى خطر حين تبني عليه قرارًا.', 'نبتون يحب أن تحلم، لكنه يطلب أيضًا أن تعود. والحلم الذي لا يعود بصاحبه إلى الأرض يسرقه.'],
    ['ما لا يقوله أحد عن بلوتو أن أصعب ما يطلبه هو أن تعترف بما تحاول إخفاءه. ومن اعترف انهار الجدار الذي يتعب في حمايته.', 'بلوتو لا يهدم لأنه قاسٍ، بل لأن ما تحته أصدق. وما يُهدم برفق يُبنى برفق.']
  ];
  var PSC3 = [
    ['تطفئ الضوء وتستلقي، فيأتي في الظلام اسم أو وجه أو رائحة بيت قديم. لا تطرده ولا تتبعه. اتركه يجلس قليلًا ثم ينهض كما جاء.', 'تقرر أن تنظف الغرفة فجأة في منتصف الليل. القمر يطلب منك أن ترتب ما في الداخل بتنظيف ما في الخارج.'],
    ['تفتح المحادثة وتجد رسالة تأخرت عنها أسبوعًا. تكتب سطرين، فيخف وزنها من صدرك كله. عطارد يفضل الجملة الصغيرة الصادقة على الاعتذار الطويل.', 'تقرأ شيئًا فتتذكر نصف معلومة وتبحث عنها ساعة، ثم تكتشف أن البحث نفسه كان أجمل من الجواب.'],
    ['تضع عطرًا لم تضعه منذ مدة، فيسألك أحدهم عنه. وفي ثانية تشعر أنك مرئي. الزهرة تعمل في التفاصيل الصغيرة.', 'تقضي مساءً مع من تحب دون أن تفعلا شيئًا يُذكر، وتعود وأنت أخف من حفلة كاملة.'],
    ['يطلب منك أحدهم رأيك أمام الآخرين، فتتكلم بلا تحضير، ويصغي الجميع. تعود إلى بيتك وأنت أكبر قليلًا. الشمس تعطي دورها لمن يقدّمه.', 'تقف في الشمس دقائق في الطريق، فتشعر كأن شيئًا قديمًا في صدرك يُدفأ.'],
    ['تركض أو تصعد الدرج بسرعة، وتشعر بالحرارة تخرج منك مع التعب. المريخ يهدأ حين تعطيه جسدًا يتعب.', 'تواجه شخصًا بجملة كنت تحضرها، فتخرج أهدأ مما كتبتها. الحدة حين تُترك تتحول إلى وضوح.'],
    ['يعرض عليك أحدهم فرصة بصيغة غير رسمية، فتحس أن وراءها بابًا أوسع. المشتري يفتح الأبواب لمن يمدّ يده أولًا.', 'تقرأ عن مكان بعيد وتفتح الخريطة بلا سبب. هذا الحنين إلى الأبعد إشارة تستحق أن تُسمع.'],
    ['تقف أمام قائمة مهام طويلة، وتختار واحدة منها فقط. تنهيها فتشعر بأن القائمة أقصر مما كانت. زحل يحب الخطوة الواحدة المكتملة.', 'تقول لا لدعوة مجاملة، وتنام تلك الليلة أعمق من أي ليلة هذا الأسبوع.'],
    ['يتغير مسارك المعتاد بسبب طريق مغلق، فتكتشف شارعًا لم تره. أورانوس يخرجك من الخط المألوف لتراه من جديد.', 'تتلقى خبرًا غير متوقع يقلب مخططات اليوم، فتضحك قبل أن تغضب.'],
    ['تنظر إلى البحر أو إلى السماء طويلًا بلا هدف، فتشعر أن حدودك أوسع. نبتون يقرّب ما بعيد.', 'تسمع موسيقى فتغمض عينيك، وتدمع دون أن تعرف لماذا. دع الدمعة تقول ما لا تقوله الجمل.'],
    ['تفتح درجًا قديمًا وتجد شيئًا يخصك، فتجلس على الأرض وتقرأه. بلوتو يعيد إليك ما تركته لتعرف من أين بدأت.', 'تقرر أن تتخلص من أشياء لا تحتاجها، وتشعر بعد ذلك بأن غرفتك وصدرك اتسعا معًا.']
  ];
  var PDO3 = [
    ['أعطِ مزاجك مساحة ثم قرر. ابتعد عن رسائل الغضب، وقدّم لنفسك شيئًا دافئًا، وإن كان الحنين ثقيلًا فكلّم من يعرفك.', 'رتب ركنًا صغيرًا في بيتك يشبه الراحة، واجلس فيه عشر دقائق بلا هاتف.'],
    ['اكتب النقاط قبل أن تتكلم، وراجع الرسالة مرة أخيرة قبل الإرسال. وإن أخطأت في كلمة فصححها ببساطة.', 'خصص ساعة لشيء واحد بلا مقاطعة، فعقلك اليوم يحتاج إلى مجرى واحد.'],
    ['اعتنِ بما يسرّ عينك وجسدك: وجبة جميلة وملابس مريحة ومكان نظيف. ثم قل لمن تحب كلمة رقيقة دون مناسبة.', 'اشترِ لنفسك شيئًا صغيرًا بحبّ، لا بعد حساب طويل، وراجع ما يضر ميزانك بهدوء.'],
    ['ابدأ بما يعطيك حضورًا حقيقيًا لا استعراضًا. واذكر لنفسك ما تفخر به قبل أن تسمعه من غيرك.', 'خذ عشرين دقيقة في الشمس أو في مكان مفتوح، وتحرك بما يشبهك.'],
    ['حوّل الطاقة إلى حركة: مشي سريع أو رياضة أو عمل بيدين. وأجّل الجدال الحاد ساعة، فالغضب يخف مع الدم الجاري.', 'اختر معركة واحدة تستحق، ودع الباقي. القوة في الاختيار.'],
    ['اعرض فكرة أو اطلب شيئًا كنت تخجل منه، فاليوم أكثر كرمًا مما تظن. ولا تعد بما لا تقدر عليه.', 'دوّن ما تريد أن يكبر في حياتك هذه السنة، وانظر هل ما تفعله يخدمه.'],
    ['أتمّ مهمة صعبة بالتدريج ولا تنتظر الحماس. ثم كافئ نفسك بنوم مبكر أو بوجبة مريحة.', 'ضع حدًّا لطيفًا لمن يستهلك وقتك، وقلها بهدوء: لا أستطيع الآن.'],
    ['جرّب شيئًا واحدًا مختلفًا في روتينك: طريق أو طعام أو ترتيب. وراقب كيف يستجيب لك اليوم حين تتحرك قليلًا.', 'اكتب فكرتك المجنونة قبل أن تُسكتها، ثم قرر بعد النوم إن كانت تستحق.'],
    ['امنح الخيال وقتًا مع الموسيقى أو الماء أو الكتابة، ثم عد إلى الأرض بخطوة عملية صغيرة.', 'لا توقع ولا تعد في أمر غامض اليوم. انتظر حتى تتضح الصورة.'],
    ['اكتب ما تريد التخلص منه ثم مزّق الورقة، وقل لنفسك الجملة الصعبة بصدق. بعد ذلك نم باكرًا.', 'اطلب من نفسك الصدق في أمر واحد اليوم، ولو كان ثمنه ارتباكًا قصيرًا.']
  ];
  var PGEN3 = [
    ['القمر أقرب الأجرام إليك، ولذلك يمسّ أدق ما فيك: مزاجك وحاجتك إلى الأمان. لا يمنحك أحداثًا كبرى بل طقسًا داخليًا يتبدل كل ساعات.', 'هو صاحب الأيام الصغيرة: ما تحتاجه الآن، وما يرقّ قلبك. وعبوره يلوّن اليوم لا السنة.'],
    ['عطارد رسول الكواكب: يمرّ بالفكر والكلام والمعلومة والرسالة. وأثره أن ترى الأمور بسرعة، وأن تقول أكثر مما تقصد أو أقل.', 'يحكم الطريق بين الرأس واللسان، فحين يتغير إيقاعه يتغير إيقاع حديثك وقراءتك وانتباهك.'],
    ['الزهرة تحكم ما تحبه وما تقدّره، وطريقتك في القرب والجمال والمال. وعبورها يلوّن العلاقات والذوق.', 'هي مرآة قيمتك: ما تقبله من الناس وما ترفضه، وما تستحقه حقًا في نظرك.'],
    ['الشمس هي مركز الصورة: هويتك وحيويتك وما تريد أن تُرى به. عبورها يضيء ما في حياتك من حضور وطاقة.', 'تدل الشمس على الأنا التي تنمو: ما تفخر به وما تبتغيه. وحيث تمرّ ترتفع الحرارة والحاجة إلى المعنى.'],
    ['المريخ كوكب الحركة والدافع: يمسّ شجاعتك وغضبك ورغبتك في الفعل. وعبوره يرفع الطاقة وأحيانًا حدّتها.', 'هو الشرارة التي تحرك الأمور: دون رقابة تحرق، ومعها تبني.'],
    ['المشتري كوكب السعة: يتصل بالثقة والفرص والمعنى والكرم. وعبوره يفتح الأبواب ويكبّر الأمور.', 'هو الأمل المنظم: ما تؤمن أنه ممكن وما ترجو أن ينمو.'],
    ['زحل كوكب الحدود والزمن: يمسّ الالتزام والصبر والمسؤولية. وعبوره يطلب الجدية ويكافئ المثابرة.', 'هو المعلم الصامت: يعلّمك أن ما يدوم يُبنى ببطء، وأن الحدود شكل من الرعاية.'],
    ['أورانوس كوكب المفاجأة والاستقلال: يقطع المألوف ويدعو إلى التجديد. عبوره بطيء لكن أثره في الجيل كله.', 'هو الشرارة الغريبة: يهزّ ما تجمّد ليظهر ما يريد أن يتحرر.'],
    ['نبتون كوكب الخيال والحدس والذوبان: يمسّ أحلامك وحساسيتك وما لا يُقال. عبوره بطيء يلوّن جيلًا بكامله.', 'هو الضباب الجميل: يفتح للروح ما لا تراه العين، ويطلب منك ألا تضيع فيه.'],
    ['بلوتو كوكب التحول العميق: يمسّ القوة والنهايات والبدايات الصامتة. عبوره بطيء جدًا وأثره طويل.', 'هو صاحب الأعماق: لا يهتم بالسطح، بل بما تحت الجلد وما تتجنب أن تراه.']
  ];
  for (var q2 = 0; q2 < 10; q2++) { PNO2[q2] = PNO2[q2].concat(PNO3[q2]); PSC2[q2] = PSC2[q2].concat(PSC3[q2]); PDO2[q2] = PDO2[q2].concat(PDO3[q2]); }
  var SGFT = ['في برج {s} يأخذ هذا كله لون «{f}».', 'وحين يمرّ في {s} يصبغ المعنى بنبرة «{f}».', 'برج {s} يعطيه صوتًا خاصًا: «{f}».', 'يكتسب في {s} طابع «{f}»، فتظهر آثاره بهذا اللون.', 'نبرة {s} هنا هي «{f}»، وبها تقرأ ما يجري.', 'هو في {s} أقرب إلى «{f}» منه إلى أي شيء آخر.'];
  /* v65: warm scene-based angle texts (replace the abstract aspect templates in forecasts and angle pages) */
  var ASPW = {
    0: {
      sun: ['اليوم يلتصق مزاجك بما تريده أنت لا بما يريده الناس. تدخل مكانًا فتشعر أن صوتك أوضح من العادة، وقد تقول جملة لم تتوقع أن تقولها بهذه القوة. استعملها في شيء يستحق، فهي لن تبقى بهذه الحدة طويلًا.', 'قلبك وإرادتك في نقطة واحدة اليوم، فلا تتأرجح بين ما تحس وما تريد. ربما تبدأ ما كنت تؤجله، أو تقول لأحد ما في خاطرك دون لف. اختر أمرًا واحدًا وأعطه كل هذا الوضوح.'],
      mercury: ['كل ما يمرّ في رأسك يخرج اليوم كلامًا. قد تكتب رسالة طويلة تشرح فيها ما شعرت به أسبوعًا، أو تقول لصديق ما لم تقله من قبل. وفي هذا خير، لكن اقرأ ما كتبت مرة قبل أن ترسله.', 'عقلك ومشاعرك يتحدثان بصوت واحد، فتفهم نفسك أسرع من المعتاد. ربما تجد الكلمة التي كنت تبحث عنها منذ أيام. دوّنها قبل أن تضيع.'],
      venus: ['اليوم يرقّ قلبك أكثر مما تحب أن تعترف. قد تتأثر بجملة طيبة قالها أحدهم، أو تشتري شيئًا صغيرًا لأنه جميل فحسب. دع نفسك تحب هذا الشعور دون أن تبحث عن سبب.', 'الود يقترب منك بلا جهد: رسالة دافئة، أو صوت مألوف، أو رغبة في أن تعتني بنفسك. ما تحتاجه اليوم هو اللطف، فمن تعطيه اللطف سيعيده إليك.'],
      mars: ['طاقتك اليوم عالية ومشاعرك أيضًا، فيخرج الشعور فعلًا قبل أن تفكر. قد تغضب لأمر صغير ثم تضحك بعد ساعة. وجّه هذه النار إلى شيء تفعله بيدك: ترتيب، أو مشي سريع، أو مهمة مؤجلة.', 'قلبك مستعد لمواجهة ما تتجنبه، لكنه يتحرك أسرع من حكمتك. انتظر دقيقة قبل الرد على أي استفزاز. بعدها قل ما تريد بهدوء، فقوتك ستصل أكثر.'],
      jupiter: ['اليوم مزاجك واسع ومتفائل، وتميل إلى أن تقول نعم لكل ما يعرض عليك. وهذا جميل بقدر ما تحسب الوقت والجهد. وافق على ما يفرحك فعلًا، واترك الباقي بلا ذنب.', 'يتسع صدرك وتشعر أن الأمور ستسير على ما يرام. قد تأتيك فكرة أو دعوة أو كلمة تشجيع تفتح لك بابًا. خذ ما يناسبك وأعطِ بسخاء ما تستطيع.'],
      saturn: ['اليوم يثقل مزاجك قليلًا، لكنه ثقل يعطيك جدّية. قد تجلس وحدك مع مهمة طويلة، أو تفكر فيما عليك، وتجد أن الهدوء يساعدك. لا تقسُ على نفسك، فهذا ليس حزنًا بل تركيز.', 'تشعر بمسؤولية أكبر من العادة، وبحاجة إلى حدود واضحة. قل لا لما لا تقدر عليه، ونفّذ ما وعدت به. وإن تعبت، ارتح قبل أن تحكم على نفسك.']
    },
    60: {
      sun: ['اليوم يتفق مزاجك مع ما تريده في هدوء. فرصة صغيرة تظهر: دعوة، أو سؤال من أحدهم، أو فكرة تناسبك. إن مددت يدك قليلًا فتحت بابًا أكبر مما تتوقع.', 'تشعر بأن الأمور أخف قليلًا، وأن ما تريده ليس بعيدًا. ابدأ بخطوة واحدة صغيرة اليوم، فلا يلزم أن تكون كبيرة لتغيّر الاتجاه.'],
      mercury: ['كلامك اليوم أسهل وأوضح. جملة قصيرة تقولها لشخص تحتاج إلى حديثه قد تحل ما أرهقك أيامًا. اتصل أو اكتب ولا تؤجل.', 'ذهنك وقلبك يتفاهمان بلطف، فتجد الكلمة المناسبة بسهولة. يوم جيد للاعتذار الصغير أو لطلب كنت تتحرج منه.'],
      venus: ['الود يقترب بلطف: رسالة طيبة، أو لقاء قصير يترك أثرًا جميلًا. خطوة صغيرة منك نحو من تحب تكفي اليوم، فلا تنتظر أن يبدأ هو.', 'يسهل اليوم أن تقول كلمة رقيقة أو أن تقبل كلمة رقيقة. وما تزرعه من لطف في هذه الساعات سيبقى معك أيامًا.'],
      mars: ['تجد في نفسك دفعة خفيفة للحركة دون صدام. أنجز ما تعب قلبك من تأجيله: اتصال، أو ترتيب، أو بداية رياضة بسيطة. الطاقة معك فاستعملها بهدوء.', 'اليوم تعرف ماذا تريد أن تفعل، وتفعله بلا ضجيج. يوم جيد لاتخاذ خطوة عملية دون جدال.'],
      jupiter: ['تلوح فرصة أو دعوة أو كلمة تشجيع، ويكفي أن تقول نعم بهدوء. لا تبالغ ولا تتردد، فاليوم يكافئ من يمد يده بأدب.', 'تفاؤلك اليوم صغير لكنه حقيقي. قد تسمع خبرًا جيدًا أو تجد من يساعدك دون أن تطلب. خذ ما أتاك بامتنان.'],
      saturn: ['اليوم يساعدك صبرك على إنهاء ما كان ثقيلًا. خطوة منتظمة صغيرة تعطي نتيجة ملموسة. لا تتعجل، ولا تتوقف.', 'تجد في الالتزام راحة غير متوقعة. ما تبنيه اليوم ببطء يصمد، فاختر شيئًا واحدًا واعمل عليه بهدوء.']
    },
    90: {
      sun: ['اليوم يشدّك أمران في اتجاهين: ما تريده وما يتوقعه الناس منك. قد تشعر بضيق دون سبب واضح، أو تتساءل هل أنت على الطريق الصحيح. لا تحسم الآن، فالضيق يمرّ ويترك لك وضوحًا.', 'تعترضك مشكلة صغيرة تذكّرك بأنك لست كما تريد أن تكون. لا تجلد نفسك. اختر شيئًا تفعله اليوم يشبهك، حتى لو كان صغيرًا.'],
      mercury: ['اليوم يصعب أن يفهمك الناس كما تقصد، وقد تفهم كلامهم أيضًا بغير ما أرادوا. أعد قراءة رسالتك قبل إرسالها، وإن اشتد الجدال فاسكت قليلًا.', 'رأسك مشغول بفكرتين متعارضتين، ويتعب الكلام بينهما. اكتب ما يدور في بالك على ورقة، فترى ما هو حقيقي وما هو ضجيج.'],
      venus: ['قد تطلب من أحدهم محبة لم تقل إنك تحتاجها ثم تتضايق حين لا يعطيها. اليوم قل ما تحتاجه بصوت واضح ولطيف. وإن شعرت بغيرة صغيرة فاعتبرها إشارة لا حكمًا.', 'ما بين ما تريده وما تقبله في علاقاتك فجوة اليوم. لا تحسم شيئًا في لحظة ضيق، وانتظر حتى تهدأ.'],
      mars: ['صبرك اليوم أقصر، وردودك أسرع من تفكيرك. قد يستفزك موقف صغير فتقول جملة تندم عليها. تنفس قبل أن ترد، واجعل الغضب يخرج بالمشي لا بالكلام.', 'تشعر برغبة في أن تواجه أحدًا أو تنهي شيئًا بسرعة. تمهّل ساعة، فالقرار الذي تتخذه وأنت هادئ أقوى من الذي تتخذه وأنت غاضب.'],
      jupiter: ['اليوم تبالغ قليلًا: وعد أكبر من طاقتك، أو ثقة زائدة بنتيجة. قبل أن تقول نعم لأي طلب، اسأل نفسك كم يستغرق فعلًا وأضف نصفه.', 'قد تنتفخ الأمور في رأسك أكثر من حجمها. خذ نفسًا واختر ما تريد فعلًا، وأجّل الباقي دون شعور بالذنب.'],
      saturn: ['يثقل عليك اليوم ما لم تنجزه، وتشعر أن الطريق أطول مما توقعت. لا تقارن نفسك بغيرك. اختر مهمة واحدة وأنهها، فالتعب يخف حين يبدأ العمل.', 'قد تسمع كلمة ناقدة أو تواجه حدًا لم تكن تتوقعه. لا تأخذها كحكم عليك، بل كإشارة إلى ما يحتاج إلى صبر أكثر.']
    },
    120: {
      sun: ['اليوم يسير ما تشعر به وما تريده معًا بلا مقاومة. تقول كلمة فتُفهم، وتبدأ شيئًا فيسير. لا تتكل على السهولة فقط، بل استثمرها في أمر مؤجل منذ مدة.', 'تشعر براحة داخلية تجعل حضورك دافئًا. الناس يميلون إليك دون أن تحاول. استعمل هذا الصفاء في شيء يهمك.'],
      mercury: ['كلامك اليوم رشيق وأفكارك مرتبة. يوم مناسب لشرح ما أخفيته أو لتفاهم طال انتظاره. قل ما تريد بلطف، فسيُسمع.', 'تجد الكلمة التي تصف شعورك بسهولة، فاغتنم ذلك في رسالة أو حديث تؤجله. ما تكتبه اليوم يصل بوضوح.'],
      venus: ['قلبك مطمئن اليوم والود يأتي بلا طلب. قد تلتقي بمن تحب في لحظة جميلة، أو تجد نفسك أرق مع من حولك. دع الجمال يدخل يومك.', 'يسهل اليوم أن تعطي وأن تأخذ بحب. اقضِ وقتًا مع من يريحك، أو اعتنِ بنفسك بما تحب دون شعور بالذنب.'],
      mars: ['طاقتك اليوم تتحرك بسلاسة، فتنجز ما كان ثقيلًا دون صراع. اغتنمها في مهمة صعبة أو رياضة أو قرار مؤجل. الحركة اليوم تريحك.', 'تشعر بقوة هادئة، فلا حاجة إلى رفع صوت. يوم جيد لحسم أمر بصبر ووضوح.'],
      jupiter: ['اليوم يتسع صدرك والحظ يميل إليك قليلًا. قد تأتيك فرصة أو مساعدة غير متوقعة. قل شكرًا واغتنمها، وشارك ما عندك بكرم.', 'تفاؤلك صادق اليوم، ويفتح لك أبوابًا. اطلب ما تحتاجه، فالجواب أقرب مما تظن.'],
      saturn: ['اليوم يدعم الصبر ما تبنيه. خطوة ثابتة تعطي نتيجة تدوم. اختر شيئًا مؤجلًا وابدأه بهدوء، فستجد أنه أسهل مما ظننت.', 'تشعر بثقة تأتي من الالتزام لا من الحماس. ما تعمله اليوم بجدية يريح غدك.']
    },
    180: {
      sun: ['اليوم تشعر أنك بين رغبتين: ما تريده لنفسك وما يطلبه منك غيرك. قد يظهر شخص يعكس لك ما كنت تتجنب رؤيته. لا تحسم الآن، وانظر إلى الطرفين بهدوء.', 'ما بين أنت وأنت الذي تحب أن تكونه مسافة تظهر اليوم. ليست عيبًا، بل دعوة لأن تقترب منها بخطوة صغيرة.'],
      mercury: ['اليوم يختلف ما تقصده عما يُفهم منك. قد تدور في جدال لا ينتهي لأن كل طرف يسمع ما يتوقعه. اسأل: ماذا تقصد؟ قبل أن ترد.', 'فكرتان تتجاذبانك ولا تعرف أيهما تقول. اكتب الاثنتين، وانتظر حتى الغد لتختار.'],
      venus: ['قد تشعر اليوم بأنك تعطي أكثر مما تأخذ، أو أن أحدًا يطلب منك قربًا لا تملكه الآن. قل ما تشعر به بلطف دون اتهام.', 'ما تريده في الحب وما تقبله بعيدان قليلًا اليوم. لا تحسم، وانظر ما يتكرر في علاقاتك قبل أن تقرر.'],
      mars: ['اليوم قد يستفزك أحدهم، وقد تكون أنت من يستفز. توتر بين رغبتك في الحسم ورغبتك في السلام. اخرج من المكان خمس دقائق قبل أن ترد.', 'تشعر بشد بين أن تواجه وأن تتجاهل. اختر المعركة التي تستحق وأجّل الباقي.'],
      jupiter: ['اليوم قد تبالغ في الوعد ثم تشعر بالضغط. بين رغبتك في التوسع وحاجتك إلى الراحة مسافة. اختر ما يستحق وقتك فعلًا.', 'تأتيك عروض كثيرة، ولا تتسع لها كلها. قل لا بلطف لما لا يخدمك.'],
      saturn: ['اليوم تشعر بثقل بين ما تريد وما عليك. قد يطلب منك أحدهم أكثر مما تقدر. ضع حدودك بلطف وقل: لا أستطيع الآن.', 'بين الراحة والمسؤولية شدّ اليوم. لا تحاول إرضاء الجميع. اختر ما هو أهم وانتهِ منه.']
    }
  };
  var ASPGW = {
    0: ['كلما التقى القمر بكوكب في مكان واحد من السماء، ظهر شعورك ممتزجًا بطبع ذلك الكوكب، فتحس به أقوى وأقرب. هذه الأيام تكون أوضح من غيرها، لأن ما في الداخل يخرج دون أن يمرّ على المرشّح.', 'تخيل شخصين يتحدثان في الوقت نفسه بنبرة واحدة، فلا تسمع أحدهما دون الآخر. هذا يشبه ما يحدث الآن بين مزاجك وطبع الكوكب: يمتزجان، فيزداد وضوح ما تشعر به.', 'حين يقف القمر قرب كوكب، يعلو في يومك صوت واحد على غيره. اسمعه بلطف ولا تجعله الحقيقة كلها.'],
    60: ['حين يتبادل القمر وكوكب ما إيماءة ودّ من بعيد، تأتيك فرصة صغيرة لا تضغط عليك. تكفي خطوة منك لتفتح بابًا، وإن لم تخطها لا يحدث شيء سيئ، لكن الباب يبقى مغلقًا.', 'أشبه بيد تمتد إليك بلطف: لا تصرخ ولا تجبرك. إن قبلتها صارت طاقة طيبة، وإن تجاهلتها مرّت.', 'الأمر هنا خفيف ولطيف: ما يحدث اليوم يساعدك إن تحركت قليلًا، ولا يعاقبك إن بقيت مكانك.'],
    90: ['حين يشدّ القمر وكوكب في اتجاهين مختلفين، تشعر بحاجة إلى شيئين لا يجتمعان. ليس هذا سوءًا، بل نوع من الاحتكاك يوقظك لترى ما تتجنبه.', 'تشبه هذه الزاوية حجرًا صغيرًا في الحذاء: لا يوقفك، لكنك تشعر به في كل خطوة. حين تنتبه إليه وتزيله ترتاح.', 'اليوم يطلب منك أن تنظر إلى ما يزعجك بدل أن تدفنه. وما إن تسميه حتى يخف نصف ثقله.'],
    120: ['حين ينسجم القمر مع كوكب، تأتي الأمور في يومك بسلاسة كأن الطريق مفروش. ما كان صعبًا يخف، وما كان بعيدًا يقترب.', 'تشبه هذه الزاوية يومًا صافيًا بلا ريح: كل شيء يسير، والخطر الوحيد أن تنام على السهولة. استعملها في ما تؤجله.', 'القمر والكوكب هنا على وفاق، وهذا يجعل ما تشعر به وما تريده يسيران معًا بلا مقاومة.'],
    180: ['حين يقف القمر في مقابل كوكب، تشعر بأنك بين جهتين، وتحتاج أن ترى الاثنتين قبل أن تختار. هذه ليست معركة، بل طلب لأن توازن.', 'تشبه هذه الزاوية ميزانًا ترتفع كفة منه وتنخفض أخرى، ويطلب منك اليوم أن تنظر إلى الكفتين دون استعجال.', 'يكشف لك اليوم ما كنت تتجاهله: شخص أو موقف يعكس لك جانبًا منك. لا تهرب منه، فهو معلّم لطيف.']
  };
  var PGENW = [
    ['القمر هو الأقرب إليك بين كل الأجرام، ولذلك يعرف عنك أدق ما فيك: مزاجك وحاجتك إلى الأمان. تراه يغيّر نبرتك بين الصباح والمساء، فلا تظن أنك مزاجي، بل ماشٍ معه.', 'القمر صاحب الأيام الصغيرة: ما يرقّ له قلبك وما يثقل عليك. عبوره يلوّن اليوم لا السنة.'],
    ['عطارد هو الذي يحرك كلامك وأفكارك ورسائلك. حين يتغير إيقاعه تلاحظ أنك تقول أكثر أو أقل، وتفهم الناس أسرع أو أبطأ.', 'عطارد رسول بين رأسك ولسانك. وحين يمرّ في برج ما يغيّر الطريقة التي تفكر بها وتشرح بها نفسك.'],
    ['الزهرة تحكم ما تحبه وما تراه جميلًا، وكيف تقترب من الناس وتعتني بنفسك. وحين تمرّ في برج ما يتغير ذوقك وقلبك قليلًا.', 'هي مرآة قيمتك: ما تقبله من الناس وما ترفضه. وعبورها يغيّر نبرة علاقاتك.'],
    ['الشمس هي مركز الصورة: هويتك وطاقتك وما تريد أن تُرى به. وحين تمرّ في برج ما، يتلوّن حضورك بنبرته.', 'الشمس تضيء ما يحتاج أن تراه عن نفسك، وتعطيك دفئًا حيث تمرّ.'],
    ['المريخ هو الشرارة التي تحرك الأمور: شجاعتك وغضبك ورغبتك في الفعل. حين يمرّ في برج ما، تتغير طريقة اندفاعك.', 'المريخ يعطي الطاقة، وتعطيه أنت الاتجاه. وهو يعمل أفضل حين تعطيه جسدًا يتحرك.'],
    ['المشتري يوسّع ما يلمسه: ثقتك وفرصك وسخاؤك. حين يمرّ في برج ما، تتسع في حياتك الأمور التي يخصها ذلك البرج.', 'المشتري هو الأمل المنظّم: ما تؤمن أنه ممكن وما تتمنى أن يكبر.'],
    ['زحل يعلّمك أن ما يدوم يُبنى ببطء. وحين يمرّ في برج ما، تطلب منك الحياة جدّية وصبرًا في ما يخص ذلك البرج.', 'زحل لا يعاقب، لكنه يريك ما بنيته. ومن ثابر معه وجده أستاذًا هادئًا.'],
    ['أورانوس يوقظ الروتين: يأتي بالمفاجأة والتجديد والحاجة إلى الحرية. وحين يمرّ في برج ما، يهتز المألوف ليظهر ما يريد أن يتغير.', 'أورانوس هو الشرارة الغريبة التي تفتح نافذة في جدار ظننته مغلقًا.'],
    ['نبتون هو الضباب الجميل: خيالك وحدسك وحنينك. وحين يمرّ في برج ما، يلين الواقع ويتسع الحلم.', 'نبتون يفتح للروح ما لا تراه العين، ويطلب منك ألا تضيع فيه.'],
    ['بلوتو يعمل في العمق: النهايات الصامتة والبدايات الجديدة. وحين يمرّ في برج ما، يتحول فيه شيء ببطء وبقوة.', 'بلوتو لا يهتم بالسطح بل بما تحته. وما يهدمه يهدمه لأن ما بعده أصدق.']
  ];
  var BOLDNEW2 = [
    { id: 'b-bodymem', tag: 'الجسد والذاكرة', title: 'جسدك لا ينسى من رحل', lead: 'العقل قرر أن يمضي، أما الجسد فما زال يلتفت كلما مرّت رائحة معينة.', img: 'pinksmoke', more: [
      'يحدث أن تسمع عطرًا في مصعد، فيتوقف نفَسك لحظة قبل أن تعرف السبب. ثم يأتي الوجه، ثم الصوت، ثم ذلك الزمن كله.',
      '# ذاكرة لا تمر بالكلام', 'الحواس تحفظ ما لا تحفظه الجمل. رائحة، أو نغمة، أو طريقة وقوف شخص عند الباب، كلها تعود إلى الجسد قبل أن يقرر العقل إن كان يريد أن يتذكر. ولهذا لا ينفع أن تقول لنفسك: انتهى الأمر، فالجسد لم يشارك في النقاش.',
      '# حنين لا يعني عودة', 'قد يشتاق الجسد إلى نمط عشته معه أكثر من شوقه إليه هو: دفء المساء، وإيقاع الأيام، وشعورك بأنك مرئي. فلا تترجم كل ارتجافة على أنها قدر يعيدكما.',
      '# من التجارب التي يحكيها كثيرون', 'يقول بعضهم إن الحنين يشتد في الأيام القريبة من اكتمال القمر، وفي أيام تغيّر الفصول. لا برهان علميًا قاطعًا على ذلك، لكنها ملاحظة تتكرر بين الناس، ومن يلحظها يستطيع أن يتهيأ لها.',
      '# ما يخفف', 'امشِ في هواء مفتوح. غيّر ترتيب غرفتك. استبدل عطرًا ارتبط بتلك المرحلة. أمور بسيطة تعلّم الجسد أن زمنًا جديدًا بدأ.'] },
    { id: 'b-dream', tag: 'ما لا يُقال', title: 'حين يزورك في الحلم من لا تفكر فيه', lead: 'تستيقظ وفي صدرك ثقل غريب، لأن شخصًا غاب عن النهار حضر في الليل.', img: 'moonwitch', more: [
      'تفتح عينيك والغرفة ما زالت معتمة، وفي رأسك مشهد قصير: هو أو هي، يبتسم ويقول جملة واحدة لا تتذكر نصها. وتنقضي ساعة قبل أن يزول الأثر.',
      '# ما الذي يجري أثناء النوم', 'في النوم يعيد الدماغ ترتيب ما جمعه من مشاعر وصور، فيخلط القديم بالجديد ويُخرج ما لم نجد له مكانًا في النهار. لذلك لا يكون الحلم رسالة من الشخص بالضرورة، بل رسالة منك إلى نفسك مرتدية وجهه.',
      '# طريقة العرب القدماء', 'كان الأولون يفرّقون بين رؤيا وحُلُم، ويعدّون الأولى بشارة أو تنبيهًا والثانية حديث نفس. وهذا التفريق لا يزال نافعًا: اسأل نفسك هل خرجت من الحلم بسكينة أم بحيرة.',
      '# متى ينتبه المرء', 'إن تكرر الحلم أسابيع فربما يشير إلى أمر عالق لم تسمّه. وليس عليك أن تتصل بصاحبه، بل أن تسمّي ما بقي منه فيك.',
      '# عادة صغيرة', 'ضع دفترًا قرب سريرك واكتب أول جملة تتذكرها قبل أن تقوم من فراشك. بعد أسبوعين ستظهر أمامك خيوط لم ترها.'] },
    { id: 'b-cantstay', tag: 'علاقات كرمية', title: 'حين تحب من لا يستطيع أن يبقى', lead: 'يقترب حتى تظن أنه وصل، ثم يبتعد بمبرر جاهز، وتبقى أنت تتساءل عما فعلته.', img: 'bonfire', more: [
      'تمضي أسابيع دافئة، ومكالمات تمتد حتى الفجر، ثم يتأخر الرد يومًا، ثم يومين. وحين يعود يعود بلطف كامل، وكأن شيئًا لم يحدث.',
      '# ما الذي يجري في الجهة الأخرى', 'بعض الناس يشتاقون إلى القرب ويضيقون به معًا. كلما اقتربوا شعروا بأنهم قد يُبتلعون، فيعودون خطوة إلى الخلف. هذا ليس حكمًا عليك، لكنه نمط يخصهم قبل أن يخصك.',
      '# ما الذي يجري فيك', 'قد تكون قلقًا بما فيه الكفاية لتقرأ كل غياب على أنه رفض، فتلاحق أكثر، فيبتعد أكثر. دائرة مألوفة يعرفها كثيرون، ولها حلّ واحد: أن يتغير أحد الإيقاعين.',
      '# لغة السماء في هذا', 'يربطها المنجمون عادة بالقمر في مواضع حساسة وبعلاقة المريخ بزحل في الخريطة، ويقصدون بها مزاجًا يندفع ثم ينكمش. وهي إشارة لا تحكم على أحد.',
      '# ما تملكه أنت', 'لا تملك أن تجعله يبقى. تملك أن تقرر كم من نفسك تعطي لمن يأتي ويذهب، وأن تبحث عن إيقاع ثابت يشبه نبضك.'] },
    { id: 'b-pastlover', tag: 'الحب والعلاقات', title: 'لماذا تسأل عمن سبقك؟', lead: 'لا تريد أن تعرف فعلًا، ومع ذلك لا تتوقف عن البحث عن اسم أو صورة.', img: 'mirrorfaces', more: [
      'يمر أمامك اسم في هاتفه، أو تجد صورة قديمة في ألبوم، فتخفق نبضات لا علاقة لها بالمنطق. وتقول لنفسك إن الماضي ماضٍ، ويدك تواصل التمرير.',
      '# حاجة إلى الطمأنينة', 'الفضول هنا ليس عن الآخرين، بل عنك. أنت تقارن لتعرف إن كنت كافيًا، وهو سؤال لن تجيب عنه أي صورة، مهما كانت.',
      '# متى يصير الأمر عبئًا', 'حين تتحول المقارنة إلى مراقبة، وتنقلب الليالي إلى تفتيش، ويبدأ الحب يتحدث بلغة المحققين. هنا لا يعود السؤال عن الماضي بل عن الأمان.',
      '# في لغة الخريطة', 'ربطت بعض الخرائط الفلكية هذا بموضع القمر مع بلوتو أو بالزهرة في بيت حساس. وهي لغة تقول إن الغيرة من الماضي ابنة الخوف من الفقد، لا ابنة الواقع.',
      '# ما قد يفيدك', 'قل لشريكك مرة واحدة بهدوء ما تحتاجه من طمأنة، ثم دع الأمر. وإن ظل السؤال يلاحقك فالمحادثة المطلوبة هي معك أنت، وربما مع مختص يسمع بلا حكم.'] },
    { id: 'b-shame', tag: 'القرب الحميم', title: 'الرغبة التي نخجل منها', lead: 'نخفيها خلف الصمت والابتسامة، لا لأنها خطأ بل لأن أحدًا لم يعلّمنا أن نسميها.', img: 'candle2', more: [
      'تنشأ بعض البيوت على أن ما يخص الجسد والرغبة يُحاط بالهمس، فنكبر ونحن نعرف أن هناك شيئًا يُحسّ ولا يُقال. ثم نصل إلى علاقة قريبة ونتصرف كمن يحمل سرًّا عليه حراسته.',
      '# الخجل ليس حكمًا أخلاقيًا', 'هو غالبًا أثر طفولة سمعت فيها نبرة معينة حين اقتربت من هذا الباب. وصاحبه لا يحتاج إلى أن يتخلص من الحياء، بل إلى أن يفرّق بين الحياء الجميل والخوف المتوارث.',
      '# ما يصيب العلاقة', 'حين لا يقول أحد الطرفين ما يحب وما لا يحب، يتحول القرب إلى تمثيل متقن. والتمثيل مرهق مهما أُتقن، ويترك في آخره وحدة لا يفهمها أحد.',
      '# إطار هادئ', 'ابدأ بالكلام عن الشعور لا عن الفعل: كيف تحب أن تشعر معه، وما الذي يجعلك تنغلق. هذه الجمل تُقال في ضوء النهار، لا في لحظة القرب.',
      '# حدود اللغة', 'لست مضطرًا إلى مصطلحات جريئة. جملة بسيطة صادقة تكفي وتفتح الباب أكثر مما تفتحه عشرات الكلمات الكبيرة.'] },
    { id: 'b-pushpull', tag: 'الانجذاب والقرب', title: 'يقترب ثم يبتعد: ما سرّ التذبذب؟', lead: 'يوم من الحرارة الكاملة، ثم صمت بارد، ثم عودة كأن شيئًا لم يكن.', img: 'heartswords', more: [
      'تبدأ الأسبوع على رسالة صباحية عذبة وتنتهي على صمت لا تفسير له. وفي منتصفه تعلم أنك حفظت جدول ردوده أفضل من جدولك أنت.',
      '# قصة من الداخل', 'من يتذبذب قد لا يقصد الأذى. يقترب لأنه يريد، ثم يضيق بما يترتب على الرغبة من التزام. وفي كل مرة يعود يحمل اعتذارًا لا يقوله.',
      '# أثره عليك', 'تتعلم أن تنتظر، وأن تقرأ الإشارات الدقيقة، وأن تقلل من حاجاتك حتى لا تبدو ثقيلًا. وهذه كلها مهارات مكلفة لا يحتاج إليها حب سليم.',
      '# كيف يرى الفلك هذا', 'تذكر بعض القراءات أن المريخ والزهرة حين يتبادلان التوتر في خريطتين يظهر هذا النمط: انجذاب شديد وإيقاعان لا يتفقان. وهذا وصف لمناخ لا حكم على نهاية.',
      '# ما الذي يختبر الأمر', 'اطلب شيئًا ثابتًا وصغيرًا: موعد أسبوعي، أو اتصالًا في وقت محدد. إن أجاب بلطف وثبات فالقصة ممكنة، وإن تهرب فقد أخبرك جوابه بصمته.'] },
    { id: 'b-cycleup', tag: 'الدورة والمزاج', title: 'الأيام الخفيفة من الدورة', lead: 'بعد الثقل يأتي أسبوع يتجدد فيه كل شيء: الوجه والمزاج والرغبة في الناس.', img: 'pinkforest', more: [
      'ينتهي الألم ببطء، ثم تلاحظين ذات صباح أن المرآة ألطف وأن الصوت أخف وأن العمل لا يبدو جبلًا. تظنين أنها صدفة، ثم تتكرر كل شهر.',
      '# ما يفسره الطب', 'بعد انتهاء الدورة ترتفع هرمونات معينة تدريجيًا، فتزداد الطاقة والتركيز وتخف الحساسية للألم عند كثيرات. والإحساس يختلف من امرأة لأخرى ومن شهر لآخر.',
      '# القمر الهلال', 'ربط القدماء هذه المرحلة بالهلال المتزايد: زمن البذر والمبادرة والخطوات الجديدة. وهي استعارة جميلة تمنحك لغة تسمين بها ما تشعرين به.',
      '# كيف تستثمرين هذه الأيام', 'ابدئي ما أجّلتِه من مشاريع تحتاج مبادرة، ونظّمي مواعيدك الصعبة هنا إن أمكن، وتحدثي إلى من تحبين حين تكونين أخف قلبًا.',
      '# تنبيه صادق', 'لا تجعلي الجدول سجنًا. إن لم تشعري بهذه الخفة فلا خلل فيك، والجسد ليس مطالبًا بإثبات شيء. وإن كان التعب شديدًا أو الألم متكررًا فاستشيري طبيبة.'] },
    { id: 'b-secret', tag: 'الجذب', title: 'لماذا نتعلق بما نخفيه؟', lead: 'للعلاقة السرية سحر خاص، وثمن يظهر بعد حين.', img: 'glowcat', more: [
      'رسائل تُمحى بسرعة، ولقاءات تُرتَّب كأنها عمليات سرية، ونظرات تخفي أكثر مما تُظهر. ويشعر المرء أن حياته صارت أغنى، ثم يلاحظ أنه صار أقل صدقًا.',
      '# سحر المحظور', 'السر يرفع الانتباه والترقب والتفاصيل الصغيرة، فيبدو كل لقاء مشحونًا. وبعض ما نسميه شغفًا هو في الحقيقة شدّ الأعصاب.',
      '# ما يدفعه المرء', 'القلق من الانكشاف، والكذب الصغير الذي يكبر، والعزلة عن من يمكنه أن يحميك بنصيحة. وفي الغالب يكبر الثمن بمقدار ما كبر السر.',
      '# السماء والسر', 'يرتبط البيت الثاني عشر في الفلك بما يُخفى وبما لا يُرى. فإذا مرّ به كوكب سريع ظهرت علاقات أو مشاعر بعيدة عن الضوء.',
      '# قبل أن تقرر', 'تخيل أن العلاقة ظهرت للجميع غدًا. إن شعرت بالراحة فاسأل لماذا لم تظهر، وإن شعرت بالرعب فقد وجدت جوابك.'] },
    { id: 'b-unavail', tag: 'علاقات كرمية', title: 'لماذا نشتهي من لا يختارنا؟', lead: 'لو كان متاحًا لما أثار فيك كل هذه الحياة.', img: 'bubblefigures', more: [
      'يمر أمامك من لا يلتفت، فتصير الدقائق أطول وأجمل. ويأتيك من يمنحك اهتمامًا كاملًا فتقول: لماذا لا أشعر بالرجفة؟',
      '# ما يفعله الغياب', 'الغياب يترك فراغًا يملؤه الخيال بأحسن الاحتمالات. فنحن لا نحب الشخص كله، بل نحب ما رسمناه في الفراغ.',
      '# جذور قديمة', 'من نشأ على حب يُنال بعد جهد يربط الحب بالجهد، فإذا جاءه الحب سهلًا ظنه ضعيفًا. وهذه ليست لعنة، بل عادة تُغيَّر بالوعي والصبر.',
      '# إشارة سماوية', 'يرى كثيرون أن مواضع الزهرة وزحل في الخريطة تروي هذه الحكاية: حب يطلب الانتظار والعمل. وهي قراءة تفتح حوارًا مع النفس.',
      '# اختبار لطيف', 'اخرج مع شخص هادئ ثلاث مرات قبل أن تحكم. اترك الرجفة جانبًا وراقب شيئًا آخر: كيف تشعر بجسدك حين تعود إلى بيتك.'] },
    { id: 'b-trust', tag: 'ما لا يُقال', title: 'هل تعود الثقة بعد أن تنكسر؟', lead: 'تسامح بلسانك، ويظل في صدرك صوت صغير يراقب كل تأخر.', img: 'glow', more: [
      'قالوا لك إن الصفح قرار، فقررت. ثم اكتشفت أن القرار لا يغيّر ما تفعله يدك حين يرن هاتفه.',
      '# الصفح والثقة شيئان', 'تستطيع أن تصفح اليوم وتبني الثقة ببطء على مدى شهور. الأول قرار داخلي، والثاني عمل مشترك تشارك فيه عينان لا عين واحدة.',
      '# ما الذي يعيدها', 'اعتراف كامل دون مراوغة، وسلوك ثابت يتكرر بلا تذكير، وصبر على أسئلتك المتكررة بدل الغضب منها. فإن غاب أحد هذه الثلاثة طال الطريق.',
      '# كلمة عن الحدس', 'ليس كل شك مرضًا، وليس كل هدوء دليل أمان. استمع إلى جسدك وإلى الوقائع معًا، فأحدهما وحده قد يخدعك.',
      '# حين يكون الرحيل أرحم', 'هناك علاقات تستحق إعادة البناء، وأخرى لا تستحق، والفرق يتضح من قدرة الطرفين على النظر إلى الجرح معًا بلا إنكار. وإن لم يتضح بعد، فلا عيب في أن تعطي نفسك وقتًا.'] },
    { id: 'b-wait', tag: 'الخصوبة والقمر', title: 'حين ينتظر الجسد والقلب معًا', lead: 'أشهر من الأمل والتعب، وأسئلة لا يعرف أحد كيف يسألها.', img: 'pinkhand', more: [
      'تحسبين الأيام وتقولين إنك لا تحسبينها. تدخلين كل شهر بأمل صغير وتخرجين منه بهدوء ثقيل، وتبتسمين للأسئلة التي تأتيك من الأهل.',
      '# قلق لا يُشاهد', 'الانتظار يستهلك طاقة خفية: تتبع الأعراض، وقراءة الإشارات، والخوف من أن يصير الأمر كل حياتك. وهذا إرهاق حقيقي يستحق أن يُعترف به.',
      '# الإيقاع القديم', 'ربطت التقاليد بين القمر والخصوبة منذ زمن بعيد، ومن النساء من تجد فيه عزاءً وإيقاعًا تتمسك به. وهو إطار لا يحل محل الفحص الطبي ولا يعد بنتيجة.',
      '# ما يخفف الحمل', 'شاركي شخصًا واحدًا تثقين به ما تمرين به، واختاري ساعات في الأسبوع لا يُذكر فيها الموضوع، واحرصي على نومك وغذائك دون جلد للنفس.',
      '# كلمة للشريك', 'ما يؤلم أحدكما قد يؤلم الآخر بطريقة مختلفة. جلسة صادقة بلا لوم تغني عن أسابيع من الصمت المتبادل. وإن طال الانتظار فاللجوء إلى الطبيب خطوة حكيمة لا هزيمة.'] }];
  var ASPG = { 0: ['الاقتران يحدث حين يقف كوكبان في الدرجة نفسها تقريبًا، فتتداخل طاقتاهما حتى لا تفرّق بينهما. هو أقوى الزوايا حضورًا، وقد يكون دافئًا أو مضغوطًا بحسب الكوكب الآخر.', 'حين يلتقي القمر بكوكب في نقطة واحدة تنصهر نبرتان في صوت واحد. وغالبًا تشعر بهذا اليوم أكثر من غيره، لأن الشعور والفعل يخرجان معًا.'],
    60: ['التسديس زاوية الفرص الصغيرة: كوكبان يبعدان ستين درجة فيتبادلان إشارات ودّية. لا يأتي بالقوة، ويحتاج إلى مبادرة خفيفة منك.', 'ما يميّز التسديس أنه هادئ ومتعاون، يفتح حوارًا بين الشعور والكوكب الآخر، ويكافئ من يتحرك ولو قليلًا.'],
    90: ['التربيع زاوية الاحتكاك: كوكبان يفصل بينهما تسعون درجة فيتجاذبان توترًا. ليس شرًّا في ذاته، بل هو الدافع الذي يدفعنا إلى تغيير ما كنا نتجاهله.', 'في التربيع يشدّ القمر وكوكب آخر في اتجاهين مختلفين، فيظهر ضيق أو استعجال. ومن يلتفت إليه مبكرًا يخرج بقرار أوضح.'],
    120: ['التثليث زاوية الانسياب: كوكبان يبعدان مئة وعشرين درجة فيتفقان بسهولة. هو يوم تسير فيه الأمور بلا جهد زائد، والحكمة أن تستفيد منه لا أن تنام عليه.', 'حين يشكّل القمر تثليثًا مع كوكب تتناغم الطاقتان، ويشعر المرء بارتياح داخلي يعينه على إنجاز ما كان صعبًا.'],
    180: ['المقابلة زاوية الشدّ: كوكبان في طرفين متقابلين من السماء، فيُظهران وجهين لأمر واحد. تدعوك إلى الموازنة لا إلى الحسم السريع.', 'في المقابلة يقف القمر في وجه كوكب آخر، فيظهر ما تحتاجه مقابل ما يُطلب منك. وغالبًا تنتهي بفهم أوسع لطرفي الأمر.'] };

  /* سطر أثر الحدث الفلكي على البرج المختار: افتتاحيات وصياغات متعددة، دائمًا عن البرج وليس عن التأثير العام */
  var SLT = ['قد يلاحظ مواليد برج {s} أن {p} في {g} {يحرّك|تحرّك} موضوع {t} في حياتهم.', 'قد تلاحظ يا برج {s} أن {p} في {g} {يضيء|تضيء} جانب {t} عندك.', 'عندما {يكون|تكون} {p} في {g} {يسلط|تسلط} الضوء على {t}، وقد يشعر برج {s} بأن الأمر يخصه أكثر من غيره.', 'برج {s}، هذا العبور يوجه انتباهك إلى {t}، فلاحظ ما يتحرك هناك.', 'مع {p} في {g}، قد يجد مواليد {s} أنفسهم يعودون إلى موضوع {t} أكثر من المعتاد.', 'يصل أثر {p} إلى برج {s} من باب {t}، وقد يظهر في تفاصيل صغيرة قبل الكبيرة.', 'يا برج {s}، حين {يمر|تمر} {p} في {g} يتبدل إيقاعك في {t}.', 'قد يشعر برج {s} أن {t} صار يطلب منه انتباهًا أكبر بسبب {p} في {g}.', 'على مواليد برج {s} قد يقع هذا العبور في منطقة {t}، فخذ الأمر بهدوء.', 'ما {يحرّكه|تحرّكه} {p} في {g} قد يلمس برج {s} في {t} تحديدًا.', 'إن كنت من برج {s} فقد تلاحظ اليوم حساسية أعلى في {t}.', 'قد يلاحظ برج {s} أن {t} يأخذ حيزًا أكبر من تفكيره بينما {p} في {g}.', 'في حياة برج {s}، يتركز أثر {p} في {g} حول {t}.', 'تقترب هذه الأيام من {t} يا برج {s}، فقد تلاحظ ذلك في أحاديثك وقراراتك الصغيرة.', 'قد يرى مواليد {s} أن {p} في {g} {يعيد|تعيد} ترتيب نظرتهم إلى {t}.', 'يا برج {s}، لا تستغرب إن شعرت أن {t} صار أقرب إليك مع {p} في {g}.', 'قد يتأثر برج {s} بهذا العبور في {t}، وهو أثر يُلاحظ أكثر مما يُقال.', 'عندما {يعبر|تعبر} {p} برج {g}، قد يلتفت برج {s} إلى {t} بطريقة جديدة.'];
  var SLA = ['قد يلاحظ مواليد برج {s} أن {A} القمر مع {p} يلمس موضوع {t} اليوم.', 'قد تلاحظ يا برج {s} أن {A} القمر مع {p} يضع {t} في الواجهة.', 'عندما يكون القمر على {A} مع {p} يسلط الضوء على {t}، وقد يشعر برج {s} بذلك بوضوح.', 'يجلب {A} القمر مع {p} {tn} إلى {t} عند برج {s}، فخذ يومك بهدوء.', 'برج {s}، هذه الزاوية بين القمر و{p} توجه انتباهك إلى {t}.', 'قد يجد مواليد {s} اليوم أن {t} أكثر حضورًا من المعتاد بسبب {A} القمر مع {p}.', 'يصل أثر {A} القمر مع {p} إلى برج {s} من باب {t}.', 'يا برج {s}، قد يتبدل إيقاعك في {t} مع {A} القمر و{p}.', 'قد يشعر برج {s} أن {t} يطلب منه انتباهًا اليوم، فالقمر على {A} مع {p}.', 'على مواليد برج {s} قد تقع هذه الزاوية في منطقة {t}، وهي تحمل {tn}.', 'إن كنت من برج {s} فقد تلاحظ حساسية أعلى في {t} مع {A} القمر و{p}.', 'في حياة برج {s}، يتركز أثر القمر مع {p} حول {t}.', 'قد يرى برج {s} أن القمر و{p} على {A} يعيدان ترتيب نظرته إلى {t}.', 'لا تستغرب يا برج {s} إن شعرت أن {t} أقرب إليك اليوم، فهذا أثر {A} القمر مع {p}.', 'قد يتأثر برج {s} بهذه الزاوية في {t}، وهو أثر يُلاحظ أكثر مما يُقال.', 'حين يلتقي القمر بـ{p} على {A} يلتفت برج {s} إلى {t} بطريقة مختلفة.'];
  var SLN = { 0: 'امتزاج', 60: 'فرصة هادئة', 90: 'احتكاك يدفع للحركة', 120: 'انسياب', 180: 'شدّ بين طرفين' };
  function slLine(arr, n, o) {
    var fem = o.fem ? 1 : 0, t = arr[((n % arr.length) + arr.length) % arr.length];
    return t.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, function (m, a, b) { return fem ? b : a; }).replace(/\{(\w+)\}/g, function (m, k) { return o[k] == null ? '' : o[k]; });
  }
  function moonAngles() {
    var ms = forecastClock(), B = window.AqTransit.bodies(ms), ml = B.moon.lon, out = [];
    Object.keys(PN).forEach(function (k) { if (!B[k]) return; var d = Math.abs(ml - B[k].lon) % 360; if (d > 180) d = 360 - d; [0, 60, 90, 120, 180].forEach(function (a) { var o = Math.abs(d - a); if (o <= 5) out.push({ k: k, a: a, o: o }); }); });
    return out.sort(function (x, y) { return x.o - y.o; });
  }
  function angleBtn(x, i) {
    var sd = vday(), P = PN[x.k], pool = POOL.k, cv = 'assets/images/daily/' + (x.k === 'sun' && x.a === 90 ? 'moonsun-pin' : pool[(i * 7 + 11) % pool.length]) + '.jpg', ms = forecastClock(), m = Math.floor(window.AqTransit.bodies(ms).moon.lon / 30), h = (m - dsign + 12) % 12;
    var o = x.o.toFixed(1).replace('.', '٫').replace(/\d/g, function (n) { return '٠١٢٣٤٥٦٧٨٩'[n]; });
    var dm = vpick(PDM[x.k], sd + dsign + i), hook = hookTx(ASPW[x.a] && ASPW[x.a][x.k] ? vpick(ASPW[x.a][x.k], sd * 2 + dsign) : vpick(AF[x.a], sd * 2 + dsign).replace(/\{p\}/g, P[0]).replace(/\{d\}/g, dm));
    return '<button type="button" class="dfx-card dfx-pl dfx-an" data-asp="' + x.k + ':' + x.a + '" style="--img:url(\'../../' + esc(cv) + '\')"><span class="dfx-top"><b>' + esc('اليوم · ' + o + '° عن الدقة') + '</b></span><span class="dfx-mid dfx-gp"><small>' + AS[x.a][0] + ' القمر</small><strong>القمر و' + P[0] + '</strong><em class="dfx-tz dfx-sl">' + esc(slLine(SLA, sd * 7 + dsign * 5 + i * 3, { s: DS[dsign], p: P[0], A: AS[x.a][0], t: HT[h], tn: SLN[x.a] })) + '</em></span><span class="dfx-more">عرض المزيد</span></button>';
  }
  function angleCard(key) {
    var pr = key.split(':'), k = pr[0], a = +pr[1], sd = vday(), P = PN[k], ms = forecastClock(), B = window.AqTransit.bodies(ms), m = Math.floor(B.moon.lon / 30), h = (m - dsign + 12) % 12, hard = a === 90 || a === 180 || (a === 0 && (k === 'mars' || k === 'saturn')), rn = DS[dsign];
    var dm1 = vpick(PDM[k], sd + dsign), dm2 = vpick(PDM[k], sd + dsign + 1);
    var gen = ['# ما هذه الزاوية', vpick(ASPGW[a], sd + a / 30 + dsign), '# طاقتها العامة اليوم', (ASPW[a] && ASPW[a][k] ? vpick(ASPW[a][k], sd + dsign) : vpick(AF[a], sd + 1).replace(/\{p\}/g, P[0]).replace(/\{d\}/g, dm1)), 'القمر اليوم في برج ' + DS[m] + ' فتأخذ الزاوية لونه: ' + vpick([MSX[m][0].replace(/^[^:]*: /, '')].concat(MO2[m]), sd + a / 30 + h)];
    var me = ['# أثرها على طالع ' + rn + ' · ' + HT[h], 'يقع القمر اليوم في بيتك ' + ORD[h] + ' (' + HT[h] + '). ' + vpick([HS[h]].concat(HS2[h]), sd + dsign + h), (ASPW[a] && ASPW[a][k] ? vpick(ASPW[a][k], sd + dsign + 1) : vpick(AF[a], sd * 2 + 2).replace(/\{p\}/g, P[0]).replace(/\{d\}/g, dm2)), '# ماذا تفعل', vpick([ADV[m]].concat(ADV2[m]), sd + dsign * 3 + m)];
    var pool = POOL.k;
    return { id: 'an-' + key, tag: 'زاوية اليوم · طالع ' + rn, title: AS[a][0] + ' القمر مع ' + P[0], lead: ASPT[k][hard ? 1 : 0], more: gen.concat(me), cover: 'assets/images/daily/' + (PLIMG[k] || pool[(a + k.length * 3) % pool.length]) + '.jpg', pre: '<button type="button" class="dfx-chg">' + glyph(dsign, 20) + '<span>تغيير البرج · ' + rn + '</span></button>' };
  }
  function trCards() { return window.AqTransit ? window.AqTransit.active().slice(0, 8) : []; }
  function trSection(list, base) {
    return '<div class="dfx-head dfx-bold-heading"><h2>مقالات لا يقولها أحد</h2></div>' + (list.length ? '<div class="dfx-track" tabindex="0">' + list.map(function (c, i) {
      return '<a href="' + (c.slug && /^[a-z0-9-]+$/.test(c.slug) ? '/articles/' + c.slug + '/' : esc(readingURL('editorial',c._id,1))) + '" class="dfx-card" style="--img:url(\'../../' + esc(c.cover) + '\')"><span class="dfx-top"><b>' + esc(c.tag) + '</b></span><span class="dfx-mid"><strong>' + esc(c.title) + '</strong><span class="dfx-lead">' + esc(c.lead || '') + '</span></span><span class="dfx-more">عرض المزيد<i aria-hidden="true">←</i></span></a>';
    }).join('') + '</div>' : '<p class="dfx-empty">لا توجد مقالات مختارة للعرض الآن.</p>') +
      '<div class="dfx-bold-action" dir="rtl"><a class="dfx-sgb dfx-trb" href="/library/?topic=bold" aria-label="عرض مقالات لا يقولها أحد في المكتبة"><span>عرض المقالات</span><i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6C9 4.5 6 4.5 3 5.5v13c3-1 6-1 9 .5 3-1.5 6-1.5 9-.5v-13c-3-1-6-1-9 .5zm0 0v13"/></svg></i></a></div>';
  }
  function calendar(day) {
    var sel = new Date(day.get()); if (!calMonth) calMonth = new Date(sel.getFullYear(), sel.getMonth(), 1);
    var y = calMonth.getFullYear(), m = calMonth.getMonth(), first = new Date(y, m, 1), lead = (first.getDay() + 1) % 7, n = new Date(y, m + 1, 0).getDate(), h = '';
    ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].forEach(function (d) { h += '<i class="dfx-wd">' + d + '</i>'; });
    for (var i = 0; i < lead; i++) h += '<i></i>';
    for (var d = 1; d <= n; d++) {
      var x = new Date(y, m, d), e = elong(noon(x)), lock = x.getTime() >= endToday(), star = Math.min(e, 360 - e) < 7 || Math.abs(e - 180) < 7, ms2 = Math.floor(window.AqTransit.bodies(noon(x)).moon.lon / 30), hit = calF >= 0 && A10[calF][4].indexOf(ms2) > -1;
      h += '<button type="button" class="dfx-day' + (calF >= 0 ? (hit ? ' hit' : ' dim') : '') + (sameDay(x, sel) ? ' on' : '') + (sameDay(x, new Date()) ? ' now' : '') + (lock ? ' lock' : '') + '" data-ms="' + (x.getTime() + 9 * 36e5) + '"' + (lock ? ' disabled aria-disabled="true"' : '') + '><span>' + d + '</span>' + (star ? '<em class="mk"></em>' : '') + '</button>';
    }
    return '<div class="dfx-cp-in"><div class="dfx-cp-bar"><button type="button" class="dfx-cp-x" aria-label="إغلاق">✕</button><div class="dfx-cp-nav"><button type="button" class="dfx-nav" data-nav="-1" aria-label="الشهر السابق">›</button><button type="button" class="dfx-nav" data-nav="1" aria-label="الشهر التالي">‹</button></div><h3>' + MON[m] + ' ' + y + '</h3></div><div class="dfx-grid">' + h + '</div><div class="dfx-fchips">' + A10.map(function (a, k) { return '<button type="button" class="dfx-fc' + (k === calF ? ' on' : '') + '" data-f="' + k + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + a[1] + '"/></svg>' + a[0] + '</button>'; }).join('') + '</div><p class="dfx-cp-note">النقطة الذهبية تعني يوم ولادة القمر أو اكتماله. اختر مجالًا لتُضاء الأيام التي يناسبها القمر.الأيام الجديدة تُفتح في يومها. أما الأيام التي مضت فتبقى مفتوحة دائمًا.</p></div>';
  }
  function openCal(day, onPick) {
    day = day || window.AqDay;
    calMonth = null; var pg = document.getElementById('dfx-calpage'); if (pg) pg.remove();
    pg = document.createElement('div'); pg.id = 'dfx-calpage'; if(onPick)pg.setAttribute('data-home-forecast-calendar',''); pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); pg.innerHTML = calendar(day); document.body.appendChild(pg); document.documentElement.classList.add('dfx-lock');
    pg.addEventListener('click', function (e) {
      var fc = e.target.closest('.dfx-fc'); if (fc) { calF = calF === +fc.dataset.f ? -1 : +fc.dataset.f; pg.innerHTML = calendar(day); return; }
      var nv = e.target.closest('.dfx-nav'), dy = e.target.closest('.dfx-day'), x = e.target.closest('.dfx-cp-x');
      if (nv) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + (+nv.dataset.nav), 1); pg.innerHTML = calendar(day); return; }
      if (dy && !dy.disabled) { if(onPick)onPick(+dy.dataset.ms); closeCal(); return day.set(+dy.dataset.ms); }
      if (onPick && e.target.closest('.aq-cal-today')) onPick(Date.now(),true);
      if (x) closeCal();
    });
  }
  window.AqOpenHomeCalendar = openCal;
  function closeCal() { var pg = document.getElementById('dfx-calpage'); if (pg) pg.remove(); document.documentElement.classList.remove('dfx-lock'); }
  var homePeriod = 'today';
  var homePeriods = [['today','اليوم'],['tomorrow','غدًا'],['week','الأسبوع'],['month','الشهر']];
  function homeRailEnabled() {
    return shortHome && document.documentElement.hasAttribute('data-aq-home-stable');
  }
  function homeDate(offset) {
    var now=new Date();
    return new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,12);
  }
  function homeRelativeDate(at) {
    var day=new Date(at).toDateString();
    return day===homeDate(-1).toDateString()?'أمس':day===homeDate(0).toDateString()?'اليوم':
      day===homeDate(1).toDateString()?'غدًا':new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short'}).format(new Date(at));
  }
  function homePeriodLabel() {
    var choice=homePeriods.find(function(p){return p[0]===homePeriod;}); return choice ? choice[1] : 'تاريخ مختار';
  }
  function homeRailMarkup() {
    var dateButton='<button type="button" class="aq-hr-banner-date" data-hr-date aria-label="عرض أيام الجمال والسفر في تقويم الشهر" aria-haspopup="dialog" aria-pressed="false"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg><span class="aq-date-label">أيام الجمال والسفر</span></button>';
    var controls='<div class="aq-hr-controls"><div class="aq-hr-periods" role="group" aria-label="فترة التوقع">'+homePeriods.map(function(pair){
        return '<button type="button" class="aq-hr-period" data-hr-period="'+pair[0]+'" aria-pressed="false">'+pair[1]+'</button>';
      }).join('')+'</div></div>';
    return '<div class="aq-hr-banner"><header class="aq-hr-title"><h2>توقعات <b></b></h2><div class="aq-hr-status"><span class="aq-hr-emblem" aria-hidden="true"></span><span class="aq-hr-when"></span></div></header><p class="aq-hr-sign-hint" id="aq-hr-sign-hint">اختر برجك أو اسحب لتصفّح الأبراج.</p><div class="aq-hr-banner-date-row">'+dateButton+'</div>'+
      '<div class="aq-hr-signs" role="group" aria-label="الأبراج الاثنا عشر" aria-describedby="aq-hr-sign-hint">'+DS.map(function(name,i){
        return '<button type="button" class="aq-hr-choice" data-hr-sign="'+i+'" aria-pressed="false"><img src="/assets/images/report-2027/zodiac/'+(i+1)+'.svg" width="40" height="40" alt="" decoding="async"><span>'+name+'</span></button>';
      }).join('')+'</div>'+controls+'</div><div class="aq-hread-slot"></div><div class="dfx-trk"></div>';
  }
  function revealHomeSign(rail, choice, smooth, center) {
    if(!rail||!choice||rail.scrollWidth<=rail.clientWidth+1)return;
    var r=rail.getBoundingClientRect(), c=choice.getBoundingClientRect();
    var offset=center?(c.left+c.width/2)-(r.left+r.width/2):
      c.left<r.left?c.left-r.left-5:c.right>r.right?c.right-r.right+5:0;
    if(Math.abs(offset)>2)rail.scrollBy({left:offset,behavior:smooth?'smooth':'instant'});
  }
  function updateHomeRail(sec) {
    var name='برج '+DS[dsign], sign=sec.querySelector('[data-hr-sign="'+dsign+'"]');
    var title=sec.querySelector('.aq-hr-title b'), emblem=sec.querySelector('.aq-hr-emblem');
    if(title.textContent!==name){title.textContent=name;emblem.innerHTML=glyph(dsign,28);}
    sec.querySelector('.aq-hr-when').textContent=homePeriodLabel();
    var dateButton=sec.querySelector('[data-hr-date]');
    dateButton.setAttribute('aria-pressed',String(homePeriod==='date'));
    sec.querySelectorAll('[data-hr-sign]').forEach(function(b){b.setAttribute('aria-pressed',String(b===sign));});
    sec.querySelectorAll('[data-hr-period]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.hrPeriod===homePeriod));});
  }
  function centerInitialHomeSign(sec) {
    if(!sec.hasAttribute('data-home-sign-rail'))return;
    var rail=sec.querySelector('.aq-hr-signs');
    var center=function(){revealHomeSign(rail,rail.querySelector('[aria-pressed="true"]'),false,true);};
    requestAnimationFrame(center);
    window.addEventListener('resize',center,{passive:true});
  }
  function animateHomeSignChange(sec) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var area=sec.querySelector('.aq-hread'), events=sec.querySelector('.aq-home-forecast-track');
    [area,events].forEach(function(el,i){
      if(el&&typeof el.animate==='function')el.animate([{opacity:.77,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:220,delay:i*22,easing:'ease-out'});
    });
  }
  // Presentation only: reuse the published readings and existing daily scores.
  var homeBirthRanges=['21 مارس – 19 أبريل','20 أبريل – 20 مايو','21 مايو – 20 يونيو','21 يونيو – 22 يوليو','23 يوليو – 22 أغسطس','23 أغسطس – 22 سبتمبر','23 سبتمبر – 22 أكتوبر','23 أكتوبر – 21 نوفمبر','22 نوفمبر – 21 ديسمبر','22 ديسمبر – 19 يناير','20 يناير – 18 فبراير','19 فبراير – 20 مارس'];
  var homeMonthExcerpts = Object.create(null);
  function setHomeMonthExcerpt(root, sign) {
    var el=root.querySelector('[data-aq-month-excerpt]');
    if(!el || homePeriod!=='month')return;
    var url='/signs/'+readerSlugs[sign]+'/month/';
    if(!homeMonthExcerpts[url]){
      homeMonthExcerpts[url]=fetch(url,{headers:{Accept:'text/html'}}).then(function(r){
        if(!r.ok)throw Error('Monthly reading unavailable');
        return r.text();
      }).then(function(html){
        var card=new DOMParser().parseFromString(html,'text/html').getElementById('np-card');
        var paragraphs=card&&card.dataset.signIndex===String(sign)&&Array.from(card.querySelectorAll('.np-flow p')).map(function(p){return p.textContent.trim();}).filter(Boolean);
        if(!paragraphs||!paragraphs.length)throw Error('Monthly excerpt unavailable');
        return [homeExcerpt(paragraphs[0],220)];
      }).catch(function(){delete homeMonthExcerpts[url];return [];});
    }
    homeMonthExcerpts[url].then(function(paragraphs){
      if(!el.isConnected||!paragraphs.length)return;
      el.replaceChildren.apply(el,paragraphs.map(function(copy){
        var p=document.createElement('p');p.textContent=copy;return p;
      }));
    });
  }
  function homeExcerpt(text, max) {
    if(text.length<=max)return text;
    var head=text.slice(0,max+1);
    var end=Math.max(head.lastIndexOf('.'),head.lastIndexOf('؟'),head.lastIndexOf('!'));
    if(end>max*.58)return head.slice(0,end+1);
    var gap=head.lastIndexOf(' ');
    return head.slice(0,gap>0?gap:max).trimEnd()+'…';
  }
  // The mood and number summarize the same lunar house already used by the
  // daily reading. The weekday palette is an editorial suggestion, not a prediction.
  var homeMoods=['رغبة في المبادرة','ميل إلى التثبّت','فضول وكلام','حنين إلى الهدوء','ميل إلى التعبير','رغبة في الترتيب','إصغاء قبل الرد','تأمّل أعمق','فضول للتعلّم','تركيز على الإنجاز','انفتاح على الناس','حاجة إلى مساحة'];
  var homeDayPalette=[
    ['ذهبي','#c5963e'],['فضي','#a2aab4'],['نحاسي','#a95438'],['زيتوني','#596843'],
    ['أزرق ملكي','#324d85'],['وردي ترابي','#ab6778'],['رمادي أردوازي','#5b6370']
  ];
  // Internal line-art icons, one for each mood expressed by the daily reading.
  var homeMoodSketches=[
    'M12 2v5m0 10v5M2 12h5m10 0h5M8 8l2 2m4 4 2 2m0-8-2 2m-4 4-2 2',
    'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 4v14m-5-1c-2-1-4-3-4-6l3 1m11 5c2-1 4-3 4-6l-3 1M8 10h8',
    'M4 4h16v12H10l-6 4V4zm4 5h8m-8 3h5',
    'M19 16A8 8 0 1 1 9 5a7 7 0 0 0 10 11zm-1-11v4m-2-2h4',
    'M4 19l1-4L16 4l4 4L9 19l-5 1zm10-13 4 4M4 22h16',
    'M4 6h16M4 12h16M4 18h16M8 4v4m7 2v4m-5 2v4',
    'M8 16c-2-2-3-4-3-7a6 6 0 0 1 12 0c0 4-5 4-5 7a2 2 0 1 1-4 0m0-6a3 3 0 0 1 6-1',
    'M3 12h4l3-6 3 12 3-6h5m-9-10v2m0 16v2',
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3 5-2 5-5 2 2-5 5-2z',
    'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5m-5 0 8-8m-3 0h3v3',
    'M5 15l6-9 8 9m-14 0h14M5 13v4m14-4v4m-8-13v4',
    'M8 18a7 7 0 1 1 8-11c-6 0-7 6-4 9m4 0h5m-2-2v4m-5-9h4'
  ];
  function homeMoodSketch(house){
    return '<svg class="aq-mood-sketch" viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" focusable="false"><path pathLength="1" d="'+homeMoodSketches[house]+'"/></svg>';
  }
  function homeDailyNotes(day,date,fmt) {
    var house=day.h;
    if(!Number.isInteger(house)||house<0||house>=homeMoods.length)return '';
    var weekday=fmt(date,{weekday:'short'});
    var color=homeDayPalette[date.getDay()];
    return '<dl class="aq-hread-daily-notes" aria-label="لمحات '+esc(weekday)+'">'+
      '<div><dt>المزاج:</dt><dd>'+homeMoodSketch(house)+'<span>'+esc(homeMoods[house])+'</span></dd></div>'+
      '<div><dt>اللون:</dt><dd><span class="aq-daily-swatch" style="--swatch:'+color[1]+'" aria-hidden="true"></span><span>'+esc(color[0])+'</span></dd></div>'+
      '<div><dt>الرقم:</dt><dd><bdi class="aq-daily-number" title="رقم بيت القمر في القراءة">'+(house+1)+'</bdi></dd></div></dl>';
  }
  function homeMainReading(at, upcoming) {
    var fmt=function(date,options){return new Intl.DateTimeFormat('ar-EG-u-nu-latn',options).format(date);};
    var date=new Date(at), monthly=homePeriod==='month', weekly=homePeriod==='week';
    var label=homePeriod==='date'? 'تاريخ مختار':homePeriodLabel();
    var stamp, lead, href, stats='', notes='';
    if(monthly){
      stamp=fmt(date,{month:'long',year:'numeric'});
      lead=['اقرأ توقعات برجك لهذا الشهر في صفحة القراءة الشهرية.'];
      href='/signs/'+readerSlugs[dsign]+'/month/';
    } else if(weekly){
      var end=new Date(date);end.setDate(end.getDate()+6);
      stamp=fmt(date,{day:'numeric',month:'short'})+' – '+fmt(end,{day:'numeric',month:'short',year:'numeric'});
      var week=periodCard(dsign,3);
      lead=[homeExcerpt(week.more[1]||week.lead,200)];
      href=readingURL('daily','',3);
    } else {
      stamp=fmt(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      var daily=dailyData(dsign), draft=dailySynth(dsign);
      lead=[draft[0]];
      notes=homeDailyNotes(daily,date,fmt);
      var lanes=['الحب','المهنة','الصحة','العائلة'], tones=['#a33758','#99691d','#397454','#525c88'];
      stats='<section class="aq-hread-stats" aria-label="جوانب التوقع اليومي"><h4>جوانب يومك</h4>'+lanes.map(function(name,i){
        var measure=daily.areas.find(function(area){return area.n===name;});
        if(!measure)return '';
        return '<div class="aq-hread-stat"><span>'+name+'</span><bdi>'+measure.sc+'%</bdi><span class="aq-hread-meter" aria-hidden="true"><i style="--bar:'+measure.sc+'%;--tone:'+tones[i]+'"></i></span></div>';
      }).join('')+'</section>';
      href=readingURL('daily','',1);
    }
    return '<article class="aq-hread"><header class="aq-hread-head"><div class="aq-hread-id"><img src="/assets/images/report-2027/zodiac/'+(dsign+1)+'.svg" width="48" height="48" alt="" decoding="async"><div><h3>برج '+esc(DS[dsign])+'</h3><small>المواليد: '+homeBirthRanges[dsign]+'</small></div></div><span class="aq-hread-date">'+esc(label)+' <span aria-hidden="true">·</span> '+esc(stamp)+'</span></header>'+notes+'<div class="aq-hread-copy"'+(monthly?' data-aq-month-excerpt':'')+'>'+lead.filter(Boolean).map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div>'+stats+'<a class="aq-hread-more" data-home-main-cta="1"'+(monthly?'':' aria-haspopup="dialog"')+' href="'+esc(href)+'">تعمّق في القراءة <span aria-hidden="true">←</span></a></article>';
  }
  function homeUpcomingCard() {
    if(homePeriod==='month'){
      var label=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{month:'long',year:'numeric'}).format(new Date(forecastClock()));
      return homeForecastCard({variant:'aq-home-sign-expanded aq-hr-upcoming',href:'/signs/'+readerSlugs[dsign]+'/month/',cover:'',
        daily:true,badge:'توقعات الشهر',title:'برج '+DS[dsign],art:homeZodiacSky(dsign)+homeZodiacArt(dsign),
        lead:'<span class="aq-z-intro">'+esc(label)+'</span><span class="aq-z-extra">اقرأ توقعات برجك لهذا الشهر في صفحة القراءة الشهرية.</span>'});
    }
    var tab=3, c=periodCard(dsign,tab);
    var first=c.more[1];
    return homeForecastCard({variant:'aq-home-sign-expanded aq-hr-upcoming',href:readingURL('daily','',tab),cover:c.cover,
      daily:true,badge:homePeriodLabel(),title:'برج '+DS[dsign],art:homeZodiacSky(dsign)+homeZodiacArt(dsign),
      lead:'<span class="aq-z-intro">'+esc(c.lead)+'</span><span class="aq-z-extra">'+esc(cutTx(first,125,'…'))+'</span>'});
  }
  function section() {
    var sec = document.createElement('section'); sec.id = 'dfx'; sec.setAttribute('aria-label', 'توقعات الأبراج');
    sec.innerHTML = '<div class="dfx-head"><div class="dfx-sgb" data-pick="1" role="button" tabindex="0" aria-label="توقعات الأبراج، اضغط لتغيير البرج"><span class="dfx-sgi"></span><span class="dfx-sgt"><h2>توقعات</h2><b></b></span><span class="dfx-sgc">تغيير البرج<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></div></div><div class="dfx-days"><div class="dfx-chips"></div><button type="button" class="dfx-calbtn" aria-label="فتح تقويم الشهر"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg><small class="dfx-mon"></small></button></div><div class="dfx-trk"></div>';
    if(homeRailEnabled()){sec.setAttribute('data-home-sign-rail','');sec.innerHTML=homeRailMarkup();}
    return sec;
  }
  var shortHome = /^\/(?:index\.html)?$/.test(location.pathname);
  var forecastCardAt = null;
  function forecastClock() {
    return forecastCardAt == null ? window.AqDay.get() : forecastCardAt;
  }
  function standaloneAspect(kind, key, card) {
    var order=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
    var shapes={0:'conj',60:'sext',90:'square',120:'trine',180:'opp'};
    var a,b,degree,H=window.AqDayHighlights;
    if(kind==='highlight' && card.source && card.source.kind==='aspect' && H) {
      a=H.bodyKey(card.source.i); b=H.bodyKey(card.source.j); degree=card.source.degree;
    } else if(kind==='context' && H) {
      var m=key.match(/^(?:quick|long-angle):(\d+):(\d+):(\d+)$/);
      if(!m)return '';
      a=H.bodyKey(+m[1]); b=H.bodyKey(+m[2]); degree=+m[3];
    } else if(kind==='angle') {
      var pair=key.split(':'); a='moon'; b=pair[0]; degree=Number(pair[1]);
    }
    var shape=shapes[homeAspectDegree(degree)], i=order.indexOf(a), j=order.indexOf(b);
    if(!shape || i<0 || j<0 || i===j)return '';
    return [order[Math.min(i,j)],order[Math.max(i,j)],shape].join('|');
  }
  function forecastSheetModel(at,week,sign) {
    var label=(week?'الأسبوع القادم':homeRelativeDate(at))+' · '+new Intl.DateTimeFormat('ar-EG',{dateStyle:'long'}).format(new Date(at));
    var cairoParts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));
    var cairo={};cairoParts.forEach(function(p){if(p.type!=='literal')cairo[p.type]=Number(p.value);});
    var questionDay=Math.floor(Date.UTC(cairo.year,cairo.month-1,cairo.day)/864e5);
    function makeHomeReading(sign){
      var priorAt=forecastCardAt,model,nextSign=(sign+1)%DS.length;
      forecastCardAt=at;
      try{
        model=week?periodCard(sign,3):dailyCard(sign,1);
        var moonHouse=(Math.floor(window.AqTransit.bodies(at).moon.lon/30)-sign+12)%12;
        if(!week&&(moonHouse===1||moonHouse===7))model.money=HS[moonHouse];
        var questions=window.AqSky&&window.AqSky.HQ&&window.AqSky.HQ[moonHouse];
        if(questions&&questions.length)model.question=questions[((questionDay+sign)%questions.length+questions.length)%questions.length];
      }finally{forecastCardAt=priorAt;}
      model.title='توقعات برج '+DS[sign];
      model.label=label;model.week=week;
      model.nextTitle='برج '+DS[nextSign];
      model.next=function(){return makeHomeReading(nextSign);};
      return model;
    }
    return makeHomeReading(sign);
  }
  function forecastCardMarkup() {
    return dailyBtn() + moonAngles().map(angleBtn).join('') + PK.map(function (k, i) { return planetBtn(k, i); }).join('');
  }
  if (/^\/daily-horoscope(?:\/(?:index\.html)?)?$/.test(location.pathname)) {
    window.AqHomeForecastCards = function (sign) {
      if (!Number.isInteger(sign) || sign < 0 || sign >= DS.length || !window.Astro || !window.AqDay || !window.AqTransit) return null;
      var prior = dsign, at = Math.round(window.AqDay.get());
      dsign = sign;
      forecastCardAt = at;
      try {
        var bodies = window.AqTransit.bodies(at);
        return {
          markup: forecastCardMarkup(),
          readingModel: function (signIndex) { return forecastSheetModel(at,false,signIndex); },
          read: function (kind, event) {
            // The original reader's data and wording, computed only when a card opens.
            var oldSign = dsign, oldAt = forecastCardAt;
            dsign = sign;
            forecastCardAt = at;
            try {
              var c = kind === 'daily' ? dailyCard(sign, 1) : kind === 'angle' ? angleCard(event) : PK.indexOf(event) >= 0 ? planetCard(event) : null;
              if (!c) return null;
              var key = kind === 'planet' ? event : 'moon', b = bodies[key];
              var house = (Math.floor(b.lon / 30) - sign + 12) % 12;
              return {
                title: c.title + (kind === 'planet' && b.retro ? ' (راجع)' : ''),
                subtitle: 'يؤثر على بيتك ' + ORD[house] + ' · ' + HT[house],
                time: kind === 'planet' ? c.more[1] : new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric'}).format(new Date(at)),
                html: '<p class="trm-lead">' + esc(c.lead) + '</p>' + paras(c.more || []),
                extra: c.html || '',
                facts: kind === 'daily' ? c.pre : ''
              };
            } finally {
              dsign = oldSign;
              forecastCardAt = oldAt;
            }
          },
          // The featured rail uses the same original reading as the linked page.
          featuredReading: function (kind, event, selectedAt) {
            var c = kind === 'context' ? contextReading(selectedAt,sign,event) :
              kind === 'highlight' ? highlightItems(selectedAt,sign,event).find(function (item) { return item.event === event; }) : null;
            if (!c) return null;
            return {
              subtitle: c.tag,
              html: '<p class="trm-lead">' + esc(c.lead) + '</p>' + paras(c.more || []),
              aspect: standaloneAspect(kind,event,c)
            };
          },
          eventReading: function (source,includeBase,includeLibrary) {
            var parts=eventReadingParts(source,sign,includeLibrary,includeBase);
            if(includeBase && source.kind==='aspect' && source.i!==0) {
              var H=window.AqDayHighlights, d=homeAspectDegree(source.degree);
              if(d!=null) parts.unshift('# قراءة الزاوية',homeAngleInsight(d,[[source.to,H.bodyKey(source.i)],[source.other,H.bodyKey(source.j)]]));
            }
            return paras(parts);
          },
          signs: DS,
          positions: Object.fromEntries(Object.entries(bodies).map(function (pair) { return [pair[0], Math.floor(pair[1].lon / 30)]; })),
          url: function (kind, event) {
            var q = new URLSearchParams({ kind: kind, sign: readerSlugs[sign], at: String(at) });
            if (event) q.set('event', event);
            return '/forecast-reading/?' + q.toString();
          }
        };
      } finally {
        forecastCardAt = null;
        dsign = prior;
      }
    };
  }
  function signForecastURL(sign, at) {
    var q = new URLSearchParams({sign:readerSlugs[sign], at:String(Math.round(at))});
    return '/daily-horoscope/?' + q.toString() + '#signs';
  }
  // Use the original long reader for the exact event, not the card's preview.
  // Optional editorial additions come from the already policy-filtered libraries.
  function eventReadingParts(source,sign,includeLibrary,includeBase) {
    var H=window.AqDayHighlights, a=H.bodyKey(source.i), b=H.bodyKey(source.j);
    var degree=source.kind==='aspect'?Math.min(source.degree,360-source.degree):null;
    var labels={0:'conj',60:'sext',90:'square',120:'trine',180:'opp'};
    var oldSign=dsign, oldAt=forecastCardAt, parts=[], card;
    if(includeBase) {
      dsign=sign;
      // Ingress/station roots may be rounded to the previous side of the change.
      forecastCardAt=source.at+((source.kind==='ingress'||source.kind==='station')?60000:0);
      try {
        if(source.kind==='aspect' && (a==='moon' || b==='moon')) {
          var other=a==='moon'?b:a;
          if(PN[other] && labels[degree]) card=angleCard(other+':'+degree);
        } else if(source.kind!=='aspect' && PK.indexOf(a)>=0) {
          card=planetCard(a);
        }
        if(card) parts.push(card.lead,...card.more);
      } finally { dsign=oldSign; forecastCardAt=oldAt; }
    }

    if(includeLibrary && source.kind==='aspect' && labels[degree]) {
      var order=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
      var pair=[a,b].sort(function(x,y){return order.indexOf(x)-order.indexOf(y);}).join('|');
      var entry=window.AqAspLib && window.AqAspLib.get(pair+'|'+labels[degree]);
      if(entry && entry.t && entry.t.length) {
        parts.push('# قراءة الزاوية من مكتبة عقيق',...entry.t);
        if(entry.q) parts.push('# سؤال للتأمل',entry.q);
      }
    } else if(includeLibrary && source.kind!=='aspect') {
      var R=window.AqReadings, house=(source.to-sign+12)%12;
      var transit=R && R.TR && R.TR[a] && R.TR[a][house];
      var layer=window.AqLayer2 && window.AqLayer2[a] && window.AqLayer2[a][house];
      if(transit) parts.push('# قراءة العبور في بيتك',transit);
      if(layer && layer.x) parts.push('# '+(layer.t || 'قراءة أعمق'),layer.x);
      var motion=source.kind==='station' && !source.direct && R && R.RT && R.RT[a];
      if(motion) parts.push('# قراءة التراجع',motion);
    }
    return parts.filter(function(line){return typeof line==='string' && line.trim();});
  }

  function highlightItems(ms,sign,readingKey) {
    var H = window.AqDayHighlights;
    if (!H) return [];
    try { return H.events(ms,sign).map(function(e) {
      var reading = H.describe(e,sign), body = H.bodyKey(e.i);
      var moonPhase = e.kind==='aspect' && e.i===0 && e.j===1 && (e.degree===0 || e.degree===180);
      var item={id:'highlight-'+reading.key,event:reading.key,source:e,phase:moonPhase?(e.degree===0?'محاق':'بدر'):null,
        tag:(moonPhase?'طور القمر':reading.label)+' · '+reading.stamp,
        title:moonPhase?(e.degree===0?'لحظة محاق القمر':'اكتمال البدر'):reading.title,
        lead:reading.preview,more:['# ما الذي يحدث؟',reading.bodyText,'# توقيت الحدث',reading.date+' · '+reading.stamp+' بتوقيت جهازك.'],
        cover:'assets/images/daily/'+(PLIMG[body] || SIGNIMG[sign])+'.jpg',
        sky:e.j == null ? [[e.to,body]] : [[e.to,body],[e.other,H.bodyKey(e.j)]]};
      item.more.push('# كيف تقرأ الحدث',item.lead,homeEventDetail(item));
      if(item.event===readingKey) item.more=item.more.concat(eventReadingParts(e,sign,false,true));
      return item;
    }); } catch (_) { return []; }
  }
  function homeForecastCard(card) {
    var art=card.art, facts=card.facts;
    var meta=card.meta?'<span class="aq-z-meta">'+card.meta+(facts&&facts.length?
      '<span class="aq-z-facts">'+facts.map(function(f){return '<span>'+esc(f)+'</span>';}).join('')+'</span>':'')+'</span>':'';
    return '<a class="dfx-card aq-home-sign-card ' + card.variant + '" href="' + esc(card.href) +
      '" style="--img:url(\'../../' + esc(card.cover) + '\')"' + (card.daily ? ' data-daily="1" aria-haspopup="dialog"' : '') +
      (card.slot ? ' data-aq-slot="' + esc(card.slot) + '" data-aq-key="' + esc(card.key) + '" data-aq-art-key="' + esc(card.artKey) + '" data-aq-reading="' + esc(card.href) + '" aria-haspopup="dialog"' : '') + '>' +
      '<span class="aq-z-label">' + esc(card.badge) + '</span><strong class="aq-z-title">' + esc(card.title) + '</strong>' + meta +
      '<span class="dfx-cc aq-z-art" aria-hidden="true"><span class="aq-z-orb" aria-hidden="true"></span>' + art + '</span>' +
      '<span class="aq-z-lead">' + card.lead + '</span><span class="aq-z-read">تعمّق في القراءة <span aria-hidden="true">←</span></span></a>';
  }
  function homeForecastBadge(ms) {
    var selected = new Date(ms), now = new Date();
    if(homeRailEnabled()){
      var rel=homeRelativeDate(ms);
      return rel==='اليوم'?'برجك اليوم':rel;
    }
    return selected.toDateString() === now.toDateString() ? 'برجك اليوم' :
      new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short'}).format(selected);
  }
  /* Illustrated celestial motifs; reading data and the actual signs are unchanged. */
  var homePlanetEtch = {
    moon:'M34 6C18 3 8 15 8 29c0 15 13 26 27 23 6-1 11-5 14-10-11 5-24-1-28-10-5-11 0-21 13-26z M21 25l-3 4 4 1m0 6q4 2 7 0M38 14v10m-5-5h10m3 10v6m-3-3h6',
    sun:'M28 14a14 14 0 1 0 0 28 14 14 0 0 0 0-28zM28 2v6m0 40v6M2 28h6m40 0h6M9 9l5 5m28 28 5 5M47 9l-5 5M14 42l-5 5M21 27h2m10 0h2m-11 7q4 3 8 0',
    mercury:'M13 34q-3-13 7-21 8-6 17-1 6 3 8 11l1 12H13zM13 35h35l-4 6H13zM24 41v7m-5 0h17M11 31C4 25 5 16 4 12q9 2 13 8m22 0q6-7 14-7-1 12-11 18M9 17l5 9m35-9-5 8M22 19q5-4 10-2',
    venus:'M28 7a13 13 0 1 0 0 26 13 13 0 0 0 0-26zM28 33v16m-8-8h16m-14-24 4-4m9 9-5 5M44 7v8m-4-4h8M8 30v8m-4-4h8',
    mars:'M39 36H13q-3-8 1-15 5-11 16-11 11 0 16 10l-7 4zm-22 0 2 10h21m-13-21 4 5h8m-16-12 4-4m14-4 8-6m-6 0h6v6M8 41l-4 4m45-9h4',
    jupiter:'M28 8a20 20 0 1 0 0 40 20 20 0 0 0 0-40zM12 18q16 7 32-1m-35 9q10 4 20 2m10-1 8-3M10 36q15 7 36-2m-30 8 17 1m-1-15a4 3 0 1 0 8 0 4 3 0 1 0-8 0',
    saturn:'M28 10a17 17 0 1 0 0 34 17 17 0 0 0 0-34zM12 23C2 29 0 34 5 38c5 5 24 0 37-8 13-8 16-14 11-17-3-2-8-1-13 1M16 19q9 3 18 2m-17 18q8 2 15-1',
    uranus:'M28 8a19 19 0 1 0 0 38 19 19 0 0 0 0-38zM9 17q-6 0-5 4c1 6 10 17 25 25s23 9 24 4-4-11-9-16M16 17q12 4 20 17m-7-22q6 6 13 14',
    neptune:'M28 16a15 15 0 1 0 0 30 15 15 0 0 0 0-30zM28 4v37m-4-32 4-5 4 5M18 12v9q0 10 10 10t10-10v-9m-4 4 4-4 4 4m-28 0 4-4 4 4M4 42q6 5 12 0m26 0q6 5 11 0',
    pluto:'M28 10a18 18 0 1 0 0 36 18 18 0 0 0 0-36zM28 24q-5-7-9-3-6 6 9 15 15-9 9-15-4-4-9 3M15 16l2-2m19 26 4-3M5 12v8m-4-4h8m40 23v8m-4-4h8'
  };
  var homeAspectEtch = {
    0:'<path d="M13.5 6.5 18 2"/><circle cx="10" cy="12" r="6"/>',
    60:'<path d="M12 2 21 18H3zm0 20L3 6h18z"/>',
    90:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
    120:'<path d="m12 4 9 16H3z"/>',
    180:'<circle cx="6" cy="18" r="4"/><circle cx="18" cy="6" r="4"/><path d="m9 15 6-6"/>'
  };
  function homeAspectDegree(n) {
    if(!Number.isFinite(n))return null;
    var a=Math.min(n,360-n);
    return Object.hasOwn(homeAspectEtch,a)?a:null;
  }
  function homeAspectTone(n) {
    return n==null?'':n===90||n===180?' aq-aspect-ruby':n===60||n===120?' aq-aspect-jade':' aq-aspect-bronze';
  }
  function homeArtUnit(p,mode,phase) {
    var sg=p[0],key=p[1],z=homeZodiacFigures[sg],planet=homePlanetEtch[key],name=PI[key]&&PI[key][0];
    if(!z||!planet||!name)return '';
    if(mode==='phase'&&key==='moon'){
      if(phase==='بدر')planet='M28 7a21 21 0 1 0 0 42 21 21 0 0 0 0-42zM18 20q3-3 6 0m10 0q3-3 6 0m-18 13q6 5 12 0M16 14l2-1m20 25 3-2';
      if(phase==='محاق')planet='M28 9a19 19 0 1 0 0 38 19 19 0 0 0 0-38zM13 28h5m19 0h6m-18 6q3 2 6 0M8 12v7m-4-4h8m39 20v7m-4-4h8';
      if(phase==='تربيع أول'||phase==='تربيع أخير')planet='M28 7a21 21 0 1 0 0 42 21 21 0 0 0 0-42zM28 8v40m5-22h4m-4 9 4-2';
    }
    var sign='<svg class="aq-z-event-sign" viewBox="0 0 128 96" aria-hidden="true" focusable="false"><path class="aq-z-event-outline" d="'+z[0]+'"/><path class="aq-z-event-line" d="'+z[1]+'"/></svg>';
    var body='<svg class="aq-z-event-planet" viewBox="0 0 56 56" aria-hidden="true" focusable="false"><path d="'+planet+'"/></svg>';
    var map=(window.AqConstData||[])[sg];
    var stars=map?'<svg class="aq-z-event-stars" viewBox="-4 -4 136 96" aria-hidden="true" focusable="false"><path d="'+esc(map.d)+'"/></svg>':'';
    var drawing=mode==='sign'?sign:'<span class="aq-z-event-icons">'+stars+body+sign+'</span>';
    return '<span class="aq-z-event-pair" data-body="'+esc(key)+'" data-sign="'+sg+'">'+drawing+'</span>';
  }
  var homeAspectWord={0:'اقتران',60:'تسديس',90:'تربيع',120:'تثليث',180:'مقابلة'};
  function homeSkyArt(points,degree,mode,phase) {
    if(!points.length)return '';
    var angle=mode==='angle'&&points.length===2&&degree!=null;
    var stamp=angle?'<span class="aq-z-aspect-mark" data-angle="'+degree+'" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">'+homeAspectEtch[degree]+'</svg></span>':'';
    return '<span class="aq-z-event-art aq-z-visual-etch">'+homeArtUnit(points[0],mode,phase)+
      (angle?stamp+homeArtUnit(points[1],mode,''):'')+'</span>';
  }
  function homeCardFacts(sky,degree,phase,extra) {
    var facts=phase?[phase]:degree==null?[]:[homeAspectWord[degree]+' '+nfa(degree)+'°'];
    sky.forEach(function(p){
      var P=PI[p[1]], sg=DS[p[0]];
      if(P&&sg)facts.push(P[0]+' في '+sg);
    });
    if(extra)facts.push(extra);
    return facts;
  }
  function homeContextTone(mode,key,angle) {
    if(mode==='phase')return ' aq-event-lunar';
    if(angle!=null)return homeAspectTone(angle);
    if(/^(?:retro:|station)/.test(key))return ' aq-event-retro';
    if(mode==='sign')return ' aq-event-ingress';
    return ' aq-event-sky';
  }
  var homeAnglePractical={
    0:'اختر فعلًا واحدًا يجمع بين ما تشعر به وما تريد أن تبدأه.',
    60:'ابدأ بالخطوة التي تفتح بابًا بين الجانبين، ولو كانت رسالة أو اقتراحًا بسيطًا.',
    90:'إذا تزاحم عليك أمران، حدّد ما يحتاج ردًّا الآن وما يمكن أن تنتظر حتى تتضح صورته.',
    120:'استفد مما يأتي بسهولة لتنجز خطوة ظلّت مؤجّلة بدل أن تترك الفرصة تمرّ.',
    180:'أعطِ كل طرف مساحته قبل أن تختار بينهما؛ قد يكون المطلوب ترتيب الأولويات لا إلغاء أحدها.'
  };
  var homePlanetPractical={
    mercury:'إذا كتبت ردًّا وأنت منزعج، اتركه قليلًا ثم راجعه قبل الإرسال.',
    venus:'اسأل نفسك عمّا تقدّره فعلًا قبل أن توافق على ترتيب لا يناسبك.',
    mars:'امنح اندفاعك مهمة واضحة بدل أن تحوّله إلى خلاف جانبي.',
    jupiter:'راجع الوعد أو المشروع الذي وسّعته مؤخرًا، واختر ما يستحق أن تكمله.',
    saturn:'حدّد مسؤولية واحدة يمكنك ترتيبها الآن بدل محاولة إصلاح كل شيء دفعة واحدة.',
    uranus:'جرّب تعديلًا صغيرًا يمكن التراجع عنه قبل أي تغيير كبير.',
    neptune:'افصل بين ما لاحظته وما افترضته قبل أن تبني قرارًا على انطباع.',
    pluto:'لاحظ ما تتمسك به بحكم العادة، وابدأ بتغيير واحد تستطيع الاستمرار فيه.'
  };
  var homeAngleMeaning={
    0:'الاقتران يجمع الموضوعين في لحظة واحدة؛ المهم أن تميّز بين ما تريده وما تستجيب له تلقائيًا.',
    60:'التسديس يفتح مجالًا للتعاون بين الجانبين، لكن الفرصة لا تتحول إلى نتيجة من دون خطوة منك.',
    90:'التربيع يضع الجانبين في شدّ. ليس المطلوب حسمهما معًا، بل الانتباه إلى ما يدفعك للاستعجال.',
    120:'التثليث يسهّل مرور الفكرة إلى فعل. استفد من الانسجام في أمر يحتاج منك بداية هادئة.',
    180:'المقابلة تضعك أمام طرفين يحتاج كل منهما إلى مساحة. جرّب ترتيب الأولويات قبل أن تختار.'
  };
  function homeAngleInsight(degree,sky) {
    var keys=sky.map(function(x){return x[1];});
    var note=degree===90&&keys.indexOf('mercury')>=0?homePlanetPractical.mercury:homeAnglePractical[degree];
    return homeAngleMeaning[degree]+' '+note;
  }
  function homeEventDetail(item) {
    var source=item.source, sky=item.sky, degree=homeAspectDegree(source.degree);
    if(item.phase==='محاق')return 'يلتقي القمر والشمس في البرج نفسه. حدّد ما يستحق أن تبدأه، بدل أن تحاول حسم كل شيء اليوم.';
    if(item.phase==='بدر')return 'يقابل القمر الشمس. انتبه لما اتّضح في الأيام الأخيرة قبل أن تقرر ما ستُبقيه معك.';
    if(source.kind==='aspect'&&degree!=null&&sky.length===2)return homeAngleInsight(degree,sky);
    if(source.kind==='ingress')return 'ينتقل '+PI[sky[0][1]][0]+' من '+DS[source.from]+' إلى '+DS[source.to]+'. وقت الانتقال يحدد بداية هذا الموضع، لا نهاية أثره.';
    return homePlanetPractical[sky[0][1]]||'الموعد يحدد تغيّر اتجاه الحركة الظاهرية. راجع الخطوة التالية قبل أن تستعجل حسمها.';
  }
  function homeContextDetail(info,degree) {
    if(degree!=null&&info.sky.length===2)return homeAngleInsight(degree,info.sky);
    if(info.id==='moon')return info.lines.filter(function(line){return /^(?:مدة مروره|دخل برج)/.test(line);}).join(' ')||'يتغيّر موضوع القراءة عندما ينتقل القمر إلى البرج التالي.';
    if(info.id==='solar-context')return 'هذا موضع ممتد خلال اليوم. اختر مهمة واحدة مرتبطة بالجانب المذكور، بدل أن تشتّت انتباهك بين أكثر من اتجاه.';
    var suggestion=homePlanetPractical[info.sky[0][1]]||'موعد الانتقال بداية لهذه المرحلة؛ راقب ما يتغيّر تدريجيًا، لا في لحظة واحدة.';
    if(/^retro:/.test(info.id))return 'التراجع هو تغيّر في اتجاه حركة الكوكب كما تبدو من الأرض. في القراءة، يلفت الانتباه إلى ما بدأته ويحتاج إلى ضبط قبل التوسّع فيه. '+suggestion;
    return suggestion;
  }
  function compactTransitPreview(value, limit) {
    var clean=String(value||'').trim().replace(/\s+/g,' ');
    var first=clean.match(/^.*?[.!؟](?=\s|$)/u);
    if(first&&first[0].length<=limit)return first[0];
    if(clean.length<=limit)return clean;
    return clean.slice(0,limit+1).replace(/\s+\S*$/u,'').replace(/[،؛:]+$/u,'')+'…';
  }
  function homeReadingLead(lead) {
    return '<span class="aq-z-prose">'+esc(compactTransitPreview(lead,116))+'</span>';
  }
  function homeReadingMeta(meta) {
    return '<span class="aq-z-impact">تأثيره على برج '+esc(DS[dsign])+'</span>'+
      (meta?'<span class="aq-z-context">'+esc(meta)+'</span>':'');
  }
  function homeContextCover(info) {
    return 'assets/images/daily/'+(PLIMG[info.sky[0][1]]||SIGNIMG[info.sky[0][0]])+'.jpg';
  }
  function homeContextCard(info,slot,ms) {
    var shape=info.id.match(/^(?:quick|long-angle):\d+:\d+:(\d+)$/);
    var angle=homeAspectDegree(shape?Number(shape[1]):NaN);
    var mode=angle!=null?'angle':info.id==='moon'?'phase':/^ingress:/.test(info.id)?'sign':'planet';
    var phase=info.id==='moon'?info.meta.split(' · ')[0]:'';
    return {
      slot:slot,key:info.id,artKey:JSON.stringify([info.sky,mode,phase]),
      variant:'dfx-highlight aq-home-context-card aq-rich-event'+homeContextTone(mode,info.id,angle),
      facts:homeCardFacts(info.sky,angle,phase,/^retro:/.test(info.id)?'حركة متراجعة':''),
      href:readingURL('context',info.id,1),cover:homeContextCover(info),
      badge:slot==='moon' && new Date(ms).toDateString()!==new Date().toDateString() ? 'موضع القمر' : info.badge,
      title:info.title,art:homeSkyArt(info.sky,angle,mode,phase),meta:homeReadingMeta(info.meta),lead:homeReadingLead(info.lines.find(function(line){return /^في قراءة برجك،/.test(line);})||info.lead)
    };
  }
  function homeEventCard(item) {
    var tag=item.tag.split(' · '), angle=homeAspectDegree(item.source.kind==='aspect'?item.source.degree:NaN);
    var mode=item.phase?'phase':angle!=null?'angle':item.source.kind==='ingress'?'sign':'planet';
    return {
      slot:'event',key:item.event,artKey:JSON.stringify([item.sky,mode,item.phase]),
      variant:'dfx-highlight aq-rich-event'+homeContextTone(mode,item.source.kind,angle),
      facts:homeCardFacts(item.phase?item.sky.slice(0,1):item.sky,angle,item.phase,item.source.kind==='station'?(item.source.direct?'حركة مباشرة':'حركة متراجعة'):''),href:readingURL('highlight',item.event,1),
      cover:item.cover,badge:tag[0] === 'تغيّر اتجاه الحركة الظاهرية' ? 'تغيّر الحركة' : tag[0],title:item.title,
      art:homeSkyArt(item.sky,angle,mode,item.phase),meta:homeReadingMeta(tag[1]||''),lead:homeReadingLead(item.lead)
    };
  }
  function homeRailCards(ms) {
    var items=highlightItems(ms,dsign);
    var e=items.find(function(x){return x.source.kind!=='ingress'||x.source.i!==0;});
    var ctx=window.AqHomeForecastContext;
    if(!ctx)return items.slice(0,2).map(homeEventCard);
    try {
      var data=ctx.cards(ms,dsign,e&&e.source), out=[
        e ? homeEventCard(e) : homeContextCard(data.quick,'event',ms),
        homeContextCard(data.moon,'moon',ms)
      ];
      if(data.long)out.push(homeContextCard(data.long,'extended',ms));
      return out;
    } catch (_) { return items.slice(0,2).map(homeEventCard); }
  }
  function contextReading(ms,idx,id) {
    var ctx=window.AqHomeForecastContext, info=ctx&&ctx.byId(ms,idx,id);
    if(!info)return null;
    var shape=id.match(/^(?:quick|long-angle):\d+:\d+:(\d+)$/);
    var detail=homeContextDetail(info,homeAspectDegree(shape?Number(shape[1]):NaN));
    var m=id.match(/^(?:quick|long-angle):(\d+):(\d+):(\d+)$/);
    var bodies=['moon','sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
    var source=m?{kind:'aspect',i:+m[1],j:+m[2],degree:+m[3],at:ms}:
      {kind:'context',i:bodies.indexOf(info.sky[0][1]),at:ms};
    var more=info.lines.filter(Boolean).concat(info.lines.indexOf(detail)<0?['# كيف تقرأ الحدث',detail]:[]);
    if(window.AqDayHighlights) more=more.concat(eventReadingParts(source,idx,false,true));
    return {id:'home-context-'+id,tag:info.badge+' · برج '+DS[idx],title:info.title,lead:info.meta,
      more:more,cover:homeContextCover(info)};
  }
  function installHomeForecastClock(sec) {
    if(!shortHome||!document.documentElement.hasAttribute('data-aq-home-stable'))return;
    var lastMotion=0,touching=false,queued=0,day=new Date().toDateString();
    sec.addEventListener('scroll',function(e){if(e.target.matches&&e.target.matches('.aq-home-forecast-track'))lastMotion=Date.now();},true);
    sec.addEventListener('touchstart',function(e){if(e.target.closest('.aq-home-forecast-track'))touching=true;},{passive:true});
    ['touchend','touchcancel'].forEach(function(name){sec.addEventListener(name,function(){touching=false;lastMotion=Date.now();},{passive:true});});
    function tick(){
      queued=0;
      if(document.hidden||window.AqDay.isSet()||homePeriod!=='today'||!sec.isConnected)return;
      if(touching||Date.now()-lastMotion<650){queued=setTimeout(tick,900);return;}
      var track=sec.querySelector('.aq-home-forecast-track'), at=Date.now();
      if(!track)return;
      if(new Date(at).toDateString()!==day){day=new Date(at).toDateString();fillTrack(sec);return;}
      var before=forecastCardAt;forecastCardAt=at;
      try {
        var cards=homeRailCards(at);
        if(cards.length<2)return;
        var currentDaily=sec.querySelector('[data-home-main-cta],.dfx-daily');
        if(currentDaily)currentDaily.href=readingURL('daily','',1);
        cards.forEach(function(model){
          var old=track.querySelector('[data-aq-slot="'+model.slot+'"]');
          var t=document.createElement('template');t.innerHTML=homeForecastCard(model);
          var fresh=t.content.firstElementChild;
          if(!old){track.appendChild(fresh);return;}
          if(old.dataset.aqKey!==model.key||old.dataset.aqArtKey!==model.artKey||old.querySelector('.aq-z-title').textContent!==model.title){
            // Preserve the rail and the position of the card while updating the event.
            old.className=fresh.className;old.dataset.aqKey=model.key;old.dataset.aqArtKey=model.artKey;
            old.style.cssText=fresh.style.cssText;old.replaceChildren.apply(old,Array.from(fresh.childNodes));
          } else {
            ['.aq-z-label','.aq-z-impact','.aq-z-context','.aq-z-prose'].forEach(function(sel){
              var a=old.querySelector(sel),b=fresh.querySelector(sel);
              if(a&&b&&a.textContent!==b.textContent)a.textContent=b.textContent;
            });
          }
          old.dataset.aqReading=model.href;
          old.href=model.href;
        });
        var ext=track.querySelector('[data-aq-slot="extended"]');
        if(cards.length===2&&ext)ext.remove();
      } finally {forecastCardAt=before;}
    }
    setInterval(function(){if(!queued)tick();},60000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&!queued)tick();});
  }
  function fillTrack(sec) {
    if(sec.hasAttribute('data-home-sign-rail'))updateHomeRail(sec);
    else {updBanner();sec.querySelector('.dfx-chips').innerHTML=chips();sec.querySelector('.dfx-mon').textContent=MON[new Date(forecastClock()).getMonth()];}
    if (shortHome) {
      var at=forecastClock(), originalAt=forecastCardAt;
      forecastCardAt=at;
      try {
        var upcoming=homePeriod==='week'||homePeriod==='month';
        var shaped=sec.hasAttribute('data-home-sign-rail');
        var items=upcoming&&!shaped?[]:homeRailCards(at);
        var impactSign=esc('برج '+DS[dsign]);
        var rail=items.length?'<div class="dfx-track aq-home-forecast-track" tabindex="0" role="region" aria-labelledby="aq-home-impact-title">'+items.map(homeForecastCard).join('')+'</div>':'';
        if(shaped)sec.querySelector('.aq-hread-slot').innerHTML=homeMainReading(at,upcoming)+(items.length?'<h2 id="aq-home-impact-title" class="aq-hread-events-title">العبورات والزوايا وتأثيرها على <span class="aq-impact-sign">'+impactSign+'</span></h2>'+(upcoming?'<p class="aq-impact-note">أحداث اليوم، منفصلة عن قراءة الفترة المختارة.</p>':''):'');
        sec.querySelector('.dfx-trk').innerHTML=(shaped?rail:'<div class="dfx-track aq-home-forecast-track" tabindex="0">'+(upcoming?homeUpcomingCard():dailyBtn())+items.map(homeForecastCard).join('')+'</div>')+
          "<nav class=\"aq-home-zodiac-nav\" aria-label=\"الأبراج والسماء\"><a href=\"" + esc(homePeriod==='month'?'/signs/'+readerSlugs[dsign]+'/month/':upcoming?readingURL('daily','',3):signForecastURL(dsign,at)) + "\" data-aq-zodiac-door=\"forecast\"><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"4\" y=\"6\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M8 4v4m8-4v4M4 10h16m-12 5h2m4 0h2\"/></svg></i><span><strong>توقعات الأبراج</strong><small>" + (homePeriod==='month'?'قراءة الشهر':upcoming?'قراءة الأسبوع':'قراءة برجك') + "</small></span></a><a href=\"/zodiac-traits/\" data-aq-zodiac-door=\"traits\"><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 6C9 4 6 4 3 5v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13\"/></svg></i><span><strong>صفات الأبراج</strong><small>دليل الأبراج</small></span></a><a href=\"/live-sky/\" data-aq-zodiac-door=\"sky\"><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"5\" transform=\"rotate(-38 12 12)\"/><path d=\"M5 5h.01m14 14h.01\"/></svg></i><span><strong>السماء الآن</strong><small>المشهد الفلكي</small></span></a></nav>";
        if(shaped&&homePeriod==='month')setHomeMonthExcerpt(sec,dsign);
      } finally { forecastCardAt=originalAt; }
    } else sec.querySelector('.dfx-trk').innerHTML = '<div class="dfx-track" tabindex="0">' + forecastCardMarkup() + '</div>';
    var bd = null; if (bd) bd.innerHTML = '<div class="dfx-head"><h2>مقالات جريئة</h2></div><div class="dfx-trk"><div class="dfx-track" tabindex="0">' + cards.slice(0, mainN).map(function (c, i) {
      return '<button type="button" class="dfx-card" data-i="' + i + '" style="--img:url(\'../../' + esc(c.cover) + '\')"><span class="dfx-top"><b>' + esc(c.tag) + '</b></span><span class="dfx-mid"><strong>' + esc(c.title) + '</strong></span><span class="dfx-more">عرض المزيد</span></button>';
    }).join('') + '</div></div>';
  }
  function blocks(arr) {
    var out = [];
    arr.forEach(function (p) {
      if (p.charAt(0) === '#') { out.push('<h4 class="dfx-blk dfx-bh">' + esc(p.slice(2)) + '</h4>'); return; }
      var ss = p.match(/[^.؟!]+[.؟!]?/g) || [p], cur = '';
      ss.forEach(function (x) { x = x.trim(); if (!x) return; if (cur && (cur + ' ' + x).split(' ').length > 17) { out.push('<p class="dfx-blk">' + esc(cur) + '</p>'); cur = x; } else cur = cur ? cur + ' ' + x : x; });
      if (cur) out.push('<p class="dfx-blk">' + esc(cur) + '</p>');
    });
    return out.join('');
  }
  function paras(arr) { return blocks(arr); }
  function lockedBlock() {
    return '<div class="dfx-lk"><h4>كل جوانب يومك</h4><div class="dfx-lk-list">' + LOCK.map(function (r) { return '<div class="dfx-lk-row"><span class="dfx-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + r[1] + '"/></svg></span><div><b>' + esc(r[0]) + '</b><i></i><i class="s"></i></div></div>'; }).join('') + '</div></div>';
  }

  /* ===== توقع اليوم للطالع: القمر وزواياه ===== */
  var DS = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var DG = ['M12 21V9M12 9C12 5 9 3 7 3 4 3 3 6 5 8M12 9C12 5 15 3 17 3 20 3 21 6 19 8', 'M5 4C5 9 8.5 10 12 10S19 9 19 4M12 10a5 5 0 1 0 .01 0', 'M6 4C9 6 15 6 18 4M6 20C9 18 15 18 18 20M9 5.5v13M15 5.5v13', 'M10 8C14 5 19 6 21 9M14 16C10 19 5 18 3 15M8 6.5a2.5 2.5 0 1 0 .01 0M16 17.5a2.5 2.5 0 1 0 .01 0', 'M8 12a3 3 0 1 0 .01 0M11 15C11 8 10 5 13 4 17 3 18 8 17 12 16 16 17 20 19 19', 'M4 5v12M4 8c0-4 5-4 5 0v9M9 8c0-4 5-4 5 0v8c0 3 2 4 4 3M14 14c3 0 6 2 6 5', 'M4 19h16M4 14h5c-3-2-3-8 3-8s6 6 3 8h5', 'M4 5v12M4 8c0-4 5-4 5 0v9M9 8c0-4 5-4 5 0v9c0 3 2 3 6 0M20 17l-2-2M20 17l-2 2', 'M5 19L19 5M10 5h9v9M7 12l5 5', 'M4 6c3 0 4 3 4 6v6M8 10c0-3 6-5 6 0v9c0 3 5 3 5-1s-3-4-5-2', 'M3 10l3-3 3 3 3-3 3 3 3-3 3 3M3 17l3-3 3 3 3-3 3 3 3-3 3 3', 'M5 4c4 4 4 12 0 16M19 4c-4 4-4 12 0 16M5 12h14'];
  var ASPT = {"sun": ["القمر والشمس في وفاق: ما تشعر به وما تريده يسيران معًا، فيسهل أن تتصرف كما تحس.", "القمر والشمس في توتر: قلبك يريد شيئًا وإرادتك شيئًا آخر. لا تحسم قبل أن تسمع الاثنين."], "mercury": ["القمر وعطارد منسجمان: تجد الكلمة التي تصف شعورك، فاليوم جيد للشرح والاعتذار والاتفاق.", "القمر وعطارد في احتكاك: العقل يقول شيئًا والمزاج يقول غيره، فيُساء فهمك بسهولة. أعد قراءة رسالتك قبل إرسالها."], "venus": ["القمر والزهرة في انسجام: يلين الود، ويسهل التقرب والاعتذار والمجاملة الصادقة.", "القمر والزهرة في شدّ: قد تطلب من أحدهم ما لم تقله بوضوح ثم تتضايق. قل طلبك بصوت."], "mars": ["القمر والمريخ منسجمان: طاقة جيدة للحركة والحسم دون صدام.", "القمر والمريخ في توتر: ينفد الصبر أسرع، وتكثر الردود الحادة، وتتسرع في الحركة. تمهّل في القيادة والكلام."], "jupiter": ["القمر والمشتري منسجمان: يتسع الصدر وتميل إلى الكرم والتفاؤل. يوم مناسب لطلب مساعدة أو عرض فكرة.", "القمر والمشتري في شدّ: قد تبالغ في وعد أو شراء أو توقع. خفّف الحماس خطوة."], "saturn": ["القمر وزحل منسجمان: صبر وجدية تمكّنانك من إنجاز عمل ثقيل بهدوء.", "القمر وزحل في ثقل: يبدو اليوم أبطأ وأثقل، وقد تشعر بوحدة أو لوم للنفس. هذا مزاج عابر، فلا تبنِ عليه قرارًا."]};
  var DEL = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];
  var MSX = [["القمر في الحمل: ما تشعر به اليوم يصل إلى لسانك قبل أن يصل إلى تفكيرك.", "قد تردّ على رسالة بسرعة ثم تندم على نبرتها، أو تبدأ مهمة بحماس لا يكفي نفَسُه ليوم كامل. الصدق سريع اليوم، فاترك فاصلًا قصيرًا قبل الإرسال."], ["القمر في الثور: يطلب الجسد والمكان ما يعرفه ويطمئن إليه.", "تشتهي وجبة مألوفة، ومقعدًا مريحًا، وإيقاعًا لا يستعجلك. وأي ضغط مفاجئ سيقابله عنادٌ هادئ منك لا غضب ظاهر."], ["القمر في الجوزاء: ينتقل انتباهك بين عشرة أشياء وتشعر أنك تفعلها كلها.", "تفتح تبويبًا ثم آخر، وتبدأ محادثة قبل أن تنهي أخرى. الفضول ثمين اليوم، لكن أنهِ شيئًا واحدًا حتى لا يتحول التشتت إلى قلق."], ["القمر في السرطان: يعود إلى بيته، فتعود معه ذكرى أو رائحة أو جملة قديمة.", "قد تحتاج اليوم إلى ملجأ صغير: غرفة هادئة، أو مكالمة مع شخص يعرفك بلا شرح. والحساسية هنا إشارة لا ضعف."], ["القمر في الأسد: تريد أن يلاحظك أحدٌ بصدق لا بمجاملة.", "سيؤلمك تجاهل صغير أكثر مما تعترف، وسيفرحك شكر حقيقي أكثر مما تتوقع. أعطِ الدفء أنت أولًا، فهو يعود إليك."], ["القمر في العذراء: يلتقط انتباهك الخطأ الصغير في الصفحة والتفصيل الناقص في الغرفة.", "الدقة نعمة اليوم ما لم تتحول إلى نقد لنفسك. رتّب درجًا أو ملفًا، فترتيب الخارج يهدّئ الداخل."], ["القمر في الميزان: يثقل عليك أن يكون أحدٌ منزعجًا منك.", "قد تؤجل قولًا ضروريًا كي لا يختل الجو. اللطف لا يعني الصمت، وقول الرأي بهدوء أرحم من تراكمه."], ["القمر في العقرب: تقرأ ما وراء النبرة، وتشعر بما لم يُقَل.", "هذه حدّة إحساس لا حقيقة مطلقة، فلا تبنِ حكمًا على لحظة. الصدق الكامل يريحك اليوم، ولو كان قصيرًا."], ["القمر في القوس: يضيق الروتين على صدرك ويستهويك الأفق.", "تتمنى لو غيّرت الطريق أو سمعت فكرة تكبّر يومك. اخرج خطوة صغيرة خارج المعتاد، ولا تعد بما لا تستطيع الوفاء به."], ["القمر في الجدي: تضع مشاعرك في الدرج وتفتح قائمة المهام.", "قد يبدو جدّك بردًا لمن حولك. اذكر شعورك بجملة واحدة، فهذا يكفي لتخفيف المسافة."], ["القمر في الدلو: تحتاج مسافة تفكر فيها بمشاعرك قبل أن تعيشها.", "قد يظنك غيرك باردًا وأنت تعالج الأمر بعقلك. أخبر من تحب أنك تحتاج وقتًا، حتى لا يقرأ غيابك قطيعة."], ["القمر في الحوت: تتشرب مزاج الغرفة قبل أن تدخلها.", "قد تحمل تعب غيرك دون أن تنتبه. خصص دقائق للصمت أو الموسيقى، وميّز ما هو لك مما التقطته من الآخرين."]];
  var ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  var HT = ['الذات والحضور', 'المال والقيمة', 'الكلام والتواصل', 'البيت والجذور', 'السرور والحب', 'العمل اليومي والجسد', 'الشريك والعلاقات', 'العمق وما يُشارَك', 'المعنى والسفر', 'الطموح والمكانة', 'الأصدقاء والأمل', 'الخلوة والراحة'];
  var HS = ["يتجه انتباهك إلى نفسك: مظهرك وطريقتك في دخول الأماكن. ابدأ شيئًا صغيرًا يخصك، فالمبادرة تأتيك أخف اليوم.", "يتجه الانتباه إلى المال وقيمتك. افتح كشف الحساب أو راجع اشتراكًا لا تستعمله، وانتبه لشراء يدفعه المزاج لا الحاجة.", "تكثر الرسائل والمحادثات القصيرة. اكتب إلى من أجّلت الرد عليه، فالكلمة تخرج أوضح اليوم.", "يقترب البيت والعائلة والذاكرة. رتّب زاوية أو اتصل بقريب، فالمكان الذي تعرفه يهدّئك أكثر من الخروج.", "يبرز ما تفعله لأنه يفرحك. اختر نشاطًا لا نفع له سوى المتعة، فهو اليوم جزء من التوازن.", "يقترب العمل اليومي والجسد. أنهِ مهمة معلقة وانتبه للنوم والماء، فالتعب الصغير يظهر هنا قبل غيره.", "يقف أمامك شريك أو صديق أو زميل. حوار صريح قصير يفعل اليوم ما لا تفعله ساعة تلميح.", "يلمس القمر ما نشاركه ونخفيه: مشاعر عميقة أو التزام مالي مشترك. اصدق مع نفسك فيما يخيفك قبل أن تقوله لغيرك.", "يتجه التفكير إلى المعنى والتعلم والبعيد. اقرأ شيئًا يوسّع نظرتك أو خطط لمشوار خارج المألوف.", "يقع الضوء على عملك وصورتك أمام الناس. اعرض فكرة أو قدّم خطوة تخص مسارك، فالانتباه عليك أكبر من العادة.", "يقترب الأصدقاء والجماعة والأمل. تواصل مع من يشبهك، واسأل نفسك: ما الذي أريده فعلًا هذا العام؟", "يميل اليوم إلى الخلوة وما نثقل به أنفسنا. اختر صمتًا قصيرًا وأغلق بابًا مفتوحًا منذ زمن."];
  var HY = ['ابدأ شيئًا صغيرًا لك', 'راجع مصروفك', 'اكتب رسالة مؤجلة', 'رتّب مكانك', 'افعل ما يفرحك', 'أنهِ مهمة معلقة', 'صارح من تثق به', 'اصدق مع نفسك فيما يخيفك', 'اقرأ شيئًا جديدًا', 'اعرض فكرتك', 'تواصل مع صديق', 'خذ وقتًا للهدوء'];
  var PN = { sun: ['الشمس', 'الذات والهوية'], mercury: ['عطارد', 'الفكر والكلام'], venus: ['الزهرة', 'الحب والقيمة'], mars: ['المريخ', 'الدافع والغضب'], jupiter: ['المشتري', 'التوسع والثقة'], saturn: ['زحل', 'الحدود والمسؤولية'] };
  var AS = { 0: ['اقتران', 'يمتزج شعورك بـ{m} فيظهر بقوة'], 60: ['تسديس', 'يتناغم مع {m}، فيسهل أن تتحرك فيه'], 90: ['تربيع', 'يشدّ على {m}، فتشعر بضغط يطلب منك وعيًا'], 120: ['تثليث', 'ينساب مع {m} بسهولة'], 180: ['مقابلة', 'يقابل {m}، فترى الطرفين معًا'] };
  var ADV = ['امنح اندفاعك دقيقة قبل أن تتصرف.', 'اختر شيئًا بسيطًا يريحك، ولا تعتذر عنه.', 'اكتب ما يدور في رأسك قبل أن تحكي.', 'كن لطيفًا مع نفسك قبل أن ترعى غيرك.', 'قل شكرًا لمن لاحظك، وأصغِ لمن لم يُلاحَظ.', 'أنجز شيئًا واحدًا بإتقان، وكفى.', 'قل ما تريده بهدوء، ولا تنتظر أن يخمّنه أحد.', 'اسأل نفسك ما الذي تخفيه، ثم قرر أن تقوله أو تتركه.', 'اخرج من الروتين بخطوة صغيرة.', 'افصل بين ما عليك وما تريد، وامنح الثاني دقائق.', 'خذ مساحة لك قبل أن تردّ على أحد.', 'اعتنِ بنومك، وتأنَّ قبل أن تحمل مزاج غيرك.'];
  var AR = [["المهنة", 9, ["الحماس عالٍ، فاعرض فكرتك الآن واترك المتابعة للغد.", "أنجز مهمة واحدة تظهر نتيجتها، ولا تفتح غيرها.", "كلام وتنسيق: اجمع أفكارك في رسالة واحدة واضحة.", "احمِ طاقتك من مهام لا تعنيك، وقرّر بعد هدوء."]], ["الحب", 6, ["الصراحة تقرّب، لكن لا تجعلها نارًا.", "فعل صغير ثابت أصدق من وعد كبير.", "قل ما في رأسك كاملًا، لا نصفه.", "تحتاج طمأنينة، فاطلبها بصوت مسموع."]], ["الصحة", 5, ["حرّك جسمك بقوة معقولة، ولا تتحدّ نفسه.", "نوم وطعام في وقت ثابت، هذا ما يلمسه جسدك.", "أرح رأسك من الشاشات وتنفّس ببطء.", "الإرهاق العاطفي يظهر في جسدك، فاشرب وارتح."]], ["العائلة", 3, ["لا تجاوب بسرعة، فالجملة الأولى تشعل البيت.", "جلسة هادئة على الطعام تكفي.", "حوار خفيف يفتح ما أُغلق أمس.", "حنين قد يظهر، فخصّص له وقتًا ولا تكتمه."]]];
  var YE = ['تحرك قبل أن تبرد الفكرة', 'اختر الأبسط والأثبت', 'تحدث مع شخص جديد أو قديم', 'أصغِ لما تشعر به'];
  var PH = [['القمر في طور المحاق، فالمزاج يميل إلى الداخل', 'ابدأ بنية هادئة'], ['القمر في طور التزايد، فالطاقة تبني نفسها', 'ابنِ خطوة فوق خطوة'], ['القمر قريب من الاكتمال، فالمشاعر أوضح وأثقل', 'لاحظ ما اكتمل وما يثقل'], ['القمر في طور التناقص، فيميل اليوم إلى التخفف', 'اترك ما انتهى']];
  function glyph(i, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + DG[i] + '"/></svg>'; }
  /* برج المستخدم من المصدر الموحّد (AqSky.getSign) وليس برجًا عشوائيًا */
  function userSign() { try { if (window.AqSky && window.AqSky.getSign) { var g = window.AqSky.getSign(); if (g !== null && g !== undefined && g >= 0 && g < 12) return g; } } catch (e) {} return null; }
  var dsign = (function () {
    // Only a freshly reloaded public Home has this preview override; personal chart selection is unchanged.
    if (Number.isInteger(window.__aqHomeRotationSign) && window.__aqHomeRotationSign >= 0 && window.__aqHomeRotationSign < 12) return window.__aqHomeRotationSign;
    var u = userSign(); if (u !== null) { try { localStorage.setItem('dfx-sign-last', u); } catch (e) {} return u; }
    var l = -1; try { l = +localStorage.getItem('dfx-sign-last'); if (isNaN(l)) l = -1; } catch (e) {}
    return l >= 0 && l < 12 ? l : 0;
  })();
  var dpinned = false;
  var DOV = null, dtab = 1;
  var PHH = [["تصحو وملامحك تحمل شعورك قبل أن تقوله. الناس يقرؤونك اليوم أسرع مما تتخيل، فلا تحاول أن تبدو أقوى مما أنت. اسمح لوجهك أن يكون صادقًا ساعة واحدة.", "يتأرجح إحساسك بقيمتك مع الأرقام: فاتورة تفرحك وأخرى تخيفك. اشترِ شيئًا صغيرًا يريحك لا ما يثبت لك شيئًا، واكتب ما تملكه فعلًا.", "الكلام يخرج منك بحرارة المزاج: رسالة ترسلها وتندم، أو مكالمة تطمئنك. تكلم مع أخ أو صديق قريب، فشعورك اليوم يتضح حين يُحكى.", "تحتاج إلى بيتك أكثر من أي مكان: رائحة مألوفة، صوت أحد الأهل، سرير تعرفه. إن كان المكان بعيدًا فاصنع ركنًا صغيرًا يشبهه.", "قلبك أخف وأقرب إلى اللعب: ضحكة مع من تحب أو هواية تركتها. لا تبرر فرحك لأحد، فهو اليوم جزء من عملك على نفسك.", "جسدك يتكلم قبلك: كتف مشدود أو نوم متقطع. رتّب مهمة واحدة معلقة وامش عشر دقائق، فالعمل اليومي يهدأ حين يهدأ الجسد.", "تنتبه لمن أمامك أكثر من نفسك: كيف ينظر وماذا يتجنب أن يقول. اسأل سؤالًا واحدًا بلطف، فالعلاقة اليوم تُبنى بالإصغاء.", "تمر في خاطرك فكرة عن مال أو فقد أو خوف قديم. لا تهرب منها. اكتبها في سطرين وأغلق الورقة، فالمواجهة الصغيرة تحرر مساحة كبيرة.", "خبر أو كلمة تفتح لك أفقًا بعيدًا: سفر أو دراسة أو معنى جديد. دوّن الفكرة الآن، فقد تحتاجها بعد شهور وأنت أكثر استعدادًا.", "يضعك العمل فجأة أمام الواجهة: بريد أو اجتماع أو نظرة مدير. خذ نفسًا قبل أن تجيب، واكتب ما تريد أن يبقى من أثرك.", "صديق قديم يظهر أو دعوة لم تتوقعها. قل نعم مرة واحدة، فبين وجوه لا تعرفها جيدًا قد تجد ما تحتاجه دون أن تطلبه.", "ضجيج ثم رغبة مفاجئة في الانسحاب إلى غرفة مغلقة. لا تعتبرها هروبًا، فالصمت اليوم يعيد ترتيب ما تبعثر في صدرك."], ["تصوغ نفسك بالكلمات: كيف تعرّف بنفسك وماذا تكتب في سطر التعريف. كل جملة اليوم تحدد كيف يراك الآخرون غدًا، فاقرأها مرتين قبل الإرسال.", "تحسب وتقارن وتتفاوض: عرض يبدو جيدًا لكن سطرًا صغيرًا فيه يغيّره. اقرأ الأرقام بصوت مسموع، فما لا تفهمه الآن سيكلفك لاحقًا.", "عقلك في أفضل حالاته: محادثات كثيرة وأفكار تتقافز وأخبار تصل من كل جهة. انتبه أن تعرف عن كل شيء قليلًا وتخسر الكامل عن شيء واحد.", "يدور الحديث في البيت حول قرارات قديمة: من سيفعل ماذا وأين. اكتب ما اتفقتم عليه حتى لا يتحول الاتفاق إلى ذكرى متضاربة.", "تكتب أو ترسم أو تحكي بطريقة تُضحك وتؤثر. رسالة حب مختصرة أو فكرة إبداعية قد تكون أصدق ما تقوله هذا الأسبوع.", "قوائم وملفات وتفاصيل تحتاج إلى تنظيم: بريد متراكم أو موعد منسي. رتّب ما أهملته، فسيخف رأسك قبل أن تخف مهامك.", "حوار مهم مع شخص قريب أو شريك: ما يُقال الآن يُسجَّل في الذاكرة. قل ما تقصده فقط، وأصغِ أكثر مما تدافع.", "ما يقال بين السطور يهمك: سر أو مال مشترك أو مخاوف لا تُنطق. اسأل بجملة واضحة بدل أن تخمّن، فالتخمين يكلف أعصابك.", "تقرأ وتتعلم وتسافر بعقلك قبل جسدك. فكرة كبيرة تلوح، فاكتب الأسئلة التي تهمك، فالأسئلة هنا أثمن من الإجابات.", "كلمتك تصل إلى الناس: عرض أو مقابلة أو منشور. فرصة حقيقية، لكن لفظًا واحدًا متهورًا قد يضيّع ما بنيته. راجع قبل أن تضغط إرسال.", "شبكتك تتسع بمحادثات جانبية وأفكار مشتركة. من تتحدث معه اليوم قد يفتح لك بابًا بعد شهور، فكن لطيفًا في تفاصيل الكلام.", "عقلك يعمل في الخفاء: أفكار تتردد قبل النوم وكلام لا تقوله. اكتب ما في رأسك في دفتر، فالصمت المتراكم يتحول إلى قلق."], ["تهتم بمظهرك وكيف تدخل الأماكن، وللآخرين ميل إلى النظر إليك. لا تجمّل نفسك لتحصل على القبول، جمّلها لأنك تحب أن تراها.", "تعرف قيمة ما تملكه وتشعر برغبة في شراء ما يُسعدك. جميل أن تُكرم نفسك، لكن اسأل: هل أحتاجه أم أحتاج الشعور الذي يعطيني إياه؟", "كلماتك ألطف من المعتاد: رسالة حنونة لأخ أو صديق، أو مشوار قصير مع من تحب. الدفء اليوم يصل في التفاصيل الصغيرة.", "يتحول بيتك إلى ملجأ جميل: زهور أو عطر أو وجبة مشتركة. اجمع الأهل أو من تحب على مائدة بسيطة، فالحب هنا يُرى بالأفعال.", "قلبك مفتوح للحب واللعب والفن. قد يأتيك إعجاب غير متوقع أو لحظة جمال في يوم عادي. اسمح لنفسك بأن تستقبلها دون تحليل.", "تضيف لمسة جمال إلى عملك اليومي: مكتب مرتب أو كلمة طيبة لزميل. وقت جيد لتهدئة جسد متعب بعادة لطيفة.", "الحب والشراكة في مقدمة يومك: وعد صغير يُحفظ أو اعتراف ناعم. قل ما تحتاجه دون أن تجرح، فالقرب اليوم أسهل مما تظن.", "تقترب من عمق العلاقة: ثقة تُبنى أو مال مشترك يُنظَّم بلطف. ليس كل ما في الأعماق مخيفًا، فبعضه يحتاج صراحة هادئة فقط.", "تنجذب إلى ثقافة أخرى أو مكان بعيد أو معلم يوسّع قلبك. قل نعم لما يفتح عينيك على جمال لم تعرفه.", "تُقدَّر في العمل وتجد من يمدح جهدك أو يفتح لك بابًا. لا تبالغ في إرضاء الجميع، فصورتك اليوم أجمل حين تكون صادقة.", "صداقة قديمة تتجدد أو انسجام جديد مع مجموعة. لقاء بسيط مع من يشبهك يعطيك أكثر من يوم مليء بالمجاملات.", "حب هادئ في الخفاء: مشاعر لم تعلنها أو حنين لما مضى. لا تستعجل الإعلان، فالقلب اليوم يحتاج مساحة صامتة ليفهم نفسه."], ["كل الأضواء عليك هذا الموسم: حضورك وصوتك وطريقتك في الدخول. اسأل: ما الذي أريد أن أُعرف به؟ ثم تصرف وفق الجواب.", "تنظر إلى ما تملكه وما تستحقه. وقت لتحديد قيمتك وأهدافك المالية القريبة. اكتب رقمًا واحدًا واقعيًا ودع الباقي يتبعه.", "تتحرك بين الناس وتتكلم وتتعلم. أفكارك تحتاج صوتًا، فاكتب أو سجّل ما يشغلك، فالكلمة هذا الموسم تبني حضورك.", "يتجه ضوءك إلى البيت والجذور: العائلة والمكان والأسئلة القديمة. ما تعيد ترتيبه الآن يحدد كيف تشعر بالأمان في الأشهر القادمة.", "موسم للفرح والحب والإبداع: ما يشعل قلبك يستحق وقتك. لا تنتظر إذنًا لتبدع، ولا تؤجل الاستمتاع إلى أن ينتهي كل شيء.", "ما تكرره كل يوم يصنعك: النوم والطعام والمهام الصغيرة. اختر عادة واحدة وحافظ عليها، ففيها يتشكل جسدك وعملك.", "الآخرون مرآتك: من يقترب ومن يبتعد يخبرك شيئًا عن نفسك. لا تحاول إقناع من انصرف، وانتبه لمن بقي.", "تتجه الأضواء إلى ما تخفيه: المال المشترك والعمق والخوف من الفقد. هذا الموسم يسمح لك بأن تنظر بجرأة إلى ما تجنبته.", "تنفتح على سفر أو دراسة أو إيمان أوسع. ما تتعلمه هذا الموسم يغير نظرتك، فاقرأ ما يوسّعك لا ما يؤكد ما تعرفه.", "طموحك يظهر للعلن: عمل أو مكانة أو مسؤولية. اجعل ما تقدمه يتكلم عنك، ولا تدخل في سباق لا تحبه.", "تُضاء صداقاتك وأحلامك. من يقف معك ومن لا يقف؟ هذا موسم تصفية لطيفة: قرّب من يشبهك وأبعد بهدوء من لا يفهمك.", "تحتاج إلى خلوة تعيد شحنك: غرفة هادئة أو مشي وحدك. الراحة هنا ليست كسلًا، هي ما يسمح لك أن تبدأ دورة جديدة."], ["طاقتك عالية وغضبك أقرب. تتحرك أسرع مما تفكر، وقد تقول ما لا تقصد. وجّه هذه القوة إلى تمرين أو بداية جريئة لا إلى جدال.", "يدفعك الدافع إلى كسب المال والدفاع عن حقك. اعمل أكثر لكن احذر الإنفاق الغاضب. الشراء في لحظة توتر يتحول إلى ندم في آخر الشهر.", "كلماتك حادة وسريعة، وتنتصر في النقاش وتخسر الدفء. قبل أن ترسل الرد الحاسم اسأل: هل أريد أن أكون على حق أم قريبًا؟", "تتوتر داخل البيت: كلمة تُفهم خطأ فتشتعل. اصرف طاقتك في ترتيب أو إصلاح شيء بيديك، فالعمل اليدوي يهدئ غضبًا لا يجد كلمات.", "حماسك في الحب والإبداع مرتفع، وتميل إلى الجرأة. اقترب بصدق وليس بتحدٍ، ولا تحوّل المغازلة إلى منافسة.", "عمل كثير وإنجاز سريع، لكن الجسد يدفع الثمن. مارس رياضة قوية أو نظّم مهامك، وانتبه ألا تتجاوز طاقتك حتى لا تنهار في آخر الأسبوع.", "خلافات مع شريك أو منافس، وتقرأ كلمة بسيطة كهجوم. اختر معاركك: ليس كل خلاف يستحق أن تفتحه، وبعضه يستحق أن تغلقه بهدوء.", "غضب مدفون يصعد من العمق: خوف من الخسارة أو سيطرة. لا تحاربه ولا تنفذه، اعترف به لنفسك أولًا ثم اختر ما تفعل.", "رغبة في خوض معركة فكرية أو مغامرة بعيدة. اقرأ وجادل واسافر إن استطعت، فالفضول اليوم يحتاج مساحة لا خصومة.", "تتجرأ على الظهور والتنافس وتطلب ما تستحقه. هذه فرصة للتقدم، لكن اجعل عدوك الكسل لا زميلك.", "تدافع عن حلم أو مجموعة وتتحمس لفكرة جماعية. انتبه لمن يستغل حماسك، واحتفظ بحقك في أن تغير رأيك.", "غضب صامت يبقى في الخفاء: لا تتكلم ولا تهدأ. اكتب ما يغضبك ثم مزّقه، أو امش حتى يخف التوتر، ولا تحمله إلى الناس."], ["ثقتك بنفسك تتسع وتقبل بسرعة ما يعرض عليك. جميل أن تصدق، لكن ما وعدت به اليوم سيطالبك به الغد. اترك لنفسك باب رجوع.", "المال يتسع ببطء: عرض عمل أو دعم أو فرصة دخل جديدة. لا تتوقع قفزة، بل تراكمًا. وزّع ما تكسبه بين اليوم والغد.", "كلامك يفتح أبوابًا: قصة تروى أو رسالة تُكتب أو دراسة قصيرة. من تتحدث معه اليوم قد يقودك إلى فرصة لم تتوقعها.", "بيتك يمتلئ بدفء وكرم: عائلة تتقارب أو مكان أوسع أو ذكرى جميلة تتجدد. اجعل بيتك مفتوحًا لمن يستحق، وأغلق بابًا واحدًا فقط لمن يستنزفك.", "فرح وإبداع وحب يتسع. فرصة لتعبر عن نفسك بلا خوف، لكن احذر المبالغة والوعود الكبيرة. اللحظة الجميلة لا تحتاج أن تُفسَّر.", "عملك يخف وصحتك تتحسن. عادة صغيرة تتكرر تعطيك بركة غير متوقعة. حافظ على الروتين الذي يعطيك هذا.", "شريك كريم أو علاقة تتوسع وتنضج. لا تنتظر أن يطرق الباب مرتين: اقبل الدعوة، وقدّر من يمد يده.", "دعم من حيث لا تتوقع: مال مشترك أو مساعدة في وقت ضيق. اشكر بصدق، فما يأتيك اليوم قد يعود إلى غيرك غدًا.", "سفر أو دراسة أو إيمان يتسع. أنت في موسم لرؤية العالم من زاوية أكبر. اقبل أي فرصة تعلّم لا تعرف لها نهاية.", "تُقدَّر في عملك وترتفع مكانتك. جهدك السابق يُرى. اعمل بتواضع لأن الارتفاع يثبت حين يرافقه شكر.", "صداقات وفرص تأتيك من شبكتك. أحلامك تجد من يشاركها. اقبل الدعوة ولو تأخرت، وقل ما تتمناه بصوت عالٍ.", "بركة خفية وحماية هادئة: سلام داخلي أو تحسن في ما لا يُرى. خصص وقتًا للصمت، فبعض الخير يأتي حين تتوقف عن البحث."], ["تُطالب بنفسك الجادة: وضوح في الحدود وانضباط في الكلام. تبني صورة تثق بها ببطء. قد يبدو الأمر ثقيلًا اليوم، لكن ما تبنيه يبقى.", "ضغط في المال والقيمة: ميزانية تُراجع وإنفاق يُحدَّد. لا تهرب من الأرقام، فكل ما تواجهه الآن يخفف قلقك لاحقًا.", "كلامك يحتاج إلى مسؤولية: اتفاق مكتوب أو حوار جاد مع أخ أو زميل. قل ما تقصده فقط، فما تقوله اليوم يُحاسَب عليه.", "ثقل في البيت والعائلة: مسؤوليات قديمة أو التزام تجاه أحد الأهل. حين تؤدي ما عليك بهدوء تجد جذورك أقوى.", "الفرح مشروط والحب يحتاج إلى جهد: علاقة تُختبر بالالتزام أو إبداع يتطلب انضباطًا. لا تلغِ متعتك، فقط اجعل لها وقتًا ثابتًا.", "الروتين يثقل أولًا ثم يقويك: جسدك يطلب انتظامًا وعملك يطلب إتقانًا لا حماسًا. وبعد أسابيع يظهر أثر ذلك في وجهك ويومك.", "تُختبر العلاقة بالالتزام: من يبقى بعد الاختبار حقيقي، ومن يرحل كان معلقًا. لا تهرب من حوار صعب، فهو يحدد ما يستمر.", "مواجهة جادة مع ما تخاف: دين أو فقد أو ثقة. كل ما تعالجه الآن يخفف ثقلًا طويلًا. اطلب مساعدة إن احتجت، فهذا ليس ضعفًا.", "تتحمل مسؤولية قرار أو تعلم يتطلب جهدًا. تتعلم أن الإيمان يُبنى بالتجربة، فلا تقلد أحدًا، واختبر ما تقتنع به.", "ضغط المسؤولية في العمل يزيد، ومكانتك تُكتسب بالمثابرة. لا تبحث عن اختصار، فالصبر هنا هو ما يميزك.", "بعض الصداقات تُصفّى بهدوء، وأحلامك تُختبر بالواقع. لا تحزن على من انسحب، فقد ترك لك مكانًا لمن يستحق.", "وحدة جادة وعزلة تعلمك. ما تدفنه من خوف يظهر، فواجهه بهدوء. الراحة الحقيقية تأتي بعد أن تعترف بما تحمله."], ["تغيّر شيئًا فيك فجأة: مظهرًا أو أسلوب كلام أو طريقة تقديم نفسك. الرغبة في الحرية صادقة. جرّب الجديد أسبوعًا قبل أن تحكم.", "دخلك أو طريقة كسبك تتغير بشكل لم تتوقعه. فرصة غير تقليدية أو تقنية جديدة. جرّب الجديد دون أن تتخلى عن الأمان تمامًا.", "أفكارك تقفز وكلماتك تصدم بما فيها من جدة. رسالة أو فكرة غريبة قد تكون هي الباب. استمع لما يبدو غريبًا قبل أن ترفضه.", "بيتك أو عائلتك يعرفان تغييرًا مفاجئًا: انتقال أو طريقة عيش جديدة. اقبل بعض الفوضى، فالقديم يتكسر ليترك مكانًا لما يناسبك فعلًا.", "الحب والفرح يأخذان شكلًا غير مألوف: علاقة لا تشبه ما اعتدت أو هواية جديدة تمامًا. اسمح بالمفاجأة دون أن تحسب كل شيء.", "جدولك يتقلب وعملك يتخذ شكلًا غير تقليدي، وجسدك يطلب شيئًا مختلفًا. جرّب أسلوب عمل أو عادة صحية جديدة.", "علاقة تكسر القوالب: شريك مختلف أو شروط جديدة. اسأل: ما الذي أريده فعلًا بدل ما أُعطيته دائمًا؟", "تغيرات مفاجئة في مال مشترك أو في علاقتك بما تخافه. ما يتحرر يمنحك خفة كبيرة، حتى لو بدأ مربكًا.", "أفق جديد ينفتح: فكرة ثورية أو سفر مفاجئ أو معلم غير متوقع. ما كنت تؤمن به يتزعزع، وهذا اتساع لا انهيار.", "مسار غير مطروق في العمل: عرض غريب أو تغيير وظيفة أو مشروع جريء. استمع لهذه الدعوة، فقد تكون الباب الذي لم تتوقعه.", "صداقات غريبة الطباع وأحلام تتغير. شخص غير متوقع يفتح لك فكرة جديدة. تقبّل الاختلاف، فهو أقصر طريق إلى نفسك.", "ينفجر ما كان مدفونًا ثم يتحرر: خوف قديم أو حدس يقظ. قد يربكك أول الأمر ثم تتنفس. اسمح لنفسك بأن تبكي أو تضحك دون سبب."], ["صورتك ضبابية وتشعر أنك لا تعرف ما تريد بالضبط. اكتب أحلامك أولًا ثم اختبرها بالأرقام. لا تقرر وأنت غارق في الضباب.", "الحلم والمال يتداخلان: وعد غامض أو مصروف لا تعرف أين ذهب. اسأل عن الأوراق دائمًا، فالأرقام لا تحلم.", "كلمات جميلة تُقال حولك وتخفي فراغًا. اكتب ما تعتقد بوضوح قبل أن تنساق وراء موجة جماعية. إن لم يخرج واضحًا فاصبر.", "بيتك وعائلتك يحملان حنينًا غامضًا: ذكرى قديمة أو شعور بأنك لا تنتمي. أضف إلى البيت شيئًا هادئًا، كضوء ناعم أو موسيقى.", "ترى في من تحب ما تتمنى لا ما هو. أعطِ الحب وقتًا ليكشف وجهه الحقيقي. الصبر هنا يحمي قلبك من خيبة غير ضرورية.", "جسدك أكثر حساسية وعملك يمتلئ بالتشتت. نم أكثر واشرب ماءً وقلل المنبهات. هذا ليس وقت قرارات صحية كبيرة.", "تثالي في الشريك: ترى فيه ما ليس فيه. لا تقرر وأنت تحت تأثير الصورة، وتحقق من الواقع بأسئلة بسيطة.", "حدسك قوي، وقد يختلط بالخوف. ما تشعر به مهم لكنه ليس دائمًا حقيقة. ابحث عن شاهد في الواقع قبل أن تصدق شعورًا غامضًا.", "شغف روحاني وأفق واسع، لكن احذر من وعود معلمين أو أفكار براقة. قارن بين ما يقال وما يُفعل.", "صورتك العامة تتلون بالغموض: ملهم لمن حولك، لكن وعودك الغائمة تتحول إلى خيبة. وضّح ما تستطيع وما لا تستطيع.", "أحلامك كبيرة وصداقاتك غامضة. انتبه لمن يستغل تعاطفك، وضع لنفسك حدًا واضحًا في العطاء.", "تتعمق في الصمت والخيال: نوم عميق أو أحلام غريبة. اكتبها صباحًا، فبعضها يقول ما لا تقوله الكلمات."], ["تعيد بناء نفسك من الجذر: مظهر أو دور أو صورة تبتعد عنها. ما تتخلص منه يعود أقوى بعد التطهير. لا تتمسك بما لم يعد يناسبك.", "علاقتك بالمال والقيمة تُعاد من الأساس: تفقد ما لا ينفع وتبني ما يدوم. التحول بطيء لكنه كامل. اسأل: ما الذي أثق به حقًا؟", "كلمتك تحمل أثرًا أعمق: سر يُكشف أو حقيقة تُقال. تكلم بحكمة، فالكلمة التي تكشف قد تُحيي وقد تقتل.", "الجذور والعائلة تُهز: أسرار قديمة أو مكان يتغير. ما يُدفن في الأساس يطفو الآن ليُفهم لا ليدين أحدًا.", "شغف عميق وحب لا يعرف المنتصف: كل شيء أو لا شيء. اكتشف ما تريده فعلًا من الحب، لا ما تظن أنه يجب أن تريده.", "تغيير جذري في نمط العمل أو الجسد: عادات قديمة تُحفر وتُستبدل. ما يبدأ مؤلمًا ينتهي بحرية.", "يلامس أعمق ما في العلاقة: ثقة وسلطة وأسرار. التحول هنا لا رجعة فيه. اسأل: هل أنا مستعد أن أرى ما سيظهر؟", "مواجهة الظل: خوف أو فقد أو سلطة. ثم تولد من الظلام ولادة جديدة. لا تستعجل الخروج، فما يُدفن يُبعث بشكل آخر.", "تتغير معتقداتك من الأساس: ما كنت تؤمن به يُختبر، وما يثبت يصير لك. اقرأ وسافر وتعلم، فالتحول هنا يتوسع بك.", "يتغير موقعك أمام الناس: يسقط ما لا أصل له ويثبت ما صمد. لا تدافع عما يسقط، وركز على ما يبقى.", "تُصفّى شبكتك وأحلامك: من يبقى هو الذي يستحق. تتحول أهدافك من مظهر إلى جوهر. اسأل: ماذا أريد حين لا يراني أحد؟", "أعمق صمت وأقوى تحول داخلي: ما كان مخفيًا يتطهر. امنح نفسك وقتًا طويلًا من الهدوء، فالولادة الجديدة تحتاج رحمًا هادئًا."]];
  var PEL = [["تدخل مكانًا فتشعر أن عليك أن تكون أنت الأعلى صوتًا فيه، ثم تعود إلى البيت وفي صدرك فراغ غريب. الحماس الذي رفعك هو نفسه ما أتعبك. اسأل: لمن كنت أتكلم أصلًا؟", "تنظر إلى الصحن الفارغ والسرير المرتب والفاتورة المدفوعة فتشعر بأن صدرك اتسع. اليوم لا يهدأ شعورك بالكلام، يهدأ بشيء تلمسه يداك.", "تحكي لصديق ما حدث لك بالتفصيل، وفي منتصف الحكاية تفهم ما كنت تهرب منه. شعورك اليوم يحتاج جملًا ليصير واضحًا، فاعطه جمهورًا صغيرًا.", "يدخل أحدهم الغرفة بوجه متعب فتلتقطه قبل أن ينطق. تحمل عنه ثقلًا لم يطلب منه أحد أن تحمله. قبل أن تنام اسأل: كم من هذا التعب يخصني؟"], ["ترسل الرسالة قبل أن تكتمل فكرتك، ثم تعدّلها وأنت تنتظر الرد. الجرأة في الكلام اليوم تفتح لك باب فرصة، لكن الغضب إذا خرج كتابةً لا يعود.", "تفتح الورقة والجدول وتجد أن الأرقام تقول ما لم يقله الحماس. أنت اليوم أقنع بما تثبته منه بما تصفه. لا تخجل من البرود، فالدقة شكل آخر من الاحترام.", "تتنقل بين عشر محادثات وفكرة جديدة كل ربع ساعة، وتنام وأنت تعرف عن كل شيء قليلًا. اختر الليلة محادثة واحدة تستحق أن تكتمل.", "تتذكر نبرة جملة قيلت لك قبل أسبوع أكثر مما تتذكر كلماتها. ما سمعته بين السطور قد يكون حقيقيًا، وقد يكون خوفك هو الذي يتكلم. اسأل بدل أن تفترض."], ["تريد أن يراك من تحب كاملًا ويصفق، ولا تطيق من يوزّن كل خطوة. الجرأة هنا جميلة، لكنها تجرح من يحتاج وقتًا. أخّر الاعتراف ساعة، لا يومًا.", "لا تقول أحبك، بل تحضّر الوجبة وتحفظ الموعد وتتذكر ما قيل في آخر مرة. الحب اليوم يظهر في الأفعال الصغيرة المتكررة، وهو أبطأ في الثقة وأعمق حين يثق.", "تنجذب إلى حديث ذكي بعد منتصف الليل أكثر من أي هدية. القرب هنا فكرة تتبادلانها، وأنت تخاف القيد. اطلب الحرية من قلب قريب، لا من مسافة.", "تحفظ تفاصيل لا يذكرها أحد: كيف يشرب قهوته، وماذا قال حين تعب. تبني منها عالمًا كاملًا. انتبه إلى من يأخذ ولا يعطي، فقلبك اليوم لا يعرف أن يحسب."], ["أنت اليوم بحاجة إلى رهان يستحق، لا إلى يوم رمادي. تتحرك قبل أن يسمح لك أحد، وتذبل في الروتين. اختر شيئًا واحدًا تفتخر أن تقول إنك بدأته.", "تعرف قيمتك مما أنجزته لا مما قلته. شيء صغير ثابت، كعمل أتممته أو التزام وفيت به، يعطيك اليوم ما لا يعطيه ألف كلام.", "ترى نفسك في عيون الناس وأفكارهم، فتنمو بالنقاش وتذبل حين تطول وحدتك. اتصل بمن يختلف معك بلطف، فهذا الاختلاف مرآة تحتاجها.", "قوتك لا تظهر قبل أن تجد ركنًا آمنًا. ما تحفظه من ذكريات وولاءات هو ما يضيئك. اليوم اختر من يستحق أن يرى هذا الجانب، ولا تعرضه على الجميع."], ["تبدأ قبل أن تخطط، وتندفع قبل أن تفحص، وبعد ساعة تتساءل لماذا قلت نعم. طاقتك هائلة، فأعطها منفذًا: عرقًا أو عملًا أو مشوارًا طويلًا، لا كلمة جارحة.", "لا ضجيج منك، لكنك لا تتوقف أيضًا. غضبك صامت وثقيل، وإصرارك يهزم من هم أسرع منك. اليوم يفوز من يستمر، فلا تقارن إيقاعك بأحد.", "تفوز في النقاش وتخسر الدفء، ثم تنظر إلى الحجج المرتبة فلا تجد فيها أحدًا. قبل أن ترسل ردك الحاسم اسأل: هل أريد أن أكون على حق، أم قريبًا؟", "لا تصرخ، تصمت. ثم يظهر غضبك بعد يومين على شكل تلميح. اليوم قل بجملة واحدة ما يزعجك، فالمجاملة والانسحاب كلاهما يؤجلان المعركة فقط."], ["تتسع ثقتك بنفسك فتقبل بسرعة ما يعرض عليك. جميل أن تصدق، لكن ما وعدت به اليوم سيطالبك به الغد. فكّر في الوعد قبل أن يتحول إلى دين.", "لا يحدث شيء كبير في أسبوع، لكن المال يتراكم والعمل يتسع والصحة تتحسن بعادة صغيرة. هذه الفرصة هادئة، فاسقها ولا تنتظر منها ضجة.", "تعرّفك صدفة على شخص تغيّر طريقة نظرتك. فرصتك اليوم فيمن تعرفه وما تتعلمه، لا فيما تملكه. قل نعم لدعوة لم تكن تنوي قبولها.", "قلبك يتسع لمن حولك، وتشعر أن جرحًا قديمًا يهدأ. أعطِ، لكن اجعل لعطائك حدودًا مفهومة حتى لا يتحول اتساعك إلى استنزاف."], ["تُطلب منك مسؤولية في موقف كان يكفيه حماسك. الدرس اليوم أن القيادة صبر على فكرة تحتاج وقتًا، لا اندفاع نحو نتيجة سريعة.", "العمل الجاد البطيء يثمر هنا: التزام مالي أو مهني ثقيل لكنه يبني. من يعمل بصدق يُجازى، ومن يتحايل يُكشف. لا تبحث عن اختصار.", "تكتب الاتفاق وتراجعه مرتين لأن الكلام وحده لم يعد يكفيك. الفكرة الجيدة تحتاج شكلًا منظمًا لتعيش. لا تخجل من أن تطلب الأمر مكتوبًا.", "تتعلم ألا تغرق فيما لا يخصك. العاطفة الناضجة تعرف أين تقف دون أن تقسو. اليوم قل لا لمن يستنزفك، ولا تعتبر ذلك قسوة."], ["تقرر فجأة أن تتغير: مظهر، عمل، مدينة، طريقة كلام. الرغبة في أن تكون أنت بلا وصاية صادقة. جرّب التغيير على مساحة صغيرة قبل أن تحرق ما تحتاجه.", "يتغير شكل عملك أو مصدر دخلك بطريقة لم تتوقعها، ويطلب جسدك شيئًا مختلفًا. الأمر ملموس ويحتاج صبرًا. لا تتعجل الحكم من أول أسبوع.", "يخطر لك فكرة غريبة لا يوافق عليها أحد، وهي بالذات الباب. صداقة غير تقليدية أو أداة جديدة تفتح لك ما لم يفتحه المألوف.", "يطفو إحساس كان مدفونًا، ثم يتحرر بعد خوف قديم. قد يربكك أول الأمر، ثم تتنفس. اسمح لنفسك بأن تبكي أو تضحك دون سبب مفهوم."], ["تتعلق بشخص أو مشروع يبدو أجمل مما هو. إيمانك صادق، لكن الحقيقة تحتاج مكانًا على الطاولة. اسأل نفسك: ما الذي أراه فعلًا، وما الذي أتمنى أن أراه؟", "تجد معنى في عملك أو أرضك، وفي الوقت نفسه يعرض عليك وعد مالي غامض. اسأل عن الأوراق دائمًا. الحلم جميل، لكن الأرقام لا تحلم.", "كلمات جميلة تُقال حولك وتخفي فراغًا. قبل أن تنساق وراء موجة جماعية اكتب بخط يدك ما تعتقده فعلًا. إن لم يخرج واضحًا فاصبر.", "تمتص ألم من حولك دون أن تدري، وتعود متعبًا بلا سبب. حدسك قوي اليوم، فاحمه: ابتعد قليلًا، اشرب ماءً، ولا تتبنَّ حزنًا ليس لك."], ["تصارع على من أنت وماذا تريد، وما يحترق في هذا الصراع هو الغرور. ما يبقى بعده هو الجوهر. لا تقاوم الحرق، لكن لا تشعل ما تحتاجه.", "تعيد ترتيب علاقتك بالمال والموارد: تفقد ما لا ينفع وتبني ما يدوم. التحول بطيء لكنه كامل. لا تتمسك بما تحاول الحياة أن تأخذه منك بلطف.", "تكتشف سرًا أو معلومة تغيّر نظرتك. من يملك المعرفة يملك الأثر. استخدم ما تعرفه بحكمة، فالكلمة التي تكشف قد تُحيي وقد تقتل.", "تواجه ظلك: خوفًا أو فقدًا أو ما دفنته عمدًا. ثم تولد من الظلام ولادة جديدة. لا تستعجل الخروج، فما يُدفن يُبعث بشكل آخر."]];
  var PHG = [["تستيقظ وتحكم على يومك من وجهك في المرآة. ما تقوله لنفسك صباحًا يحدد كيف تعامل المال والناس ظهرًا. ابدأ بجملة لطيفة لنفسك.", "ترجع إلى بيتك فتتغير ملامحك. مطبخ مرتب، رائحة مألوفة، صوت أحد الأهل. جسدك يجيبك قبل عقلك، فاسمع أولًا ثم قرر.", "ما يزعجك في شخص قريب يشبه شيئًا فيك لم تعترف به. اليوم تقول جملة تجرح أكثر مما قصدت، فتأخر قليلًا قبل أن ترد.", "تتأثر بنظرة الناس: مجاملة تنعشك، وتجاهل واحد يثقلك. اجعل لنفسك مرجعًا داخليًا لا يتأرجح مع كل تعليق."], ["تكتب رسالة تحدد كيف يراك الآخرون غدًا. كل كلمة هوية، فاكتب ببطء وأعد القراءة. ما يخرج منك اليوم يُنسب إليك طويلًا.", "قوائم ومواعيد وتفاصيل تحتاج إلى ترتيب. ينتهي يومك وأنت أخف لأنك أصلحت ما أُهمل. موسم صغير لتصحيح الأخطاء الصغيرة.", "ما يقال بينك وبين شخص قريب يُحفظ ويحاسب عليه لاحقًا. قل ما تقصده فقط، ولا تعد بما لا تنوي. الكلمة هنا عقد.", "فكرتك تصل إلى الناس: عرض أو مقابلة أو منشور أو معرفة جديدة. فرصة حقيقية، لكن لفظ واحد متهور قد يضيع ما بنيته."], ["تتعلم أن تقدر نفسك بالسعر الصحيح. ما تقبله وما ترفضه اليوم يحدد ما يأتيك. لا تعتذر عما تستحقه، ولا تتنازل بسرعة.", "تضيف لمسة جمال إلى التفاصيل: ركن مرتب، ثوب جديد، طبق مختلف. وقت جيد للتودد وللتدفئة. الجمال هنا لا يكلف كثيرًا.", "يفتح الباب بينك وبين من تحب: اعتراف مؤجل، صراحة ناعمة، أو مال مشترك يُنظَّم بلطف. قل ما تحتاجه دون أن تجرح.", "كلمة طيبة منك تفتح بابًا، وصديق قديم يعود. لكن حذار أن ترضي الجميع، فصورتك العامة اليوم أجمل حين تكون صادقة."], ["يتجه انتباهك إلى ما تملكه وما تقدمه. اسأل: ما قيمتي الآن، وماذا أريد في الأشهر القريبة؟ اكتب الجواب في سطرين.", "ما تكرره كل يوم يصنعك. عاداتك الصغيرة من نوم وطعام ومهام تحدد نفسك أكثر من قراراتك الكبيرة. اختر عادة واحدة وحافظ عليها.", "الآخرون مرآتك اليوم: من يقترب ومن يبتعد يخبرك بشيء عن نفسك. لا تحاول إقناع من انصرف، وانتبه لمن بقي.", "طموحك يظهر للعلن، وفي الوقت نفسه تحتاج إلى عزلة تعيد شحنك. ليس عليك أن تختار بين الظهور والانسحاب، بل أن توزعهما."], ["تعمل أكثر من العادة وتريد أن تُنجز، لكن حذار أن تنفجر في وجه من حولك. طاقتك موجهة نحو الرزق والمبادرة، فاحمِ أعصابك.", "جسدك يطلب الحركة: تمرين، إنجاز مهام متراكمة، حماس في الإبداع. أحسن ما تفعله اليوم أن تتحرك دون أن ترهق نفسك.", "يتصاعد توتر خفيف بينك وبين شخص قريب، وقد ينتهي بقرب أو بقطيعة. اختر معاركك: ليس كل خلاف يستحق أن تفتحه.", "تتجرأ على الظهور والتنافس، وهذه فرصة للتقدم. اجعل عدوك الكسل لا زميلك، فالفوز الحقيقي أن تتفوق على نسختك القديمة."], ["تتسع ثقتك وتفتح لك أبواب: عرض أو دعم أو رؤية أوضح لما تستحقه. صدق ما يأتيك، لكن لا تنسَ أن توقع على ما يفيدك.", "يخف عملك وتتحسن صحتك ويتكرر فرح صغير في بيتك. حافظ على الروتين الذي يعطيك هذا، فالبركة في الاستمرار.", "يقترب منك شريك كريم أو سفر أو دراسة. اغتنم ما يأتيك بلطف، ولا تنتظر أن يطرق الباب مرتين.", "ترتفع مكانتك أمام الناس، ويأتيك دعم من حيث لا تتوقع. اشكر من ساعدك بصدق، فالتواضع يجعل الارتفاع ثابتًا."], ["تُطالب بنفسك الجادة: حدود في الإنفاق، وانضباط في الكلام، وبناء بطيء لصورة تثق بها. لا تهرب من الجدية، هي ما يبنيك.", "الروتين يثقل أولًا ثم يقويك: جسدك يطلب انتظامًا وعملك يطلب إتقانًا لا حماسًا. ومع الأيام يتضح ما تغيّر في مزاجك.", "تُختبر العلاقة بالالتزام: من يبقى بعد الاختبار حقيقي، ومن يرحل كان معلقًا. لا تهرب من حوار صعب، فهو يحدد ما يستمر.", "ضغط المسؤولية يزيد، ومكانتك تُكتسب بالمثابرة. بعض الصداقات تُصفّى بهدوء. لا تحزن على من انسحب، فقد ترك لك مكانًا."], ["تغيّر شيئًا فيك فجأة: مظهرًا أو دخلًا أو أسلوب كلام. الرغبة في الحرية صادقة. جرّب الجديد لفترة قصيرة قبل الحكم.", "جدولك يتقلب وعملك يأخذ شكلًا غير تقليدي وجسدك يطلب شيئًا مختلفًا. اقبل بعض الفوضى، ففيها طريقة جديدة لتعيش.", "علاقة لا تشبه ما اعتدت أو مال مشترك بشروط جديدة. القوالب القديمة تكسر، فاسأل: ما الذي أريده فعلًا بدل ما أُعطيته دائمًا؟", "يدفعك مسار غير مطروق وصداقات غريبة الطباع نحو مشروع جريء. استمع لهذه الدعوة، فقد تكون هي الباب الذي لم تتوقعه."], ["لا تعرف ما تريد بالضبط، وتشعر أن صورتك ضبابية. اكتب أحلامك أولًا ثم اختبرها بالأرقام. لا تقرر وأنت غارق في الضباب.", "خيال في عملك وحساسية في جسدك وحاجة إلى نوم وماء وهدوء. التفاصيل اليومية أنعم من المعتاد، فاحرص على أن تكون رقيقًا مع نفسك.", "ترى في الآخر ما تتمنى لا ما هو. أعطِ الحب وقتًا ليكشف وجهه الحقيقي. الصبر هنا يحمي قلبك من خيبة ليست ضرورية.", "صورتك العامة تتلون بالغموض: ملهم لمن حولك، لكن وعودك الغائمة تتحول إلى خيبة. وضّح ما تستطيع وما لا تستطيع."], ["تعيد بناء علاقتك بقيمتك: ما تخلصت منه يعود أقوى بعد التطهير. لا تتمسك بما لم يعد يناسبك، حتى لو كان مألوفًا.", "تحفر عادات قديمة فتجبرك الحياة على تغيير جذري في نمط عملك أو جسدك. ما يبدأ مؤلمًا ينتهي بحرية.", "يلمس أعمق ما في العلاقة: ثقة وسلطة وأسرار. التحول هنا لا رجعة فيه. اسأل: هل أنا مستعد أن أرى ما سيظهر؟", "يتغير موقعك أمام الناس: يسقط ما لا أصل له ويثبت ما صمد. لا تدافع عما يسقط، وركز على ما يبقى."]];
  var ELN = ['النار','التراب','الهواء','الماء'], HGN = ["الذات والمال والكلام", "البيت والفرح والعمل اليومي", "الشريك والعمق والسفر", "المهنة والصداقة والخفاء"];
  var ASPA = ["تجلس في اجتماع أو مع صديق فيعلو صوت واحد فوق الباقين: شعورك ممتزج بطبع كوكب واحد حتى لا تفرق بينهما. اسمع هذا الصوت ولا تنسب إليه كل شيء، فهو ضوء مكبّر لا الحقيقة كاملة.", "تجد الباب مفتوحًا قليلًا: فرصة لا تحتاج دفعة قوية. رسالة تكتبها أو سؤال تطرحه يحوّل الانسجام الهادئ إلى شيء تلمسه. لا تنتظر أن يطرق الباب مرتين.", "رغبتان تتجاذبانك، قدم في الأمام وقدم في الخلف. لا تحاول إسكات إحداهما. اسأل أيهما تخدمني اليوم وأيهما عادة قديمة؟ الجواب قد يخرج ثقيلًا لكنه صريح.", "تسير الأشياء بلا مجهود ظاهر: تقول كلمة فتُفهم وتطرح فكرة فتُقبل. الخطر الوحيد أن تستسلم للراحة وتفوّت ما يستحق جهدًا. استثمر هذا السهل في شيء مؤجل.", "شعور في جهة وواجب في جهة، وأنت بينهما مثل ميزان. اليوم يعلمك أن التوازن لا يأتي باختيار طرف، بل برؤية الاثنين ثم الحركة بينهما. اكتب ما تريد وما عليك، وانظر أين يلتقيان."];
  function dailyData(rs) {
    var ms = DOV != null ? DOV : forecastClock(), B = window.AqTransit.bodies(ms), ml = B.moon.lon, m = Math.floor(ml / 30), h = (m - rs + 12) % 12;
    var e = (ml - B.sun.lon + 360) % 360, ph = e < 45 || e >= 315 ? 0 : e < 135 ? 1 : e < 225 ? 2 : 3, best = null;
    Object.keys(PN).forEach(function (k) { if (!B[k]) return; var d = Math.abs(ml - B[k].lon) % 360; if (d > 180) d = 360 - d; [0, 60, 90, 120, 180].forEach(function (a) { var o = Math.abs(d - a); if (o <= 5 && (!best || o < best.o)) best = { k: k, a: a, o: o }; }); });
    var hard = best && (best.a === 90 || best.a === 180 || (best.a === 0 && (best.k === 'mars' || best.k === 'saturn')));
    var asp = best ? 'والقمر على ' + AS[best.a][0] + ' مع ' + PN[best.k][0] + ' (' + best.o.toFixed(1).replace('.', '٫').replace(/\d/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'[x]; }) + '° عن الدقة). ' + ASPT[best.k][hard ? 1 : 0] : 'لا زاوية قوية للقمر اليوم، فالمزاج أهدأ وتحكمه العلامة وحدها، ولا شيء يضغط على شعورك من الخارج.';
    var chg = null, d0 = new Date(ms); d0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()).getTime();
    for (var t = 1; t <= 48 && !chg; t++) { var mm = Math.floor(window.AqTransit.bodies(d0 + t * 18e5).moon.lon / 30); if (mm !== Math.floor(window.AqTransit.bodies(d0 + (t - 1) * 18e5).moon.lon / 30)) chg = { at: d0 + t * 18e5, to: mm }; }
    var areas = AR.map(function (a) { var sg = (rs + a[1]) % 12, d = (m - sg + 12) % 12, sc = d === 0 ? 95 : d === 6 ? 60 : (d === 4 || d === 8) ? 85 : (d === 2 || d === 10) ? 75 : (d === 3 || d === 9) ? 50 : 40; return { n: a[0], sc: sc, t: a[2][DEL[m]] }; });
    return { bk: best ? best.k : null, ba: best ? best.a : -1, hard: !!hard, m: m, h: h, ph: ph, asp: asp, an: best ? [0, 60, 90, 120, 180].indexOf(best.a) : -1, areas: areas, chg: chg };
  }
  function dailyDay(rs) {
    var d = dailyData(rs), sg = DS[rs], dt = new Date(DOV != null ? DOV : forecastClock());
    var wd = WD[dt.getDay()];
    var tm = d.chg ? 'يغادر القمر برج ' + DS[d.m] + ' إلى برج ' + DS[d.chg.to] + ' عند ' + new Date(d.chg.at).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00A0') + '. وبعدها يتحول الجو: ' + MSX[d.chg.to][0].replace(/^[^:]*: /, '') : 'يبقى القمر في برج ' + DS[d.m] + ' طوال اليوم، فالمزاج واحد من أوله إلى آخره.';
    var more = ['# القمر في ' + DS[d.m], MSX[d.m][1], PH[d.ph][0] + '.', tm, '# بيتك اليوم', 'بالنسبة لطالع ' + sg + '، يقع القمر في بيتك ' + ORD[d.h] + '، بيت ' + HT[d.h] + '. ' + HS[d.h], '# زاوية اليوم', d.asp, d.an >= 0 ? ASPA[d.an] : 'حين تغيب الزوايا الدقيقة يتكلم الإيقاع العادي: لا تبحث عن علامة كبيرة، فالتفاصيل الصغيرة هي رسالة اليوم.', '# كوكب اليوم: ' + wd[0], wd[1], 'يعتمد هذا التوقع على موضع القمر وزواياه الحقيقية اليوم، وعلى اعتبار برج ' + sg + ' طالعًا لك. هو قراءة للمزاج ولا يعد بما سيحدث.'];
    var pre = '<button type="button" class="dfx-chg">' + glyph(rs, 20) + '<span>تغيير البرج · ' + sg + '</span></button>' + '<div class="dfx-facts"><div><small>القمر في</small><b>' + DS[d.m] + '</b></div><div><small>طور القمر</small><b>' + PHN[d.ph] + '</b></div><div><small>بيتك</small><b>' + ORD[d.h] + '</b></div><div><small>كوكب اليوم</small><b>' + wd[0] + '</b></div></div>';
    var html = '<div class="dfx-adv"><b>نصيحتك لليوم</b><p>' + esc(ADV[d.m]) + '</p></div><h4 class="dfx-blk dfx-bh dfx-h2">جوانب يومك</h4><div class="dfx-acc">' + A10.map(function (a, ai) { return '<div class="dfx-ac"><button type="button" class="dfx-ac-h"><span class="dfx-ac-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + a[1] + '"/></svg></span><span class="dfx-ac-t"><b>' + a[0] + '</b><i>' + esc(ARX.short[ai][d.m]) + '</i></span><span class="dfx-ac-p">' + SCORE[relOf((d.m - (rs + AX[ai]) % 12 + 12) % 12)] + '٪</span><svg class="dfx-ac-c" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="dfx-ac-b"><p>' + esc(ARS[ai][d.m]) + '</p><p>' + esc(ARX.rel[ai][relOf((d.m - (rs + AX[ai]) % 12 + 12) % 12)]) + '</p><p class="dfx-ac-x"><b>تجربة اليوم:</b> ' + esc(ARX.exp[ai][DEL[d.m]]) + '</p></div></div>'; }).join('') + '</div><h4 class="dfx-blk dfx-bh dfx-h2">نعم لليوم</h4><ul class="dfx-yes"><li>' + HY[d.h] + '</li><li>' + YE[DEL[d.m]] + '</li><li>' + PH[d.ph][1] + '</li></ul>';
    var pool = (POOL.b || POOL.k);
    return { id: 'daily-' + rs, tag: 'توقع اليوم · طالع ' + sg, title: 'يومك مع القمر في ' + DS[d.m], lead: dailySynth(rs).slice(0, 2).join(' '), more: more, cover: 'assets/images/daily/' + SIGNIMG[rs] + '.jpg', pre: pre, html: html, rs: rs, mname: DS[d.m] };
  }

  var TABN = ['أمس', 'اليوم', 'غدًا', 'الأسبوع', 'الشهر'];
  function tabsHtml(t) { return '<div class="dfx-tabs">' + TABN.map(function (n, i) { return '<button type="button" data-tab="' + i + '" class="' + (i === t ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>'; }
  var RCOL = ['#C9A46A', '#8A2646', '#B98A4E', '#6B4A2A'];
  function ringsHtml(d, rs) {
    var pic = { 'المهنة': 9, 'الحب': 6, 'الصحة': 5 };
    return '<h4 class="dfx-blk dfx-bh dfx-h2">طاقتك حسب المجال</h4><div class="dfx-acc dfx-en">' + d.areas.map(function (a, i) {
      var ai = pic[a.n], rel = relOf((d.m - (rs + AR[i][1]) % 12 + 12) % 12);
      return '<div class="dfx-ac"><button type="button" class="dfx-ac-h"><span class="dfx-rgc" style="--p:' + a.sc + ';--c:' + RCOL[i] + '"><b>' + a.sc + '٪</b></span><span class="dfx-ac-t"><b>طاقتك في ' + a.n + '</b><i>' + esc(a.t) + '</i></span><svg class="dfx-ac-c" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="dfx-ac-b"><p>' + esc(ai != null ? ARS[ai][d.m] : a.t) + '</p><p>' + esc(ai != null ? ARX.rel[ai][rel] : AREL[rel]) + '</p></div></div>';
    }).join('') + '</div>';
  }
  function dailyCard(rs, tab) {
    var t = tab == null ? dtab : tab, base = forecastClock();
    DOV = base + (t - 1) * 864e5;
    var c;
    try { c = t >= 3 ? periodCard(rs, t) : dailyDay(rs); if (t < 3) { var d = dailyData(rs), mk = '<h4 class="dfx-blk dfx-bh dfx-h2">جوانب يومك', ix = c.html.indexOf(mk); c.html = ix > 0 ? c.html.slice(0, ix) + ringsHtml(d, rs) + c.html.slice(ix) : ringsHtml(d, rs) + c.html; } } finally { DOV = null; }
    if (tab != null) return c;
    if (t === 0) c.tag = 'أمس · ' + c.tag; if (t === 2) c.tag = 'غدًا · ' + c.tag;
    return c;
  }
  function periodCard(rs, t) {
    var ms = forecastClock(), days = t === 3 ? 7 : 30, B = window.AqTransit.bodies(ms), sg = DS[rs], wk = t === 3;
    var seq = [], last = -1, i, T0 = new Date(ms); T0 = new Date(T0.getFullYear(), T0.getMonth(), T0.getDate()).getTime();
    for (i = 0; i < days * 4; i++) { var tt = T0 + i * 6 * 36e5, m = Math.floor(window.AqTransit.bodies(tt).moon.lon / 30); if (m !== last) { seq.push({ at: tt, m: m }); last = m; } }
    var moonTxt = seq.slice(0, wk ? 4 : 5).map(function (q) { var h = (q.m - rs + 12) % 12; return 'من ' + new Date(q.at).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + ' يدخل القمر برج ' + DS[q.m] + '، وهو بيتك ' + ORD[h] + ' (' + HT[h] + ').'; }).join(' ');
    var ks = wk ? ['sun', 'mercury', 'venus', 'mars'] : ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
    var more = ['# ' + (wk ? 'إيقاع القمر خلال الأسبوع' : 'القمر يمر على أبواب خريطتك'), wk ? 'القمر يغيّر برجه كل يومين تقريبًا، وهكذا يتبدل المزاج والباب الذي ينشغل به قلبك. ' + moonTxt : 'يدور القمر دورة كاملة في نحو سبعة وعشرين يومًا، فيمر هذا الشهر على بيوتك كلها مرة واحدة تقريبًا. أول المحطات: ' + moonTxt];
    var yes = [];
    ks.forEach(function (k) {
      var b = B[k]; if (!b) return; var g = Math.floor(b.lon / 30), h = (g - rs + 12) % 12, S = stay(k, ms), P = PI[k];
      more.push('# ' + P[0] + ' في ' + DS[g]);
      more.push('يمر ' + P[0] + ' في بيتك ' + ORD[h] + '، بيت ' + HT[h] + '. ' + (S && S.to ? 'يغادر برج ' + DS[g] + ' نحو ' + dfmt(S.to, (S.to - ms) / 864e5 > 300) + '. ' : '') + (b.retro ? 'وهو متراجع الآن، فأعد النظر أكثر مما تبدأ. ' : '') + HS[h]);
      if (yes.length < 3) yes.push(HY[h]);
    });
    more.push('# كلمة أخيرة', 'يعتمد هذا التوقع على مواضع القمر والكواكب الحقيقية خلال ' + (wk ? 'الأيام السبعة القادمة' : 'الثلاثين يومًا القادمة') + '، وعلى بيوت طالع ' + sg + ' بنظام البيوت الكاملة. هو قراءة لمناخ المرحلة وليس حكمًا على شيء.');
    var pool = (POOL.b || POOL.k), end = new Date(ms + days * 864e5);
    var pre = '<button type="button" class="dfx-chg">' + glyph(rs, 20) + '<span>تغيير البرج · ' + sg + '</span></button><div class="dfx-facts"><div><small>من</small><b>' + new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + '</b></div><div><small>إلى</small><b>' + end.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + '</b></div><div><small>الشمس في</small><b>' + DS[Math.floor(B.sun.lon / 30)] + '</b></div><div><small>القمر الآن</small><b>' + DS[Math.floor(B.moon.lon / 30)] + '</b></div></div>';
    var html = '<h4 class="dfx-blk dfx-bh dfx-h2">نعم ' + (wk ? 'للأسبوع' : 'للشهر') + '</h4><ul class="dfx-yes">' + yes.map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ul>';
    return { id: 'daily-' + rs + '-' + t, tag: (wk ? 'توقع الأسبوع' : 'توقع الشهر') + ' · طالع ' + sg, title: wk ? 'أسبوعك القادم' : 'شهرك القادم', lead: wk ? 'أسبوع تتبدل فيه أبواب الاهتمام مع انتقال القمر، وتبقى الكواكب الأبطأ ترسم الخلفية.' : 'شهر ترسم فيه الشمس وعطارد والزهرة والمريخ والكوكبان البطيئان ملامح مرحلتك.', more: more, cover: 'assets/images/daily/' + pool[(rs + t) % pool.length] + '.jpg', pre: pre, html: html, rs: rs };
  }
  function dailySynth(rs) {
    var d = dailyData(rs), sd = vday(), m = d.m;
    var mo = vpick([MSX[m][0].replace(/^[^:]*: /, '')].concat(MO2[m]), sd + rs * 5 + m);
    var hs = vpick([HS[d.h].split(/(?<=[.؟?])\s/)[0]].concat(HS2[d.h]), sd * 2 + rs + d.h);
    var adv = vpick([ADV[m]].concat(ADV2[m]), sd + rs * 7 + m);
    var l1 = mo + ' ' + hs, l2;
    if (d.bk) { var dm = vpick(PDM[d.bk], sd + rs + m), fr = vpick(AF[d.ba], sd * 2 + rs * 3); l2 = (ASPW[d.ba] && ASPW[d.ba][d.bk] ? vpick(ASPW[d.ba][d.bk], sd * 2 + rs * 3) : fr.replace(/\{p\}/g, PN[d.bk][0]).replace(/\{d\}/g, dm)) + ' ' + adv; }
    else l2 = vpick(['ولا زاوية قوية اليوم، فالمزاج هادئ يحكمه القمر وحده.', 'السماء خالية من الزوايا الحادة، فلا شيء يضغط على شعورك من الخارج.', 'يمرّ اليوم بلا زاوية بارزة للقمر، فتبقى التفاصيل الصغيرة هي العنوان.', 'لا يشدّ القمر اليوم خيطًا من أحد، فتتحرك في يوم يشبهك أنت.', 'يخلو الأفق من زاوية تستوقفك، وهذا هدوء يصلح للإصغاء إلى نفسك.', 'ليس في السماء ما يدفعك أو يعترضك، فما تشعر به نابع منك في الغالب.', 'يسير القمر وحده بلا مرافق اليوم، فتصير الأمور العادية أوضح من عادتها.'], sd + rs * 3) + ' ' + adv;
    return [l1, l2, mo, hs];
  }
  function cutTx(t, n, tail) {
    t = String(t).split(/(?<=[.؟?])\s/)[0].replace(/[.؟?]+$/, '');
    if (t.length > n) { t = t.slice(0, n); t = t.slice(0, t.lastIndexOf(' ')); tail = tail === '.' ? '…' : tail; }
    return t + (tail == null ? '…' : tail);
  }
  function hookTx(t) { return cutTx(t, 88, '…'); }
  /* Original engraved-style drawings of the traditional zodiac figures;
     star glints are ornamental, not mapped astronomical positions. */
  var homeZodiacFigures = [
    // Aries: ram, with a spiral horn and fleece in profile.
    ['M34 67C23 62 19 52 23 42q3-9 11-10 1-7 10-8 8-6 15 1 7-4 14 2 5-3 10 2 2-10 12-12 15-2 21 11 2 8-4 13-4 4-11 2l5 9-8 7-10-6-4 3-3 16-9 15h-8l6-16-3-12q-12 6-24 3l-6 9 2 16h-8l-3-19 3-9ZM92 27c-9 6-8 17 0 22 7 5 17 0 17-8 0-5-4-9-8-8-6 0-8 7-4 10',
     'M28 45q7-8 13-1m-10 10q6-6 11 0m4-18q8-6 13 1m-12 9q7-7 14 0m-12 9q8-6 13-1m5-18q7-5 12 1m-11 10q8-6 14 0m14 4h2m-1 4 5 1M41 65l1 11 9 11h6l-7-15 3-7m22-4 8 12-2 13h6l3-16-5-12'],
    // Taurus: a broad-horned bull, not the glyph.
    ['M40 42Q23 40 19 23q-6 19 11 29l9 3-5 9 7 14q11 11 23 11t23-11l7-14-5-9 9-3q17-10 11-29-4 17-21 19-7-9-24-9t-24 9ZM39 47q-17-3-22 9 10 4 21 1m51-10q17-3 22 9-10 4-21 1M48 75q16-11 32 0l-3 8q-13 6-26 0z',
     'M43 59q5-3 10 1m22 0q5-4 10-1M46 62h3m30 0h3M55 79h3m12 0h3M56 42l4 11 4-12 4 12 4-11M47 67l-5 5m39-5 5 5M36 51l-10 4m76 0-10-4'],
    // Gemini: two standing twins, joined at the hand.
    ['M36 32c-6-6-3-16 5-18 11-3 17 7 13 15l-4 5 1 4 10 6 6 13-6 3-9-10 4 24-7 2-2 16H39l1-16h-9l3-24-10 12-6-4 10-18 12-5-1-5zM78 34c-6-5-6-14 0-18 9-6 18 1 17 10l-6 8-1 5 12 5 10 17-6 4-11-12 4 23h-9l1 16h-8l-2-16-8-2 4-24-10 10-5-5 6-12 10-5z',
     'M34 24q8 4 18-4m25 4q8-4 16 0M39 26h2m5 0h1m32 0h2m5 0h1M33 69q11 4 22-1m18 0q11 5 23 0M40 51l-2 14m9-10 1 11m34-14-2 13m8-12 2 12m-27-8 3 3'],
    // Cancer: crab with raised open claws and four legs on each side.
    ['M42 57q-9-11-4-17l-8 2q-13-3-12-14l9 6 5-3-2-9q13 4 12 17l7 12M86 57q9-11 4-17l8 2q13-3 12-14l-9 6-5-3 2-9q-13 4-12 17l-7 12M40 63q0-17 24-17t24 17q0 18-24 18T40 63zM44 62l-14-4-9 8m22 1-12 2-6 7m21-4-10 5-4 8m19-8-5 10m38-25 14-4 9 8m-22 1 12 2 6 7m-21-4 10 5 4 8m-19-8 5 10',
     'M47 63q17 7 34 0m-33 7q16 7 32 0M54 49l-2-6m22 6 2-6M56 58h2m12 0h2M59 76h10'],
    // Leo: a full reclining lion, round mane and tufted tail.
    ['M29 58C18 55 16 45 21 38q-1-10 8-12 4-8 13-4 10-3 15 5 8 3 8 14 1 5-2 8l15-5q17-3 24 10 6 10-1 22l8 6-2 6H88l-7-12q-10 5-23-1l-7 13H30q-4-5 2-9l9-2 5-12q-9 2-17-7zM102 56q15-9 8-21-6-6-11 0m0 0q-3-8 6-11l3 7-9 4zM33 34q-7 4-5 13 3 8 12 8 9 0 13-10 3-6-4-9-7-4-16-2z',
     'M23 45l4 5m3-21 3 5m8-9 1 6m12 2 4 5m-29 17 5 5m9-3 4 5m-14-19h2m10 0h2m-10 5 4 2 3-2m9 15 7-4m16 8q4-8 12-8m-18 5-9 6'],
    // Virgo: a maiden in profile holding a wheat sheaf.
    ['M49 43q-4-2-5-9-6-9 1-18 7-10 20-5 9 4 10 13l-5 7-1 8-7 4 2 6 14 7 9-6 5 6-12 11-13 1 9 25H33q-1-20 14-33l10-8-1-8-7-1zM46 30q15-1 22-13M49 38q-2 11-9 18m51 27 13-53m-7 39q-13-5-14-14 11 4 14 14zm2-9q3-13 13-16-1 11-13 16zm3-13q-8-6-7-15 8 4 7 15zm2-10q0-9 7-14 2 10-7 14z',
     'M64 29h2m-7 9 4 1M48 62q15 0 21-9M49 68l-6 20m14-24-2 24m9-18 5 18M48 19q7-7 15-5m-16 9q10-1 14-6'],
    // Libra: a suspended balance with two deep, separately chained pans.
    ['M64 18l4 4-4 5-4-5zM64 27v48m-18 11q9-8 18-9 9 1 18 9zM56 91h16m-30 0h44M26 37q14-7 25-4l13 3 13-3q11-3 25 4M25 40a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm78 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM25 40 12 64h26zm78 0L90 64h26zM11 64q2 12 14 13 12-1 14-13m50 0q2 12 14 13 12-1 14-13',
     'M19 69q6 3 12 0m66 0q6 3 12 0M61 42h6m-6 5h6m-6 5h6m-6 18h6M25 45v14m78-14v14M48 86v4m32-4v4'],
    // Scorpio: two pincers, segmented body, and hooked stinger.
    ['M53 67c0-13 15-20 23-8 5 7 3 16-3 23-9 9-24 5-20-15zm18-12q-1-12 8-17 6-4 12-4 8-1 8-8-1-9-11-7-7 1-7 7l-7-3q2-12 14-13 16-2 20 11 5 15-13 23-13 4-14 15M53 64 43 52l-11-2m21 20-14-8-9 3m25 12-15-4-8 6m28 3-14-1-6 7m37-23 10-11 9-1m-17 19 13-7 8 3m-24 10 15-2 6 6m-25 0 12 4 5 6M43 52q-19 4-23-10-3-7 2-13l4 11 8 2 4-10q11 5 5 20zm44 2q1-13 13-15l-3 8 7 4 8-6q2 15-16 15z',
     'M56 65q10 3 19-1m-20 8q10 4 20-1m-18 8q8 3 14 0m7-35 8 4m1-11 4 7m7-10 6 4m-4-13 8-1m-14-4 1-8'],
    // Sagittarius: centaur archer with a nocked arrow.
    ['M20 65q-9-6-7-15 3 9 11 8 9-5 21-3l18 2 8-5 5-19 8-5-1-5q-3-6 2-10 7-6 13 1l-1 6 3 5-6 1-1 6 9 4 11-3 2 6-16 8-9-4-4 15-7 6-7 12-12 3 1 13h-8l-4-16 9-8-22 3-5 9-7 12h-8l7-15 2-9zM25 70l4 8-9 10h-6m55-15 10 4 5 12h-8l-6-8-10-1M108 20q18 15 4 37m-4-37-6 18 10 19m-8-19 19-3m-4-2 5 2-4 4',
     'M85 19q5 0 10-4m-3 8h1m-17 15 10 8 17-7m-26 13 10 4m-58 9q13-6 26-1m-21 1-3 8m34-9 6-4m-50 1q-5-2-7-8'],
    // Capricorn: curled, scaled fish-tail fused with a horned goat.
    ['M23 40q-7-9 1-20 4-7 13-6-10 5-8 14l7 4q2-15 16-16-8 7-8 17l7 6-3 9-11 8-9-2-8 4-6-6 9-12zM47 46q8 6 13 16 8 13 21 12 13 0 15-11 2-11-13-12l-7-9 12 1 8-5q7 3 5 11 11 12 4 23-7 13-26 15-23 4-39-12l-8-10-10 10h-7l6-12 10-5 10 5 8 9m-2-23 3 10-11 9',
     'M24 45h2m-8 7 9-2m9-15 5 4m13 19q-8 2-9 6m15 3-8 6m15-1-6 9m15-7-3 10m13-11 3 10m7-16 6 6m-5-16 8-3m-9-11-9 5'],
    // Aquarius: water bearer tipping an amphora; flowing water is distinct.
    ['M36 43q-7-3-7-12-2-10 8-15 10-4 15 4 4 7 0 13l-6 6 2 5 10 4 13-8 4 6-16 14-10-3 5 14-3 20h-8l-3-16-7 10-2 7h-9l5-13 5-13 1-13-9 5-7 12-6-4 7-16 16-9zM71 40l4-9 9-5 9 3 7-3 5 7-5 7-3 11q-10 9-20 1-5-3-6-12zM102 36q10 0 10 9t9 11m-23-13q6 1 7 9 2 11 15 16m-23-18q-1 13 14 22',
     'M32 26q8 0 15-7m-7 11h2m-2 8 5-2m-10 27 16 3m-15 5 9 2m30-35q8 8 20 4m-16 7q7 5 12 1m15 18q5 7 12 9'],
    // Pisces: paired fish facing opposite directions, tied by a ribbon.
    ['M20 45q12-19 35-16l17 6 13-9-3 11 4 11-14-6-17 8q-23 4-35-5zm89 19q-12 19-35 16l-17-6-13 9 3-11-4-11 14 6 17-8q23-4 35 5zM82 37q19-5 22 3 6 17-39 15-42-1-42 11-1 9 24 6',
     'M29 41h1m6-5q5 4 2 11m12-16-3-8 15 5 3 5m-12 15 3 7 8-10m36 21h-1m-6 5q-5-4-2-11m-12 16 3 8-15-5-3-5m12-15-3-7-8 10M59 53l7 5m-7 0 7-5']
  ];
  /* Reuse the site's equatorial star figures; Scorpio keeps its checked OAE rendering. */
  function homeZodiacSky(i) {
    var map = i === 7 ? null : (window.AqConstData || [])[i];
    if (!map || !map.d || !Array.isArray(map.s)) return '';
    var sky = '<svg class="aq-z-atlas" viewBox="-4 -4 136 96" fill="none" focusable="false">' +
      '<path class="aq-z-sky-line" d="' + esc(map.d) + '"/>';
    var middle = Math.floor(map.s.length / 2);
    map.s.forEach(function (point, j) {
      var x = Number(point[0]), y = Number(point[1]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      var glint = j === 0 || j === middle || j === map.s.length - 1;
      sky += (glint ? '<circle class="aq-z-sky-glint g' + (j === 0 ? '1' : j === middle ? '2' : '3') + '" cx="' + x + '" cy="' + y + '" r="4"/>' : '') +
        '<circle class="aq-z-sky-star" cx="' + x + '" cy="' + y + '" r="' + (glint ? '1.9' : '1.5') + '"/>';
    });
    return sky + '</svg>';
  }
  function homeZodiacArt(i) {
    return '<svg class="aq-z-illustration" viewBox="0 0 128 96" fill="none" focusable="false">' +
      '<path class="aq-z-figure" d="' + homeZodiacFigures[i][0] + '"/>' +
      '<path class="aq-z-etch" d="' + homeZodiacFigures[i][1] + '"/>' +
      '<g class="aq-z-star a"><circle cx="13" cy="28" r="4.5"/><path d="M13 24v8m-4-4h8"/></g>' +
      '<g class="aq-z-star b"><circle cx="114" cy="23" r="5"/><path d="M114 19v8m-4-4h8"/></g>' +
      '<g class="aq-z-star c"><circle cx="121" cy="61" r="4"/><path d="M121 58v6m-3-3h6"/></g>' +
      '<g class="aq-z-star d"><circle cx="12" cy="75" r="4.2"/><path d="M12 72v6m-3-3h6"/></g></svg>';
  }
  // The transit rail shares the home forecast illustrations, not the forecast calculations.
  if(shortHome || /^\/live-sky(?:\/|$)/.test(location.pathname)) window.AqHomeTransitArt = function(points, degree, phase) {
    var p=points[0];
    if(!p || p[0]<0 || p[0]>=homeZodiacFigures.length)return '';
    if(degree!=null)return homeSkyArt(points,degree,'angle','');
    var sky=p[0]===7?'<img class="nt-ed-atlas" width="96" height="78" alt="" decoding="async" src="/assets/art/motifs/scorpius-atlas.svg?v=1">':homeZodiacSky(p[0]);
    return '<span class="nt-ed-constellation" data-sign="'+p[0]+'">'+sky+
      (homeArtUnit(p,phase?'phase':'planet',phase)||homeZodiacArt(p[0]))+'</span>';
  };
  function dailyBtn() {
    var c = dailyCard(dsign, 1), sy = dailySynth(dsign), dd2 = dailyData(dsign), dl2 = 'القمر في بيتك ' + ORD[dd2.h] + ' (' + HT[dd2.h] + '). ' + ADV[dd2.m];
    if (shortHome && document.documentElement.hasAttribute('data-aq-home-stable')) {
      var name = DS[dsign], art = homeZodiacSky(dsign) + homeZodiacArt(dsign);
      var preview = cutTx(sy[2],138,'.') + ' ' + cutTx(sy[3],105,'…');
      var lead = '<span class="aq-z-intro">' + esc(preview) + '</span><span class="aq-z-extra">' + esc(cutTx(dl2,125,'.')) + '</span>';
      return homeForecastCard({variant:'dfx-daily aq-home-sign-expanded',
        href:readingURL('daily','',1),cover:c.cover,daily:true,badge:homeForecastBadge(forecastClock()),
        title:'برج '+name,art:art,lead:lead});
    }
    return '<button type="button" class="dfx-card dfx-daily" data-daily="1" style="--img:url(\'../../' + esc(c.cover) + '\')"><span class="dfx-top"><b>برجك اليوم</b><span class="dfx-pick" role="button" tabindex="0" data-pick="1" aria-label="اختر برجك"><span class="dfx-pi">' + glyph(dsign, 24) + '</span><i>اختر برجك</i></span></span><span class="dfx-mid dfx-gp"><small>طالع ' + DS[dsign] + '</small><strong>برج ' + DS[dsign] + '</strong><em class="dfx-tz">' + esc(cutTx(sy[2], 80, '.')) + '</em><em class="dfx-tz">' + esc(cutTx(sy[3], 62, '…')) + '</em></span><span class="dfx-more">عرض المزيد</span></button>';
  }
  function pickSheet() {
    var old = document.getElementById('dfx-pk'); if (old) { old.remove(); return; }
    var p = document.createElement('div'); p.id = 'dfx-pk';
    p.innerHTML = '<div class="dfx-pk-in"><b>اختر برجك (طالعك)</b><u>تتغير بطاقات العبور لتناسب طالعك</u><div class="dfx-pk-g">' + DS.map(function (n, i) { return '<button type="button" data-sg="' + i + '" class="' + (i === dsign ? 'on' : '') + '">' + glyph(i, 22) + '<small>' + n + '</small></button>'; }).join('') + '</div></div>';
    p.addEventListener('click', function (e) { var b = e.target.closest('[data-sg]'); if (b) { dsign = +b.dataset.sg; dpinned = true; p.style.display = 'none'; p.remove(); if (reader) { location.assign(readingURL(readerQuery.get('kind')||'daily',readerQuery.get('event')||'',dtab)); return; } refreshDaily(); refreshPl(); var shh = document.getElementById('dfx-sheet'); if (shh) { var cur = shh.getAttribute('data-k'); open(0, cur && cur !== 'daily' ? planetCard(cur) : dailyCard(dsign)); var si3 = document.querySelector('#dfx-sheet .dfx-s-in'); if (si3) si3.scrollTop = 0; } } else if (e.target === p) p.remove(); });
    document.body.appendChild(p);
  }
  function refreshPl() { var sec = document.getElementById('dfx'); if (!sec) return; if (shortHome) { fillTrack(sec); return; } [].slice.call(sec.querySelectorAll('.dfx-an')).forEach(function (e) { e.remove(); }); var dly = sec.querySelector('.dfx-daily'); if (dly) { var an2 = moonAngles(), pv = dly; an2.forEach(function (x, i2) { var t2 = document.createElement('div'); t2.innerHTML = angleBtn(x, i2); pv.after(t2.firstChild); pv = pv.nextSibling; }); } PK.forEach(function (k, i) { var el = sec.querySelector('.dfx-pl[data-pl="' + k + '"]'); if (el) { var t = document.createElement('div'); t.innerHTML = planetBtn(k, i); if (t.firstChild) el.replaceWith(t.firstChild); } }); }
  function updBanner() {
    var el = document.querySelector('#dfx .dfx-sgb'); if (!el || el.getAttribute('data-s') === String(dsign)) return;
    var first = !el.getAttribute('data-s'); el.setAttribute('data-s', dsign);
    el.querySelector('.dfx-sgi').innerHTML = glyph(dsign, 26); el.querySelector('.dfx-sgt b').textContent = 'برج ' + DS[dsign];
    if (!first) { el.classList.remove('dfx-sgb-sw'); void el.offsetWidth; el.classList.add('dfx-sgb-sw'); }
  }
  function refreshDaily() { updBanner(); var el = document.querySelector('#dfx .dfx-daily'); if (!el || !window.AqTransit) return; var t = document.createElement('div'); t.innerHTML = dailyBtn(); el.replaceWith(t.firstChild); }
  /* Reader selection remains stable; only the homepage rail can rotate. */
  var WD = [['الشمس', 'الحضور والهوية والاتصال بالذات. لونه الذهبي والعنابي.'], ['القمر', 'المشاعر والبيت وما يحتاجه القلب. يوم يميل إلى الداخل.'], ['المريخ', 'الفعل والحدّة والشجاعة. يوم يطلب حركة واعية.'], ['عطارد', 'الكلام والتجارة والتنقل. يوم للرسائل والتفاصيل.'], ['المشتري', 'التوسع والكرم والثقة. يوم يفتح الأفق.'], ['الزهرة', 'الحب والجمال والذوق. يوم للقرب والمتعة الهادئة.'], ['زحل', 'الحدود والصبر والمسؤولية. يوم للبناء البطيء.']];
  var PHN = ['محاق', 'تزايد', 'اكتمال', 'تناقص'];
  var EL = ['طاقة القمر اليوم نارية، تدفع إلى المبادرة.', 'طاقة القمر اليوم أرضية، تفضّل الثابت والملموس.', 'طاقة القمر اليوم هوائية، تحب الكلام والأفكار.', 'طاقة القمر اليوم مائية، تتبع الإحساس.'];
  var SCORE = [95, 85, 75, 50, 60, 40];
  var A10 = [['الجمال', 'M6 3l12 14M18 3L6 17M6 20a2 2 0 1 0 .01 0M18 20a2 2 0 1 0 .01 0', ['اليوم لجرأة صغيرة في هيئتك.', 'تفصيل بسيط يريح مظهرك.', 'جرّب تغييرًا خفيفًا يعجبك.', 'اعتنِ بما يشعرك بالراحة في جسدك.'], 'الجمال اليوم راحة قبل أن يكون شكلًا. اختر ما يجعلك تحب صورتك، لا ما يطلبه غيرك.', [1, 5, 6, 4]], ['السفر', 'M21 3L3 11l7 3 3 7z', ['خروج قصير يوقظ حماسك.', 'مشوار مرتب أفضل من المغامرة.', 'مكان جديد قد يفتح فكرة.', 'اختر مكانًا هادئًا تعرفه.'], 'حتى لو لم تسافر، غيّر طريقك أو مكان جلوسك. التغيير الصغير يعيد ترتيب المزاج.', [8, 2, 0]], ['الإنجاز', 'M5 12l5 5L20 7', ['ابدأ بما تؤجله ولا تنتظر الحماس.', 'أنهِ مهمة واحدة بإتقان.', 'رتّب أولوياتك في قائمة قصيرة.', 'اتركها إن أرهقتك، وعد إليها غدًا.'], 'الإنجاز اليوم بخطوة واحدة واضحة. اختر المهمة التي تثقل عليك أكثر وقسّمها إلى جزء صغير.', [9, 5, 1]], ['العناية بالنفس', 'M12 20C7 20 4 16 4 12c4 0 6 2 8 4 2-2 4-4 8-4 0 4-3 8-8 8zM12 16c-2-3-2-7 0-11 2 4 2 8 0 11', ['حرّك جسدك ثم ارتح.', 'طعام جيد ونوم مبكر.', 'وقت بلا شاشة يرتّب الرأس.', 'ماء دافئ وهدوء.'], 'ما تعطيه لنفسك اليوم لا يحتاج إلى تبرير. خمس دقائق صادقة أفضل من خطة كبيرة لا تتم.', [3, 11, 1]], ['الروحانية', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0', ['صلاة أو تأمل قصير بعزم.', 'شكر على شيء ملموس.', 'قراءة تفتح لك سؤالًا.', 'هدوء وإصغاء لحدسك.'], 'المعنى يُسمع حين يهدأ الضجيج. اختر لحظة صمت واحدة في يومك واجعلها لك.', [11, 7, 3]], ['الصحة', 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', ['رياضة خفيفة بلا مبالغة.', 'انتظام في الطعام والنوم.', 'استرخاء للكتفين والرأس.', 'انتبه للإرهاق العاطفي.'], 'الجسد يخبرك قبل أن يشتكي. راجع نومك وماءك وحركتك، وإن استمر ألم فاسأل طبيبًا.', [5, 9, 0]], ['الرومانسية', 'M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10z', ['الصراحة تقرّب، شرط ألا تتحول إلى حدّة.', 'الأفعال الصغيرة أبلغ من الكلام.', 'حديث مفتوح يبدّد الالتباس.', 'طمأنينة تُقال بصوت.'], 'لا تنتظر إشارة كبيرة. جملة صادقة واحدة قد تغيّر نبرة اليوم بينكما.', [6, 1, 3, 4]], ['قرارات كبيرة', 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5', ['قرارك سريع، فاسأل: هل أريده غدًا أيضًا؟', 'اختر الأثبت ودع المغامرة.', 'اجمع رأيًا آخر قبل أن تحسم.', 'اسمع إحساسك ثم راجع الأرقام.'], 'القمر لا يقرر عنك. استعمل وضوح اليوم لترتيب الخيارات، لا لإغلاقها.', [0, 4, 9]], ['الاجتماعية', 'M4 5h16v11H9l-5 4z', ['حضورك ظاهر، فاستعمله بلطف.', 'لقاء بسيط مع من تثق به.', 'حوار خفيف يفتح أبوابًا.', 'قلة من الناس تكفي اليوم.'], 'الاستماع اليوم أقوى من الكلام. حين يشعر الناس أنهم مسموعون يقترب بعضهم منك.', [2, 10, 6, 4]], ['المهنة', 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', ['اعرض فكرتك بلا تردد.', 'ركّز على نتيجة يمكن رؤيتها.', 'وضّح ما تريده في رسالة.', 'اعتمد على حدسك في اختيار الشركاء.'], 'تغيير الاتجاه جزء طبيعي من الطريق. اسأل نفسك ما الذي يستحق جهدك هذا الأسبوع.', [9, 5, 4]]];
  var ARD = [["قد تقف أمام المرآة وتشعر برغبة في تغيير جريء: قصة شعر مختلفة أو لون لم تجرّبه. الحماس صادق لكنه يتبدل سريعًا، فاختر تغييرًا يمكن التراجع عنه، وخذ رأي عينك قبل رأي غيرك.", "الجمال اليوم في التفاصيل الملموسة: قماش مريح وعطر تعرفه وحذاء لا يؤلمك. لا تلاحق صيحة، بل رتّب ما تملكه، وقد تجد قطعة نسيتها تعيد إليك صورتك.", "قد تلاحظ نفسك في صورة أو مقطع وتنتقد ما لا ينتبه إليه أحد. خفّف حكمك وجرّب تغييرًا بسيطًا في أسلوب كلامك أو ملابسك، فالحضور يأتي من الخفة لا من الكمال.", "مظهرك اليوم يتبع شعورك: إن كنت متعبًا ظهر في وجهك، وإن كنت مطمئنًا لانت ملامحك. ابدأ من الداخل: ماء ونوم مبكر وعناية هادئة بالبشرة قبل أي مستحضر جديد."], ["يشدّك إحساس بأنك تحتاج أن تتحرك: مشوار طويل بالسيارة أو رحلة لم تقررها بعد. لا تحجز تحت اندفاع اللحظة، ودع القرار ينتظر حتى الغد، فإن بقيت الرغبة فهي حقيقية.", "السفر اليوم أن تتحرك بخطة: مواعيد واضحة وحقيبة جاهزة وطريق تعرفه. وحتى لو لم تغادر مدينتك، فترتيب مشوار قريب يريحك أكثر مما تتوقع.", "قد تقضي وقتك في البحث عن وجهات وقراءة تجارب الناس أكثر مما تسافر. استمتع بالتخطيط، ثم اختر شيئًا واحدًا واكتبه بتاريخ، كي لا يبقى حلمًا معلقًا.", "تتأثر بالأماكن اليوم: شارع بعينه أو رائحة بحر قد تعيدان إليك ذكرى. إن سافرت فاختر مكانًا هادئًا تعرف أنه يريحك، ولا تضغط جدولك."], ["لديك طاقة تبدأ بها ما تؤجله منذ أسبوع. ابدأ في أول ساعة قبل أن يبرد الحماس، واجعل هدفك ثلاثين دقيقة متواصلة لا يومًا كاملًا.", "اليوم يكافئ من يمسك مهمة واحدة وينهيها: فاتورة تُدفع أو ملف يُرسل أو غرفة تُرتَّب. شطب بند واحد من القائمة يمنحك راحة تفوق حجمه.", "الأفكار كثيرة والتنفيذ أبطأ. اكتب المهمة في سطر واحد وأرسل الرسالة التي تؤجلها، فالخطوة الصغيرة المرئية أفضل من خطة كاملة في الرأس.", "قد تتعطل مهمة بسبب شعور لا اسم له: خوف من التقييم أو تعب قديم. سمِّه أولًا، ثم اعمل عشر دقائق فقط، فالبداية الصغيرة تفك العقدة."], ["جسدك يطلب أن يتحرك: مشي سريع أو تمرين قصير يفرّغ ما تراكم. بعده خصص عشر دقائق للصمت، فالحماس بلا راحة يعود إليك تعبًا.", "العناية اليوم بسيطة وعملية: وجبة منتظمة وماء كافٍ ونوم قبل منتصف الليل. لا تبحث عن طقس معقد، فالانتظام هو ما يلمسه جسدك.", "رأسك مزدحم، فخفّف الشاشات ساعة قبل النوم، واكتب في ورقة ما يشغلك ثم اتركها. المشي بلا سماعات يعيد ترتيب الأفكار.", "مشاعرك قريبة من السطح، فاسمح لها بمساحة آمنة: حمّام دافئ أو موسيقى تعرفها أو حديث مع شخص يعرفك. العناية اليوم أن تُصغي لا أن تُصلح."], ["قد تشعر برغبة في فعل شيء له معنى: صدقة، أو صلاة بقصد حاضر، أو ترك عادة تُثقلك. اجعل نيتك واضحة في جملة واحدة، فالحماس الروحي يثبت بالوضوح.", "الروحانية اليوم عملية: شكر على ما بين يديك، وعمل صغير نافع لغيرك، وترتيب مكان تصلّي أو تتأمل فيه. المعنى يظهر في الأفعال البسيطة.", "قد تقرأ أو تسمع فكرة تفتح لك سؤالًا كبيرًا. دوّنها ولا تحاول أن تحسمها اليوم، فبعض الأسئلة تنفع أكثر وهي مفتوحة.", "الحدس أقوى اليوم: حلم يتكرر أو إحساس بشأن شخص قبل أن يتكلم. اكتب ما تلتقطه دون أن تفسّره فورًا، وانتظر ما يؤكده الواقع."], ["طاقتك مرتفعة وقد تتجاوز حدودك في تمرين أو سهر. حرّك جسدك بحساب، واشرب ماء أكثر من المعتاد، وانتبه لأي شدّ في الرقبة أو الكتفين.", "جسدك يحب الانتظام: مواعيد الأكل والنوم والمشي. أي اضطراب فيها يظهر في الهضم والمزاج أولًا، فأعدها اليوم إلى إيقاعها.", "التوتر يتجمع في الصدر والكتفين والنفَس. تنفّس ببطء عدة مرات في اليوم، وقلّل المنبهات، وراجع ساعات النوم قبل أن تلوم نفسك.", "الإرهاق العاطفي ينعكس على الجسد: صداع أو ثقل أو شهية متقلبة. خذ ماءً ودفئًا وراحة، وإن استمر عَرَض أكثر من أيام فاستشر طبيبًا."], ["تميل إلى الصراحة السريعة، وقد تقول ما تشعر به بحدّة لا تقصدها. قلها بنصف النبرة: «أحتاج أن أقول لك شيئًا»، فالصدق الهادئ يقرّب أكثر من الصدق الحاد.", "الحب اليوم أفعال صغيرة: وجبة تحضّرها أو رسالة «وصلت؟» أو انتباه لتفصيل قاله لك قبل أيام. هذا ما يطمئن من تحب أكثر من الكلام الكبير.", "الحوار هو مفتاح اليوم. اسأل سؤالًا حقيقيًا وأصغِ للجواب كاملًا بلا مقاطعة، وتجنّب التلميح الذي يترك الطرف الآخر يخمّن.", "قد تحتاج إلى طمأنينة لا تقولها وتنتظر أن يلتقطها الآخر. قلها بصوت: «أحتاج أن أشعر أنك قريب»، فالتخمين اليوم يجرح أكثر مما يحمي."], ["يدفعك القمر إلى حسم سريع. اكتب القرار واتركه ليلة كاملة، فإن بقي صحيحًا في الصباح فهو قرارك لا قرار الحماس.", "اختر الخيار الذي يمكنك تحمّل نتائجه بعد عام. راجع الأرقام والعقود والمواعيد، ولا تتجاهل ما تفضّل ألا تراه.", "اجمع رأيين لا عشرة. اكتب مزايا كل خيار وعيوبه في عمودين، ثم اسأل نفسك أي العمودين يقلقك أقل.", "إحساسك يحمل معلومة حقيقية اليوم، لكنه لا يكفي وحده. اسمع الشعور ثم اختبره بالأرقام أو بسؤال شخص يعرف الموضوع."], ["حضورك قوي وقد يطغى دون قصد. اجعل نصف كلامك أسئلة، وافسح المجال لمن يتردد في الحديث، فالقيادة اليوم إصغاء.", "لقاء قصير مع من تثق به أفضل من تجمع كبير. اجلس على وجبة أو قهوة بلا هاتف، فالصحبة البسيطة هي ما يريحك.", "تتحدث وتكتب أكثر من العادة، وقد تلتقي أحدًا يفتح لك بابًا. اجعل كلامك صادقًا لا مجاملًا، فالناس تتذكر النبرة.", "تلتقط مزاج المكان قبل أن تدخله، وقد تتعب من الزحام. اختر شخصًا أو اثنين، واخرج حين تشعر بالإرهاق دون اعتذار طويل."], ["فكرة لديك تستحق العرض الآن لا لاحقًا. حضّرها في ثلاث جمل وقدّمها لمن يملك القرار، ولا تنتظر أن تبدو مثالية.", "ركّز على ما يظهر أثره في أسبوعك: تقرير يُسلَّم أو عقد يُراجَع أو مهارة تُتقَن. إنجازك الملموس اليوم هو أبلغ رسالة.", "رسائل واجتماعات وتنسيق تأخذ وقتك. اجمع أفكارك في بريد واضح من خمسة أسطر، وسمِّ الخطوة التالية ومن المسؤول عنها.", "اسمع حدسك فيمن تعمل معه، ولا تتجاهل راحة قلبك لأجل منصب. قد يكون التعب اليوم إشارة إلى أن عليك أن تضع حدًّا واضحًا لساعات عملك."]];
  var AX = [0, 8, 5, 3, 11, 5, 6, 9, 10, 9];
  var ARS = [["أمام المرآة يغريك تغيير سريع، قصة شعر أو لون جريء، لكن حماس الحمل يسبق ذوقك. اختر ما يمكن التراجع عنه وانظر في عينك لا في رأي أحد.", "الثور يريد من جمالك أن يكون ملموسًا: قماش ناعم، عطر تحبه، حذاء يمشي معك بلا ألم. ما تلبسه اليوم يهدئك قبل أن يُعجب أحدًا.", "قد تبدّل ثلاث إطلالات قبل الخروج وتضحك من نفسك. الجوزاء يحب اللعب، فاجعل الزينة نكتة صغيرة بينك وبين المرآة، لا امتحانًا.", "السرطان يربط الشكل بالشعور: إن كنت مطمئنًا لانت ملامحك، وإن كنت متعبًا ظهر ذلك في عينيك. ابدأ بالراحة، ثم اختر ما يشبه القلب لا الموضة.", "الأسد يحب أن يُرى، وهذا حقك. اختر قطعة واحدة تجمع العيون عليك، لمعة أو لون دافئ، ودع الباقي هادئًا حتى لا يتزاحم الحضور.", "تفاصيل صغيرة تشغلك اليوم: ياقة غير مستقيمة، لون لا يناسب أخاه. أصلح ما يستحق ثم توقف، فالعذراء ترى العيب أكبر مما يراه الناس.", "الميزان يبحث عن التناسق: لونان يتصافحان، حقيبة تشبه الحذاء. اسأل صديقًا ذا ذوق إن تردّدت، فالرأي الثاني يريحك اليوم.", "العقرب يميل إلى ما هو غامق وعميق: لون داكن، نظرة هادئة، حضور لا يشرح نفسه. أقل زينة تقول أكثر، ولا تحتاج أن تبرر لأحد ما اخترت.", "القوس يحب الحرية في الشكل: قطعة غير متوقعة أو خليط ألوان لا يجرؤ عليه غيرك. جرّب بلا خوف، فالمرح هو ما يصنع جمالك اليوم.", "الجدي يختار الجودة على الكثرة: قطعة واحدة متقنة القصّ ترفع مظهرك كله. لا تلاحق ما يلمع، ورتّب ما تملكه، فقد تجد ما يكفيك أصلًا.", "الدلو يريد أن يبتعد عن المألوف: تسريحة لا يشبهها أحد أو إكسسوار غريب الشكل. إن أعجبك فهو لك، ولا تنتظر موافقة من حولك.", "الحوت يرى الجمال حلمًا: أقمشة منسابة، ألوان بحرية، لمسة تجعل المرآة أنعم. لا تقس نفسك بصور الآخرين، فاليوم يميل إلى الرقة لا الصرامة."], ["الحمل يوقد فيك شهية الطريق: سيارة، صباح مبكر، وجهة لم تقررها. لا تحجز في لحظة الحماس، واترك الفكرة تبيت ليلة، فإن بقيت فهي لك.", "الثور يريد سفرًا مريحًا: مقعد جيد، وجبة تعرفها، فندق لا مفاجآت فيه. لو بقيت في مدينتك فاختر مقهى تحبه واجلس فيه ساعة بلا استعجال.", "الجوزاء يجمع الخرائط والتجارب: تقرأ عن مدينة وتقفز إلى أخرى. اختر وجهة واحدة اليوم واكتب تاريخًا بجانبها، فالأحلام المعلقة تصير خطة بسطر واحد.", "السرطان يسافر بقلبه إلى مكان مرتبط بذكرى: بحر أو بيت جدة. لو ذهبت فخذ معك شيئًا من البيت، فالغربة تخف بغرض صغير مألوف.", "الأسد يحب الرحلة التي تُحكى: صور وضحك وجلسة تُذكر بعد شهور. إن خرجت فأخرج مع من يضحك معك، فالمكان أقل أهمية من الرفقة.", "العذراء تنظر إلى التفاصيل: مواعيد وحجز وأوراق. رتّب الحقيبة مبكرًا، فالسفر المرتب يعطيك راحة أكبر من الوجهة نفسها.", "الميزان يفضّل رحلة بصحبة: سفرك أخف حين يشاركك أحد القرار والطريق. اسأله رأيه في المكان واترك له اختيار المطعم، فالتقاسم جزء من المتعة.", "العقرب يميل إلى مكان فيه سر: قرية قديمة أو شارع يحمل طبقات من الزمن. لا تتعجل رؤية كل شيء، فمكان واحد عميق أفضل من خمسة سطحية.", "القوس يتمدد إلى الأفق: طريق طويل أو مدينة بلغة لا تعرفها. إن لم تستطع الذهاب فغيّر طريقك إلى العمل، فالأفق يبدأ من خطوة غير معتادة.", "الجدي يريد سفرًا له غرض واضح: عمل أو زيارة أو إنجاز. وجّه رحلتك لشيء ملموس وارتح بعده يومًا كاملًا بلا جدول.", "الدلو يشده المكان الغريب: مدينة لا يزورها السياح أو تجربة لا يشبهها شيء. اختر فكرة مختلفة للمشوار القادم، حتى لو كانت قصيرة.", "الحوت يسافر في خياله قبل جسده: ساعة على شاطئ أو مقطع موسيقى يأخذك بعيدًا. دع الحنين يمر ولا تُقرّر شيئًا تحت وهج الشوق."], ["طاقة الحمل تدفعك أن تبدأ، فابدأ في أول ساعة قبل أن يبرد الحماس. اجعل هدفك ثلاثين دقيقة متواصلة على أصعب مهمة، لا يومًا كاملًا.", "الثور يعمل ببطء ثابت، وهذا نفعك اليوم. اختر عملًا واحدًا يحتاج صبرًا وأنهِه بلا قفز، فالتأني يكلفك أقل من إصلاح العجلة.", "أفكار كثيرة تتزاحم والجوزاء يقفز بينها. اكتب ثلاثة بنود في ورقة وأغلق بقية النوافذ، فما تنجزه اليوم قد يكون أصغر مما تظن لكنه حقيقي.", "السرطان ينجز حين يشعر بالأمان. رتّب مكانك قبل أن تبدأ، وأطفئ ما يزعج، فالمهمة التي تثقل عليك قد تخف حين يهدأ المحيط.", "الأسد ينجز حين يُرى جهده. اختر عملًا يمكنك عرضه على أحد، وخذ تقديرًا عليه، فالتقدير يعيد إليك الحماس لبقية اليوم.", "العذراء تنجز بالقوائم: بند يُشطب وراء بند. ابدأ بالأصعب في الصباح، وإن أخذك الكمال فاسأل نفسك: ماذا يكفي كي يُسلَّم العمل؟", "الميزان يتردد بين خيارين فيضيع الوقت. قرّر بالقرعة إن لزم، فاختيار متوسط تنفّذه أفضل من اختيار مثالي تنتظره.", "العقرب ينجز بتركيز حاد حين يغلق الباب. أعطِ ساعتين لمهمة واحدة بلا هاتف، فقد يخرج منك ما كنت تؤجله أسبوعًا.", "القوس ينجز حين يرى الصورة الكبيرة. اربط مهمتك بسبب يعجبك، ثم قسّمها إلى خطوات صغيرة قبل أن تضيع في الحماس.", "الجدي ينجز بالانضباط، فاليوم يناسب جدولًا صارمًا. لا تنتظر رغبة، فالالتزام يصنع الرغبة، وأنت أدرى بذلك من غيرك.", "الدلو ينجز بطريقة مختلفة عن المعتاد. جرّب أسلوبًا جديدًا للمهمة القديمة، أداة أو ترتيبًا يخفّف عنك الملل، وقد تفاجأ بالنتيجة.", "الحوت يتشتت بين الأفكار والمشاعر. ابدأ بعشر دقائق فقط ثم استمر إن شئت، فالبداية الصغيرة تفك عقدة التأجيل."], ["العناية اليوم مع الحمل حركة: مشي سريع أو تمرين قصير يفرّغ ما تراكم. بعده عشر دقائق صمت، فالنشاط بلا راحة يرجع إليك تعبًا.", "الثور يطلب راحة الحواس: وجبة منتظمة، ماء دافئ، فراش مرتب. لا تبحث عن طقس معقد، فجسدك يرتاح للمألوف اللطيف.", "رأسك مزدحم مع الجوزاء، فخفّف الشاشات ساعة قبل النوم واكتب ما يشغلك على ورقة ثم اتركها. المشي بلا سماعات يعيد ترتيب الأفكار.", "السرطان يحتاج دفئًا: شاي في يدك، بطانية، حديث مع شخص يعرفك. اليوم تُصغي لنفسك قبل أن تحاول إصلاحها.", "الأسد يحب أن يُدلَّل، فامنح نفسك هدية صغيرة: عطرًا أو جلسة تحبها. الاهتمام بنفسك ليس غرورًا بل وقود لبقية الأسبوع.", "العذراء تهتم بالنظام: وجبات في أوقاتها ونوم قبل منتصف الليل. لا تحوّل العناية إلى واجب ثقيل، يكفي ما تستطيع الاستمرار عليه.", "الميزان يرتاح بالتوازن: ساعة للعمل وساعة للمتعة، وجلسة مع من يخفف عنك. ابحث عن مكان جميل يهدئ نظرك.", "العقرب يحتاج خلوة: ساعة في غرفتك بإضاءة هادئة، أو كتابة تُخرج ما بداخلك. ما يثقل صدرك قد يخف حين يُقال ولو على الورق.", "القوس يحتاج هواء وحركة: خروج إلى مكان مفتوح أو مشوار طويل. الشعور بالسعة يعيد إليك حيويتك أكثر من أي علاج.", "الجدي يحمل أكثر مما يلزم، فأعطِ نفسك اليوم إذن بالراحة بلا عنوان إنجاز. نصف ساعة بلا هدف لا تُعدّ تقصيرًا.", "الدلو يحتاج استقلالًا: وقت لك وحدك بلا أحد يطلب شيئًا. موسيقى تحبها أو جلسة في الهواء قد تعيد رأسك صافيًا.", "الحوت حساس اليوم للأجواء، فابتعد عن الأخبار والمجادلات. ماء، نوم، وموسيقى هادئة، وسامح نفسك على بطئك."], ["مع الحمل قد تشعر برغبة في فعل شيء له معنى: صدقة أو صلاة بقصد حاضر. اجعل نيّتك جملة واحدة واضحة، فالحماس الروحي يثبت بالوضوح.", "الثور يجد الله في الأشياء المحسوسة: خبز دافئ، ظل شجرة، يد تمتد بالطعام. الشكر على نعمة بين يديك أعمق اليوم من أي بحث بعيد.", "الجوزاء يسأل ويقرأ، فاقرأ اليوم صفحة تفتح لك سؤالًا لا جوابًا. لا تتعجل الخلاصات، فبعض الأسئلة تعطي نورها حين تُترك مفتوحة.", "السرطان يتصل بالروح عبر الذكرى: دعاء لمن رحل، أو ركن في البيت يشبه طفولتك. قد تلين نفسك حين تتذكر من علّمك الخير.", "الأسد يحب الروحانية الدافئة: جماعة ذكر، أو دعاء بصوت مسموع بين الأحبة. شاركها دون استعراض، فالقلب يخف إذا لم يكن وحده.", "العذراء تجد صفاءها في الترتيب: ورد يومي صغير، ومصحف على رف نظيف. التزم بشيء قليل ثابت بدل خطة كبيرة تنهار.", "الميزان يطلب سلامًا داخليًا يوازي سلام العلاقات. سامح اليوم شخصًا واحدًا في قلبك، حتى لو لم تخبره، وانظر كيف يتسع صدرك.", "العقرب يغوص في الأسئلة الكبيرة: الموت والمعنى والغفران. لا تخف من العتمة قليلًا، فقد تحمل لك جوابًا هادئًا قبل الفجر.", "القوس يبحث عن معنى أوسع: كتاب في الفلسفة أو مشي طويل بلا هاتف. السؤال الذي يرافقك اليوم قد يفتح لك بابًا لم تكن تتوقعه.", "الجدي يختار الروحانية بالانضباط: ورد ثابت في وقت محدد. اليوم يكفيك التزام هادئ لعشر دقائق في مكان تحبه.", "الدلو يفكر في الإنسانية: عمل صغير نافع لغريب أو فكرة تخدم من حولك. الروح تتسع بما تعطيه بلا انتظار.", "الحوت أقرب البروج إلى الغيب، فقد تأتيك إحساسات ورؤى. دوّنها دون أن تحكم عليها، وخذ منها ما يقرّبك من الطمأنينة."], ["الحمل يندفع في الحركة، فاحذر الإصابة الصغيرة. أحمِ جسدك بتسخين قبل الرياضة، ولا تتجاهل ألمًا ألحّ عليك، واسأل طبيبًا إن تكرر.", "الثور يتأثر بالحلق والرقبة والأكل: لا تبالغ في الحلويات، وامشِ بعد الوجبة. جسدك يطلب انتظامًا، وطبيبك أدرى بما يخصك.", "الجوزاء يتعب أعصابه بالكلام والتنقل. تنفّس بعمق لخمس دقائق، وخفّف الكافيين، وإن بقي القلق فحدّثه إلى مختص.", "السرطان يحمل التوتر في معدته. اجعل وجباتك خفيفة ومنتظمة، وابتعد عن الأكل تحت الضيق، وإن استمر الانزعاج فاستشر طبيبًا.", "الأسد يهتم بقلبه وظهره: امشِ بوقفة مستقيمة ولا تحمل أكثر من طاقتك. أي ضيق في الصدر لا يُؤجَّل، ففحص الطبيب أولى من التخمين.", "العذراء تقلق على صحتها أكثر مما يلزم. خذ الأمور بهدوء: نوم، ماء، مشي. وإن شغلك عَرَض فقيّد ما تشعر به واعرضه على طبيب بدل البحث الطويل.", "الميزان يرتاح بالتوازن بين العمل والنوم. لا تتجاهل الظهر والكليتين: ماء كافٍ وجلسة مريحة، وراقب أي ألم وأعطه حقه من الفحص.", "العقرب يخزّن الضغط في الجسد. نفّس عنه بحركة أو بكلام صادق، ولا تكتم ما يؤلمك، وفحص دوري عند الطبيب يطمئن قلبك.", "القوس نشيط لكنه يبالغ، فانتبه للوركين والعضلات بعد التمرين. تمدّد جيدًا ولا تحمّل جسدك ما لا يحتمل، واستشر مختصًا عند الحاجة.", "الجدي يشدّ على المفاصل والعظام. دفء وتمدد لطيف يخففان التيبس، ولا تهمل ألم الركبة إن طال، فالطبيب يوجّهك بما يناسبك.", "الدلو يتأثر في الدورة الدموية والساقين: حرّك قدميك كل ساعة ولا تطل الجلوس. أي تنميل متكرر يستحق سؤال الطبيب.", "الحوت يتعب قدماه ومناعته إذا أرهق نفسه. نم أكثر وخفف الأطعمة الثقيلة، وإن شعرت بوهن غير مفهوم فاستشر طبيبًا ولا تؤجل."], ["قلبك مع الحمل جريء: رسالة تبدأ أنت بها أو دعوة مباشرة. الصراحة تعجب من يستحقك، لكن اترك له مساحة ليرد بوقته.", "الثور في الحب يريد القرب المحسوس: عشاء هادئ، لمسة يد، حضور بلا استعجال. ما يدوم الليلة هو ما يُبنى ببطء.", "الجوزاء يستحق حديثًا طويلًا قبل أي شيء. رسالة ظريفة أو مقطع يجمعكما قد يفتح بابًا، فالفكر المشترك يسبق الشرارة.", "السرطان يحتاج إلى أمان: كلمة تطمئنه، ذكرى مشتركة، بيت دافئ. لا تُخفِ ما يؤلمك، فمن يحبك قد يفهم إن قلته بهدوء.", "الأسد في الحب يحب أن يُفاجئ ويُفاجأ. جهّز لمسة تُظهر انتباهك له، وتقبّل منه مجاملة بقلب مفتوح بلا تمثيل.", "العذراء تُظهر محبتها بالأفعال الصغيرة: كوب شاي، تذكّر موعد، مساعدة في شيء. قل ما تشعر به بالكلمات أيضًا، فالتلميح لا يكفي دائمًا.", "الميزان يميل إلى الانسجام ويكره الخلاف. لا تُخفِ عتبك لتبقى الأجواء لطيفة، فالصدق اللطيف يحفظ العلاقة أكثر من الصمت.", "العقرب في الحب شعور عميق لا يقبل أنصافًا. إن غلبتك الغيرة فاسأل نفسك: هل الخوف من فقدانه أم مما حدث من قبل؟", "القوس يحب الحرية قبل الالتزام. اجعل للعلاقة مغامرة صغيرة، مشوارًا غير مخطط، فالمرح يقرّب أكثر من الوعود.", "الجدي جاد في الحب، يريد شيئًا يدوم. أظهر لمن تحب أنك ملتزم بكلمة بسيطة، لا تنتظر منه أن يخمّن.", "الدلو يحب صديقًا قبل حبيب. شارك من تحب فكرة غريبة تهمك، فالقرب الحقيقي يبدأ حين يضحكان معًا على ما لا يفهمه غيرهما.", "الحوت يحلم بالحب ويصدّق الوعود. استمتع بالرقة وحافظ على عقلك مفتوحًا، فالحب الجميل يحتمل الأسئلة الواضحة."], ["الحمل يدفعك إلى قرار سريع، لكنه قد يكون متحمسًا أكثر مما يلزم. اكتب القرار ونم عليه ليلة، فإن بقي مقنعًا فخذه بلا تردد.", "الثور يتأنى في القرار الكبير وهذا في صالحك. لا تعجل ولا تؤجل بلا حدّ، واجمع الأرقام والأوراق أولًا، ثم ثق بما يريحك.", "الجوزاء يرى كل الاحتمالات فيتشتت. اختر معيارين فقط للمفاضلة، واستشر شخصًا واحدًا تثق به لا عشرة، ثم قرّر.", "السرطان يقرر بقلبه، وقلبه لا يخطئ دائمًا لكنه يخاف. اسأل نفسك عمّا ستندم عليه أكثر: ما فعلته أم ما تركته؟", "الأسد يقرر ليُرى كبيرًا، فانتبه ألا يكون الكبرياء هو من يختار. ما يناسب حياتك بعد سنة قد يختلف عمّا يلمع اليوم.", "العذراء تحلل حتى يتعب رأسها. حدّد موعدًا للقرار، فالتحليل بلا نهاية يصير تأجيلًا مقنّعًا. القائمة جيدة لكنها لا تقرر عنك.", "الميزان يزن الكفتين طويلًا. اقبل أن لا خيار كامل، وأن لكل طريق ثمنًا، ثم اختر الثمن الذي تستطيع حمله.", "العقرب يشعر بما وراء الأمور، فثق بحدسك لكن تحقق من الوقائع. قرار كبير يستحق ساعتين من التحقق قبل الوعد.", "القوس يقفز نحو الفرصة، وهذا يفتح له الأبواب. اقرأ البنود الصغيرة قبل التوقيع ولا تعد بما لا تقدر على الوفاء به.", "الجدي يقرر بالحساب الهادئ، وهذا يناسب اليوم. اسأل نفسك أيضًا: هل هذا ما أريده أنا، أم ما يُنتظر مني؟", "الدلو يحب القرار المختلف عن المألوف. جرّبه في مساحة صغيرة أولًا، فاختبار قصير يكشف لك ما لا يكشفه التخيل.", "الحوت يتأثر بالأجواء، فلا تقرر وأنت متأثر بحزن أو فرح مفرط. انتظر حتى يهدأ المزاج، ثم أعد القراءة بعين صافية."], ["الحمل في اجتماعاتك يبادر ويقود، فاترك لغيرك فرصة الكلام. صوتك مسموع بلا إلحاح، وضحكة صادقة تكسر ثلجًا أكثر من حجة.", "الثور يفضّل الجلسات الدافئة: وليمة صغيرة أو قهوة مع صديق قديم. تجنب الزحام اليوم واختر من يريحك حضوره.", "الجوزاء يسطع في الحديث: دعوة، مجموعة رسائل، نقاش خفيف. استمتع بالتنقل بين الوجوه، لكن لا تعد بما لا تستطيع تنفيذه.", "السرطان يميل إلى دائرة صغيرة تعرفه. رسالة اطمئنان لقريب أو صديق تذكّره بأنك موجود، وستشعر أن قلبك أخف.", "الأسد يحب أن يكون وسط الجمع: اضحك، قُد الحديث، لكن اسأل غيرك عن حاله، فالكرم في الإصغاء يزيد بريقك.", "العذراء تكون مفيدة في الجمع: ترى من يحتاج ماءً ومن يحتاج مقعدًا. لا تنتقد التفاصيل اليوم، واترك الجلسة تجري بلا تصحيح.", "الميزان يتألق اجتماعيًا ويصلح بين الناس. أنت وسيط جيد اليوم، لكن لا تكتم رأيك لإرضاء الجميع.", "العقرب لا يفتح قلبه لكل أحد، وهذا اختيار جيد. اختر شخصًا واحدًا لحديث صادق بدل جلسة مجاملات طويلة.", "القوس يحب الضحك والحكايات، فاجمع صحبة في مشوار أو مائدة. اليوم يناسب الأفكار الجديدة التي تقولها بحماس بلا جرح.", "الجدي يجد راحته في علاقات قليلة وموثوقة. اتصل بزميل قديم أو قريب لم تسأل عنه، فاللفتة الصغيرة تبقى في الذاكرة.", "الدلو يستمتع بمجموعة غير تقليدية: فكرة تجمعكم أو قضية تهمكم. خذ دورك بين الأصدقاء ولا تنسحب في رأسك وأنت حاضر بجسدك.", "الحوت يتأثر بطاقة من حوله، فاختر من يرفعك. إن أرهقك الزحام فاعتذر بلطف وارجع لنفسك، ولا شعور بالذنب."], ["الحمل في العمل يبادر: اعرض ما تؤمن به ثم اترك المتابعة لغيرك. الحماس يفتح الباب لكن الاستمرار هو ما يبقيه مفتوحًا.", "الثور يعمل بثبات وجودة. خذ وقتك في مهمة تحتاج إتقانًا، وتجنب النقاشات الحادة، فاليوم يكافئ الصبر على السرعة.", "الجوزاء يجد فرصة في الرسائل والاجتماعات: فكرة تُقال في لحظتها قد تُسمع. دوّن ما اتفقتم عليه حتى لا يضيع في الكلام.", "السرطان يهتم بمن حوله في العمل. زميل يحتاج دعمًا قد يردّه إليك لاحقًا. لا تأخذ الانتقاد على محمل شخصي، فهو عن العمل لا عنك.", "الأسد يريد دورًا قياديًا: قدّم عرضًا أو اطرح مبادرة. قبل أن تتكلم اسمع من حولك، فالقائد الجيد يعرف أين يقف الفريق.", "العذراء تتفوق في التفاصيل: مراجعة ملف أو إصلاح خلل. لا تتوه في الكمال، وسلّم العمل حين يؤدي غرضه.", "الميزان يصلح بين الزملاء ويحسّن الصيغة. اطلب رأيًا ثانيًا في قرارك ثم احسم، فالتردد قد يُفهم ضعفًا.", "العقرب يتعمق في الأمور وينتبه لما بين السطور. استخدم هذا في فهم المشكلة وليس في الشك بالناس، وكن صريحًا فيما تحتاجه.", "القوس يرى الصورة الكبيرة ويمنح الفريق أفقًا. لا تهمل التفاصيل التنفيذية، وراجع الموعد النهائي قبل الوعد بالمزيد.", "الجدي في أفضل حالاته المهنية: خطة طويلة المدى وانضباط. اعرض ما أنجزت بهدوء بدل الانتظار أن يلاحظه أحد.", "الدلو يقدم فكرة مختلفة تفتح مسارًا غير تقليدي. اشرحها بأمثلة بسيطة، فالابتكار يحتاج لغة يفهمها الجميع.", "الحوت يعمل بالحدس والتعاطف. ما تشعر به تجاه مشروع قد يكون صادقًا، لكن أسنده بأرقام قبل أن تعرضه على أحد."]];
  var ARX = {"short": [["جرأة صغيرة في مظهرك اليوم، تتراجع عنها إن لم تعجبك.", "قطعة مريحة تعرفها أفضل من صيحة جديدة.", "نظرة خفيفة وكلام واثق يغنيان عن التكلّف.", "بشرة مرتاحة ورائحة تحبها، والباقي يتبع.", "حضورك اليوم في لون واحد واضح، لا في التفاصيل.", "رتّب خزانتك تجد إطلالة بلا شراء.", "توازن بسيط: شيء ناعم وشيء واحد لافت.", "قلّل الكلام عن شكلك، ودع الأثر يعمل وحده.", "عملي ومريح، وابدأ بالحذاء الذي تمشي به كثيرًا.", "قصّة نظيفة وملابس مكوية تكفي اليوم.", "غيّر تفصيلًا واحدًا بجسارة، لا كل شيء.", "ألوان هادئة تجعل ملامحك أهدأ مما تشعر."], ["مشوار قصير يفرّغ الطاقة، لا تحجز رحلة كبرى اليوم.", "مكان تعرفه يريحك أكثر من وجهة جديدة.", "طريق بديل وحديث مع غريب قد يفتح فكرة.", "زيارة أهل أو بيت قديم تشفي أكثر من سفر.", "اخرج لتُرى، واختر مكانًا يليق بحضورك.", "رتّب حقيبتك ومواعيدك قبل أن تتحرك.", "سفر مع شخص واحد أفضل من مجموعة.", "لا تسافر لتنسى، فالوجهة لا تحل ما في الداخل.", "أفق مفتوح: خذ طريقًا لم تجربه ولو قريبًا.", "خطة واضحة وتكلفة محسوبة قبل أي حجز.", "وجهة غير متوقعة تفتح رأسك أكثر من راحة.", "مكان قريب من الماء يرتّب إحساسك."], ["ابدأ في أول ساعة قبل أن يبرد الحماس.", "مهمة واحدة إلى آخرها أفضل من خمس مفتوحة.", "اكتب المهمة في سطر وأرسل الرسالة المؤجلة.", "أنجز في مكان هادئ، فالضجيج يسحب طاقتك.", "اعمل شيئًا يُرى أثره، لا شيئًا يبقى في الملف.", "رتّب القائمة، وابدأ بأصغر بند يريحك.", "شارك القرار مع واحد، وحدّد موعدًا للرد.", "افتح الملف الذي تتجنبه، فهو أصغر مما تظن.", "حدّد الهدف النهائي، واترك الطريق مرنًا.", "قسّم المهمة الكبيرة إلى ثلاث خطوات بتاريخ.", "اعمل بطريقتك، وسلّم النتيجة بلغة يفهمها غيرك.", "ابدأ عشر دقائق فقط، فالبداية تفكّ العقدة."], ["حرّك جسمك سريعًا، ثم ارتح بلا ذنب.", "طعام دافئ ونوم مبكر يعيدان ترتيبك.", "ساعة بلا شاشة أهدأ لرأسك من نوم زائد.", "خذ وقتك في البيت ولا تعتذر عنه.", "دلّل نفسك بشيء صغير تستحقه، لا بشيء يُصوَّر.", "جسدك يطلب ترتيبًا: ماء ونوم ووقت ثابت.", "اقسم يومك بين ما للناس وما لك.", "دع ما يثقل صدرك يخرج: اكتبه أو امشِ عليه.", "هواء وحركة ومساحة، فهذا ما يشحنك.", "الراحة جزء من العمل، لا مكافأة عليه.", "ابتعد عن الضجيج ساعة، يعود رأسك إليك.", "نوم كافٍ وماء دافئ، وقلّل ما يشبه الهرب."], ["صلاة أو تأمل قصير بعزم، ثم انهض.", "شكر على شيء ملموس في يدك.", "سؤال واحد يفتح لك قراءة، لا عشرة كتب.", "دعاء في البيت، ودمعة إن جاءت لا تقاومها.", "اجعل صلاتك في مكان يليق بما تحب.", "نظّف مكانًا صغيرًا بنيّة صافية.", "اصمت قليلًا قبل أن تحكم على أحد.", "اسأل نفسك سؤالًا صادقًا، ولا تهرب من جوابه.", "اقرأ ما يوسّع أفقك، لا ما يؤكد رأيك.", "التزام صغير كل يوم أقوى من نوبة حماس.", "ادعُ لمن لا تعرفه، فالاتساع يبدأ من هناك.", "لحظة صمت واحدة، وحدسك يقول الباقي."], ["حركة سريعة، لكن لا تستعجل في السلالم والقيادة.", "انتظام الطعام أهم من أي حمية اليوم.", "رأسك مزدحم، فخفّف الكلام والكافيين.", "معدتك تترجم مشاعرك، فكل بهدوء.", "ظهرك وقلبك يطلبان اعتدالًا لا بذلًا كاملًا.", "التفاصيل الصغيرة في جسدك رسالة، لا وسواس.", "جسدك يطلب ماءً أكثر، فاشرب قبل أن تعطش.", "لا تكتم تعبًا، فالجسد يقول ما يسكت عنه اللسان.", "حركة في الهواء وتمدد للساقين.", "المفاصل والعظام تطلب دفئًا وراحة.", "مشي بدل الجلوس الطويل، فدورتك تحتاج حركة.", "قدماك ونومك أولوية، وقلّل المنبهات."], ["قل ما تريد بسرعة، لكن اسمع الجواب كاملًا.", "قربٌ هادئ ولمسة أصدق من كلام كبير.", "رسالة صريحة تبدّد لبسًا قديمًا.", "طمأنينة تُقال بصوت منخفض.", "تقدير واحد صادق يكفي، لا مسرح كامل.", "الفعل الصغير أبلغ من الوعد.", "اختر أن تكون واضحًا لا أن تكون لطيفًا فقط.", "لا تختبر من تحب، اسأله مباشرة.", "مساحة للطرفين أفضل من احتكار الوقت.", "التزام واضح أفضل من مشاعر غامضة.", "اختلافكما ليس خطرًا، بل حديث لم يُقل بعد.", "حدود واضحة تحمي الحب، لا تخنقه."], ["قرارك سريع، فاسأل: هل أريده غدًا أيضًا؟", "خذ وقتك، لكن لا تجعل التأجيل قرارًا.", "اجمع رأيًا آخر، ثم قرّر أنت.", "اسأل قلبك، ثم راجع الأرقام.", "لا تقرّر لتُظهر قوة، قرّر لأن الأمر يخصك.", "اكتب الخيارين في ورقة، سيظهر الفرق.", "لا تؤجل الحسم خوفًا من خسارة أحد.", "اعرف ما تخسره بالضبط قبل أن توقّع.", "المغامرة مقبولة إن كان التراجع ممكنًا.", "اقرأ التفاصيل الصغيرة في العقد، لا العنوان.", "اختر الفكرة الأصح، ولو لم يفهمها الجميع الآن.", "لا تقرّر في لحظة إرهاق، نم ثم اسأل نفسك."], ["حضورك قوي، فاستعمله لتفتح بابًا واحدًا.", "قلة تعرفهم أفضل من حشد لا يشبهك.", "حديث خفيف اليوم يفتح ما لم يفتحه التخطيط.", "اجلس قريبًا ممن يريحك، لا ممن يُلزمك.", "خذ الكلمة، واتركها لغيرك بعدها.", "ساعد بلا محاضرة.", "الاستماع اليوم أقوى من الكلام.", "لا تدخل نقاشًا يستهلكك بلا نتيجة.", "لقاء عابر قد يعيد ترتيب يومك.", "احترام الحدود أهم من إرضاء الجميع.", "ابحث عمن يشبه أفكارك، لا من يوافقك دائمًا.", "ابتعد بلطف عمن يستنزفك، ولو ليوم."], ["اعرض فكرتك قبل أن تجهّز كل شيء.", "نتيجة ملموسة تساوي عشر محادثات.", "رسالة واضحة أفضل من اجتماع طويل.", "احمِ وقتك من العمل الذي لا يعنيك.", "خذ التقدير الذي تستحقه، لا تنتظره.", "راجع التفاصيل، فخطأ صغير يغيّر التقييم.", "اتفق على الشروط بكلام صريح.", "لا تدخل صراعًا لا تحتاجه، واحفظ قوتك.", "اسأل عن الأفق البعيد، لا عن مهمة اليوم فقط.", "خطوة بطيئة اليوم تبني ما لا يُبنى بسرعة.", "اقترح الحل المختلف، واشرحه بلغة الناس.", "حدسك في اختيار الشريك صادق، لكن اطلب التفاصيل."]], "rel": [["القمر في هذا الباب مباشرة، فهو أول ما تشعر به اليوم ويصعب أن تتجاهله.", "يمدّ القمر هذا الباب بدعم لطيف، فتجد فيه ما يخفف عنك.", "يرسل القمر إلى هذا الباب إشارة خفيفة تنفع أن تلتقطها.", "يشدّ القمر على هذا الباب قليلًا، فانتبه لاحتكاك قد يتحول إلى توتر.", "يقابل القمر هذا الباب، فتشعر ببعد عنه بقدر اشتياقك إليه.", "لا يلمس القمر هذا الباب اليوم، فيبقى في الخلفية وتكفيه التفاتة."], ["السفر في قلب يومك، فالمشاوير والأماكن تشغل بالك أكثر من غيرها.", "يسهّل القمر لك الحركة والتنقل اليوم، فاستفد من أي طريق.", "طريق قصير قد يعطيك أكثر مما تتوقع، ويحتاج منك قرارًا بسيطًا.", "قد يعطّل شيء صغير الخطة، فاترك وقتًا إضافيًا للمشوار.", "تشتاق إلى مكان بعيد وتشعر أن الواقع يقيدك، وهذا مرور لا قيد.", "لا يشغلك السفر اليوم كثيرًا، يكفي ترتيب مشوار قريب."], ["الإنجاز في المقدمة، وهذا يومك لتنهي ما بدأت.", "القمر يسهّل الإنجاز اليوم، فخطواتك أخف مما تظن.", "ما تنجزه يأتي بلا جهد زائد إن بدأت.", "قد يتحدّاك التنفيذ قليلًا، وكل مقاومة تدل على أنك في طريق ذي قيمة.", "تشعر بفجوة بين ما تريد وما تفعل، فاردمها بخطوة صغيرة.", "الإنجاز لا يطلب منك الكثير اليوم، يكفي بند واحد."], ["العناية بنفسك في المقدمة اليوم، فما تعطيه لجسدك وروحك يظهر سريعًا.", "يدعمك القمر في راحة بسيطة، فتخفّ عنك الأحمال.", "لحظة هدوء قصيرة تعطيك أكثر من يوم كامل من الجري.", "قد تشعر بتوتر خفيف يطلب منك الانتباه لنفسك.", "تقابلك حاجتك إلى الراحة مع التزاماتك، فاختر ما لا يؤجَّل.", "العناية لا تحتاج اليوم أكثر من التفاتة صغيرة."], ["الروحانية قريبة اليوم، والقلب يصغي أكثر من العادة.", "القمر يلين صدرك، فتجد في الصمت أنسًا.", "كلمة أو آية تمرّ بك قد تحمل رسالة لطيفة.", "قد يتحدّى سؤالٌ إيمانك قليلًا، وهو سؤال يقرّبك بصدق.", "تشتاق إلى سكينة وتشعر أن اليوم أسرع منها.", "لا يلح الجانب الروحي اليوم، يكفيه شكر قصير."], ["الصحة في المقدمة: جسدك يتكلم بوضوح اليوم فأنصت له.", "القمر يدعم راحتك الجسدية، فتجد في الاعتدال ما يريحك.", "إيقاع جيد في الأكل والنوم يرفع طاقتك سريعًا.", "قد يشدّ التوتر جسدك قليلًا، فخفّف وتنفس، وراجع الطبيب إن تكرر.", "بين ما يطلبه جسدك وما تفعله مسافة، فقرّبها بعادة صغيرة.", "لا تضغط عليك الصحة اليوم، يكفيك الانتظام."], ["الرومانسية في قلب يومك، فالمشاعر قريبة وتُقال بسهولة.", "يرقّ القمر قلبك فتصل إلى من تحب بلطف.", "كلمة دافئة قد تفتح محادثة كنت تؤجلها.", "قد تحتك مع من تحب في أمر صغير، فاختر الهدوء قبل الحجة.", "تشتاق إلى قرب لم يحن بعد، فاصبر ولا تتعجل.", "الرومانسية في الخلفية اليوم، تكفيها رسالة قصيرة."], ["القرارات الكبيرة قريبة منك اليوم، وأنت أقدر على رؤيتها بوضوح.", "القمر يمنحك صفاء في التفكير، فاستفد منه في الاختيار.", "نصيحة هادئة من شخص تثق به قد تفتح لك طريقًا.", "قد تتعارض الرغبة والمنطق، فاسمع الاثنين ثم اختر.", "ما تريده وما تحتاجه يقفان وجهًا لوجه، فلا تحسم تحت الضغط.", "لا حاجة لقرار كبير اليوم، يكفي جمع المعلومات."], ["الاجتماعيات في المقدمة: الناس حولك وأنت حاضر معهم.", "القمر يسهّل لك التواصل، فتجد من يفهمك بسرعة.", "لقاء خفيف قد يجلب فكرة أو ضحكة أو يدًا ممدودة.", "قد يحتك حديث مع أحد، فاختر الكلمة الألطف.", "تشتاق إلى صحبة وتشعر بوحدة لا تعكس الحقيقة.", "لا تحتاج الاجتماعيات منك اليوم أكثر من رسالة سلام."], ["المهنة في المقدمة، فعملك يشغل ذهنك ويستحق انتباهك.", "يدعمك القمر في العمل، فتجد من يساعد وفكرة تتضح.", "ما تقوله في اجتماع قد يُسمع بلا جهد كبير.", "قد تتصادم أولوياتك في العمل، فرتّبها قبل أن تتوتر.", "بين الطموح والواقع مسافة، فقرّبها بخطوة محددة.", "لا تطلب المهنة منك اليوم أكثر من متابعة هادئة."]], "exp": [["اختر قطعة واحدة اليوم تعجبك لا لأنها جديدة بل لأنها تشبهك.", "قبل أن تخرج انظر في المرآة وقل لنفسك جملة طيبة.", "غيّر ترتيبًا واحدًا في هيئتك واحكم عليه بعد ساعة.", "اتصل بصديق ذي ذوق واسأله عن قطعة واحدة."], ["غيّر طريقك مرة واحدة اليوم، حتى لو كان إلى المتجر.", "اكتب ثلاث وجهات تحلم بها ثم اشطب اثنتين.", "اجلس في مكان لم تجلس فيه من قبل ساعة واحدة.", "اطلب من أحد أن يحكي لك عن مكان زاره."], ["اكتب المهمة في سطر واحد قبل الغداء.", "أنهِ شيئًا صغيرًا يزعجك منذ أسبوع.", "اطلب مساعدة في نقطة واحدة تعطّلك.", "كافئ نفسك بعد أول مهمة تنجزها."], ["اشرب كوبًا دافئًا بلا شاشة خمس دقائق.", "أضف إلى يومك عشر دقائق مشي بلا هدف.", "اطلب من أحد أن يسألك عن حالك ثم أجب بصدق.", "نم نصف ساعة أبكر من العادة."], ["اجلس دقيقتين في صمت قبل أي قرار.", "اذكر ثلاث نعم تملكها بصوت منخفض.", "اقرأ سطرًا يشرح قلبك بلا شرح.", "ابتسم لمن يقابلك دون سبب."], ["امشِ عشر دقائق بعد أول وجبة.", "اشرب ماء قبل القهوة.", "تمدّد ثلاث دقائق عند منتصف الجلوس.", "أطفئ الشاشة قبل النوم بنصف ساعة."], ["اكتب لمن تحب جملة لم تكتبها منذ مدة.", "اسأله عن شيء يحبه لا عن يومه.", "ارتدِ ما يعجبه وانظر لعينيه حين يراك.", "اترك مكانًا في يومك للقاء غير مخطط."], ["اكتب القرار وسبب واحد له وسبب واحد ضده.", "اطلب من أحد أن يطرح عليك سؤالًا صعبًا واحدًا.", "أجّل التوقيع ليومٍ ثم أعد قراءته.", "اسأل نفسك: هل سأفرح بهذا بعد سنة؟"], ["أرسل رسالة قصيرة لصديق لم تكلمه منذ أسبوع.", "اقبل دعوة واحدة وارفض واحدة بلطف.", "اسأل أحدًا عن رأيه في موضوع تحبه.", "اجلس مع من يرفع معنوياتك دقائق."], ["اكتب إنجازًا واحدًا لهذا الأسبوع وأرسله لمن يهمه.", "اطلب ملاحظة واحدة على عملك من زميل.", "رتّب مكتبك قبل أن تبدأ.", "خذ استراحة قصيرة قبل اجتماع مهم."]]};
  var AREL = ["القمر داخل هذا الباب في خريطة طالعك، فهو في مقدمة يومك ويصعب أن تتجاهله.", "القمر يرسل إلى هذا الباب دعمًا هادئًا، فتجد فيه ما يخفّ عليك اليوم.", "القمر يرسل إلى هذا الباب دعمًا هادئًا، فتجد فيه ما يخفّ عليك اليوم.", "القمر يشدّ على هذا الباب، فتجد فيه احتكاكًا يستحق الانتباه قبل أن يتحول إلى توتر.", "القمر يقابل هذا الباب، فتشعر بالبعد عنه بقدر اشتياقك إليه.", "القمر لا يلمس هذا الباب مباشرة، فيبقى في الخلفية ولا يحتاج منك اليوم أكثر من التفاتة."];
  function relOf(df) { return df === 0 ? 0 : (df === 4 || df === 8) ? 1 : (df === 2 || df === 10) ? 2 : (df === 3 || df === 9) ? 3 : df === 6 ? 4 : 5; }
  var calF = -1;
  /* ===== العبورات السريعة بالترتيب من الأسرع إلى الأبطأ، مفصّلة حسب الطالع المختار ===== */
  var PK = ['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var PI = {
    moon: ['القمر', 'المشاعر والحاجات اليومية', 'يتبدل مزاجك معه كل يومين ونصف تقريبًا، وهو أسرع من يلوّن يومك.', 0.125, 40],
    mercury: ['عطارد', 'الفكر والكلام والتنقل', 'يظهر في طريقتك في التفكير والكتابة وفهم الناس، وفي الرسائل والمواعيد والتفاصيل.', 1, 80],
    venus: ['الزهرة', 'الحب والقيمة والذوق', 'يظهر فيما تحب وما تستحسنه، وفي طريقتك في القرب والمال والجمال.', 1, 90],
    sun: ['الشمس', 'الهوية والحيوية', 'يظهر في ما تريد أن تكونه وما يعطيك طاقة، وفي ما يريد أن يراه الناس منك.', 1, 45],
    mars: ['المريخ', 'الدافع والغضب والحركة', 'يظهر في سرعة غضبك وفي جرأتك، وفي ما تدفع نفسك إليه.', 2, 60],
    jupiter: ['المشتري', 'التوسع والثقة', 'يظهر في ما يتسع لك من فرص وأمل، وفي ما تبالغ فيه إذا انفلت الحماس.', 5, 100],
    saturn: ['زحل', 'الحدود والمسؤولية والزمن', 'يظهر في ما تتعلمه ببطء وما تبنيه بصبر، وفي ما يثقل عليك حتى تنضج.', 8, 130],
    uranus: ['أورانوس', 'التغيير المفاجئ والتحرر', 'يظهر في ما لم يعد يحتمل القيد، وفي الأحداث التي تغيّر المسار دون استئذان.', 15, 140],
    neptune: ['نبتون', 'الحدس والخيال والضباب', 'يظهر في الأحلام وفي ما نتمنى أن نراه، وفي ما يلتبس علينا ويحتاج إلى وقت.', 30, 150],
    pluto: ['بلوتو', 'التحول والقوة وما يُدفن', 'يظهر في ما ينتهي لتبدأ مرحلة أعمق، وفي ما نُجبَر على مواجهته في أنفسنا.', 60, 160]
  };
  var PR = { mercury: 'وهو متراجع الآن: تعود أفكار قديمة وتزداد فرص سوء الفهم، فراجع قبل أن توقّع أو ترسل.', venus: 'وهي متراجعة الآن: يعود إلى الواجهة من أحببت أو ما قدّرته، فراجع ولا تحسم.', mars: 'وهو متراجع الآن: تقلّ الطاقة ويصعب الحسم، فاستثمرها في المراجعة لا في الاندفاع.', jupiter: 'وهو متراجع الآن: يتجه التوسع إلى الداخل، ويصير السؤال: ما الذي يستحق النمو فعلًا؟', saturn: 'وهو متراجع الآن: تراجع حدودك وبنيتك الشخصية أكثر مما تبني الجديد.', uranus: 'وهو متراجع الآن: يهدأ صوت التغيير الخارجي ويبدأ التحول من الداخل.', neptune: 'وهو متراجع الآن: يتضح بعض ما كان ملتبسًا، فاصبر على الصورة حتى تكتمل.', pluto: 'وهو متراجع الآن: يعمل التحول في العمق بعيدًا عن الأنظار.' };
  var SGF = ['اندفاع ومبادرة', 'ثبات وحسّ بالملموس', 'فضول وتنقل', 'حماية وحنين', 'دفء وظهور', 'دقة وترتيب', 'توازن وعدل', 'عمق وحدّة', 'أفق ومعنى', 'جدية وبناء', 'استقلال وفكرة', 'حدس وحنان'];
  function dfmt(ms, big) { return new Date(ms).toLocaleDateString('ar-EG', big ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }); }
  function nfa(n) { return Number(n).toLocaleString('ar-EG'); }
  function stay(k, ms) {
    var T = window.AqTransit, st = PI[k][3] * 864e5, cap = PI[k][4], sg = function (t) { var b = T.bodies(t)[k]; return b ? Math.floor(b.lon / 30) : -1; }, s0 = sg(ms), a = null, b = null, i, t;
    if (s0 < 0) return null;
    for (i = 1; i <= cap && !b; i++) { t = ms + i * st; if (sg(t) !== s0) b = t; }
    for (i = 1; i <= cap && !a; i++) { t = ms - i * st; if (sg(t) !== s0) a = t; }
    return { from: a, to: b, sign: s0 };
  }
  function plural(days) { return days < 3 ? 'يومان' : days < 45 ? nfa(Math.round(days)) + ' يومًا' : days < 700 ? nfa(Math.round(days / 30)) + ' أشهر' : nfa(Math.round(days / 365 * 10) / 10) + ' سنة'; }
  function planetBtn(k, i) {
    var ms = forecastClock(), B = window.AqTransit.bodies(ms), b = B[k]; if (!b) return '';
    var sg = Math.floor(b.lon / 30), pool = POOL.k, cv = 'assets/images/daily/' + (PLIMG[k] || pool[(i * 5 + 3) % pool.length]) + '.jpg', S = stay(k, ms), big = i >= 5, P = PI[k];
    var left = S && S.to ? (S.to - ms) / 864e5 : null, pill;
    if (k === 'moon' && S && S.to) pill = 'حتى ' + new Date(S.to).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00A0');
    else if (S && S.from && S.to) pill = dfmt(S.from, big) + ' – ' + dfmt(S.to, big);
    else if (S && S.to) pill = 'حتى ' + dfmt(S.to, big);
    else if (S && S.from) pill = 'منذ ' + dfmt(S.from, big);
    else pill = 'لسنوات قادمة';
    pill += ' · ' + P[0] + ' في ' + DS[sg];
    var hh = (sg - dsign + 12) % 12, l1 = PHH[PK.indexOf(k)][hh].split(/(?<=[.؟?])\s/)[0];
    var l2 = !S || !S.to ? 'مرحلة طويلة تتشكل ببطء.' : k === 'moon' ? 'ثم ينتقل إلى برج ' + DS[(sg + 1) % 12] + ' فيتبدل المزاج.' : 'يغادر برج ' + DS[sg] + ' بعد ' + plural(left) + ' تقريبًا.';
    return '<button type="button" class="dfx-card dfx-pl" data-pl="' + k + '" style="--img:url(\'../../' + esc(cv) + '\')"><span class="dfx-top"><b>' + esc(pill) + '</b></span><span class="dfx-mid dfx-gp"><small>' + P[1] + '</small><strong>' + P[0] + ' في ' + DS[sg] + '</strong><em class="dfx-tz dfx-sl">' + esc(slLine(SLT, vday() * 7 + dsign * 5 + i * 3, { s: DS[dsign], p: P[0], g: DS[sg], t: HT[hh], fem: k === 'venus' || k === 'sun' })) + '</em><em class="dfx-tz">' + esc(cutTx(l1, 56, '…')) + '</em></span><span class="dfx-more">عرض المزيد</span></button>';
  }
  function twelve(k, sg) {
    var ix = PK.indexOf(k), order = [dsign].concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(function (x) { return x !== dsign; }));
    return '<h4 class="dfx-blk dfx-bh dfx-h2">أثره على الأبراج الاثني عشر</h4><div class="dfx-12">' + order.map(function (x) {
      var t = PHH[ix][(sg - x + 12) % 12]; if (x !== dsign) t = t.split(/(?<=[.؟?])\s/)[0];
      return '<div class="dfx-12r' + (x === dsign ? ' on' : '') + '"><span class="dfx-12g">' + glyph(x, 22) + '</span><div><b>طالع ' + DS[x] + (x === dsign ? ' · طالعك' : '') + '</b><p>' + esc(t) + '</p></div></div>';
    }).join('') + '</div>';
  }
  function planetCard(k) {
    var ms = forecastClock(), B = window.AqTransit.bodies(ms), b = B[k], sg = Math.floor(b.lon / 30), h = (sg - dsign + 12) % 12, S = stay(k, ms), P = PI[k], rn = DS[dsign];
    var left = S && S.to ? (S.to - ms) / 864e5 : null, tot = S && S.from && S.to ? (S.to - S.from) / 864e5 : null;
    var time = !S ? '' : S.to ? (k === 'moon' ? 'يبقى ' + P[0] + ' في ' + DS[sg] + ' حتى ' + new Date(S.to).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00A0') + '، ثم ينتقل إلى ' + DS[(sg + 1) % 12] + '.' : 'دخل ' + P[0] + ' برج ' + DS[sg] + (S.from ? ' في ' + dfmt(S.from, k === 'jupiter' || k === 'saturn' || k === 'uranus' || k === 'neptune' || k === 'pluto') : ' قبل زمن طويل') + '، ويغادره في ' + dfmt(S.to, left > 300) + ' تقريبًا، أي بعد نحو ' + plural(left) + (tot ? '، ومدة إقامته الكلية نحو ' + plural(tot) : '') + '. ' + (b.retro ? 'قد تتبدل التواريخ قليلًا بسبب التراجع.' : '')) : 'سيبقى ' + P[0] + ' في برج ' + DS[sg] + ' مدة أطول من نطاق الحساب، أي سنوات.';
    var more = ['# ما هو هذا العبور وطاقته العامة', time, vpick(PGENW[PK.indexOf(k)], vday() + PK.indexOf(k) * 2 + sg + dsign) + ' ' + P[2], vpick(SGFT, vday() + PK.indexOf(k) + sg + dsign * 5).replace('{s}', DS[sg]).replace('{f}', SGF[sg]) + (b.retro && PR[k] ? ' ' + PR[k] : ''), '# ما لا يقوله أحد عنه', vpick([PNO[PK.indexOf(k)]].concat(PNO2[PK.indexOf(k)]), vday() + PK.indexOf(k) + sg + dsign * 3), '# أثره على طالع ' + rn + ' · ' + HT[h], vpick([PHH[PK.indexOf(k)][h]].concat(PHT[h]), vday() * 3 + PK.indexOf(k) + h), '# كيف يظهر في حياتك', vpick([PEL[PK.indexOf(k)][sg % 4]].concat(PEL3[PK.indexOf(k)]), vday() * 2 + sg * 3 + dsign * 2 + PK.indexOf(k)), '# أين تشعر به', vpick([PHG[PK.indexOf(k)][Math.floor(h / 3)]].concat(PHG3[PK.indexOf(k)]), vday() + h + dsign * 7 + PK.indexOf(k)), '# مشهد من هذه الأيام', vpick([PSC[PK.indexOf(k)].replace(/^مشهد من هذه الأيام: /, '')].concat(PSC2[PK.indexOf(k)]), vday() * 2 + PK.indexOf(k) + sg + dsign * 3), '# ماذا تفعل', vpick([PDO[PK.indexOf(k)].replace(/^ماذا تفعل: /, '')].concat(PDO2[PK.indexOf(k)]), vday() + PK.indexOf(k) * 2 + sg + dsign * 3)];
    var pool = POOL.k, i = PK.indexOf(k);
    return { id: 'pl-' + k, tag: (k === 'moon' ? 'الأسرع' : 'عبور') + ' · طالع ' + rn, title: P[0] + ' في ' + DS[sg], lead: P[1] + ': ' + (k === 'moon' ? MSX[sg][0].replace(/^[^:]*: /, '') : 'يمر الآن في برج ' + DS[sg] + ' ويأخذ لون «' + SGF[sg] + '».'), more: more, cover: 'assets/images/daily/' + (PLIMG[k] || pool[(i * 5 + 3) % pool.length]) + '.jpg', pre: '<button type="button" class="dfx-chg">' + glyph(dsign, 20) + '<span>تغيير البرج · ' + rn + '</span></button>' };
  }
  // The card artwork stays on Home. These addresses carry the selected
  // reading, zodiac sign and exact sky timestamp to a normal page.
  var readerSlugs = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  var reader = document.getElementById('dfx-standalone');
  var readerQuery = new URLSearchParams(location.search);
  function readerTime() {
    var raw=readerQuery.get('at') || '';
    var n=/^\d{13}$/.test(raw) ? Number(raw) : 0;
    return n >= Date.UTC(2001,8,9) && n < Date.UTC(2101,0,1) ? n : 0;
  }
  function readingURL(kind, key, tab, sign) {
    var q = new URLSearchParams({kind:kind,sign:readerSlugs[sign == null ? dsign : sign],at:String(Math.round(forecastClock()))});
    if (key) q.set('event',key);
    if (tab != null && tab !== 1) q.set('period',String(tab));
    return '/forecast-reading/?' + q.toString();
  }
  function homeURL() {
    return '/?at=' + Math.round(forecastClock()) + '#home';
  }
  function replaceWithLink(node, href, text) {
    if (!node) return;
    var a=document.createElement('a');
    a.className=node.className;
    a.href=href;
    if (text) a.textContent=text; else a.append.apply(a,Array.from(node.childNodes));
    node.replaceWith(a);
    return a;
  }
  function finishReading(sh, c) {
    var kind=readerQuery.get('kind') || 'daily', key=readerQuery.get('event') || '';
    var title=sh.querySelector('.dfx-s-txt h3');
    if (title) { title.setAttribute('role','heading'); title.setAttribute('aria-level','1'); }
    document.title=c.title+' | عقيق أسترو';
    var colors=['#46503c','#6b4636','#4a2d3a','#3b4f4a','#5a4a30','#3f3a52'], hh=0, t=String(c.id||'')+String(c.title||'');
    for (var j=0;j<t.length;j++) hh=(hh*31+t.charCodeAt(j))>>>0;
    sh.style.setProperty('--earth',colors[hh%colors.length]);
    sh.classList.add('dfx-in');
    sh.dataset.k=kind==='planet' ? key : kind==='editorial' ? '' : 'daily';
    reader.replaceWith(sh);
    var back=replaceWithLink(sh.querySelector('.dfx-x'),homeURL(),'رجوع');
    if(back)back.setAttribute('aria-label','رجوع إلى الرئيسية');
    replaceWithLink(sh.querySelector('.dfx-foot-close'),homeURL(),'رجوع إلى الرئيسية');

    if (kind==='editorial') {
      var others=boldList(true).filter(function(x){return !x.slug;}), ix=others.findIndex(function(x){return x.id===key;});
      var nextArticle=others[(ix+1)%others.length];
      replaceWithLink(sh.querySelector('.dfx-foot-next'),readingURL('editorial',nextArticle.id,1),'المقال التالي ←');
    } else if (kind==='highlight'||kind==='context') {
      replaceWithLink(sh.querySelector('.dfx-foot-next'),signForecastURL(dsign,forecastClock()),'عرض كل توقعات برجك ←');
    } else {
      var seq=[['daily','']].concat(moonAngles().map(function(x){return ['angle',x.k+':'+x.a];}),PK.map(function(k){return ['planet',k];}));
      var i=seq.findIndex(function(it){return it[0]===kind&&it[1]===key;}), next=seq[(i+1)%seq.length];
      var nextLabel=next[0]==='daily'?'توقعات اليوم':next[0]==='planet'?'تأثير '+PI[next[1]][0]+' عليك':'تأثير الزاوية التالية';
      replaceWithLink(sh.querySelector('.dfx-foot-next'),readingURL(next[0],next[1],1),nextLabel+' ←');
    }
    sh.addEventListener('click',function(e){
      if(e.target.closest('.dfx-chg')) return pickSheet();
      var tab=e.target.closest('[data-tab]');
      if(tab && [0,1,2,3,4].indexOf(Number(tab.dataset.tab))>=0) {
        e.preventDefault(); location.assign(readingURL('daily','',Number(tab.dataset.tab))); return;
      }
      var category=e.target.closest('[data-rg]');
      if(category){var track=sh.querySelector('.dfx-rtrk'), card=track&&track.children[+category.dataset.rg]; if(card)track.scrollTo({left:card.offsetLeft-track.offsetLeft-8,behavior:'smooth'});return;}
      var accordion=e.target.closest('.dfx-ac-h');
      if(accordion)accordion.parentNode.classList.toggle('open');
    });
    var unlock=sh.querySelector('.dfx-unlock');
    if(unlock) unlock.onclick=function(){
      if(typeof window.openPaywallModal==='function'){
        window.openPaywallModal('القراءة اليومية الكاملة');
        var guide=document.getElementById('pwm-cta');if(guide)guide.href='/#service-guide';
      }
    };
  }
  function open(i, obj) {
    var c = obj || cards[i], sh = document.getElementById('dfx-sheet'); if (sh) sh.remove();
    sh = document.createElement(reader ? 'main' : 'div'); sh.id = 'dfx-sheet'; if (!reader) { sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); }
    sh.innerHTML = '<div class="dfx-bg" style="--img:url(\'../../' + esc(c.cover.replace(/(\.jpg)$/, '-hd$1')) + '\')"><i class="dfx-gloss"></i></div><div class="dfx-s-in"><div class="dfx-s-img" style="--img:url(\'../../' + esc(c.cover) + '\')"><button class="dfx-x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="dfx-s-top"><b>' + esc(c.tag) + '</b></div><div class="dfx-s-txt"><h3>' + esc(c.title) + '</h3></div></div><div class="dfx-s-body">' + (c.pre || '') + '<p class="dfx-blk dfx-lead">' + esc(c.lead) + '</p><div class="dfx-more-body">' + (c.more ? paras(c.more) : '') + '</div>' + (c.html || '') + '</div><div class="dfx-foot"><button type="button" class="dfx-foot-close">إغلاق</button><button type="button" class="dfx-foot-next">اليوم التالي</button></div></div>';
    if (reader) return finishReading(sh,c);
    var _nb = sh.querySelector('.dfx-foot-next'), _lbl = 'اليوم التالي', _go = null;
    if (obj) {
      var _cur = null;
      if (/^pl-/.test(String(c.id))) _cur = document.querySelector('#dfx .dfx-pl[data-pl="' + String(c.id).slice(3) + '"]');
      else if (/^an-/.test(String(c.id))) _cur = document.querySelector('#dfx .dfx-an[data-asp="' + String(c.id).slice(3) + '"]');
      var _els = [].slice.call(document.querySelectorAll('#dfx .dfx-daily, #dfx .dfx-an, #dfx .dfx-pl'));
      var _ix = _cur ? _els.indexOf(_cur) : -1;
      var _ne = _ix >= 0 && _els.length ? _els[(_ix + 1) % _els.length] : null;
      if (_ne) {
        _go = function () { _ne.click(); };
        var _st = _ne.querySelector('.dfx-mid strong'), _sn = _st ? String(_st.textContent || '').trim() : '';
        if (_ne.classList.contains('dfx-an')) { _lbl = _sn || 'الزاوية التالية'; }
        else if (_ne.classList.contains('dfx-pl')) { _lbl = 'تأثير ' + (_sn.split(' في ')[0] || _sn) + ' عليك'; }
        else { _lbl = 'توقعات اليوم'; }
      }
      if (!_ne) { var _nx0 = cards[0]; if (_nx0) { _lbl = _nx0.slug ? 'المقال التالي' : (/^ev-/.test(String(_nx0.id)) ? 'التأثير التالي' : 'التالي'); } }
    } else {
      var _nx = cards[(i + 1) % cards.length];
      if (_nx) { _lbl = _nx.slug ? 'المقال التالي' : (/^ev-/.test(String(_nx.id)) ? 'التأثير التالي' : 'التالي'); }
    }
    if (_nb) _nb.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-inline-start:6px"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' + _lbl;
    sh.setAttribute('data-k', obj ? (/^pl-/.test(c.id) ? c.id.slice(3) : 'daily') : ''); document.body.appendChild(sh); (function () { var E = ['#46503c', '#6b4636', '#4a2d3a', '#3b4f4a', '#5a4a30', '#3f3a52'], hh = 0, t = String(c.id || '') + String(c.title || ''); for (var q = 0; q < t.length; q++) hh = (hh * 31 + t.charCodeAt(q)) >>> 0; sh.style.setProperty('--earth', E[hh % E.length]); sh.classList.add('dfx-in'); var si0 = sh.querySelector('.dfx-s-in'); var ps = sh.querySelectorAll('.dfx-s-body .dfx-blk'); Array.prototype.forEach.call(ps, function (el) { el.classList.add('dfx-fade'); }); if (/^[ab]-/.test(String(c.id))) { try { Array.prototype.forEach.call(sh.querySelectorAll('.dfx-more-body p'), function (el, ix) { var tx = el.textContent, parts = tx.match(/[^.!؟?]+[.!؟?]?\s*/g) || [tx]; if (parts.length < 2 || ix % 2) return; var best = 0; parts.forEach(function (x, j) { if (x.length > 28 && x.length < 120 && (j === parts.length - 1 || best === 0)) best = j; }); el.innerHTML = parts.map(function (x, j) { return j === best ? '<mark class="dfx-key">' + esc(x) + '</mark>' : esc(x); }).join(''); }); } catch (er) { } } if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { en.forEach(function (e) { e.target.classList.toggle('dfx-vis', e.isIntersecting); }); }, { root: si0, threshold: 0.08 }); Array.prototype.forEach.call(sh.querySelectorAll('.dfx-fade'), function (el) { io.observe(el); }); } else { Array.prototype.forEach.call(sh.querySelectorAll('.dfx-fade'), function (el) { el.classList.add('dfx-vis'); }); } })(); document.documentElement.classList.add('dfx-lock');
    function close() { if (sh.classList.contains('dfx-out')) return; sh.classList.add('dfx-out'); setTimeout(function () { sh.remove(); document.documentElement.classList.remove('dfx-lock'); }, 260); }
    sh.querySelector('.dfx-x').onclick = close; var cta = sh.querySelector('.dfx-cta'); if (cta) cta.onclick = close;
    (function(){var si=sh.querySelector('.dfx-s-in'),bg=sh.querySelector('.dfx-bg'),tk=false;function f(){tk=false;var h=window.innerHeight||700,o=1-si.scrollTop/(h*.85);bg.style.opacity=1}si.addEventListener('scroll',function(){sh.classList.toggle('dfx-scrolled',si.scrollTop>40);if(!tk){tk=true;requestAnimationFrame(f)}},{passive:true});f()})(); sh.querySelector('.dfx-foot-close').onclick = close; sh.addEventListener('click', function (e) { var cg = e.target.closest('.dfx-chg'); if (cg) { pickSheet(); return; } var g = null; if (g) { dsign = +g.dataset.sg; dpinned = true; open(0, dailyCard(dsign)); var si2 = document.querySelector('#dfx-sheet .dfx-s-in'); if (si2) si2.scrollTop = 0; refreshDaily(); return; } var tb = e.target.closest('[data-tab]'); if (tb) { dtab = +tb.dataset.tab; open(0, dailyCard(dsign)); return; } var rg = e.target.closest('[data-rg]'); if (rg) { var tk = sh.querySelector('.dfx-rtrk'), cd = tk && tk.children[+rg.dataset.rg]; if (cd) tk.scrollTo({ left: cd.offsetLeft - tk.offsetLeft - 8, behavior: 'smooth' }); return; } var ar = e.target.closest('.dfx-ac-h'); if (ar) ar.parentNode.classList.toggle('open'); }); sh.querySelector('.dfx-foot-next').onclick = function () { if (_go) { _go(); var s1 = document.querySelector('#dfx-sheet .dfx-s-in'); if (s1) s1.scrollTop = 0; return; } if (obj) { open(0); return; } open((i + 1) % cards.length); var si = document.querySelector('#dfx-sheet .dfx-s-in'); if (si) si.scrollTop = 0; };
    var u = sh.querySelector('.dfx-unlock'); if (u) u.onclick = function () { if (typeof window.openPaywallModal === 'function') window.openPaywallModal('القراءة اليومية الكاملة'); };
  }
  function assign() {
    var pc = { k: 0, b: 0, l: 0 };
    cards.forEach(function (c) { var g = (/^a-/.test(c.id) && c.id !== 'a-moon-cycle') ? (c.tag === 'علاقات كرمية' ? 'k' : c.tag === 'الحب والعلاقات' ? 'l' : 'b') : null; if (g) c.cover = 'assets/images/daily/' + POOL[g][pc[g]++ % POOL[g].length] + '.jpg'; });
  }
  function refresh(keepForecast, skipScan) {
    var main = skipScan ? [] : build(); cards = main; assign(); mainN = main.length;
    var tr = skipScan ? [] : trCards(); cards = main.concat(tr);
    var sec = document.getElementById('dfx'), ts = document.getElementById('dfx-tr');
    if (sec && !keepForecast) fillTrack(sec);
    if (ts) {
      var bl = boldList(), bx = main.length + tr.length; cards = main.concat(tr, bl);
      var all = bl.map(function (c, i) { return { cover: c.cover, tag: c.tag, title: c.title, lead: c.lead, _ix: bx + i, slug: c.slug, _id: c.id }; });
      var signCard = ts.querySelector('#sg-home-card'), track = ts.querySelector('.dfx-track'), scroll = track ? track.scrollLeft : 0;
      ts.innerHTML = trSection(all, 0);
      var nextTrack = ts.querySelector('.dfx-track');
      if (nextTrack) { if (signCard) nextTrack.prepend(signCard); nextTrack.scrollLeft = scroll; }
    }
  }
  function loadEditorial(retry) {
    if (typeof window.AQ_FC !== 'function') return;
    window.AQ_FC().then(function (j) {
      if (!j || !Array.isArray(j.articles) || !j.articles.length) return;
      var paint = function () { DATA = j.articles; refresh(true, false); };
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(paint, { timeout: 1500 });
      else setTimeout(paint, 0);
    }).catch(function () { if (!retry) setTimeout(function () { loadEditorial(true); }, 1500); });
  }
  function run() {
    if (done || document.getElementById('dfx')) { done = true; return; } var firstPaint = document.getElementById('aq-home-forecast-first');
    var anchor = firstPaint || document.getElementById('hsx-pair');
    if (!anchor || !window.Astro || !window.AqDay || !window.AqTransit || typeof window.AqTransit.bodies !== 'function') return;
    var s = section(), ts = document.createElement('section');
    ts.id = 'dfx-tr'; ts.setAttribute('aria-label', 'مقالات لا يقولها أحد');
    if (firstPaint) firstPaint.replaceWith(s); else anchor.after(s);
    if (!document.getElementById('aq-home-topic-bold')) { s.after(ts); chipsRow(ts); }
    refresh(false, true); // Real forecast and built-in readings, independent of the catalog.
    done = true;
    installHomeForecastClock(s);
    centerInitialHomeSign(s);
    window.AqDay.on(function () { calMonth = null; refresh(false, !DATA.length); });
    function onClick(e) {
      var sign=e.target.closest('[data-hr-sign]'), period=e.target.closest('[data-hr-period]');
      if(sign){
        var next=Number(sign.dataset.hrSign), changed=next!==dsign;
        dsign=next;dpinned=true;
        try{localStorage.setItem('dfx-sign-last',dsign);}catch(_){}
        fillTrack(s);
        revealHomeSign(s.querySelector('.aq-hr-signs'),sign,!matchMedia('(prefers-reduced-motion: reduce)').matches,false);
        if(changed)animateHomeSignChange(s);
        return;
      }
      if(period){
        homePeriod=period.dataset.hrPeriod;
        var offset=homePeriod==='tomorrow'?1:0;
        var selected=homePeriod==='today'?null:homeDate(offset).getTime();
        if(selected===null?!window.AqDay.isSet():window.AqDay.isSet()&&window.AqDay.get()===selected){fillTrack(s);return;}
        window.AqDay.set(selected);
        return;
      }
      if (e.target.closest('[data-pick]')) { e.preventDefault(); e.stopPropagation(); return pickSheet(); }
      var homeReading=e.target.closest('a[data-home-main-cta],a.aq-home-sign-expanded[data-daily]');
      if(homeReading&&homePeriod!=='month'&&s.hasAttribute('data-home-sign-rail')&&e.button===0&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&window.AqOpenHomeForecastSheet){
        try{
          var model=forecastSheetModel(forecastClock(),homePeriod==='week',dsign);
          if(window.AqOpenHomeForecastSheet(homeReading,model)){e.preventDefault();return;}
        }catch(_){ /* Keep the original forecast URL available if the sheet cannot open. */ }
      }
      var eventLink=e.target.closest('a.aq-home-sign-card.dfx-highlight[data-aq-reading]');
      if(eventLink&&s.contains(eventLink)&&homeRailEnabled()&&e.button===0&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&window.AqOpenHomeForecastSheet){
        try{
          var links=Array.from(s.querySelectorAll('a.aq-home-sign-card.dfx-highlight[data-aq-reading]'));
          var readings=links.map(function(link){
            return {query:new URL(link.dataset.aqReading,location.origin).searchParams,title:link.querySelector('.aq-z-title').textContent};
          });
          function makeEventReading(index){
            var entry=readings[index], q=entry.query, at=Number(q.get('at')), sign=readerSlugs.indexOf(q.get('sign'));
            var key=q.get('event'), kind=q.get('kind');
            if(!Number.isFinite(at)||sign<0||!key)return null;
            var c=kind==='context'?contextReading(at,sign,key):kind==='highlight'?
              highlightItems(at,sign,key).find(function(item){return item.event===key;}):null;
            if(!c)return null;
            var model={event:true,kicker:'عقيق أسترو · أحداث فلكية',title:c.title,
              label:new Intl.DateTimeFormat('ar-EG',{dateStyle:'long'}).format(new Date(at)),
              lead:c.lead,more:(c.more||[]).filter(function(line){return line&&line.trim()!==c.lead.trim();})};
            if(readings.length>1){
              var next=(index+1)%readings.length;
              model.nextTitle=readings[next].title;
              model.next=function(){return makeEventReading(next);};
            }
            return model;
          }
          if(window.AqOpenHomeForecastSheet(eventLink,makeEventReading(links.indexOf(eventLink)))){e.preventDefault();return;}
        }catch(_){ /* The direct reading URL remains available. */ }
      }
      if (e.target.closest('a.dfx-highlight, a.aq-home-sign-card')) return;
      var an = e.target.closest('.dfx-an'); if (an) return location.assign(readingURL('angle',an.dataset.asp,1));
      var pl = e.target.closest('.dfx-pl'); if (pl) return location.assign(readingURL('planet',pl.dataset.pl,1));
      var dd = e.target.closest('.dfx-daily'); if (dd) return location.assign(readingURL('daily','',1));
      var b = e.target.closest('.dfx-card[data-i]'); if (b && cards[+b.dataset.i]?.slug) return location.assign('/articles/'+encodeURIComponent(cards[+b.dataset.i].slug)+'/');
      var c = e.target.closest('.dfx-chip'); if (c && !c.disabled) return window.AqDay.set(+c.dataset.ms);
      if(e.target.closest('[data-hr-date]')) return openCal(window.AqDay,function(_at, reset){homePeriod=reset?'today':'date';});
      if (e.target.closest('.dfx-calbtn')) openCal();
    }
    s.addEventListener('click', onClick); ts.addEventListener('click', onClick);
    if (firstPaint) document.dispatchEvent(new Event('aq:home-forecast-ready'));
    // The curated Home article shelves already have real links and text.
    if(!homeRailEnabled()||!document.getElementById("aq-home-topic-bold"))loadEditorial(false);
  }
  /* History entries belong to overlays, never to the standalone reading page. */
  if (!reader) (function () {
    var IDS = ['dfx-sheet', 'dfx-pk', 'dfx-calpage'], pushed = 0, ign = 0;
    function live() { return IDS.filter(function (i) { return document.getElementById(i); }).length; }
    new MutationObserver(function () {
      var n = live();
      if (n > pushed) { for (; pushed < n; pushed++) { try { history.pushState({ dfx: 1 }, ''); } catch (e) {} } }
      else if (n < pushed) { var k = pushed - n; pushed = n; ign++; try { history.go(-k); } catch (e) { ign--; } }
    }).observe(document.body, { childList: true });
    window.addEventListener('popstate', function () {
      if (ign > 0) { ign--; return; }
      var pk = document.getElementById('dfx-pk'), cal = document.getElementById('dfx-calpage'), sh = document.getElementById('dfx-sheet');
      var el = pk || cal || sh; if (!el) return;
      pushed = Math.max(0, pushed - 1); el.remove();
      if (!document.getElementById('dfx-sheet') && !document.getElementById('dfx-calpage')) document.documentElement.classList.remove('dfx-lock');
    });
  })();
  function startForecastMount() {
    if(readerTime() && window.AqDay) window.AqDay.set(readerTime());
    run();
    if (!done) {
      var n = 0, w = setInterval(function () { run(); if (done || ++n > 240) clearInterval(w); }, 250);
    }
  }
  // The shared shell has Home markup even when the native birth chart owns the screen.
  // Keep the original mount path once this browser actually navigates away from #chart.
  function nativeChartEntry() {
    return /^\/natal-chart(?:\/(?:index\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');
  }
  if (reader) {
    var at=readerTime(), kind=readerQuery.get('kind')||'daily', key=readerQuery.get('event')||'';
    try {
      if(!window.Astro || !window.AqDay || !window.AqTransit) throw new Error('deps');
      if(at) window.AqDay.set(at);
      var sign=readerSlugs.indexOf(readerQuery.get('sign'));
      if(sign>=0) dsign=sign;
      var period=Number(readerQuery.get('period'));
      if(readerQuery.has('period') && [0,1,2,3,4].indexOf(period)>=0) dtab=period;
      var p=key.split(':'), obj=kind==='editorial'?boldList(true).find(function(x){return x.id===key&&!x.slug;}):
        kind==='daily'?dailyCard(dsign):
        kind==='context'?contextReading(forecastClock(),dsign,key):
        kind==='highlight'?highlightItems(forecastClock(),dsign,key).find(function (item) { return item.event===key; }):
        kind==='planet' && PK.indexOf(key)>=0 ? planetCard(key):
        kind==='angle' && p.length===2 && Object.hasOwn(PN,p[0]) &&
          ['0','60','90','120','180'].indexOf(p[1])>=0 ? angleCard(key) : null;
      if(!obj) throw new Error('reading');
      open(0,obj);
    } catch (e) {
      var st=document.getElementById('dfx-reading-status');
      if(st) st.textContent='تعذّر فتح هذه القراءة. ارجع إلى الرئيسية واختر البطاقة مرة أخرى.';
    }
  } else if (nativeChartEntry()) {
    window.addEventListener('hashchange', function resumeForecastMount() {
      if (nativeChartEntry()) return;
      window.removeEventListener('hashchange', resumeForecastMount);
      startForecastMount();
    });
  } else {
    startForecastMount();
  }
})();

/* v63 preview: the top "توقع يومك" banner (#hsb) is removed from the home page; it duplicates توقعات الأبراج. */
(function () {
  function kill() {
    var b = document.getElementById('hsb'); if (b) b.style.setProperty('display', 'none', 'important');
    var p = document.getElementById('hsx-pair'); if (p && !p.querySelector('#hsk')) p.style.setProperty('display', 'none', 'important');
  }
  kill();
  var t = setInterval(kill, 400); setTimeout(function () { clearInterval(t); }, 60000);
  try { new MutationObserver(kill).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
;

/* ==== assets/js/home-now-transits.js ==== */
/* العبورات الآن: صف عريض في الرئيسية + صفحة كاملة (غربي وفيدي، بطيئة، زوايا، تراجعات، أطوار القمر).
   البيانات حيّة من محرك الموقع (window.AqTransit / window.Astro). تاريخ العبورات مستقل عن تاريخ توقعات البرج.
   نصوص هذا القسم كُتبت له، ونصوص السماء الموجودة تُستعمل كما هي ولا تُعدَّل. */
(function () {
  'use strict';
  var IMG = '/assets/images/transits/';
  var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var PN = { moon: 'القمر', sun: 'الشمس', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var ORDER = ['moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var SLOW = { jupiter: 1, saturn: 1, uranus: 1, neptune: 1, pluto: 1 };
  var THEME = { sun: 'الحضور والهوية', moon: 'المزاج والحاجة', mercury: 'الكلام والتفكير', venus: 'الحب والقيمة', mars: 'الدافع والحدّة', jupiter: 'الاتساع والمعنى', saturn: 'الحدود والالتزام', uranus: 'التغيير والتحرر', neptune: 'الحلم والضباب', pluto: 'العمق والتحول' };
  var BG = { moon: 'tr-moon', sun: 'tr-sun', mercury: 'tr-mercury', venus: 'tr-venus', mars: 'tr-mars', jupiter: 'tr-jupiter', saturn: 'tr-saturn', uranus: 'tr-uranus', neptune: 'tr-neptune', pluto: 'tr-pluto', eclipse: 'tr-eclipse' };
  var VBG = { sun: '886a3e59', moon: 'b19262b8', mercury: '4ac61e28', venus: '75274914', mars: '84abb96c', jupiter: '611dcdeb', saturn: '10f33eed' };
  var ABG = { conj: '4e6a780b', sextile: 'c4de20dc', square: 'c938f5a1', trine: 'e81004e0', opp: 'b1b1db23' };
  var PBG = { cur: '5a2acc04', nnew: '783e98c1', nfull: '6c4895bf' };
  var INTRO = {
    moon: 'ما لا يُقال في النهار يخرج في المساء، والقمر هو الذي يفتح الباب. في هذه الساعات تلاحظ أن مزاجك ومزاج من حولك يميلان إلى لون برج {s}. القمر يمر الآن في هذا البرج، وهو أسرع الأجرام تبدلًا: لا يبقى في برج أكثر من يومين ونصف تقريبًا، ولهذا يتغير المزاج العام من يوم إلى يوم. راقب ما تشعر به أول مرة؛ فهو أصدق مما تقوله بعده بساعة.',
    sun: 'الشمس لا تشرح نفسها، هي فقط تظهر، وكل ما حولها يستعير منها الضوء. تعبر الآن برج {s}، وهي مركز الحضور والوعي: حين تدخل برجًا يتجه الانتباه العام إلى موضوعه نحو شهر كامل. قد تلاحظ أن ما يشغل الناس يميل إلى لون هذا البرج دون أن يتفق عليه أحد. وانظر إلى ظلك هذه الأيام: هو الذي يقول لك أين تقف.',
    mercury: 'الكلمة التي تكتبها الليلة وتقرأها صباحًا ستبدو لك من شخص آخر، وعطارد هو سبب ذلك. هو في برج {s} الآن، وهو كوكب الكلام والرسائل والتفكير اليومي، فيتأثر به طريقة سماعك وطريقة قولك أكثر من مشاعرك. قد تجد أن المحادثات تأخذ نبرة البرج، وأن بعض الأفكار تلحّ عليك لتُكتب أو تُقال. اكتب فكرة اليوم في سطر واحد قبل أن تشرحها؛ الشرح يقتلها غالبًا.',
    venus: 'ما تحبّه يقول عنك أكثر مما تقوله عن نفسك. الزهرة تمر الآن في برج {s}، وهي ميزان ما نحب وما نقدّره، وتحدد شكل اللطف والرغبة في القرب. قد تلاحظ أن ذوقك وطريقتك في الاهتمام بمن حولك تميل إلى هذا البرج في هذه الأسابيع. وانظر في هاتفك: آخر ثلاث صور أرسلتها تقول لك ما تتوق إليه فعلًا.',
    mars: 'الغضب ماء ثقيل يبحث عن باب، والمريخ هو الذي يحدد أي باب. هو في برج {s} الآن، وهو كوكب الدافع والحدّة والفعل، وفي كل برج يغيّر الطريقة التي نبدأ بها وننفعل. قد تلاحظ أن طاقتك تتجه إلى أمر بعينه، وأن صبرك يقصر أو يطول بحسب البرج. اسأل نفسك مرة واحدة اليوم: ما الذي أفعله بسرعة لأنني أهرب من شيء أبطأ؟',
    jupiter: 'السؤال الكبير يأتي مرة في العمر لمن لا يطرحه، ويأتي كل عام لمن يعرف كيف ينتظر. المشتري يعبر برج {s} منذ فترة، ويقيم في كل برج نحو عام. هو كوكب الاتساع والمعنى والثقة، وأثره يُرى في أفق الحياة العامة أكثر من يومك الصغير. قد تلاحظ أن أسئلة وفرصًا كبيرة تدور حول موضوع هذا البرج. اكتب في ورقة السؤال الذي تخاف أن تجيب عنه، ثم اتركه أسبوعًا.',
    saturn: 'الوقت لا يمرّ عليك، بل يبني فيك شيئًا لا تراه إلا بعد سنوات. زحل في برج {s}، ويقيم في البرج الواحد نحو سنتين ونصف. هو كوكب الحدود والالتزام والوقت، وأثره بطيء وعميق لا يُقاس بيوم. قد تلاحظ أن أمورًا تُطلب منك بجدية في مجال هذا البرج، وأن ما بُني على عجل يظهر تعبه. اختر التزامًا واحدًا صغيرًا وأتمّه ثلاثين يومًا؛ سيقول لك زحل ما لا تقوله لك النوايا.',
    uranus: 'ما كان ثابتًا أمس صار اليوم قابلًا للسؤال، وأورانوس هو الذي يفتح الباب قبل أن يقرعه أحد. هو في برج {s} منذ سنوات، ويقيم في البرج نحو سبع سنوات. هو كوكب التغيير المفاجئ والتحرر من القوالب، وأثره جيلي أكثر منه شخصي. قد تلاحظ أن الناس تعيد التفكير فيما كان يبدو ثابتًا ضمن موضوع هذا البرج. اسأل نفسك: أي عادة أحملها لأنني اخترتها، وأيها أحملها لأن أحدًا لم يسألني عنها؟',
    neptune: 'الضباب لا يخفي الحقيقة، بل يعلّمك أن تراها بحدسك لا بعينك. نبتون في برج {s}، ويقيم في البرج نحو أربعة عشر عامًا. هو كوكب الحلم والضباب والتعاطف، وأثره في الجو العام: قد تلاحظ ميلًا جماعيًا إلى المثال والخيال، وصعوبة في رؤية الحدود بوضوح ضمن موضوع هذا البرج. اكتب حلمًا واحدًا رأيته ولا تبحث عن تفسيره؛ اتركه يشتغل يومًا كاملًا.',
    pluto: 'ما يُدفن في الأرض لا يموت، بل يعود بشيء لم يكن فيه قبل الدفن. بلوتو في برج {s}، ويقيم في البرج بين اثني عشر واثنين وثلاثين عامًا. هو كوكب العمق والتحول البطيء وما يُدفن ثم يخرج، وأثره فيما يتغير ببطء داخل المجتمع وداخلك. قد تلاحظ أن موضوعات هذا البرج تُفتح بجدية أكبر من المعتاد. سمِّ شيئًا واحدًا أنهيته في حياتك ولا تعود إليه، واشكر نفسك عليه مرة واحدة بصوت مسموع.',
  };
  var RETRO = {
    mercury: 'وعطارد الآن متراجع ظاهريًا. حين يبدو عطارد وكأنه يمشي إلى الخلف، ينبغي أن نفهم أن هذه صورةٌ من الأرض لا حركةٌ حقيقية في السماء. غير أن أثره في الناس مألوف: يتباطأ الكلام، وتعود أشياء ظننتها انتهت.',
    venus: 'والزهرة الآن متراجعة ظاهريًا. تعود فيها أسئلة قديمة عن الحب والقيمة وعن من يستحق مكانه في حياتك، وهي فترة لإعادة النظر أكثر منها لبدايات جديدة.',
    mars: 'والمريخ الآن متراجع ظاهريًا. يتباطأ الدافع وتعود أمور تأجلت، وقد تشعر أن طاقتك تدور في المكان نفسه، فاجعل هذا الوقت لإعادة ترتيب الخطة لا لمعركة جديدة.',
    jupiter: 'والمشتري الآن متراجع ظاهريًا. يتجه اتساعه إلى الداخل: ما الذي أؤمن به حقًا؟ وما الذي كبر أكثر من اللازم؟ هي فترة لمراجعة المعنى قبل الاتساع من جديد.',
    saturn: 'وزحل الآن متراجع ظاهريًا. تعود المسؤوليات القديمة لتُراجع: ما الذي بنيته على أساس سليم وما الذي يحتاج إعادة بناء؟ الأثر هادئ لكنه صادق.',
    uranus: 'وأورانوس الآن متراجع ظاهريًا. يتجه التغيير إلى الداخل، وقد تلاحظ رغبة في التحرر من قالب قديم دون أن تعرف بعد كيف.',
    neptune: 'ونبتون الآن متراجع ظاهريًا. يخف الضباب قليلًا فتظهر الصور على حقيقتها، وقد تراجع أحلامًا ووعودًا كنت ترى فيها أكثر مما فيها.',
    pluto: 'وبلوتو الآن متراجع ظاهريًا. يعمل التحول في العمق بصمت، وقد تعود موضوعات قديمة لتُفهم بدل أن تُدفن من جديد.'
  };
  var CLOSE = ['هذا وصف للجو العام وليس حكمًا على يومك. خذ منه ما يشبهك واترك الباقي.', 'لا شيء هنا يحدد ما سيحدث لك. هو إشارة إلى مناخ قد تشعر به، وأنت من يقرر ماذا تفعل به.', 'اقرأ هذا كما تقرأ حال الطقس: يفيدك في اختيار ملابسك، ولا يقرر وجهتك.'];
  var ASPN = { conj: 'اقتران', sextile: 'تسديس', square: 'تربيع', trine: 'تثليث', opp: 'مقابلة' };
  var ASPA = { conj: 0, sextile: 60, square: 90, trine: 120, opp: 180 };
  var ASPT = {
    conj: 'في الاقتران يلتقي الكوكبان في النقطة نفسها فتمتزج طبيعتاهما ويصعب الفصل بينهما. هو أقوى أنواع الزوايا حضورًا، ويشبه بداية فصل جديد في الموضوع الذي يجمعهما.',
    sextile: 'التسديس زاوية فرصة هادئة: الكوكبان يتعاونان بلا ضغط، وما يظهر منه يحتاج منك خطوة صغيرة كي يتحول إلى شيء ملموس.',
    square: 'التربيع زاوية احتكاك: الكوكبان يسحبان في اتجاهين مختلفين فيظهر توتر يدفعك إلى الحركة. هو مزعج أحيانًا لكنه من أكثر الزوايا إنتاجًا للتغيير.',
    trine: 'التثليث زاوية انسياب: الكوكبان من عنصر واحد فيتفاهمان بسهولة. قد تشعر أن الأمور تمشي بلا جهد، والخطر الوحيد أن تمر الفرصة لأنها لا تُلحّ عليك.',
    opp: 'في المقابلة يقف الكوكبان على طرفي السماء، كل منهما يرى ما لا يراه الآخر. هي زاوية وعي وتوازن: ما كان ينقصك يظهر في مرآة الطرف المقابل، وتُطلب منك مصالحة بينهما.'
  };
  var CNT = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T() { return window.AqTransit; }
  // A date chosen for general transits never changes the sign forecast cursor.
  var pickedTransitMs = null, transitDateListeners = [];
  function nowMs() { return pickedTransitMs == null ? Date.now() : pickedTransitMs; }
  var transitDay = window.AqTransitDay = {
    get: nowMs,
    set: function (ms) {
      var selected = new Date(ms), today = new Date();
      if (!Number.isFinite(+selected)) return;
      pickedTransitMs = selected.toDateString() === today.toDateString() ? null : +selected;
      transitDateListeners.forEach(function (fn) { fn(); });
    },
    on: function (fn) { transitDateListeners.push(fn); }
  };
  function fdate(ms) { return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); }
  function ayan(ms) { return 23.853 + (ms - Date.UTC(2000, 0, 1)) / (365.25 * 864e5) * 0.013969; }
  function wrap(x) { return ((x % 360) + 360) % 360; }
  function sgn(lon) { return Math.floor(wrap(lon) / 30); }
  function phaseName(e) { return e < 10 || e > 350 ? 'قمر جديد' : e < 80 ? 'هلال متزايد' : e < 100 ? 'تربيع أول' : e < 170 ? 'أحدب متزايد' : e < 190 ? 'بدر' : e < 260 ? 'أحدب متناقص' : e < 280 ? 'تربيع أخير' : 'هلال متناقص'; }

  /* الكرة: رسم SVG لكل كوكب. القمر يظهر بطوره الحقيقي */
  var ORB = {
    sun: ['#fff6c8', '#ffc247', '#ff8a1f'], mercury: ['#efece6', '#a3acb6', '#5d6670'], venus: ['#fff1d6', '#f2c98a', '#d99a62'],
    mars: ['#ffb48a', '#d9582f', '#8e2a1a'], jupiter: ['#f6e3be', '#d9a76a', '#9c6a3c'], saturn: ['#f6e6b6', '#d2b072', '#8d7240'],
    uranus: ['#e0fcff', '#86d9e2', '#4aa7b8'], neptune: ['#b4d0ff', '#4f7ee6', '#233f9e'], pluto: ['#eddccf', '#a98e82', '#5f4a44']
  };
  function orb(p, size, e) {
    var id = 'o' + (++CNT), s = size || 100, g = ORB[p] || ORB.sun, x = '';
    x += '<svg class="nt-orb" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true"><defs>';
    if (p === 'moon') {
      x += '<radialGradient id="' + id + 'm" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#f1e6c8"/><stop offset="1" stop-color="#cdbf98"/></radialGradient>';
    } else {
      x += '<radialGradient id="' + id + 'g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".55" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></radialGradient>';
    }
    x += '<radialGradient id="' + id + 's" cx="35%" cy="30%" r="80%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>';
    x += '<filter id="' + id + 'b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>';
    x += '<clipPath id="' + id + 'c"><circle cx="60" cy="60" r="38"/></clipPath></defs>';
    if (p === 'moon') {
      var ee = e == null ? 90 : e, w = ee > 180, k = w ? 360 - ee : ee, c = Math.cos(k * Math.PI / 180), rx = Math.abs(c) * 38;
      var lit = 'M60 22 A38 38 0 0 1 60 98 A' + rx.toFixed(2) + ' 38 0 0 ' + (c > 0 ? 0 : 1) + ' 60 22 Z';
      x += '<circle cx="60" cy="60" r="46" fill="#fff3d0" opacity=".22" filter="url(#' + id + 'b)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="#3a3354"/><circle cx="60" cy="60" r="38" fill="#fff" opacity=".05"/>';
      x += '<g' + (w ? ' transform="translate(120 0) scale(-1 1)"' : '') + '><path d="' + lit + '" fill="url(#' + id + 'm)"/></g>';
      x += '<g clip-path="url(#' + id + 'c)" opacity=".28"><circle cx="48" cy="48" r="5" fill="#a89c78"/><circle cx="72" cy="66" r="7" fill="#a89c78"/><circle cx="56" cy="76" r="3.5" fill="#a89c78"/><circle cx="76" cy="44" r="3" fill="#a89c78"/></g>';
    } else {
      x += '<circle cx="60" cy="60" r="' + (p === 'sun' ? 52 : 46) + '" fill="' + g[1] + '" opacity="' + (p === 'sun' ? '.5' : '.3') + '" filter="url(#' + id + 'b)"/>';
      if (p === 'saturn') x += '<ellipse cx="60" cy="60" rx="56" ry="15" fill="none" stroke="#c9a96a" stroke-width="7" opacity=".55" transform="rotate(-18 60 60)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="url(#' + id + 'g)"/>';
      if (p === 'jupiter') x += '<g clip-path="url(#' + id + 'c)"><rect x="20" y="40" width="80" height="7" fill="#b9753f" opacity=".5"/><rect x="20" y="56" width="80" height="9" fill="#e9c79b" opacity=".6"/><rect x="20" y="72" width="80" height="6" fill="#a8683a" opacity=".5"/><ellipse cx="74" cy="68" rx="7" ry="4" fill="#c4553a" opacity=".7"/></g>';
      if (p === 'mars') x += '<g clip-path="url(#' + id + 'c)" opacity=".4"><ellipse cx="52" cy="58" rx="12" ry="7" fill="#6e2012"/><circle cx="78" cy="48" r="5" fill="#6e2012"/></g>';
      if (p === 'mercury' || p === 'pluto') x += '<g clip-path="url(#' + id + 'c)" opacity=".3"><circle cx="48" cy="52" r="5" fill="#4a4f57"/><circle cx="72" cy="68" r="6" fill="#4a4f57"/><circle cx="64" cy="42" r="3" fill="#4a4f57"/></g>';
      if (p === 'venus') x += '<g clip-path="url(#' + id + 'c)" opacity=".5"><path d="M24 52 Q60 40 96 54" stroke="#fff" stroke-width="5" fill="none" opacity=".5"/><path d="M24 70 Q60 82 96 68" stroke="#c9824e" stroke-width="5" fill="none" opacity=".5"/></g>';
      if (p === 'neptune') x += '<g clip-path="url(#' + id + 'c)"><path d="M30 56 Q60 48 92 60" stroke="#fff" stroke-width="4" fill="none" opacity=".45"/></g>';
      if (p === 'uranus') x += '<ellipse cx="60" cy="60" rx="9" ry="52" fill="none" stroke="#bff3f6" stroke-width="3" opacity=".6" transform="rotate(20 60 60)"/>';
      if (p === 'saturn') x += '<path d="M6 66 Q60 84 114 54" stroke="#e7c887" stroke-width="7" fill="none" opacity=".75" clip-path="inset(50% 0 0 0)" transform="rotate(-18 60 60)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="url(#' + id + 's)"/>';
    }
    return x + '</svg>';
  }
  function orbEcl(size) {
    var id = 'o' + (++CNT), s = size || 100;
    return '<svg class="nt-orb" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true"><defs><radialGradient id="' + id + '"><stop offset=".62" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".75" stop-color="#ffb347" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#' + id + ')"/><circle cx="60" cy="60" r="31" fill="#120b14"/><circle cx="60" cy="60" r="33" fill="none" stroke="#fff3c4" stroke-width="2" opacity=".8"/></svg>';
  }
  function orbAsp(a, b, kind) {
    return '<span class="nt-pair">' + orb(a, 62) + '<i class="nt-asp">' + ({ conj: '☌', sextile: '⚹', square: '□', trine: '△', opp: '☍' }[kind]) + '</i>' + orb(b, 62) + '</span>';
  }

  /* ---- المحرك ---- */
  function bodies(ms) { return T().bodies(ms); }
  function durOf(p, ms, key) {
    var st = { moon: 3, sun: 12, mercury: 12, venus: 24, mars: 24, jupiter: 72, saturn: 168 }[p], mx = { moon: 40, sun: 70, mercury: 80, venus: 70, mars: 80, jupiter: 150, saturn: 160 }[p];
    if (!st) return null;
    var cur = sgn(bodies(ms)[p].lon + (key || 0));
    var w = T().windowOf(function (t) { return sgn(bodies(t)[p].lon + (key || 0)) === cur; }, ms, st * 36e5, mx);
    return w;
  }
  function elong(ms) { var b = bodies(ms); return wrap(b.moon.lon - b.sun.lon); }
  function nextPhase(ms, target) {
    var t = ms, e0 = wrap(elong(ms) - target), i;
    for (i = 1; i < 130; i++) { var tt = ms + i * 6 * 36e5, e1 = wrap(elong(tt) - target); if (e1 < e0 && e0 - e1 > 100 || (e0 > 300 && e1 < 60)) return tt; e0 = e1; }
    return null;
  }
  function build(at) {
    var ms = Number.isFinite(at) ? at : nowMs(), b = bodies(ms), items = [], e = elong(ms), i;
    ORDER.forEach(function (p) {
      var o = b[p]; if (!o) return; var s = sgn(o.lon), deg = Math.floor(wrap(o.lon) % 30), w = null;
      try { w = durOf(p, ms); } catch (x) { }
      var sub = p === 'moon' ? phaseName(e) : ('عند ' + deg + '° من البرج');
      var line = w ? ('يغادر البرج تقريبًا ' + fdate(w[1] + 36e5)) : (SLOW[p] && !w ? 'عبور بطيء يمتد سنوات' : '');
      if (p === 'moon' && w) line = 'يغادر البرج ' + fdate(w[1] + 36e5);
      items.push({ id: 'w-' + p, kind: SLOW[p] ? 'slow' : 'now', school: 'غربي', p: p, s: s, retro: !!o.retro, e: p === 'moon' ? e : null, title: PN[p] + ' في ' + SG[s], sub: sub, line: o.retro ? ('متراجع ℞ · ' + line) : line, bg: IMG + BG[p] + '.jpg', win: w });
    });
    try {
      T().active(ms).filter(function (a) { return /^tr-ecl-/.test(a.id); }).forEach(function (a) {
        var em = /-(\d+)$/.exec(a.id);
        items.push({ id: 'ecl-' + a.id, kind: 'now', school: 'غربي', p: 'eclipse', s: em ? +em[1] : sgn(b.sun.lon), title: a.title, sub: 'حدث فلكي', line: a.tag, bg: IMG + BG.eclipse + '.jpg', ecl: a });
      });
    } catch (x) { }
    var ay = ayan(ms);
    ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(function (p) {
      var o = b[p]; if (!o) return; var s = sgn(o.lon - ay), w = null;
      try { w = durOf(p, ms, -ay); } catch (x) { }
      items.push({ id: 'v-' + p, kind: 'vedic', school: 'فيدي', p: p, s: s, retro: !!o.retro, e: p === 'moon' ? e : null, title: PN[p] + ' في ' + SG[s], sub: 'الحساب النجمي · غربيًا في ' + SG[sgn(o.lon)], line: w ? ('يغادر البرج النجمي تقريبًا ' + fdate(w[1] + 36e5)) : '', bg: IMG + 'tr-spare-' + VBG[p] + '.jpg', vedic: true, ay: ay });
    });
    ORDER.slice(1).forEach(function (p) { if (b[p] && b[p].retro && p !== 'sun') items.push({ id: 'r-' + p, kind: 'retro', school: 'غربي', p: p, s: sgn(b[p].lon), retro: true, title: PN[p] + ' متراجع', sub: 'في ' + SG[sgn(b[p].lon)], line: 'تراجع ظاهري', bg: IMG + BG[p] + '.jpg' }); });
    var ps = ORDER.slice(1), before = bodies(ms - 300000), after = bodies(ms + 300000);
    function distance(snapshot,p,q) {
      var delta = wrap(snapshot[p].lon - snapshot[q].lon);
      return Math.min(delta,360-delta);
    }
    for (i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
      var A = b[ps[i]], B = b[ps[j]]; if (!A || !B) continue;
      var d = Math.abs(wrap(A.lon - B.lon)); if (d > 180) d = 360 - d;
      for (var k in ASPA) {
        var orbv = Math.abs(d - ASPA[k]);
        if (orbv <= 5) {
          // Read the direction around the selected moment, not the remaining orb tomorrow.
          var startOrb = Math.abs(distance(before,ps[i],ps[j]) - ASPA[k]);
          var endOrb = Math.abs(distance(after,ps[i],ps[j]) - ASPA[k]);
          var app = endOrb < startOrb;
          items.push({ id: 'a-' + ps[i] + '-' + ps[j] + '-' + k, kind: 'aspect', school: 'غربي', p: ps[i], q: ps[j], sA: sgn(A.lon), sB: sgn(B.lon), asp: k, orb: orbv, app: app, title: PN[ps[i]] + ' ' + ASPN[k] + ' ' + PN[ps[j]], sub: orbv.toFixed(1) + ' درجة عن الدقة، ' + (app ? 'يقترب منها' : 'يبتعد عنها'), line: 'زاوية ' + ASPN[k], bg: IMG + 'tr-spare-' + ABG[k] + '.jpg' });
        }
      }
    }
    items.sort(function (x, y) { return (x.kind === 'aspect' && y.kind === 'aspect') ? x.orb - y.orb : 0; });
    var nn = nextPhase(ms, 0), nf = nextPhase(ms, 180);
    items.push({ id: 'ph-cur', kind: 'phase', school: 'غربي', p: 'moon', s: sgn(b.moon.lon), e: e, title: 'القمر الآن: ' + phaseName(e), sub: 'طور القمر', line: 'يضيء ' + Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100) + '٪', bg: IMG + 'tr-spare-' + PBG.cur + '.jpg', ph: 'cur' });
    if (nn) items.push({ id: 'ph-nn', kind: 'phase', school: 'غربي', p: 'sun', s: sgn(bodies(nn).sun.lon), e: 0, title: 'القمر الجديد القادم', sub: 'تقريبًا ' + fdate(nn), line: 'بداية دورة', bg: IMG + 'tr-spare-' + PBG.nnew + '.jpg', ph: 'nnew', at: nn });
    if (nf) items.push({ id: 'ph-nf', kind: 'phase', school: 'غربي', p: 'moon', s: sgn(bodies(nf).moon.lon), e: 180, title: 'البدر القادم', sub: 'تقريبًا ' + fdate(nf), line: 'ذروة الدورة', bg: IMG + 'tr-spare-' + PBG.nfull + '.jpg', ph: 'nfull', at: nf });
    return items;
  }

  /* ---- النصوص ---- */
  function ensure() {
    var jobs = [];
    function inj(src) { return new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = function () { res(); }; s.onerror = function () { res(); }; document.head.appendChild(s); }); }
    if (!window.AqSignReads) { var m = document.querySelector('meta[name="aq-lazy"][content*="sky-sign-reads"]'); jobs.push(inj(m ? m.getAttribute('content') : 'assets/js/sky-sign-reads.js')); }
    if (!window.AqMoonSigns) jobs.push(inj('assets/js/sky-moon-signs.js'));
    if (!window.AqIngress) jobs.push(inj('assets/js/sky-ingress.js'));
    return Promise.all(jobs);
  }
  function signRead(p, s) {
    if (p === 'moon' && window.AqMoonSigns && window.AqMoonSigns[s]) return window.AqMoonSigns[s].t;
    return window.AqSignReads && window.AqSignReads[p] && window.AqSignReads[p][s] || '';
  }
  function closing(p) { return CLOSE[Math.max(0, ORDER.indexOf(p)) % 3]; }
  function text(it, extended, at) {
    var m = [], ms = Number.isFinite(at) ? at : nowMs();
    if (it.ecl) return [it.ecl.lead].concat(it.ecl.more || []);
    if (it.kind === 'aspect') {
      m.push('يلتقي ' + PN[it.p] + ' (' + THEME[it.p] + ') مع ' + PN[it.q] + ' (' + THEME[it.q] + ') بزاوية ' + ASPN[it.asp] + ' الآن، والفرق عن الدقة نحو ' + it.orb.toFixed(1) + ' درجة، وهو ' + (it.app ? 'يقترب منها' : 'يبتعد عنها') + '.');
      m.push('# ما نوع هذه الزاوية'); m.push(ASPT[it.asp]);
      m.push('# ما قد تلاحظه'); m.push('الموضوعان اللذان يجمعهما هذا العبور هما ' + THEME[it.p] + ' من جهة، و' + THEME[it.q] + ' من جهة أخرى. قد تلاحظ أن أمرًا من الأول يلتقي بأمر من الثاني في حياتك اليومية، وأن الطريقة التي يتعاونان بها أو يتجاذبان هي ما تحمله ' + ASPN[it.asp] + '.');
      if (extended && !it.vedic && window.AqAspLib) {
        var order = ['sun', 'moon'].concat(ORDER.slice(2));
        var pair = [it.p, it.q].sort(function (a,b) { return order.indexOf(a) - order.indexOf(b); }).join('|') + '|' + (it.asp === 'sextile' ? 'sext' : it.asp);
        var original = window.AqAspLib.get(pair);
        if (original) {
          (Array.isArray(original.t) ? original.t : []).forEach(function (p) { if (typeof p === 'string' && p.trim()) m.push(p); });
          if (typeof original.q === 'string' && original.q.trim()) m.push(original.q);
        }
      }
      m.push(closing(it.p)); return m;
    }
    if (it.kind === 'phase') {
      var e = it.e;
      if (it.ph === 'cur') { m.push('القمر الآن في طور ' + phaseName(e) + '، ويضيء نحو ' + Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100) + '٪ من قرصه المرئي.'); m.push('# ماذا يعني هذا الطور'); m.push(e < 90 || e > 270 ? 'حين يكون القمر في نصفه المظلم تميل الطاقة إلى الداخل: بدايات صغيرة وبذور وأفكار لم تُقل بعد. قد تلاحظ أنك أكثر ميلًا إلى الهدوء منك إلى الظهور.' : 'حين يكون القمر في نصفه المضيء تميل الطاقة إلى الخارج: يظهر ما بُذر ويطلب أن يُرى ويُحسم. قد تلاحظ أن المشاعر أوضح، وأن الناس أقرب إلى المواجهة منهم إلى الصمت.'); }
      else if (it.ph === 'nnew') { m.push('القمر الجديد القادم تقريبًا يوم ' + fdate(it.at) + '. هو لحظة تلتقي فيها الشمس والقمر في نقطة واحدة، فيبدأ فصل جديد صغير.'); m.push('# ما قد تلاحظه'); m.push('قبل القمر الجديد بيومين يميل الناس إلى الانطفاء والهدوء، وبعده بقليل تعود الرغبة في أن يبدأوا شيئًا. هذا وقت يناسب أن تسأل ماذا أريد أن أزرع، دون أن تلزم نفسك بجواب كبير.'); }
      else { m.push('البدر القادم تقريبًا يوم ' + fdate(it.at) + '. هو لحظة تقف فيها الشمس والقمر على طرفي السماء، فيظهر ما كان مختبئًا.'); m.push('# ما قد تلاحظه'); m.push('حول البدر تشتد المشاعر وتصير الأمور أوضح وأعلى صوتًا، وقد ينام الناس أقل ويتأثر مزاجهم. من الحكمة ألا تتخذ قرارًا نهائيًا في ذروة الانفعال، بل أن تلاحظ ما يظهر وتتركه يهدأ.'); }
      m.push(closing('moon')); return m;
    }
    var p = it.p, s = it.s;
    if (it.kind === 'retro') {
      m.push(PN[p] + ' في برج ' + SG[s] + ' يبدو الآن كأنه يعود إلى الخلف في السماء.');
      m.push('# ما هو التراجع الظاهري'); m.push('التراجع ليس توقفًا حقيقيًا للكوكب، بل تأثير بصري يحدث لأن الأرض تتجاوزه في مدارها. في الرمز الفلكي يُقرأ كوقت للمراجعة والعودة بدل البدء.');
      m.push('# ما قد تلاحظه'); m.push(RETRO[p].replace(/^و/, ''));
      m.push('# ' + 'الموضوع الذي يمسه'); m.push(PN[p] + ' يتعلق بـ' + THEME[p] + '، فهو الموضوع الذي قد تعود إليه في هذه الفترة.');
      if (extended) {
        var position = signRead(p, s);
        if (position) { m.push('# ما قد تلاحظه في برج ' + SG[s]); m.push(position); }
        var originalRetro = window.AqReadings && window.AqReadings.RT && window.AqReadings.RT[p];
        if (typeof originalRetro === 'string' && originalRetro.trim() && !m.includes(originalRetro)) m.push(originalRetro);
      }
      m.push(closing(p)); return m;
    }
    var sr = signRead(p, s), nm = it.vedic ? 'الحساب الفيدي (النجمي) يقيس الأبراج على النجوم الثابتة، فيتأخر الموضع نحو ' + Math.round(it.ay) + ' درجة عن الحساب الغربي. لذلك ' + PN[p] + ' الآن في برج ' + SG[s] + ' في الحساب الفيدي، بينما هو في برج ' + SG[sgn(bodies(ms)[p].lon)] + ' في الحساب الغربي. القراءتان لا تتعارضان، فكل مدرسة تنظر من زاوية.' : null;
    if (nm) m.push(nm);
    m.push(INTRO[p].replace('{s}', SG[s]));
    if (sr) { m.push('# ما قد تلاحظه'); m.push(sr); }
    var o = bodies(ms)[p];
    m.push('# أين ' + PN[p] + ' الآن؟'); m.push('يقع ' + PN[p] + ' عند ' + Math.floor(wrap(o.lon - (it.vedic ? it.ay : 0)) % 30) + ' درجة من برج ' + SG[s] + (it.win ? '، ويغادره تقريبًا ' + fdate(it.win[1] + 36e5) + '.' : '.'));
    if (o.retro && RETRO[p]) { m.push('# تراجع ظاهري'); m.push(RETRO[p]); }
    if (!it.vedic && !o.retro && window.AqIngress && window.AqIngress[p] && it.win) {
      var ni = (s + 1) % 12, tx = window.AqIngress[p][ni]; if (tx) { m.push('# بعد ذلك'); m.push(tx.replace('{d}', fdate(it.win[1] + 36e5))); }
    }
    m.push(closing(p)); return m;
  }

  /* ---- الواجهة ---- */
  var ITEMS = [], HOME = null, PAGE = null, SHEET = null, pushed = 0, ign = 0;
  function cons(sg, pl) {
    if (!window.AqConsFig || !window.AqConstData || sg == null || sg < 0) return '<span class="nt-nocons"></span>';
    return window.AqConsFig(sg, pl || null, '');
  }
  function visual(it, size) {
    var h = '';
    if (it.kind === 'aspect') h = cons(it.sA, it.p) + '<i class="nt-asp">' + ({ conj: '☌', sextile: '⚹', square: '□', trine: '△', opp: '☍' }[it.asp]) + '</i>' + cons(it.sB, it.q);
    else h = cons(it.s, it.p === 'eclipse' ? null : it.p);
    return '<span class="nt-cons' + (it.kind === 'aspect' ? ' nt-two' : '') + '">' + h + '</span>';
  }
  function skyURL(q) {
    q.set('view','transits');
    return '/live-sky/transits/?' + q.toString() + '#sky';
  }
  function pageURL(id, school, at) {
    var q=new URLSearchParams({at:String(Math.round(Number.isFinite(at) ? at : nowMs()))});
    if(id) q.set('t',id);
    if(school) q.set('school',school);
    return skyURL(q);
  }
  var orbitNumber = new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:0});
  function compactTransitPreview(value, limit) {
    var clean=String(value||'').trim().replace(/\s+/g,' ');
    var first=clean.match(/^.*?[.!؟](?=\s|$)/u);
    if(first&&first[0].length<=limit)return first[0];
    if(clean.length<=limit)return clean;
    return clean.slice(0,limit+1).replace(/\s+\S*$/u,'').replace(/[،؛:]+$/u,'')+'…';
  }
  function homeCard(it, school, at) {
    var skyLink=typeof school==='string', href=pageURL(it.id,skyLink?school:undefined,at), isAspect=it.kind==='aspect', isRetro=it.kind==='retro', isPhase=it.kind==='phase';
    var isSkyRetro=skyLink && !Number.isFinite(at) && it.retro && !isAspect && !isPhase && !isRetro;
    var degree=isAspect?ASPA[it.asp]:null;
    var status=isAspect?ASPN[it.asp]:isRetro?'تراجع جارٍ':isSkyRetro?'متراجع ℞':isPhase?'طور القمر':it.p==='moon'?'عبور القمر':it.ecl?'حدث فلكي':it.vedic?'عبور نجمي':'عبور حالي';
    var mode=isAspect?(['square','opp'].includes(it.asp)?'ruby':it.asp==='conj'?'gold':'jade'):
      isRetro||isSkyRetro?'ruby':it.vedic?'plum':it.p==='moon'?'lunar':'gold';
    var facts=isAspect ? [orbitNumber.format(degree)+'°', (it.orb<.01?'أقل من ٠٫٠١°':orbitNumber.format(it.orb)+'°')+' عن الدقة · '+(it.app?'تقترب':'تبتعد')] : [it.sub,it.line];
    var preview=isPhase?'':it.ecl?it.ecl.lead:isAspect?ASPT[it.asp]:isRetro?('في برج '+SG[it.s]+'. '+(RETRO[it.p]||'').replace(/^و/,'')):
      (signRead(it.p,it.s)||(INTRO[it.p]||'').replace('{s}',SG[it.s]));
    var points=isAspect?[[it.sA,it.p],[it.sB,it.q]]:[[it.s,it.p]];
    var art=typeof window.AqHomeTransitArt==='function' && window.AqHomeTransitArt(points,degree,it.p==='moon'&&it.e!=null?phaseName(it.e):'');
    var compact=skyLink&&Number.isFinite(at);
    if(compact)preview=compactTransitPreview(isRetro&&RETRO[it.p]?RETRO[it.p].replace(/^و/,''):preview,116);
    var cta=compact?'تعمّق في القراءة':isAspect?'تعمّق في الزاوية':isRetro?'تعمّق في التراجع':(it.ecl||isPhase)?'تعمّق في القراءة':'تعمّق في العبور';
    var arrow=skyLink && !Number.isFinite(at) ?
      '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M15.5 10h-11m4.5-4.5L4.5 10 9 14.5"/></svg>' : '←';
    var factsMarkup='<span class="nt-ed-facts'+(compact?' nt-ed-brief-facts':'')+'">'+facts.filter(Boolean).map(function(f){return '<span>'+esc(f)+'</span>';}).join('')+'</span>';
    return '<a class="nt-card nt-editorial nt-ed-'+mode+'" href="'+esc(href)+'"'+(skyLink?' aria-haspopup="dialog"':'')+' data-id="'+esc(it.id)+'" data-kind="'+esc(it.kind)+'">'+
      '<span class="nt-ed-heading"><strong>'+esc(it.title)+'</strong><span class="nt-ed-tags"><b>'+esc(status)+'</b><i>'+esc(it.school)+'</i></span></span>'+
      (compact?factsMarkup:'')+'<span class="nt-ed-copy">'+(compact?'':factsMarkup)+
      (preview?'<span class="nt-ed-preview">'+esc(preview)+'</span>':'')+'</span>'+
      '<span class="nt-vis nt-ed-art" aria-hidden="true">'+(art||visual(it))+'</span>'+
      '<span class="nt-ed-cta">'+cta+' <i aria-hidden="true">'+arrow+'</i></span></a>';
  }
  function card(it) {
    var open = '<a class="nt-card" href="' + esc(pageURL(it.id)) + '" data-id="' + esc(it.id) + '" data-kind="' + esc(it.kind) + '"';
    var status = it.kind === 'aspect' ? ASPN[it.asp] : it.kind === 'phase' ? 'طور القمر' : it.kind === 'retro' ? 'تراجع جارٍ' : 'الآن';
    var sub = it.kind !== 'aspect' ? it.sub : (it.orb < .01 ? 'أقل من ٠٫٠١°' : orbitNumber.format(it.orb) + '°') + ' عن الدقة · ' + (it.app ? 'تقترب' : 'تبتعد');
    var line = it.kind === 'aspect' ? 'الزاوية الدقيقة: ' + orbitNumber.format(ASPA[it.asp]) + '°' : it.kind === 'retro' ? 'الحركة الظاهرية إلى الخلف' : it.line;
    var shut = '</a>';
    return open + ' style="--bg:url(' + esc(it.bg) + ')"><span class="nt-sh"></span>' +
      '<span class="nt-tx"><span class="nt-tags"><b>' + esc(status) + '</b><i class="' + (it.school === 'فيدي' ? 'nt-v' : 'nt-w') + '">' + it.school + '</i></span>' +
      '<strong>' + esc(it.title) + '</strong><em>' + esc(sub) + '</em>' + (line ? '<small>' + esc(line) + '</small>' : '') + '<span class="nt-more">عرض المزيد<i>←</i></span></span>' +
      '<span class="nt-vis">' + visual(it) + '</span>' + shut;
  }
  var HOME_SCHOOLS = {
    western:'العبورات والزوايا الفلكية العامة الغربية',
    vedic:'العبورات والزوايا الفلكية العامة الفيدية'
  };
  function homeSchoolItems(items, school) {
    if(school==='vedic')return items.filter(function(it){return it.kind==='vedic';});
    var groups = [['w-moon'],['aspect'],['retro'],['now','slow']];
    return groups.flatMap(function (group,i) {
      return items.filter(function (it) {
        return it.school==='غربي' && (i===0 ? group.includes(it.id) : it.id!=='w-moon' && group.includes(it.kind));
      });
    });
  }
  function generalBoard(items, at, selected) {
    return Object.keys(HOME_SCHOOLS).filter(function(school){return !selected||school===selected;}).map(function(school){
      var group=homeSchoolItems(items,school);
      if(!group.length)return '';
      var headingId='aq-general-school-'+school;
      return '<section class="nt-home-school" data-nt-home-school="'+school+'" aria-labelledby="'+headingId+'">'+
        '<header class="aq-general-school-head"><h2 id="'+headingId+'">'+HOME_SCHOOLS[school]+'</h2>'+
        '<a class="aq-general-school-all" href="'+esc(selected !== undefined && parsedDate(new URLSearchParams(location.search))!=null ? pageURL(null,school,at) : skyURL(new URLSearchParams({school:school})))+'" aria-label="عرض كل '+HOME_SCHOOLS[school]+' في صفحة السماء">عرض الكل</a></header>'+
        '<div class="nt-track" tabindex="0" role="group" aria-label="بطاقات العبورات">'+
        group.map(function(it){return homeCard(it,school,at);}).join('')+'</div></section>';
    }).join('');
  }
  function renderHome(items, at) { HOME.innerHTML=generalBoard(items,at); }
  function pushH() { try { history.pushState({ nt: 1 }, ''); pushed++; } catch (e) { } }
  function closeTop() {
    if (SHEET) { var s = SHEET; SHEET = null; s.classList.add('nt-out'); setTimeout(function () { s.remove(); }, 220); }
    else if (PAGE) { var p = PAGE; PAGE = null; p.classList.add('nt-out'); setTimeout(function () { p.remove(); document.documentElement.classList.remove('nt-lock'); }, 220); }
  }
  function closeBtn() { if (pushed > 0) { ign++; pushed--; try { history.back(); } catch (e) { ign--; } } closeTop(); }
  window.addEventListener('popstate', function () { if (ign > 0) { ign--; return; } if (SHEET || PAGE) { pushed = Math.max(0, pushed - 1); closeTop(); } });
  var SEC = [['now', 'العبورات التي تحدث الآن'], ['slow', 'العبورات البطيئة'], ['vedic', 'العبورات الفيدية (النجمية)'], ['retro', 'التراجعات'], ['aspect', 'الزوايا بين الكواكب'], ['phase', 'أطوار القمر']];
  var FIL = 'all';
  function pageBody() {
    var h = '';
    SEC.forEach(function (sc) {
      var l = ITEMS.filter(function (i) { return i.kind === sc[0] && (FIL === 'all' || i.school === FIL); });
      if (!l.length) return;
      if (sc[0] === 'aspect') {
        var T2 = { conj: 'الاقترانات', trine: 'التثليثات', sextile: 'التسديسات', square: 'التربيعات', opp: 'المقابلات' };
        h += '<h3 class="nt-sec">' + sc[1] + '</h3>';
        ['conj', 'trine', 'sextile', 'square', 'opp'].forEach(function (k) { var ll = l.filter(function (i) { return i.asp === k; }); if (ll.length) h += '<h4 class="nt-sub">' + T2[k] + '</h4><div class="nt-list">' + ll.map(card).join('') + '</div>'; });
      } else h += '<h3 class="nt-sec">' + sc[1] + '</h3><div class="nt-list">' + l.map(card).join('') + '</div>';
    });
    if (!h) h = '<p class="nt-empty">لا شيء في هذا القسم الآن.</p>';
    return h;
  }
  function openPage() {
    if (PAGE) return; var el = document.createElement('div'); el.id = 'nowtr-page'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="nt-pg"><div class="nt-bar"><button type="button" class="nt-x" data-close aria-label="رجوع"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><h2>العبورات الآن</h2></div><div class="nt-chips"><button type="button" data-f="all" class="on">الكل</button><button type="button" data-f="غربي">غربي</button><button type="button" data-f="فيدي">فيدي</button></div><div class="nt-body"></div></div>';
    document.body.appendChild(el); PAGE = el; document.documentElement.classList.add('nt-lock'); pushH();
    var body = el.querySelector('.nt-body'); FIL = 'all'; body.innerHTML = pageBody();
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) return closeBtn();
      var f = e.target.closest('[data-f]'); if (f) { FIL = f.dataset.f; [].forEach.call(el.querySelectorAll('[data-f]'), function (b) { b.classList.toggle('on', b === f); }); body.innerHTML = pageBody(); return; }
      var c = e.target.closest('.nt-card'); if (c) { cardTap(e, c); return; }
    });
  }
  /* عداد المدة: بداية ونهاية ومتبقٍ، محسوب من المحرك */
  var STEP = { moon: [36e5, 100], sun: [432e5, 100], mercury: [432e5, 200], venus: [864e5, 300], mars: [864e5, 300], jupiter: [1728e5, 400], saturn: [2592e5, 500], uranus: [432e6, 800], neptune: [864e6, 800], pluto: [1296e6, 800] };
  var RSTEP = { mercury: [432e5, 120], venus: [864e5, 80], mars: [1728e5, 80], jupiter: [2592e5, 80], saturn: [2592e5, 80], uranus: [432e6, 80], neptune: [432e6, 80], pluto: [432e6, 80] };
  function edge(pred, ms, dir, step, max) {
    var t = ms, i = 0;
    while (i < max && pred(t + dir * step)) { t += dir * step; i++; }
    if (i >= max) return { t: t, open: true };
    var lo = t, hi = t + dir * step;
    while (Math.abs(hi - lo) > 30000) { var mid = (lo + hi) / 2; if (pred(mid)) lo = mid; else hi = mid; }
    return { t: Math.round((lo + hi) / 2), open: false };
  }
  function win(pred, ms, st, mx) { var a = edge(pred, ms, -1, st, mx), b = edge(pred, ms, 1, st, mx); return { s: a.t, e: b.t, so: a.open, eo: b.open }; }
  function sd(x) { x = wrap(x + 180) - 180; return x; }
  function aspDiff(t, a, b, k) { var B = bodies(t); return sd(B[a].lon - B[b].lon - k); }
  function exacts(a, b, ang, s, e, st) {
    var out = [], tgt = ang === 0 || ang === 180 ? [ang] : [ang, -ang], n = Math.min(4000, Math.ceil((e - s) / st));
    tgt.forEach(function (k) {
      var pt = s, pv = aspDiff(pt, a, b, k);
      for (var i = 1; i <= n + 1; i++) {
        var tt = Math.min(e, s + i * st), v = aspDiff(tt, a, b, k);
        if (Math.abs(pv) < 90 && Math.abs(v) < 90 && ((pv <= 0 && v > 0) || (pv >= 0 && v < 0))) {
          var lo = pt, hi = tt, fl = aspDiff(lo, a, b, k);
          while (hi - lo > 30000) { var m = (lo + hi) / 2, fm = aspDiff(m, a, b, k); if ((fl <= 0) === (fm <= 0)) { lo = m; fl = fm; } else hi = m; }
          out.push(Math.round((lo + hi) / 2));
        }
        pt = tt; pv = v; if (tt >= e) break;
      }
    });
    return out.sort(function (x, y) { return x - y; });
  }
  function cg(target, t) { return sd(elong(t) - target); }
  function cross(target, ms, dir) {
    var st = 6 * 36e5, a = ms, ga = cg(target, a), i, b, gb;
    for (i = 0; i < 140; i++) {
      b = a + dir * st; gb = cg(target, b);
      var lo = dir > 0 ? a : b, hi = dir > 0 ? b : a, glo = dir > 0 ? ga : gb, ghi = dir > 0 ? gb : ga;
      if (glo < 0 && ghi >= 0 && ghi < 90 && glo > -90) {
        while (hi - lo > 30000) { var m = (lo + hi) / 2; if (cg(target, m) < 0) lo = m; else hi = m; }
        return Math.round((lo + hi) / 2);
      }
      a = b; ga = gb;
    }
    return null;
  }
  function crossPrev(target, ms) { return cross(target, ms, -1); }
  function crossNext(target, ms) { return cross(target, ms, 1); }
  function meters(it) {
    var ms = nowMs(), out = [], p = it.p, st;
    function retroM(pl) {
      var r = RSTEP[pl]; if (!r || !bodies(ms)[pl].retro) return;
      var w = win(function (t) { return bodies(t)[pl].retro; }, ms, r[0], r[1]);
      out.push({ lab: PN[pl] + ' متراجع ظاهريًا', a: 'بدأ التراجع', b: 'يعود مباشرًا', w: w });
    }
    if (it.id.charAt(0) === 'w' || it.id.charAt(0) === 'v') {
      st = STEP[p]; var key = it.vedic ? 1 : 0;
      var cur = it.s, f = function (t) { return sgn(bodies(t)[p].lon - (key ? ayan(t) : 0)) === cur; };
      var w = win(f, ms, st[0], st[1]);
      out.push({ lab: 'مدة بقاء ' + PN[p] + ' في برج ' + SG[cur] + (key ? ' (النجمي)' : ''), a: 'دخل البرج', b: 'يغادر البرج', w: w });
      retroM(p);
    } else if (it.id.charAt(0) === 'r') {
      retroM(p);
    } else if (it.kind === 'aspect') {
      var q = it.q, A = ASPA[it.asp], sa = STEP[p][0], sb = STEP[q][0], s2 = Math.min(sa, sb);
      if (s2 > 864e5 * 1.5) s2 = Math.max(432e5, s2 / 2);
      var mx = 2400, g = function (t) { var B = bodies(t), d = Math.abs(wrap(B[p].lon - B[q].lon)); if (d > 180) d = 360 - d; return Math.abs(d - A) <= 5; };
      var w2 = win(g, ms, s2, mx);
      var ex = exacts(p, q, A, w2.s, w2.e, s2);
      out.push({ lab: PN[p] + ' ' + ASPN[it.asp] + ' ' + PN[q] + ' (ضمن ٥ درجات)', a: 'دخلت المدار', b: 'تخرج من المدار', w: w2, ex: ex });
    } else if (it.kind === 'phase') {
      if (it.ph === 'cur') {
        var nm = phaseName(elong(ms));
        var w3 = win(function (t) { return phaseName(elong(t)) === nm; }, ms, 3 * 36e5, 200);
        out.push({ lab: 'مدة طور ' + nm, a: 'بدأ الطور', b: 'ينتهي الطور', w: w3 });
      } else {
        var tg = it.ph === 'nnew' ? 0 : 180, nx = crossNext(tg, ms), pv = crossPrev(tg === 0 ? 180 : 0, ms);
        if (nx && pv) out.push({ lab: it.ph === 'nnew' ? 'من البدر الأخير إلى القمر الجديد' : 'من القمر الجديد الأخير إلى البدر', a: it.ph === 'nnew' ? 'آخر بدر' : 'آخر قمر جديد', b: it.ph === 'nnew' ? 'القمر الجديد' : 'البدر', w: { s: pv, e: nx }, ex: [] , endExact: true });
      }
    } else if (it.ecl) {
      var off = /solar/.test(it.ecl.id) ? 0 : 180, A2 = window.Astronomy, pk = null;
      try { var ee = off === 0 ? A2.SearchGlobalSolarEclipse(new Date(ms - 6 * 864e5)) : A2.SearchLunarEclipse(new Date(ms - 6 * 864e5)); pk = ee.peak.date.getTime(); } catch (x) { }
      var w4 = win(function (t) { return T().eclAt ? T().eclAt(t, off) : false; }, ms, 36e5, 120);
      out.push({ lab: it.title + ': نافذة التأثير', a: 'تبدأ النافذة', b: 'تنتهي النافذة', w: w4, ex: pk ? [pk] : [], exLab: off === 0 ? 'ذروة الكسوف' : 'ذروة الخسوف' });
    }
    return out;
  }
  var UN = { h: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'], d: ['يوم', 'يومان', 'أيام', 'يومًا'], m: ['شهر', 'شهران', 'أشهر', 'شهرًا'], y: ['سنة', 'سنتان', 'سنوات', 'سنة'], n: ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'] };
  function plu(n, u) { var w = UN[u]; return n === 1 ? w[0] : n === 2 ? w[1] : (n.toLocaleString('ar-EG') + ' ' + (n <= 10 ? w[2] : w[3])); }
  function fdur(ms) {
    var m = Math.max(0, ms) / 6e4, h = m / 60, d = h / 24;
    if (m < 60) return plu(Math.max(1, Math.round(m)), 'n');
    if (h < 48) return plu(Math.round(h), 'h');
    if (d < 60) return plu(Math.round(d), 'd');
    if (d < 730) { var mo = Math.round(d / 30.44); return plu(mo, 'm'); }
    var y = Math.floor(d / 365.25), r = Math.round((d - y * 365.25) / 30.44); if (r === 12) { y++; r = 0; }
    return plu(y, 'y') + (r ? ' و' + plu(r, 'm') : '');
  }
  function fwhen(ms, tm) {
    var d = new Date(ms), zone = pickedSkyMoment()?.zone, o = {timeZone:zone, day: 'numeric', month: 'long' }; if (Math.abs(ms - nowMs()) > 270 * 864e5 || d.getFullYear() !== new Date(nowMs()).getFullYear()) o.year = 'numeric';
    var s = d.toLocaleDateString('ar-EG', o); if (tm) s += '، ' + d.toLocaleTimeString('ar-EG', {timeZone:zone, hour: 'numeric', minute: '2-digit' });
    return s;
  }
  function meterHTML(l) {
    var now = nowMs(), w = l.w, len = (w.e - w.s), tm = len < 6 * 864e5, pc = Math.max(0, Math.min(100, (now - w.s) / len * 100));
    var A = w.so ? 'قبل أكثر من ' + fdur(now - w.s) : fwhen(w.s, tm), B = w.eo ? 'بعد أكثر من ' + fdur(w.e - now) : fwhen(w.e, tm || l.endExact);
    var tot = (w.so || w.eo) ? (w.so && w.eo ? 'مدة تفوق ' + fdur(len) : 'مدة تفوق ' + fdur(len)) : 'المدة الكلية ' + fdur(len);
    var mid = now < w.e ? 'مضى ' + fdur(now - w.s) + ' · باقي ' + fdur(w.e - now) : 'انتهى';
    var h = '<div class="nt-m"><div class="nt-ml">' + esc(l.lab) + '</div><div class="nt-bar"><i style="width:' + pc.toFixed(1) + '%"></i><b style="right:' + pc.toFixed(1) + '%"></b></div>' +
      '<div class="nt-me"><div><small>' + esc(l.a) + '</small><strong>' + esc(A) + '</strong></div><div class="nt-mc"><strong>' + esc(mid) + '</strong><small>' + esc(tot) + '</small></div><div><small>' + esc(l.b) + '</small><strong>' + esc(B) + '</strong></div></div>';
    if (l.ex && l.ex.length) h += '<div class="nt-mx"><small>' + esc(l.exLab || 'لحظة الدقة التامة') + '</small>' + (l.ex.length > 6 ? l.ex.filter(function (x) { return x >= now - 40 * 864e5; }).slice(0, 6) : l.ex).map(function (x) { return '<span' + (x < now ? ' class="past"' : '') + '>' + esc(fwhen(x, true)) + '</span>'; }).join('') + '</div>';
    return h + '</div>';
  }

  /* كل كارت عبور يفتح صفحته المستقلة /transits/<planet>-in-<sign>/ (١٢٠ صفحة موجودة) */
  var SGS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  function trURL(it) {
    if (!it || it.vedic || it.ecl || it.kind === 'aspect' || it.kind === 'phase' || it.kind === 'retro') return null;
    if (!PN[it.p] || it.s == null || it.s < 0 || it.s > 11) return null;
    return '/transits/' + it.p + '-in-' + SGS[it.s] + '/';
  }
  /* الكارت رابط حقيقي للصفحة (للبحث، وللفتح في تبويب جديد، وللضغط المطوّل)،
     لكن اللمس العادي يفتح الورقة داخل نفس الصفحة فورًا بنفس الستايل، بلا تحميل صفحة. */
  function cardTap(e, c) {
    if (!c || !c.dataset.id) return false;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button != null && e.button !== 0)) return false;
    e.preventDefault();
    openSheet(c.dataset.id);
    return true;
  }
  function openSheet(id) {
    var it = ITEMS.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    if (SHEET) { SHEET.remove(); SHEET = null; } else pushH();
    var el = document.createElement('div'); el.id = 'nowtr-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.style.setProperty('--bg', 'url(' + it.bg + ')');
    var pool = PAGE ? ITEMS : ITEMS.filter(function (i) { return i.kind === 'now' || i.kind === 'slow'; });
    var ix = pool.indexOf(it), nx = pool[(ix + 1) % pool.length];
    el.innerHTML = '<div class="nt-bg"></div><div class="nt-sin"><button type="button" class="nt-x nt-x2" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="nt-top"><div class="nt-big">' + visual(it) + '</div><span class="nt-tg">' + it.school + (it.kind === 'aspect' ? ' · زاوية' : it.kind === 'phase' ? ' · طور القمر' : it.kind === 'retro' ? ' · تراجع' : '') + '</span><div class="nt-orn"><i></i><b>✦</b><i></i></div><h1>' + esc(it.title) + '</h1><p class="nt-ss">' + esc(it.sub) + '</p></div>' +
      '<div class="nt-mtr"></div><div class="nt-pan"><div class="nt-txt"><p class="nt-wait">جارٍ تحميل النص…</p></div></div>' +
      '<div class="nt-foot"><button type="button" data-close class="nt-b1">إغلاق</button><button type="button" class="nt-b2" data-next="' + esc(nx.id) + '">' + esc(nx.title) + '<i>←</i></button></div></div>';
    document.body.appendChild(el); SHEET = el;
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) return closeBtn();
      var n = e.target.closest('[data-next]'); if (n) { openSheet(n.dataset.next); var si = document.querySelector('#nowtr-sheet .nt-sin'); if (si) si.scrollTop = 0; }
    });
    setTimeout(function () { try { var mb = el.querySelector('.nt-mtr'); if (!mb) return; var L = meters(it); mb.innerHTML = L.map(meterHTML).join(''); if (!L.length) mb.remove(); } catch (x) { var m2 = el.querySelector('.nt-mtr'); if (m2) m2.remove(); } }, 30);
    ensure().then(function () {
      var t = el.querySelector('.nt-txt'); if (!t) return;
      var m = text(it), h = '';
      m.forEach(function (x, i) { h += x.charAt(0) === '#' ? '<h4>' + esc(x.slice(2)) + '</h4>' : '<p' + (i === 0 ? ' class="nt-lead"' : '') + '>' + esc(x) + '</p>'; });
      t.innerHTML = h;
    });
  }
  function mount() {
    var rootHome=/^\/(?:index\.html)?$/.test(location.pathname);
    // General readings now belong to Sky; the Home sign forecast stays in place.
    if(rootHome)return true;
    var forecast=rootHome?document.querySelector('#home #dfx'):null;
    var ts=forecast||document.getElementById('dfx-tr');
    if (!ts || !window.Astro || !T() || document.getElementById('nowtr')) return false;
    var at=Date.now(), items=[];
    HOME = document.createElement('section'); HOME.id = 'nowtr'; HOME.setAttribute('aria-label','العبورات الفلكية العامة');
    if(forecast)forecast.after(HOME);
    else ts.parentNode.insertBefore(HOME,ts);
    function finish(value){items=value;HOME.removeAttribute('aria-busy');renderHome(items,at);}
    function fallback(){
      try{finish(build(at));}catch(e){HOME.removeAttribute('aria-busy');HOME.innerHTML='<a href="/live-sky/transits/">عرض العبورات والزوايا الفلكية</a>';}
    }
    // Compute the same transit list outside the UI thread, not during the initial page render.
    if(rootHome&&document.documentElement.hasAttribute('data-aq-home-stable')&&window.Worker){
      HOME.setAttribute('aria-busy','true');
      HOME.innerHTML=Object.keys(HOME_SCHOOLS).map(function(school){return '<section class="nt-home-school"><header class="aq-general-school-head"><h2>'+HOME_SCHOOLS[school]+'</h2><a class="aq-general-school-all" href="/live-sky/transits/?school='+school+'">عرض الكل</a></header><div class="nt-track"><div class="nt-card nt-editorial" role="status" style="display:grid!important;place-items:center;min-height:272px!important;background:#fffdf8!important;color:#632239!important">جارٍ تحميل العبورات…</div></div></section>';}).join('');
      var started=false, observer=null;
      function start(){
        if(started)return;started=true;if(observer)observer.disconnect();
        if(window.AqHomeDemand)window.AqHomeDemand.release('signs');
        at=Date.now();
        try{
          var worker=new Worker('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive'),finished=false;
          var timeout=setTimeout(function(){settle(null);},25000);
          function settle(value){if(finished)return;finished=true;clearTimeout(timeout);worker.terminate();if(Array.isArray(value))finish(value);else setTimeout(fallback,0);}
          worker.onmessage=function(e){settle(e.data.result);};worker.onerror=function(){settle(null);};
          worker.postMessage({id:1,type:'list',stamp:at});
        }catch(e){setTimeout(fallback,0);}
      }
      if(window.IntersectionObserver){observer=new IntersectionObserver(function(entries){if(entries.some(function(e){return e.isIntersecting;}))start();},{rootMargin:'500px 0px'});observer.observe(HOME);}
      else start();
    }else{fallback();}
    HOME.addEventListener('click', function (e) {
      var link=e.target.closest('a.nt-card[data-id]');
      if(!link||!HOME.contains(link)||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!window.AqOpenHomeForecastSheet)return;
      var section=link.closest('[data-nt-home-school]');
      if(!section)return;
      var pool=homeSchoolItems(items,section.dataset.ntHomeSchool);
      var index=pool.findIndex(function(it){return it.id===link.dataset.id;});
      if(index<0||!Number.isFinite(at))return;
      function makeTransitReading(i){
        var it=pool[i], next=(i+1)%pool.length;
        var model={event:true,kicker:'عقيق أسترو · العبورات الفلكية العامة',title:it.title,
          label:new Intl.DateTimeFormat('ar-EG',{dateStyle:'long'}).format(new Date(at))+' · '+it.school,
          load:function(){
            var ready=window.AqHomeDemand?window.AqHomeDemand.release('signs'):Promise.resolve();
            return ready.then(ensure).then(function(){
              var lines=text(it,false,at).filter(function(line){return line&&line.trim();});
              return {lead:lines.shift(),more:lines};
            });
          }};
        if(pool.length>1){
          model.nextTitle=pool[next].title;
          model.next=function(){return makeTransitReading(next);};
        }
        return model;
      }
      if(window.AqOpenHomeForecastSheet(link,makeTransitReading(index)))e.preventDefault();
    });
    return true;
  }

  /* General sky transits: the original cards, meters and full readings, shown inside Sky. */
  function oneCard(it, school) {
    var href = pageURL(it.id,school);
    return '<a class="nt-card" href="' + esc(href) + '" style="--bg:url(' + esc(it.bg) + ')"><span class="nt-sh"></span>' +
      '<span class="nt-tx"><span class="nt-tags"><b>' + (it.kind === 'aspect' ? 'زاوية' : it.kind === 'phase' ? 'طور' : it.kind === 'retro' ? 'تراجع' : 'الآن') + '</b><i class="' + (it.school === 'فيدي' ? 'nt-v' : 'nt-w') + '">' + it.school + '</i></span>' +
      '<strong>' + esc(it.title) + '</strong><em>' + esc(it.sub) + '</em>' + (it.line ? '<small>' + esc(it.line) + '</small>' : '') +
      '<span class="nt-more">عرض المزيد<i>←</i></span></span>' +
      '<span class="nt-vis">' + visual(it) + '</span></a>';
  }
  function renderAll(root, skySchool) {
    var school = ''; try { school = (new URLSearchParams(location.search)).get('school') || ''; } catch (e) { }
    var embedded = root.hasAttribute('data-sky-transits');
    if (embedded && skySchool) school = skySchool;
    if (school !== 'western' && school !== 'vedic') school = '';
    var visible = ITEMS.filter(function (i) { return !school || i.school === (school === 'western' ? 'غربي' : 'فيدي'); });
    var slow = embedded?visible.filter(function(i){return i.kind==='slow'||(i.kind==='vedic'&&SLOW[i.p]);}):[];
    var now = visible.filter(function (i) {
      return slow.indexOf(i)<0&&(i.kind === 'now' || i.kind === 'slow' || (embedded && i.kind === 'vedic'));
    });
    var rest = visible.filter(function (i) { return now.indexOf(i)<0&&slow.indexOf(i)<0; });
    var schoolURL = function (s) {
      if(embedded && parsedDate(new URLSearchParams(location.search))==null) return skyURL(new URLSearchParams({school:s}));
      return pageURL(null,s);
    };
    var showCard = function (it) { return embedded?homeCard(it,school):oneCard(it,school); };
    var cardList = function (label) {
      return embedded?'<div class="nt-track nt-sky-editorial-track nt-sky-complete-list" role="region" aria-label="'+esc(label)+'">':'<div class="nt-list">';
    };
    var schools = [['','الكل'],['western','الغربي'],['vedic','الفيدي']];
    var readingMoment=new Date(nowMs());
    var dateHeading = readingMoment.toLocaleDateString('ar-EG', {day:'numeric',month:'long',year:'numeric'});
    var today = readingMoment.toDateString() === new Date().toDateString();
    var h = '<div class="nt-pg">';
    if (embedded) {
      var heading=school==='vedic'?'العبورات الفلكية الفيدية':school==='western'?'العبورات الفلكية الغربية':'العبورات والزوايا الفلكية العامة';
      var intro=!school?'تابع العبورات والزوايا الفلكية العامة في النظامين الغربي والفيدي، وفق التاريخ المختار.':school==='vedic'
        ? 'تابع مواقع الكواكب وانتقالاتها في الأبراج النجمية حسب الحساب الفيدي. قد يختلف موضع الكوكب عن القراءة الغربية لأن مرجع الحساب مختلف.'
        : 'تعرّف إلى مواقع الكواكب في الأبراج الاستوائية، وتابع انتقالاتها والزوايا بينها والكواكب المتراجعة في التاريخ المختار.';
      var moment = pickedSkyMoment(), zone = moment?.zone;
      var isLive=parsedDate(new URLSearchParams(location.search))==null && (!moment || moment.live);
      var dayParts = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(readingMoment);
      var dateValues = Object.fromEntries(dayParts.map(function (x) { return [x.type,x.value]; }));
      var iso=[dateValues.year,dateValues.month,dateValues.day].join('-');
      var dateLabel=readingMoment.toLocaleDateString('ar-EG-u-ca-gregory-nu-latn',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'});
      h += '<header class="nt-sky-glass"><div class="nt-sky-date">'+
        (isLive ? '<span class="nt-sky-date-mode">تُحدَّث العبورات تلقائيًا</span>' : '')+
        '<span class="nt-sky-date-stamp"><b>تاريخ القراءة</b><time datetime="'+esc(iso)+'">'+esc(dateLabel)+'</time></span>'+
        (isLive ? '' : '<a class="nt-transits-now" href="' + esc(skyURL(new URLSearchParams({school:school}))) + '"><span>عرض عبورات الآن</span></a>') +
        '</div><h2>'+esc(heading)+'</h2><p class="nt-sky-intro">'+esc(intro)+'</p><p class="nt-general-reading-note"><strong>التأثير العام</strong><span>هذه قراءة عامة للعبورات الفلكية، وليست مخصّصة لبرج معيّن.</span></p><p class="nt-sky-school-hint" id="nt-sky-school-hint">اختر كيف تقرأ السماء: بالنظام الغربي أو الفيدي.</p><button type="button" class="nt-sky-school-jump" aria-controls="nt-sky-school-options" aria-label="الانتقال إلى اختيار النظام"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 7 6 6 6-6m-12 6 6 6 6-6"/></svg></button></header>';
    }
    h += '<nav class="nt-chips" aria-label="اختيار نظام العبور"'+(embedded?' id="nt-sky-school-options" aria-describedby="nt-sky-school-hint"':'')+'>' + schools.map(function (entry) {
      return '<a href="' + esc(schoolURL(entry[0])) + '"' + (school === entry[0] ? ' class="on" aria-current="page"' : '') + '>' + entry[1] + '</a>';
    }).join('') + '</nav><div class="nt-body">';
    if (embedded) {
      h += '<div class="nt-general-board">'+generalBoard(ITEMS,nowMs(),school)+'</div>';
      var boardIds=new Set(homeSchoolItems(ITEMS,'western').concat(homeSchoolItems(ITEMS,'vedic')).map(function(it){return it.id;}));
      var extra=visible.filter(function(it){return !boardIds.has(it.id);});
      if(extra.length)h += '<section class="nt-home-school"><header class="aq-general-school-head"><h2>بقية العبورات</h2></header><div class="nt-track" tabindex="0" role="group" aria-label="بقية العبورات">'+extra.map(function(it){return homeCard(it,it.school==='فيدي'?'vedic':'western',nowMs());}).join('')+'</div></section>';
    } else {
    var listTitle = embedded && school === 'vedic' ? 'العبورات الفيدية' : (today ? 'العبورات الجارية' : 'العبورات في ' + dateHeading);
    if (now.length) h += '<h2 class="nt-sec">' + esc(listTitle) + '</h2>' + cardList(listTitle) + now.map(showCard).join('') + '</div>';
    if (slow.length) h += '<h2 class="nt-sec">العبورات البطيئة</h2>' + cardList('العبورات البطيئة') + slow.map(showCard).join('') + '</div>';
    if (rest.length) h += '<h2 class="nt-sec">بقية العبورات</h2>' + cardList('بقية العبورات') + rest.map(showCard).join('') + '</div>';
    }
    if (!visible.length) h += '<p class="nt-empty">لا توجد عبورات لهذا الاختيار.</p>';
    h += '</div></div>';
    root.innerHTML = h;
    if (embedded) {
      var jump = root.querySelector('.nt-sky-school-jump');
      var options = root.querySelector('#nt-sky-school-options');
      if (jump && options) jump.addEventListener('click', function () {
        var active = options.querySelector('[aria-current="page"]') || options.querySelector('a');
        if (active) active.focus({preventScroll:true});
        options.scrollIntoView({block:'center', behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
    }
    if (window.AqUpGlyphs) window.AqUpGlyphs();
  }
  var refreshSkyTransitText = null;
  ['aq:sky-texts', 'aq:sky-aspects-ready'].forEach(function (name) {
    document.addEventListener(name, function () { if (refreshSkyTransitText) refreshSkyTransitText(); });
  });
  function renderOne(root, it) {
    var embedded = root.hasAttribute('data-sky-transits');
    if (!embedded) {
      document.title = it.title + ' | عقيق أسترو';
      var oldHeading=document.querySelector('.nt-h1'); if(oldHeading) oldHeading.hidden=true;
    }
    var school = new URLSearchParams(location.search).get('school');
    school = embedded ? (it.school === 'فيدي' ? 'vedic' : 'western') : (school === 'western' || school === 'vedic' ? school : '');
    var backLabel = embedded ? (school === 'vedic' ? 'العبورات الفيدية' : 'العبورات الغربية') : 'كل العبورات';
    var filtered = school ? ITEMS.filter(function (item) { return item.school === (school === 'western' ? 'غربي' : 'فيدي'); }) : ITEMS;
    var pool = filtered.indexOf(it) < 0 ? ITEMS : filtered;
    var idx=pool.indexOf(it), next=pool.length>1 ? pool[(idx+1)%pool.length] : null;
    var tag = embedded ? 'h3' : 'h1';
    root.innerHTML = '<div class="nt-bg" style="--bg:url(' + esc(it.bg) + ')"></div><div class="nt-sin">' +
      '<div class="nt-backbar"><a class="nt-back" href="' + esc(pageURL(null,school)) + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>' + backLabel + '</span></a></div>' +
      '<article class="nt-one">' +
      '<div class="nt-top"><div class="nt-big">' + visual(it) + '</div><span class="nt-tg">' + it.school + (it.kind === 'aspect' ? ' · زاوية' : it.kind === 'phase' ? ' · طور القمر' : it.kind === 'retro' ? ' · تراجع' : '') + '</span>' +
      '<div class="nt-orn" aria-hidden="true"><i></i><i></i></div><' + tag + ' class="nt-reading-title" tabindex="-1">' + esc(it.title) + '</' + tag + '><p class="nt-ss">' + esc(it.sub) + '</p></div>' +
      '<div class="nt-mtr"></div><div class="nt-pan"><div class="nt-txt"><p class="nt-wait">جارٍ تحميل النص…</p></div></div>' +
      '<div class="nt-foot"><a class="nt-b1" href="' + esc(pageURL(null,school)) + '">' + backLabel + '</a>' + (next ? '<a class="nt-b2" href="' + esc(pageURL(next.id,school)) + '">التالي: ' + esc(next.title) + '<i>←</i></a>' : '') + '</div></article></div>';
    if (window.AqUpGlyphs) window.AqUpGlyphs();
    var mb = root.querySelector('.nt-mtr');
    try { var L = meters(it); if (mb) { mb.innerHTML = L.map(meterHTML).join(''); if (!L.length) mb.remove(); } } catch (e) { if (mb) mb.remove(); }
    var readingBody = root.querySelector('.nt-txt'), lastText = null;
    function paintText() {
      if (!readingBody || !root.contains(readingBody)) return;
      var m = text(it, embedded), o = '';
      m.forEach(function (x, i) { o += x.charAt(0) === '#' ? '<h4>' + esc(x.slice(2)) + '</h4>' : '<p' + (i === 0 ? ' class="nt-lead"' : '') + '>' + esc(x) + '</p>'; });
      if (o !== lastText) {
        lastText = o;
        readingBody.innerHTML = o || '<p class="nt-empty">لا يوجد نص لهذا العبور.</p>';
      }
    }
    if (embedded) refreshSkyTransitText = paintText;
    ensure().then(paintText);
  }
  function parsedDate(query) {
    var raw=query.get('at') || '', ms=/^-?\d{1,13}$/.test(raw) ? Number(raw) : NaN;
    return ms>=Date.UTC(1900,0,1) && ms<Date.UTC(2101,0,1) ? ms : null;
  }

  var SKY_REFRESH_MS=5*60*1000;
  function pickedSkyMoment() {
    return document.body.classList.contains('aq-live-sky-tabs') && window.AqeeqSkyMoonMoment?.();
  }
  function skyRefreshStamp() {
    var moment = pickedSkyMoment();
    return Number.isFinite(moment?.utcMs) ? moment.utcMs : Math.floor(Date.now()/SKY_REFRESH_MS)*SKY_REFRESH_MS;
  }
  function transitSheetGlyph(key) {
    var paths = window.AqeeqGL || {};
    var shape = paths[key] || 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5';
    return '<span class="aq-tr-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + esc(shape) + '"/></svg></span>';
  }
  var nativeTransitAssets;
  function prepareSkyTransitReading(it) {
    nativeTransitAssets = nativeTransitAssets || ensure();
    var jobs = [nativeTransitAssets];
    if (it.kind === 'retro' && window.AqSkyTexts?.load) jobs.push(window.AqSkyTexts.load());
    if (it.kind === 'aspect' && !it.vedic && window.AqAspLib?.prepareReading) {
      var order = ['sun','moon'].concat(ORDER.slice(2));
      var pair = [it.p,it.q].sort(function (a,b) { return order.indexOf(a)-order.indexOf(b); }).join('|') + '|' + (it.asp === 'sextile' ? 'sext' : it.asp);
      window.AqAspLib.get(pair, true, true);
      jobs.push(window.AqAspLib.prepareReading(pair));
    }
    return Promise.allSettled(jobs);
  }
  function renderNativeTransitSheet(dialog, it, school) {
    var pool = ITEMS.filter(function (item) { return item.school === it.school; });
    var next = pool.length > 1 ? pool[(pool.indexOf(it)+1)%pool.length] : null;
    var phaseOrPlanet = it.ecl ? (/solar/.test(it.ecl.id) ? 'sun' : 'moon') : it.p;
    var typeLabel = it.kind === 'aspect' ? 'زاوية' : it.kind === 'phase' ? 'طور القمر' : it.kind === 'retro' ? 'تراجع' : 'عبور';
    var modeLabel = school === 'vedic' ? 'فيدي' : 'غربي';
    var art = transitSheetGlyph(phaseOrPlanet) +
      (it.kind === 'aspect' ? '<span class="aq-tr-angle">' + ({conj:'☌',sextile:'⚹',square:'□',trine:'△',opp:'☍'}[it.asp] || '') + '</span>' + transitSheetGlyph(it.q) : '');
    dialog.querySelector('.aq-tr-sheet-body').innerHTML =
      '<article class="nt-one"><header class="aq-tr-sheet-head"><div class="aq-tr-art" aria-hidden="true">' + art + '</div><div>' +
      '<small class="aq-tr-kind">' + esc(modeLabel + ' · ' + typeLabel) + '</small>' +
      '<h3 id="aq-tr-sheet-title" tabindex="-1">' + esc(it.title) + '</h3><p>' + esc(it.sub) + '</p></div></header>' +
      '<div class="nt-mtr"></div><div class="aq-tr-reading" aria-busy="true"><p class="aq-tr-wait" role="status">جارٍ تحميل القراءة…</p></div></article>';
    var footer = dialog.querySelector('.aqm-sheet-foot');
    var nextButton = footer.querySelector('[data-aq-tr-next]');
    nextButton.hidden = !next;
    nextButton.dataset.href = next ? pageURL(next.id, school) : '';
    nextButton.querySelector('b').textContent = next ? next.title : '';
    var mb = dialog.querySelector('.nt-mtr');
    try {
      mb.innerHTML = meters(it).filter(function (m) { return m.w && m.w.e > m.w.s; }).map(meterHTML).join('');
      if (!mb.children.length) mb.remove();
    } catch (_) { mb.remove(); }
    var reading = dialog.querySelector('.aq-tr-reading');
    var showText = function () {
      if (!dialog.open || !dialog.contains(reading)) return;
      reading.innerHTML = text(it,true).map(function (line,i) {
        return line.charAt(0) === '#' ? '<h4>' + esc(line.slice(2)) + '</h4>' :
          '<p' + (i ? '' : ' class="aq-tr-lead"') + '>' + esc(line) + '</p>';
      }).join('');
      reading.setAttribute('aria-busy','false');
    };
    Promise.resolve().then(function () { return prepareSkyTransitReading(it); }).then(showText,showText);
  }
  function renderSkyTransit(root, overlay) {
    refreshSkyTransitText = null;
    var q = new URLSearchParams(location.search), want = q.get('t');
    var school = q.get('school') === 'vedic' ? 'vedic' : q.get('school') === 'western' ? 'western' : '';
    var stamp = parsedDate(q);
    if (stamp == null) stamp = skyRefreshStamp();
    if (!ITEMS.length || pickedTransitMs !== stamp) {
      pickedTransitMs = stamp;
      ITEMS = build();
    }
    var it = want && ITEMS.find(function (item) { return item.id === want; });
    if (it) school = it.school === 'فيدي' ? 'vedic' : 'western';
    var key = school + '|' + stamp;
    if (root.dataset.transitListKey !== key || (!it && (root.dataset.transitHistory || '') !== (q.get('at') || ''))) {
      renderAll(root,school);
      root.dataset.transitListKey = key;
      root.dataset.transitHistory = q.get('at') || '';
    }
    var warning = root.querySelector('[data-transit-unavailable]');
    if (warning) warning.remove();
    if (it) overlay.open(it, school);
    else {
      overlay.close();
      if (want) {
        var intro = root.querySelector('.nt-sky-glass');
        (intro || root).insertAdjacentHTML(intro ? 'afterend' : 'afterbegin','<p class="nt-when" role="status" data-transit-unavailable>هذا العبور غير متاح في التاريخ المحدد. إليك العبورات المتاحة.</p>');
      }
    }
  }

  function mountSkyTransit() {
    if (!/^\/live-sky(?:\/|$)/.test(location.pathname) || !window.Astro || !T()) return false;
    var tabs = document.querySelector('#swc .swt-bar'), prev = document.getElementById('swp-planets');
    if (!tabs || !prev || !tabs.querySelector('#swt-planets')) return false;
    var tab = document.createElement('button');
    tab.id='swt-transits'; tab.type='button'; tab.className='swt-t'; tab.dataset.tab='transits';
    tab.setAttribute('role','tab'); tab.setAttribute('aria-selected','false'); tab.setAttribute('aria-controls','swp-transits');
    tab.innerHTML='<span class="swt-l">العبورات</span>';
    tabs.querySelector('#swt-planets').after(tab);
    var panel=document.createElement('div');
    panel.id='swp-transits'; panel.className='swt-p'; panel.hidden=true;
    panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',tab.id);
    panel.innerHTML='<div id="nowtr-standalone" data-sky-transits></div>';
    prev.after(panel);
    var root=panel.querySelector('#nowtr-standalone');
    var sheet = document.createElement('dialog');
    sheet.className = 'aq-tr-sheet';
    sheet.setAttribute('aria-labelledby','aq-tr-sheet-title');
    sheet.innerHTML = '<div class="aq-tr-grip" aria-hidden="true"></div><div class="aq-tr-sheet-body"></div>' +
      '<div class="aqm-sheet-foot"><button type="button" class="aqm-foot-next" data-aq-tr-next><span class="aqm-foot-l"><small>القراءة التالية</small><b></b></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="aqm-foot-close" data-aq-tr-close>إغلاق</button></div>';
    panel.appendChild(sheet);
    var openerId = '', closing = false, activeSheetKey = '', openFrame = 0;
    var overlay = {
      open: function (it, school) {
        var k = it.id + '|' + school + '|' + nowMs();
        if (sheet.open && k === activeSheetKey) return;
        cancelAnimationFrame(openFrame);
        var apply = function () {
          if (panel.hidden || location.hash !== '#sky' || new URLSearchParams(location.search).get('t') !== it.id) return;
          activeSheetKey = k;
          renderNativeTransitSheet(sheet,it,school);
          if (!sheet.open) sheet.showModal();
          sheet.querySelector('.aq-tr-sheet-body').scrollTop = 0;
          sheet.querySelector('#aq-tr-sheet-title').focus({preventScroll:true});
        };
        if (panel.hidden) openFrame = requestAnimationFrame(apply);
        else apply();
      },
      close: function () {
        cancelAnimationFrame(openFrame); activeSheetKey = ''; closing = false;
        if (!sheet.open) return;
        sheet.close();
        var trigger = [].find.call(root.querySelectorAll('[data-id]'),function (card) { return card.dataset.id === openerId; });
        if (!panel.hidden) (trigger || tab).focus({preventScroll:true});
        openerId = '';
      }
    };
    function closeReading() {
      if (closing || !sheet.open) return;
      if (history.state && history.state.aqSkyTransitDialog) { closing = true; history.back(); return; }
      var q = new URLSearchParams(location.search);
      q.delete('t');
      history.replaceState(history.state,'',skyURL(q));
      draw(false);
    }
    sheet.addEventListener('cancel',function (event) { event.preventDefault(); closeReading(); });
    sheet.addEventListener('click',function (event) {
      if (event.target.closest('[data-aq-tr-close]')) return closeReading();
      if (event.target === sheet) {
        var rect = sheet.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeReading();
        return;
      }
      var next = event.target.closest('[data-aq-tr-next]');
      if (next && next.dataset.href && !closing) {
        history.replaceState(history.state,'',next.dataset.href);
        draw(false);
      }
    });
    function draw(jump) {
      try { renderSkyTransit(root,overlay); }
      catch (_) { overlay.close(); root.innerHTML='<p class="nt-empty" role="status">تعذّر تحميل العبورات الآن. حدّث الصفحة للمحاولة من جديد.</p>'; }
      if (jump && !new URLSearchParams(location.search).has('t')) requestAnimationFrame(function () {
        if (!panel.hidden && !sheet.open) panel.scrollIntoView({block:'start'});
      });
    }
    var jumpOnOpen=false;
    tab.addEventListener('click',function () {
      var q = new URLSearchParams(location.search);
      if (q.get('view') !== 'transits') {
        try { history.replaceState(history.state,'',skyURL(q)); } catch (_) {}
      }
      draw(jumpOnOpen);
    });
    function route(jump) {
      if (new URLSearchParams(location.search).get('view') !== 'transits' || location.hash !== '#sky') return;
      if (panel.hidden) { jumpOnOpen=jump; tab.click(); jumpOnOpen=false; }
      else draw(jump);
    }
    panel.addEventListener('click',function (event) {
      var link=event.target.closest('a[href^="/live-sky/?"],a[href^="/live-sky/transits/?"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (link.classList.contains('nt-transits-now') && pickedSkyMoment()?.live === false) {
        var nowButton = document.querySelector('#swc .swc-quick [data-off="0"]');
        if (nowButton) { event.preventDefault(); nowButton.click(); return; }
      }
      var dest = new URL(link.href), nextState = Object.assign({},history.state);
      delete nextState.aqSkyTransitDialog;
      if (dest.searchParams.has('t')) { nextState.aqSkyTransitDialog = true; openerId = link.dataset.id || ''; }
      try { history.pushState(nextState,'',link.href); } catch (_) { return; }
      event.preventDefault(); route(!dest.searchParams.has('t'));
    });
    // Keep shared reading URLs pinned until the visitor explicitly changes the chart controls.
    document.addEventListener('aq:sky-controls-changed', function () {
      var q = new URLSearchParams(location.search);
      if (q.get('view') !== 'transits') return;
      if (q.has('t') || q.has('at')) {
        q.delete('t'); q.delete('at');
        try { history.replaceState(history.state,'',skyURL(q)); } catch (_) { return; }
      }
      if (!panel.hidden) draw(false);
    });
    // Only the visible, live list refreshes. A selected event/date keeps its exact timestamp.
    var refreshQueued=false;
    function canRefreshSkyList() {
      var q=new URLSearchParams(location.search);
      return !document.hidden&&!panel.hidden&&location.hash==='#sky'&&q.get('view')==='transits'&&!q.has('t')&&
        parsedDate(q)==null&&pickedSkyMoment()?.live!==false&&pickedTransitMs!==skyRefreshStamp();
    }
    function refreshSkyList() {
      if(refreshQueued||!canRefreshSkyList())return;
      refreshQueued=true;
      var run=function(){
        refreshQueued=false;
        if(!canRefreshSkyList())return;
        var rails=[].slice.call(root.querySelectorAll('.nt-sky-editorial-track'));
        var offsets=rails.map(function(el){return el.scrollLeft;});
        var focused=document.activeElement;
        var id=root.contains(focused)&&focused.getAttribute('data-id');
        var href=root.contains(focused)&&focused.getAttribute('href');
        draw(false);
        [].forEach.call(root.querySelectorAll('.nt-sky-editorial-track'),function(el,i){if(Number.isFinite(offsets[i]))el.scrollLeft=offsets[i];});
        if(id||href){
          var target=[].find.call(root.querySelectorAll('a'),function(el){
            return id?el.getAttribute('data-id')===id:el.getAttribute('href')===href;
          });
          if(target)target.focus({preventScroll:true});
        }
      };
      if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:1800});
      else setTimeout(run,60);
    }
    setInterval(refreshSkyList,SKY_REFRESH_MS);
    document.addEventListener('visibilitychange',refreshSkyList);
    window.addEventListener('focus',refreshSkyList);
    window.addEventListener('pageshow',refreshSkyList);
    window.addEventListener('popstate',function () {
      if (new URLSearchParams(location.search).get('view') === 'transits') route(!sheet.open);
      else { overlay.close(); if (!panel.hidden) tabs.querySelector('#swt-planets').click(); }
    });
    if (location.hash === '#sky') route(true);
    else window.addEventListener('hashchange',function startSkyTab() {
      if (location.hash !== '#sky') return;
      window.removeEventListener('hashchange',startSkyTab);
      route(true);
    });
    return true;
  }

  function standalone() {
    var root = document.getElementById('nowtr-standalone');
    if (!root || root.hasAttribute('data-sky-transits') || !window.Astro) return false;
    if (!ITEMS.length) {
      pickedTransitMs = parsedDate(new URLSearchParams(location.search));
      try { ITEMS = build(); } catch (e) { return false; }
    }
    var want = root.getAttribute('data-nowtr-item') || null; try { want = (new URLSearchParams(location.search)).get('t') || want; } catch (e) { }
    if (want) {
      var it = ITEMS.filter(function (x) { return x.id === want; })[0];
      if (!it) { var k = root.getAttribute('data-nowtr-kind'); if (k) it = ITEMS.filter(function (x) { return x.kind === k; })[0]; }
      if (!it) { root.innerHTML = '<p class="nt-empty">هذا العبور لم يعد في السماء الآن. <a href="/live-sky/?view=transits#sky">كل العبورات الآن</a></p>'; return true; }
      renderOne(root, it); return true;
    }
    renderAll(root); return true;
  }

  window.AqNowTr = { meters: meters, build: build, text: text, ensure: ensure, items: function () { return ITEMS; } };
  function chartBeforeHome() {
    return /^\/natal-chart(?:\/(?:index\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');
  }
  function startHomeTransitProbe() {
    var tries = 0, iv = setInterval(function () {
      if (mountSkyTransit() || standalone() || mount() || ++tries > 80) clearInterval(iv);
    }, 400);
  }
  if (chartBeforeHome()) {
    window.addEventListener('hashchange', function resumeHomeTransitProbe() {
      if (chartBeforeHome()) return;
      window.removeEventListener('hashchange', resumeHomeTransitProbe);
      startHomeTransitProbe();
    });
  } else {
    startHomeTransitProbe();
  }
})();
;

/* ==== assets/js/anchor-retry.js ==== */
/* Anchor retry for the bold-articles page's back arrow.
   The arrow returns to ./#dfx-tr, but that section is built by the daily
   script during render, so on a slow first paint the browser has nothing to
   scroll to and silently lands at the top. This retries the jump once after
   render, and only when the hash target is still missing. It never moves the
   page for any other hash. */
(function () {
  var ID = 'dfx-tr';
  function jump() {
    var el = document.getElementById(ID);
    if (!el) return false;
    el.scrollIntoView({ block: 'start', behavior: 'auto' });
    return true;
  }
  function start() {
    if (location.hash !== '#' + ID) return;
    if (jump()) return;
    setTimeout(jump, 1200);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
/* Shared reference-matrix banner. Loaded once by every calculator shell. */
(function () {
  'use strict';
  function load() {
    if (document.getElementById('aqrb-css')) return;
    if (!document.querySelector('#mform,#cform,#eam-form,#lpform,#sj-form')) return;
    var css = document.createElement('link'), js = document.createElement('script');
    css.id = 'aqrb-css'; css.rel = 'stylesheet'; css.href = '/assets/css/chart-result-banner.css?v=20261214-layout-lock';
    js.src = '/assets/js/chart-result-banner.js?v=20261215-square-export'; js.defer = true;
    document.head.append(css, js);
  }
  load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load, {once:true});
})();
