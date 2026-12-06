/* «لك · نافذتك اليومية»: قراءة يوم حقيقية تُبنى من نصوص المكتبة (AqSignDaily) بدل الصفحة الفارغة.
   لا نصوص جديدة: كل فقرة تأتي من AqSignDaily.compose (بيت القمر + منزلة القمر + يوم الأسبوع + طور القمر + ختام البرج).
   مفتاح رجوع: ?youdread=0 */
(function () {
  'use strict';
  if (/[?&]youdread=0/.test(location.search)) return;
  var SGN = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };

  var CSS = ''
    + '#fy-body .ydr{margin:0 0 14px!important;background:#fff!important;border:1px solid rgba(210,174,108,.55)!important;border-radius:18px!important;padding:16px 16px 14px!important;box-shadow:0 6px 20px rgba(106,32,56,.07)!important;text-align:right!important}'
    + '#fy-body .ydr-k{display:block!important;font:700 12.5px/1.5 Cairo,sans-serif!important;color:#8A6A3A!important;letter-spacing:.02em!important;margin:0 0 6px!important}'
    + '#fy-body .ydr-lead{display:block!important;font:700 15.5px/1.85 Cairo,sans-serif!important;color:#3A0C1A!important;margin:0 0 10px!important}'
    + '#fy-body .ydr-p{display:block!important;font:400 15px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;margin:0 0 10px!important}'
    + '#fy-body .ydr-h4{display:block!important;font:700 16px/1.6 Cairo,sans-serif!important;color:#6A2038!important;margin:14px 0 8px!important;padding-top:12px!important;border-top:1px solid rgba(210,174,108,.45)!important}'
    + '#fy-body .ydr-q{background:#FBF4E6!important;border:1px solid rgba(210,174,108,.5)!important;border-radius:14px!important;padding:12px 14px!important;margin:12px 0 0!important}'
    + '#fy-body .ydr-q b{display:block!important;font:700 13px/1.5 Cairo,sans-serif!important;color:#8A6A3A!important;margin:0 0 4px!important}'
    + '#fy-body .ydr-q p{display:block!important;font:600 14.5px/1.85 Cairo,sans-serif!important;color:#3A0C1A!important;margin:0!important}'
    + '#fy-body .ydr-h4.ydr-first{margin-top:2px!important;padding-top:0!important;border-top:0!important}'
    + '#fy-body .ydr-cta{display:block!important;margin:12px 0 2px!important;padding:14px 16px!important;border-radius:14px!important;background:#6A2038!important;color:#fff!important;font:700 15.5px/1.3 Cairo,sans-serif!important;text-align:center!important;text-decoration:none!important}'
    + '#fy-body .ydr-sg{font:700 12.5px/1.5 Cairo,sans-serif!important;color:#6A2038!important;background:#FBF4E6!important;border-radius:999px!important;padding:3px 10px!important;display:inline-block!important;margin:0 0 10px!important}';

  function inject() { if (document.getElementById('ydr-css')) return; var s = document.createElement('style'); s.id = 'ydr-css'; s.textContent = CSS; document.head.appendChild(s); }

  function signIdx() {
    try {
      var cards = document.querySelectorAll('#dfx .dfx-daily');
      for (var ci = 0; ci < cards.length; ci++) {
        var tx = (cards[ci].innerText || '').trim();
        for (var si = 0; si < SGN.length; si++) if (tx.indexOf(SGN[si]) > -1) return si;
      }
    } catch (e) {}
    try { var sk = window.AqSky && window.AqSky.getSign && window.AqSky.getSign(); if (sk != null && sk >= 0 && sk < 12) return sk; } catch (e) {}
    try {
      var ctx = window.AqeeqChartContext, m = ctx && ctx.getMine && ctx.getMine();
      var ch = m && m.ch, su = ch && (ch.bodies || []).filter(function (b) { return b.key === 'sun'; })[0];
      if (su && su.sign != null) return su.sign;
    } catch (e) {}
    try { var v = parseInt(localStorage.getItem('aq-sky-sign'), 10); if (v >= 0 && v < 12) return v; } catch (e) {}
    try {
      var c = window.Astro && window.Astro.chart({ utcMs: Date.now(), lat: 30, lon: 31, known: false });
      var s2 = c && (c.bodies || []).filter(function (b) { return b.key === 'sun'; })[0];
      if (s2 && s2.sign != null) return s2.sign;
    } catch (e) {}
    return null;
  }

  function dateLine() {
    try { return new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }

  function layers() {
    if (/[?&]youdlayers=0/.test(location.search)) return null;
    if (!signedIn()) return null;
    try {
      var L = window.AqDayLayers; if (!L || !L.compute) return null;
      var ctx = window.AqeeqChartContext, m = ctx && ctx.getMine && ctx.getMine();
      var ch = m && m.ch; if (!ch || !ch.bodies || !ch.bodies.length) return null;
      var d = L.compute(ch);
      if (!d || !d.title || !d.paras || !d.paras.length) return null;
      return d;
    } catch (e) { return null; }
  }

  function buildLayers(host, d) {
    var p = d.paras.filter(function (x) { return x && x !== d.lead; });
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'layers');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<h4 class="ydr-h4 ydr-first">رسالة اليوم</h4>'
      + '<p class="ydr-lead">' + esc(d.title) + '</p>'
      + (d.lead ? '<p class="ydr-p">' + esc(d.lead) + '</p>' : '')
      + (p[0] ? '<h4 class="ydr-h4">تذكير بطبيعتك</h4><p class="ydr-p">' + esc(p[0]) + '</p>' : '')
      + (p[1] ? '<h4 class="ydr-h4">أهم ما تمر به الآن</h4><p class="ydr-p">' + esc(p[1]) + '</p>' : '')
      + (p[2] ? '<p class="ydr-p">' + esc(p[2]) + '</p>' : '')
      + (d.q ? '<div class="ydr-q"><b>سؤال اليوم</b><p>' + esc(d.q) + '</p></div>' : '');
    host.insertBefore(el, host.firstChild);
  }

  function signedIn() {
    try { if (window.AqSession && window.AqSession.user) return true; } catch (e) {}
    return !!(document.querySelector('.yp-on') || document.body.classList.contains('yp-on'));
  }

  function buildInvite(host) {
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'invite');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<h4 class="ydr-h4 ydr-first">يومك من خريطتك</h4>'
      + '<p class="ydr-p">نافذتك اليومية تُكتب من خريطة ميلادك وعبوراتك: منزلة قمرك اليوم، وبرج قمرك، ورقم يومك. أدخل بيانات ميلادك مرة واحدة، ونكتب لك يومك كل صباح.</p>'
      + '<a class="ydr-cta" href="#chart">أدخل تاريخ ميلادك</a>';
    host.insertBefore(el, host.firstChild);
  }

  function build() {
    var host = document.getElementById('fy-body'); if (!host) return;
    if (!signedIn()) { var g = host.querySelector('.ydr'); if (g) g.remove(); return; }
    var cur = host.querySelector('.ydr');
    var lay = layers();
    if (lay) { if (cur && cur.getAttribute('data-mode') === 'layers') return; if (cur) cur.remove(); buildLayers(host, lay); return; }
    if (cur) { if (cur.getAttribute('data-mode') === 'invite') return; cur.remove(); }
    buildInvite(host);
    return;
    var D = window.AqSignDaily; if (!D || !D.compose) return;
    var i = signIdx(); if (i == null) return;
    var c = D.compose(i); if (!c || !c.paras || !c.paras.length) return;
    var p = c.paras.filter(Boolean);
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'sign');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<span class="ydr-sg">توقع برج ' + esc(SGN[i]) + ' اليوم</span>'
      + '<h4 class="ydr-h4 ydr-first">رسالة اليوم</h4>'
      + (c.lead ? '<p class="ydr-lead">' + esc(c.lead) + '</p>' : '')
      + (p[0] ? '<p class="ydr-p">' + esc(p[0]) + '</p>' : '')
      + (p[1] ? '<h4 class="ydr-h4">تذكير بطبيعتك</h4><p class="ydr-p">' + esc(p[1]) + '</p>' : '')
      + (p[2] ? '<h4 class="ydr-h4">أهم ما تمر به الآن</h4><p class="ydr-p">' + esc(p[2]) + '</p>' : '')
      + (p[3] ? '<p class="ydr-p">' + esc(p[3]) + '</p>' : '')
      + (p[4] ? '<p class="ydr-p">' + esc(p[4]) + '</p>' : '')
      + (c.q ? '<div class="ydr-q"><b>سؤال اليوم</b><p>' + esc(c.q) + '</p></div>' : '');
    host.insertBefore(el, host.firstChild);
  }

  function boot() {
    inject(); build();
    var n = 0, t = setInterval(function () { inject(); build(); if (++n > 240) clearInterval(t); }, 500);
    window.addEventListener('aq:sky-texts', function () { setTimeout(build, 300); });
    document.addEventListener('aq:live-full', function () { setTimeout(build, 300); });
    document.addEventListener('aqeeq:natal-ready', function () { setTimeout(build, 400); });
    window.addEventListener('aqeeq:natal-ready', function () { setTimeout(build, 400); });
    document.addEventListener('click', function () { setTimeout(build, 500); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.AqYouDayRead = { build: build };
})();
