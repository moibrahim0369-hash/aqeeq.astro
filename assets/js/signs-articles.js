/* صفحة «مقالات الأبراج» — نفس لغة كروت bold.html بالحرف.
   كل المحتوى موجود مسبقًا: صفات الأبراج من sign-traits-lib.js (نفس بلوكات #signs)،
   والأساطير والمقالات من featured-content.json. مفيش أي نص جديد هنا. */
(function () {
  var SIGNS = [
    ['aries', 'الحمل'], ['taurus', 'الثور'], ['gemini', 'الجوزاء'], ['cancer', 'السرطان'],
    ['leo', 'الأسد'], ['virgo', 'العذراء'], ['libra', 'الميزان'], ['scorpio', 'العقرب'],
    ['sagittarius', 'القوس'], ['capricorn', 'الجدي'], ['aquarius', 'الدلو'], ['pisces', 'الحوت']
  ];
  var SHARED = ['sun-in-twelve-signs', 'moon-in-twelve-signs', 'mars-in-twelve-signs', 'moon-in-signs',
    'rising-sign-compatibility', 'venus-sign-compatibility', 'synastry-vs-sun-sign'];
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>';
  var HUE = [340, 265, 20, 200, 150, 310, 45, 230, 0, 170, 290, 25];
  var root = document.getElementById('signsGrid');
  if (!root) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function grad(seed) {
    var h = HUE[Math.abs(String(seed).length * 7 + String(seed).charCodeAt(0)) % HUE.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',42%,88%)"/><stop offset="1" stop-color="hsl(' + h + ',38%,62%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/><circle cx="300" cy="46" r="52" fill="hsla(' + h + ',45%,70%,.55)"/><circle cx="70" cy="210" r="70" fill="hsla(' + h + ',40%,75%,.45)"/></svg>';
    return "url('data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/'/g, '%27') + "')";
  }
  function absImg(p) { try { return new URL(String(p), document.baseURI).href; } catch (e) { return String(p); } }
  function absImg2(x) { try { return new URL(String(x), document.baseURI).href; } catch (e) { return String(x); } }
  function card(a, cls) {
    var src = a && a.coverImage ? absImg2(a.coverImage) : '';
    var cat = a && a.category ? a.category : '';
    return '<article class="fc-card ' + (cls || '') + '">' +
      (src ? '<div class="fc-card-img"><img src="' + esc(src) + '" alt="' + esc(a && a.coverAlt || '') + '" loading="lazy" decoding="async" width="470" height="180"></div>' : '') +
      '<div class="fc-card-b"><span class="fc-cat">' + esc(cat) + '</span>' +
      '<h3><a href="./#featured-content/' + esc(a && a.slug || '') + '">' + esc(a && a.title || '') + '</a></h3>' +
      ((a && a.excerpt) ? '<p>' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-card-f"><div class="fc-meta">' + (a && a.words ? '<span>' + Math.max(1, Math.round(a.words / 200)) + ' دقيقة قراءة</span>' : '') + '</div><span class="fc-go" aria-hidden="true">' + ARROW + '</span></div>' +
      '</div></article>';
  }
  function signCard(key, name, myth, cls) {
    var src = myth && myth.coverImage ? absImg2(myth.coverImage) : '';
    var title = myth ? myth.title : 'برج ' + name;
    return '<article class="fc-card ' + (cls || '') + '" data-sign="' + key + '">' +
      (src ? '<div class="fc-card-img"><img src="' + esc(src) + '" alt="' + esc(name) + '" loading="lazy" decoding="async" width="470" height="180"></div>' : '') +
      '<div class="fc-card-b"><span class="fc-cat">برج ' + esc(name) + '</span>' +
      '<h3><a href="' + (myth ? './#featured-content/' + esc(myth.slug) : '/signs/' + key + '/') + '">' + esc(title) + '</a></h3>' +
      ((myth && myth.excerpt) ? '<p>' + esc(myth.excerpt) + '</p>' : '') +
      '<div class="fc-card-f"><div class="fc-meta"><a href="/signs/' + key + '/">صفات البرج</a></div><span class="fc-go" aria-hidden="true">' + ARROW + '</span></div>' +
      '</div></article>';
  }
  function sec(title, leadHtml, restHtml, n) {
    return '<section class="sg-sec"><h2 class="bg-sh"><span>' + esc(title) + '</span><i>' + n + '</i></h2>' +
      (leadHtml ? '<div class="sg-lead">' + leadHtml + '</div>' : '') +
      (restHtml ? '<div class="sg-grid">' + restHtml + '</div>' : '') + '</section>';
  }
  function row(list) {
    return '<div class="bg-rowwrap"><div class="bg-row">' + list.map(function (a) { return card(a, 'm-s'); }).join('') + '</div></div>';
  }

  window.AQ_FC().then(function (data) {
    var all = (data && data.articles) || [];
    var bySlug = {};
    all.forEach(function (a) { if (a && a.slug) bySlug[a.slug] = a; });
    var myth = {};
    SIGNS.forEach(function (s) { if (bySlug[s[0] + '-myth']) myth[s[0]] = bySlug[s[0] + '-myth']; });

    var leadSign = signCard(SIGNS[0][0], SIGNS[0][1], myth[SIGNS[0][0]], '');
    var restSigns = SIGNS.slice(1).map(function (s) { return signCard(s[0], s[1], myth[s[0]], ''); }).join('');
    var html = sec('الأبراج الاثنا عشر', leadSign, restSigns, SIGNS.length);

    var basics = all.filter(function (a) { return a && a.category === 'أساسيات الأبراج' && a.slug; });
    if (basics.length) html += sec('أساسيات الأبراج', card(basics[0], ''), basics.slice(1).map(function (a) { return card(a, ''); }).join(''), basics.length);
    var shared = SHARED.map(function (s) { return bySlug[s]; }).filter(Boolean);
    if (shared.length) html += sec('مقالات بتخص كل الأبراج', card(shared[0], ''), shared.slice(1).map(function (a) { return card(a, ''); }).join(''), shared.length);
    root.innerHTML = html;

  }).catch(function () {
    root.innerHTML = '<p class="sg-empty">تعذر تحميل المقالات. جرّب تحديث الصفحة.</p>';
  });

})();
