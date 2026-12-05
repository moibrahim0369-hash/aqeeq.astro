/* توحيد الأرقام العربية على الموقع — 2026-12-05.
   المشكلة: <input type="date"> بيرسم بالقيمة اللي المتصفح بيحبها (2026/12/05) جنب نصوص عربية
   بتستخدم Intl ar-EG (٠٥/١٢/٢٠٢٦)، فالواجهة بتبان مش متسقة.
   الحل (الخيار أ): الحقول بتتحوّل لحقول نص بتعرض أرقام عربية، والقراءة تفضل ISO زي الأول،
   والتحقق يدوي. بنحوّل أي حقل تاريخ/وقت بيظهر في الصفحة — من أي ملف أو bundle — من غير ما نلمس اللي بيعملها.
   الرجوع: امسح تاج السكريبت من index.html. */
(function () {
  if (window.__aqArDigits) return; window.__aqArDigits = true;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var NAT = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var toAr = function (s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return AR[+d]; }); };
  var toEn = function (s) {
    return String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); });
  };
  var arNum = function (s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return AR[+d]; }); };

  /* ---- تنسيق: ISO -> نص عربي ---- */
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? toAr(m[3] + '/' + m[2] + '/' + m[1]) : '';
  }
  function fmtTime(iso) {
    var m = /^(\d{2}):(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    var h = +m[1], ap = h < 12 ? 'ص' : 'م', h12 = h % 12; if (!h12) h12 = 12;
    return toAr(pad(h12) + ':' + m[2]) + ' ' + ap;
  }
  /* ---- تحليل: نص عربي/لاتيني -> ISO (أو null) ---- */
  function parseDate(txt) {
    var s = toEn(txt).replace(/[^\d\/\-.]/g, ' ').trim().replace(/\s+/g, '');
    if (!s) return { empty: true };
    var p = s.split(/[\/\-.]/);
    if (p.length !== 3) return { err: 'اكتب التاريخ كده: ٠٥/١٢/١٩٩٥' };
    var d, mo, y;
    if (p[0].length === 4) { y = +p[0]; mo = +p[1]; d = +p[2]; }   /* yyyy-mm-dd مقبول كمان */
    else { d = +p[0]; mo = +p[1]; y = +p[2]; if (p[2].length <= 2) y += (y > 30 ? 1900 : 2000); }
    if (!(y >= 1900 && y <= 2100) || !(mo >= 1 && mo <= 12) || !(d >= 1 && d <= 31)) return { err: 'التاريخ مش صحيح' };
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return { err: 'التاريخ مش موجود في التقويم' };
    return { iso: y + '-' + pad(mo) + '-' + pad(d) };
  }
  function parseTime(txt) {
    var s = toEn(txt).trim();
    if (!s) return { empty: true };
    var pm = /(م|pm|PM)\s*$/.test(s), am = /(ص|am|AM)\s*$/.test(s);
    s = s.replace(/(م|ص|am|pm|AM|PM)/g, '').trim();
    var m = /^(\d{1,2})[:.](\d{2})?$/.exec(s) || /^(\d{1,2})$/.exec(s);
    if (!m) return { err: 'اكتب الوقت كده: ٠٤:٢١ م' };
    var h = +m[1], mi = m[2] ? +m[2] : 0;
    if (mi > 59) return { err: 'الدقايق مش صحيحة' };
    if (pm && h < 12) h += 12; if (am && h === 12) h = 0;
    if (h > 23) return { err: 'الساعة مش صحيحة' };
    return { iso: pad(h) + ':' + pad(mi) };
  }

  function convert(el) {
    if (!el || el.__aqAr) return; el.__aqAr = true;
    var kind = el.getAttribute('type') === 'time' ? 'time' : 'date';
    var iso = NAT.get.call(el) || '';                       /* القيمة اللي الصفحة حطتها */
    var required = el.hasAttribute('required');
    el.setAttribute('type', 'text');
    el.setAttribute('inputmode', 'numeric');
    el.setAttribute('autocomplete', 'off');
    el.setAttribute('dir', 'ltr');
    el.classList.add('aq-ar-' + kind);
    el.setAttribute('placeholder', kind === 'date' ? 'يوم/شهر/سنة' : 'ساعة:دقيقة ص/م');
    var show = function (v) { NAT.set.call(el, v ? (kind === 'date' ? fmtDate(v) : fmtTime(v)) : ''); };
    var errEl = null;
    var clearErr = function () { if (errEl && errEl.parentNode) errEl.parentNode.removeChild(errEl); errEl = null; el.removeAttribute('aria-invalid'); };
    var showErr = function (msg) {
      if (!errEl) {
        errEl = document.createElement('p'); errEl.className = 'aq-ar-err'; errEl.setAttribute('role', 'alert');
        if (el.parentNode) el.parentNode.appendChild(errEl);
      }
      errEl.textContent = msg; el.setAttribute('aria-invalid', 'true');
    };
    var commit = function () {
      var r = kind === 'date' ? parseDate(NAT.get.call(el)) : parseTime(NAT.get.call(el));
      if (r.empty) { iso = ''; clearErr(); if (required) showErr('الحقل ده مطلوب'); return; }
      if (r.err) { showErr(r.err); return; }
      iso = r.iso; clearErr(); show(iso);
    };
    Object.defineProperty(el, 'value', {
      configurable: true,
      get: function () { return iso; },
      set: function (v) { iso = v == null ? '' : String(v); show(iso); }
    });
    el.addEventListener('blur', commit);
    el.addEventListener('change', commit);
    el.addEventListener('input', function () { clearErr(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') commit(); });
    show(iso);
  }

  function scan(root) {
    var list = (root || document).querySelectorAll ? (root || document).querySelectorAll('input[type="date"],input[type="time"]') : [];
    for (var i = 0; i < list.length; i++) convert(list[i]);
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; setTimeout(function () { pending = false; scan(document); }, 60); }
  function boot() {
    scan(document);
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.AqArDigits = { toAr: arNum, fmtDate: fmtDate, fmtTime: fmtTime, parseDate: parseDate, parseTime: parseTime, scan: scan };
})();
