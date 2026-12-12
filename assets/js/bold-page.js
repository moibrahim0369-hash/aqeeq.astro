/* كل المقالات: every bold article, in the faded card language.
   Data source is the same single file the rest of the site reads:
   assets/data/featured-content.json. "bold" articles are the ones whose
   slug starts with "bold-". Nothing here edits an article or its text. */
(function () {
  var TT = {"اشتياق": "حنين آخر الليل", "انجذاب": "جاذبية لا تُفسَّر", "قرب": "قرب بلا كلام", "رغبة": "ما نخفيه عن أنفسنا", "الدورة": "شهر كامل في الجسد", "الماضي": "ما يزال يسكننا", "صمت": "ما قيل بالصمت", "تخاطر": "شعور يسبق الخبر", "مال": "بيني وبين المال", "طاقة": "ثقل لا نعرف مصدره", "تأمل": "حين يهدأ الضجيج"};
  var SEC = {"order": ["اشتياق", "انجذاب", "قرب", "رغبة", "الدورة", "الماضي", "صمت", "تخاطر", "مال", "طاقة", "تأمل"], "map": {"bold-unsaid": "اشتياق", "bold-bodymem": "اشتياق", "bold-midweek": "اشتياق", "bold-winterold": "اشتياق", "bold-habit": "اشتياق", "bold-unsent": "اشتياق", "bold-latenight": "اشتياق", "bold-ex-voice": "اشتياق", "bold-dream": "اشتياق", "bold-obsession-text": "اشتياق", "bold-lastlook": "اشتياق", "bold-firstlaugh": "اشتياق", "bold-vanish": "اشتياق", "bold-return2": "اشتياق", "bold-cantstay": "اشتياق", "bold-safehouse": "اشتياق", "bold-pull": "انجذاب", "bold-secret": "انجذاب", "bold-eyes-closed": "انجذاب", "bold-mystery": "انجذاب", "bold-pushpull": "انجذاب", "bold-friendlove": "انجذاب", "bold-notideal": "انجذاب", "bold-unspoken": "انجذاب", "bold-darkroom": "انجذاب", "bold-touch": "انجذاب", "bold-unavail": "انجذاب", "bold-fast": "انجذاب", "bold-karma": "الماضي", "bold-pastlover": "الماضي", "bold-comparing-ex": "الماضي", "bold-inherited": "الماضي", "bold-selfdesire": "الماضي", "bold-trust": "صمت", "bold-jealousy": "صمت", "bold-quietfight": "صمت", "bold-hidden": "صمت", "bold-calm": "صمت", "bold-smallbetray": "صمت", "bold-sayno": "صمت", "bold-silent-treatment": "صمت", "bold-silent-car": "صمت", "bold-body-resentment": "صمت", "bold-mind-reading-couples": "صمت", "bold-intim": "قرب", "bold-shame": "قرب", "bold-touchnotwords": "قرب", "bold-first-night-after": "قرب", "bold-lovebody": "قرب", "bold-heat-after-fight": "قرب", "bold-skin-memory": "قرب", "bold-love-language-sleep": "قرب", "bold-after-passion-sadness": "قرب", "bold-hands-trembling-first": "قرب", "bold-body-knows-before": "قرب", "bold-desire-morning-after-talk": "قرب", "bold-bed-two-sides": "قرب", "bold-love-after-quiet": "قرب", "bold-desire-after-no": "قرب", "bold-desire-routine": "قرب", "bold-kitchen-love": "قرب", "bold-period-desire": "رغبة", "bold-desire-names": "رغبة", "bold-desire-after-anger": "رغبة", "bold-desire-travel-self": "رغبة", "bold-desire-compliment-shy": "رغبة", "bold-wanting-to-be-chased": "رغبة", "bold-desire-low-weeks": "رغبة", "bold-fert": "الدورة", "bold-period": "الدورة", "bold-cycleup": "الدورة", "bold-wait": "الدورة", "bold-newmoon": "الدورة", "bold-cycle-friend-moods": "الدورة", "bold-cycle-before-fight": "الدورة", "bold-period-first-day-freedom": "الدورة", "bold-cycle-tears-no-reason": "الدورة", "bold-cycle-mood-partner": "الدورة", "bold-cycle-plan-month": "الدورة", "bold-money-body": "مال", "bold-abundance-guilt": "مال", "bold-telepathy-call": "تخاطر", "bold-meditation-restless": "تأمل", "bold-energy-drainers": "طاقة", "bold-money-first-salary": "مال", "bold-energy-cords": "طاقة", "bold-money-chest-envy": "مال", "bold-manifest-quiet": "مال", "bold-night-dreams-body": "طاقة", "bold-money-debt-shame": "مال", "bold-money-yes-no": "مال", "bold-telepathy-silence": "تخاطر", "bold-meditation-body": "تأمل", "bold-abundance-receive": "مال", "bold-money-wasting-rituals": "مال", "bold-energy-room": "طاقة", "bold-trust-body-signal": "طاقة", "bold-abundance-home": "مال", "bold-meditation-night": "تأمل", "bold-energy-after-crowd": "طاقة", "bold-money-lost-opportunity": "مال", "bold-telepathy-dream-call": "تخاطر", "bold-abundance-cheap-guilt": "مال", "bold-silence-meditation-fear": "تأمل", "bold-energy-gifts-given": "طاقة", "bold-money-lent-friend": "مال", "bold-energy-new-house": "طاقة", "bold-money-first-expensive": "مال", "bold-energy-silence-two": "طاقة", "bold-abundance-asking-raise": "مال", "bold-telepathy-pet-knows": "تخاطر", "bold-money-invisible-work": "مال", "bold-energy-after-argument-room": "طاقة", "bold-money-silence": "مال", "bold-telepathy-text-same-time": "تخاطر", "bold-abundance-first-no": "مال", "bold-meditation-first-tears": "تأمل", "bold-money-partner-secret": "مال", "bold-telepathy-sibling-feeling": "تخاطر", "bold-meditation-breath-memory": "تأمل", "bold-money-celebrate-win": "مال", "bold-energy-sunday-dread": "طاقة", "bold-wanting-what-you-should-not": "رغبة", "bold-desire-as-a-question": "رغبة", "bold-desire-after-years": "رغبة", "bold-mind-body-heat": "رغبة", "bold-overthinking-kills-desire": "رغبة", "bold-desire-and-self-image": "رغبة", "bold-betrayal-without-touch": "صمت", "bold-betrayal-of-the-self": "صمت", "bold-after-discovery-first-hour": "صمت", "bold-envy-of-close-circle": "طاقة", "bold-being-the-envied": "طاقة", "bold-envying-someone-you-love": "طاقة", "bold-money-and-worth-mirror": "مال", "bold-attracting-by-lack": "مال", "bold-spending-to-feel-loved": "مال", "bold-telepathy-shared-mood": "تخاطر", "bold-telepathy-mother-knows": "تخاطر", "bold-telepathy-thinking-of-the-gone": "تخاطر", "bold-gaslight-small": "الماضي", "bold-love-bombing-to-silence": "الماضي", "bold-wanting-what-you-should-not": "رغبة", "bold-desire-as-a-question": "رغبة", "bold-desire-after-years": "رغبة", "bold-mind-body-heat": "رغبة", "bold-overthinking-kills-desire": "رغبة", "bold-desire-and-self-image": "رغبة", "bold-betrayal-without-touch": "صمت", "bold-betrayal-of-the-self": "صمت", "bold-after-discovery-first-hour": "صمت", "bold-envy-of-close-circle": "طاقة", "bold-being-the-envied": "طاقة", "bold-envying-someone-you-love": "طاقة", "bold-money-and-worth-mirror": "مال", "bold-attracting-by-lack": "مال", "bold-spending-to-feel-loved": "مال", "bold-telepathy-shared-mood": "تخاطر", "bold-telepathy-mother-knows": "تخاطر", "bold-telepathy-thinking-of-the-gone": "تخاطر", "bold-gaslight-small": "الماضي", "bold-love-bombing-to-silence": "الماضي", "bold-guilt-as-leash": "الماضي", "bold-karmic-same-pattern": "الماضي", "bold-karmic-cannot-leave": "الماضي", "bold-karmic-teacher-lover": "الماضي", "bold-shadow-what-you-judge": "تأمل", "bold-shadow-niceness-mask": "تأمل", "bold-shadow-envy-of-the-free": "تأمل", "bold-jealousy-old-friend": "صمت", "bold-jealousy-scroll": "صمت", "bold-jealousy-mirror": "صمت", "bold-loss-objects-remain": "اشتياق", "bold-loss-date-body-remembers": "اشتياق", "bold-loss-relief-guilt": "اشتياق", "bold-control-checking-phone": "انجذاب", "bold-control-planning-everything": "انجذاب", "bold-control-caretaking-that-chokes": "انجذاب", "bold-love-scares-when-safe": "قرب", "bold-love-fear-of-being-known": "قرب", "bold-love-first-without-acting": "قرب", "bold-drain-only-calls-when-sad": "طاقة", "bold-drain-family-gathering": "طاقة", "bold-drain-people-pleaser": "طاقة", "bold-attraction-scent": "انجذاب", "bold-attraction-voice": "انجذاب", "bold-attraction-wrong-person-body": "انجذاب", "bold-gut-stomach-before-meeting": "طاقة", "bold-gut-goosebumps-truth": "طاقة", "bold-gut-ignored-signal": "طاقة", "bold-wrong-bed-morning-after": "قرب", "bold-wrong-bed-stay-for-morning": "قرب", "bold-wrong-bed-closeness-before-knowing": "قرب", "bold-lie-im-on-my-way": "صمت", "bold-lie-pretending-to-like": "صمت", "bold-lie-omission": "صمت", "bold-need-ask-without-asking": "اشتياق", "bold-need-fear-of-burden": "اشتياق", "bold-need-need-to-be-needed": "اشتياق", "bold-lonely-in-wedding-hall": "اشتياق", "bold-lonely-inside-marriage": "اشتياق", "bold-lonely-group-chat": "اشتياق", "bold-drain-family-gathering": "طاقة", "bold-drain-people-pleaser": "طاقة", "bold-attraction-scent": "انجذاب", "bold-attraction-voice": "انجذاب", "bold-attraction-wrong-person-body": "انجذاب", "bold-gut-stomach-before-meeting": "طاقة", "bold-gut-goosebumps-truth": "طاقة", "bold-gut-ignored-signal": "طاقة", "bold-wrong-bed-morning-after": "قرب", "bold-wrong-bed-stay-for-morning": "قرب", "bold-wrong-bed-closeness-before-knowing": "قرب", "bold-lie-im-on-my-way": "صمت", "bold-lie-pretending-to-like": "صمت", "bold-lie-omission": "صمت", "bold-need-ask-without-asking": "اشتياق", "bold-need-fear-of-burden": "اشتياق", "bold-need-need-to-be-needed": "اشتياق", "bold-lonely-in-wedding-hall": "اشتياق", "bold-lonely-inside-marriage": "اشتياق", "bold-lonely-group-chat": "اشتياق"}};
  var HUE = [340, 265, 20, 200, 150, 310, 45, 230, 0, 170, 290, 25];
  function grad(cat) {
    var h = HUE[Math.abs(String(cat).length * 7 + String(cat).charCodeAt(0)) % HUE.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',42%,88%)"/><stop offset="1" stop-color="hsl(' + h + ',38%,62%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  var grid = document.getElementById('boldGrid');
  var countEl = document.getElementById('boldCount');
  if (!grid) return;

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(d) {
    try { return new Date(String(d) + 'T12:00:00').toLocaleDateString('ar-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return String(d || ''); }
  }

  // Covers are site assets, not relative to the document or any stylesheet.
  function coverSrc(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      var u = new URL(raw, location.origin + '/');
      if (u.origin !== location.origin || !/^\/assets\/images\//.test(u.pathname) || /placeholder/i.test(u.pathname)) return '';
      return u.pathname + u.search;
    } catch (e) { return ''; }
  }

  // Image error does not bubble. Capture once so it also covers “عرض المزيد”.
  grid.addEventListener('error', function (e) {
    var img = e.target, media = img && img.parentNode;
    if (!media || !media.classList || !media.classList.contains('bg-card2-img') || img.tagName !== 'IMG') return;
    media.classList.add('bg-card2-ph');
    // Keep the frame and article link; removing the failed element cannot loop.
    img.remove();
  }, true);

  /* rhythm per section: wide + square, then three squares; the wide card alternates side each round.
     leftovers: 1 -> one wide, 2 -> two halves, 3 -> three squares, 4 -> four halves */
  function mixCls(n, i) {
    var p = i % 3;
    if (p === 0) return 'm-w';
    if (p === 1 && i === n - 1) return 'm-w';
    return 'm-s';
  }
  function card(a, cls) {
    var src = coverSrc(a.coverImage);
    var mins = a.readingTime ? (a.readingTime + ' دقائق قراءة') : '';
    var date = a.publishedAt ? fmtDate(a.publishedAt) : '';
    var meta = [mins, date].filter(Boolean).join(' \u00b7 ');
    return '<a class="bg-card2 ' + (cls || '') + '" href="/articles/' + esc(a.slug) + '">' +
      (src ? '<span class="bg-card2-img"><img src="' + esc(src) + '" alt="' + esc(a.coverAlt || '') + '" width="320" height="320" loading="lazy" decoding="async"></span>' : '<span class="bg-card2-img bg-card2-ph"></span>') +
      '<span class="bg-card2-b">' + (a.category ? '<span class="bg-cat">' + esc(a.category) + '</span>' : '') +
      '<strong>' + esc(a.title) + '</strong>' +
      (meta ? '<span class="bg-meta">' + esc(meta) + '</span>' : '') +
      '</span></a>';
  }

  window.AQ_FC()
    .then(function (data) {
      var all = (data && data.articles) || [];
      var bold = all.filter(function (a) {
        return a && a.slug && a.slug.indexOf('bold-') === 0 && a.title;
      }).sort(function (x, y) {
        return String(y.publishedAt || '') < String(x.publishedAt || '') ? -1 : 1;
      });
      if (!bold.length) {
        grid.innerHTML = '<p class="bg-empty">لا مقالات بعد.</p>';
        return;
      }
      var seen = {};
      bold = bold.filter(function (x) { if (seen[x.slug]) return false; seen[x.slug] = 1; return true; });
      var by = {};
      bold.forEach(function (a) { var k = SEC.map[a.slug] || SEC.order[SEC.order.length - 1]; (by[k] = by[k] || []).push(a); });
      var PER = 12;
      function section(title, list) {
        if (!list.length) return '';
        var key = 'k' + (++sectionN);
        store[key] = { list: list, shown: Math.min(list.length, PER) };
        var head = '<h2 class="bg-sh"><span>' + esc(title) + '</span><i>' + list.length + '</i></h2>';
        var grid = '<div class="bg-grid2" data-more="' + key + '">' + list.slice(0, PER).map(function (a) { return card(a, ''); }).join('') + '</div>';
        var more = list.length > PER ? '<div class="bg-morewrap"><button type="button" class="bg-more-btn" data-more-btn="' + key + '">عرض المزيد <i>' + (list.length - PER) + '</i></button></div>' : '';
        return '<section class="bg-sec" aria-label="' + esc(title) + '">' + head + grid + more + '</section>';
      }
      var sectionN = 0, store = {};
      grid.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-more-btn]'); if (!b) return;
        var k = b.getAttribute('data-more-btn'), st = store[k]; if (!st) return;
        var box = grid.querySelector('.bg-grid2[data-more="' + k + '"]'); if (!box) return;
        var next = st.list.slice(st.shown, st.shown + PER);
        box.insertAdjacentHTML('beforeend', next.map(function (a) { return card(a, ''); }).join(''));
        st.shown += next.length;
        var left = st.list.length - st.shown;
        if (left > 0) { b.innerHTML = 'عرض المزيد <i>' + left + '</i>'; }
        else if (b.parentNode && b.parentNode.parentNode) { b.parentNode.parentNode.removeChild(b.parentNode); }
      });
      var n = 0;
      grid.innerHTML = SEC.order.filter(function (k) { return by[k]; }).map(function (k) { return section(TT[k] || k, by[k]); }).join('');
      // energy secrets: same cards, grouped under their own themed headings (each id once)
      fetch('assets/data/energy/index.json').then(function (r) { return r.json(); }).then(function (d) {
        var items = (d.items || []).slice().sort(function (x, y) { return String(y.publishedAt || '') < String(x.publishedAt || '') ? -1 : 1; });
        var ids = {}, cats = [], bc = {};
        items.forEach(function (it) { if (ids[it.id]) return; ids[it.id] = 1; if (!bc[it.category]) { bc[it.category] = []; cats.push(it.category); } bc[it.category].push(it); });
        var NAME = {"البيوت والأماكن": "طاقة المكان"};
        var html = cats.map(function (c) {
          var lst = bc[c].map(function (it) {
            var x = '<a class="bg-card2" data-eid="' + esc(it.id) + '" href="#"><span class="bg-card2-img bg-card2-ph"></span><span class="bg-card2-b"><span class="bg-cat">' + esc(c) + '</span><strong>' + esc(it.title) + '</strong></span></a>';
            return {it: it, html: x};
          });
          var cl = lst.map(function (z) { return z.html; });
          var out = '<section class="bg-sec bg-energy" aria-label="' + esc(NAME[c] || c) + '"><h2 class="bg-sh"><span>' + esc(NAME[c] || c) + '</span><i>' + cl.length + '</i></h2><div class="bg-grid2">' + cl.join('') + '</div></section>';
          return out;
        }).join('');
        grid.insertAdjacentHTML('beforeend', '<h2 class="bg-sh bg-big"><span>أسرار علوم الطاقة</span></h2>' + html);
        grid.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[data-eid]'); if (!a) return; e.preventDefault();
          if (window.AqEnergy) window.AqEnergy.open(a.getAttribute('data-eid'));
        });
      }).catch(function () {});
      if (countEl) countEl.textContent = bold.length + ' مقالًا';
    })
    .catch(function () {
      grid.innerHTML = '<p class="bg-empty">تعذر تحميل المقالات. حاول مرة أخرى.</p>';
    });
})();
