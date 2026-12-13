/* أدوات الحساب متاحة للزائر. هذا الملف للتعبئة الاختيارية من الحساب فقط. */
(function () {
  'use strict';
  if (window.AQ_GATE_V1 === false || window.__aqgV1) return;
  /* احفظ سلوك التعبئة الحالي في وضع المراجعة. */
  if (window.AQ_REVIEW_OPEN) return;
  window.__aqgV1 = 1;
  function user() { return (window.AqSession && window.AqSession.user) || null; }
  function isComparison() {
    return /^#(compat|synastry|composite|relationships|matrix-compat|lifepath-compat)(\?|\/|$)/i.test(location.hash || '');
  }
  function p2(n) { return ('0' + n).slice(-2); }
  function fire(e) { ['input', 'change'].forEach(function (t) { e.dispatchEvent(new Event(t, { bubbles: true })); }); }
  var filled = false;
  function prefill() {
    var d = document.getElementById('cp1-date'), C = window.AqeeqChartContext;
    if (filled || !d || !C || !C.getOrPrefill) return;
    var n; try { n = C.getOrPrefill(); } catch (e) { return; }
    if (!n || !n.y || !n.m || !n.d) return;
    filled = true;
    d.value = n.y + '-' + p2(n.m) + '-' + p2(n.d); fire(d);
    var nm = document.getElementById('cp1-name'); if (nm && n.name && !nm.value) { nm.value = n.name; fire(nm); }
    var gd = document.getElementById('cp1-gender'); if (gd && n.gender && !gd.value) { gd.value = n.gender; fire(gd); }
    var u = document.getElementById('cp1-unknown'), t = document.getElementById('cp1-time');
    if (u) { u.checked = !n.known; fire(u); }
    if (t) { t.value = n.known ? p2(n.hh) + ':' + p2(n.mm) : ''; fire(t); }
    var c = document.getElementById('cp1-city');
    if (c && n.placeName) for (var i = 0; i < c.options.length; i++) if (c.options[i].text.indexOf(n.placeName) > -1) { c.value = c.options[i].value; fire(c); break; }
  }
  function firstCol() {
    var f = document.getElementById('cp-form'); if (!f) return null;
    var i1 = document.getElementById('cp1-name'); if (!i1) return null;
    var b = i1; while (b && b.parentNode !== f && !(b.parentNode && b.parentNode.contains(document.getElementById('cp2-name')))) b = b.parentNode;
    return b;
  }
  /* بيانات الميلاد المحفوظة في الحساب، لو موجودة. من غيرها منسيبش حقول الشخص الأول مخفية. */
  function birth() {
    var C = window.AqeeqChartContext;
    if (!C || !C.getOrPrefill) return null;
    try { return C.getOrPrefill(); } catch (e) { return null; }
  }
  function hasBirth(n) { return !!(n && n.y && n.m && n.d); }
  function cmpIn(on) {
    document.body.classList.toggle('aqg-cmp-in', on);
    var f = document.getElementById('cp-form'); if (!f) return;
    var col = firstCol(), me = document.getElementById('aqg-me');
    if (on && !me) {
      me = document.createElement('div'); me.id = 'aqg-me'; me.className = 'aqg-me';
      var u0 = user() || {}, m0 = u0.user_metadata || {}, nm0 = String(m0.full_name || m0.name || u0.email || '').trim();
      me.innerHTML = '<span class="av"></span><div><b>أنت</b><small></small><a class="aqg-me-a" href="#for-you">أكمل بيانات ميلادك من حسابك</a></div>';
      me.querySelector('.av').textContent = nm0 ? Array.from(nm0)[0].toUpperCase() : 'أ';
      f.insertBefore(me, f.firstChild);
    }
    if (!on) { if (col) col.style.setProperty('display', '', 'important'); if (me) me.style.display = 'none'; return; }
    if (me) me.style.display = '';
    var n = birth(), ok = hasBirth(n);
    if (ok) prefill();
    /* الحقيقة هي الخانة نفسها: لو التعبئة التلقائية مش لاقية الخانة، أو مفيش تاريخ محفوظ فعلاً،
       الخانة تفضل ظاهرة ولينك إكمال البيانات يبان — بدل طريق مسدود. */
    var dv = document.getElementById('cp1-date');
    ok = !!(dv && String(dv.value || '').trim());
    if (col) col.style.setProperty('display', ok ? 'none' : '', 'important');
    if (me) {
      me.classList.toggle('aqg-me-empty', !ok);
      var sm = me.querySelector('small');
      if (sm) sm.textContent = ok ? 'بياناتك محفوظة ومعبّأة' : 'مفيش تاريخ ميلاد محفوظ — اكتبه هنا';
    }
  }
  var lastUid = null;
  /* بعد تسجيل الخروج: بنشيل بيانات الحساب اللي قبله من فورم التوافق (اسم/تاريخ/وقت/جنس) */
  function clearFirst() {
    ['cp1-name', 'cp1-date', 'cp1-gender', 'cp1-time'].forEach(function (id) {
      var e = document.getElementById(id); if (e && e.value) { e.value = ''; fire(e); }
    });
    var u = document.getElementById('cp1-unknown'); if (u && u.checked) { u.checked = false; fire(u); }
    var me = document.getElementById('aqg-me'); if (me && me.parentNode) me.parentNode.removeChild(me);
    document.body.classList.remove('aqg-cmp-in');
  }
  function update() {
    var uu = user(), uid = uu ? (uu.id || uu.email || 'u') : null;
    if (lastUid && !uid) clearFirst();
    lastUid = uid;
    cmpIn(isComparison() && !!uu);
  }
  function later() { update(); [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(update, ms); }); }
  window.addEventListener('hashchange', later);
  document.addEventListener('aq:session', later);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();
