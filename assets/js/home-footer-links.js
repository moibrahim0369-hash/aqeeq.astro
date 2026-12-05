/* عقيق أسترو: شريط روابط رفيع في أسفل الصفحة لكل أماكن الموقع، بخط خفيف صغير. معاينة خاصة (?pv=3).
   كل كلمة رابط لمكانها. لا يغيّر أي نص موجود؛ يضيف روابط فقط. */
(function () {
  'use strict';
  var G = [
    ['', [['قراءات لا يقولها أحد', 'bold.html'], ['قراءة 2027', '#year2027'], ['السماء الآن', '#sky'], ['توقعات الأبراج', '#signs'], ['الكسوف والخسوف', 'eclipses/'], ['الخريطة الفلكية', '#chart'], ['الخرائط الغربية', '#astro-maps'], ['الخرائط الفيدية', 'vedic-chart/'], ['العبورات والعودات', 'transits/'], ['التوافق', '#compat'], ['مصفوفة القدر', '#matrix'], ['مسار الحياة', '#lifepath'], ['الساجو', '#saju'], ['تسع النجوم', '#kigaku'], ['زي وي', '#ziwei'], ['مفتاح الجينات', 'gene-keys/'], ['الأسماء بالأرقام', 'name-numerology/']]]
  ];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = 'html body #aq-sitemap{display:block!important;box-sizing:border-box;width:100%;overflow:visible!important;white-space:normal!important;direction:rtl;max-width:none;margin:18px 0 0;padding:18px 18px 8px;border-top:1px solid rgba(201,168,106,.45);font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;font-weight:300;color:#7a6a5a;text-align:center}' +
    'html body #aq-sitemap .g{display:block!important;margin:0 0 11px;line-height:2;white-space:normal!important;text-align:center}html body #aq-sitemap h6{display:inline!important;margin:0 0 0 8px;font-size:10.5px;font-weight:500;color:#b08a50;letter-spacing:.2px}' +
    'html body #aq-sitemap a{display:inline!important;font-size:10.5px;font-weight:300;color:#7a6a5a;text-decoration:none;white-space:nowrap}#aq-sitemap a:active,#aq-sitemap a:hover{color:#6a1737}' +
    'html body footer.foot.aq-ft-full{min-height:100vh!important;min-height:100svh!important;display:flex!important;flex-direction:column!important;justify-content:flex-end!important}html body footer.foot.aq-ft-full .foot-card{flex:1 1 auto!important}html body footer.foot.aq-ft-full #aq-sitemap{font-size:12px}html body #aq-sitemap a{font-size:12.5px!important}html body #aq-sitemap .g{line-height:2.3!important}' +
    '#aq-sitemap i{font-style:normal;color:#cdb583;margin:0 5px;font-size:10px}';
  function build() {
    if (document.getElementById('aq-sitemap')) return true;
    var f = document.querySelector('footer.foot'); if (!f) return false;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var n = document.createElement('nav'); n.id = 'aq-sitemap'; n.setAttribute('aria-label', 'روابط الموقع');
    n.innerHTML = G.map(function (g) { return '<div class="g">' + (g[0] ? '<h6>' + esc(g[0]) + '</h6>' : '') + g[1].map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join(' <i>·</i> ') + '</div>'; }).join('');
    var fc = f.querySelector('.foot-card') || f.querySelector('.wrap') || f; fc.appendChild(n);
    f.classList.add('aq-ft-full');
    return true;
  }
  var t = 0, w = setInterval(function () { if (build() || ++t > 40) clearInterval(w); }, 400);
})();
