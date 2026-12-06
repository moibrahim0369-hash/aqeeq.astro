/* AQEEQ ASTRO — توصيل النصوص المكتوبة بالصفحات الحقيقية.
   لا نصوص جديدة هنا: كل بطاقة تعرض نصًا محفوظًا في مكتبته، وتفتحه كاملًا عند الطلب.
   1) الأنماط (assets/data/patterns) داخل نتيجة الخريطة الفلكية — لكل خريطة تُحسب.
   2) العبورات (assets/data/transits) داخل نتيجة خريطة العبور.
   3) نصوص الخرائط الغربية (data/western) داخل نتيجة كل خريطة غربية.
   4) طبقة بيوت التوافق (data/synastry/overlay) داخل نتيجة التوافق.
   مصدر الملفات: دالة src() وحدها. حين يُحوَّل النص إلى المكتبة المقفلة على السيرفر
   يُغيَّر هذا المكان وحده ولا تُعاد الصفحات كلها. */
(function () {
  'use strict';
  if (window.AqAstroTexts) return;
  var V = '1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (x) { return ((x % 360) + 360) % 360; };
  var SGEN = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var SGAR = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var HN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  var PN = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو', chiron: 'كيرون', lilith: 'ليليث', northnode: 'العقدة الشمالية', truenode: 'العقدة الشمالية', node: 'العقدة الشمالية', southnode: 'العقدة الجنوبية', ascendant: 'الطالع', asc: 'الطالع', midheaven: 'وسط السماء', mc: 'وسط السماء' };
  var GLY = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', chiron: '⚷', lilith: '⚸', northnode: '☊', southnode: '☋', ascendant: 'AC', midheaven: 'MC' };
  var SLOW = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'chiron'];
  var FAST = ['sun', 'moon', 'mercury', 'venus', 'mars'];
  var OVERLAY_BODIES = ['sun', 'moon', 'mercury', 'venus'];

  /* مصدر النصوص: المسار العام اليوم. عند تشغيل المكتبة المقفلة يصير هذا السطر هو نقطة التحويل الوحيدة. */
  function src(path) { return path + '?v=' + V; }
  var memo = {};
  function fetchJson(path) {
    var u = src(path);
    if (memo[u]) return memo[u];
    memo[u] = fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).catch(function () { return null; });
    return memo[u];
  }
  /* نصوص التوافق محمية على الخادم: الطلب بلا جلسة يعود 401، ويُعرض دعوة لتسجيل الدخول لا رسالة «لا يوجد نص». */
  function fetchGated(path) {
    var u = src(path);
    return fetch(u, { credentials: 'omit' }).then(function (r) {
      if (r.status === 401) return { locked: true };
      /* الملف مش في المستودع العام (اتشال وقت نقل النصوص للسيرفر): الزائر يشوف دعوة الدخول
         بدل رسالة «تعذّر التحميل»، والمسجّل يشوف الخطأ الحقيقي. */
      if (r.status === 404 && !(window.AqSession && window.AqSession.user)) return { locked: true };
      if (!r.ok) return null;
      return r.json();
    }).catch(function () { return null; });
  }
  /* طبقة بيوت التوافق بقت على السيرفر المقفول: بنطلبها من نفس الراوت اللي بيخدم
     باقي النصوص (عبر AqLockFile) مش من مسار عام، فالزائر يشوف دعوة دخول والمسجّل يشوف النص. */
  function loadOverlay() {
    if (window.AqLockFile) return window.AqLockFile('synastry/overlay.json').catch(function () { return null; });
    return fetchGated('data/synastry/overlay.json');
  }
  function index(name) {
    var key = '__ix_' + name;
    if (memo[key]) return memo[key];
    memo[key] = fetchJson('assets/data/' + name + '/index.json').then(function (j) {
      var items = (j && j.items) || [], byId = {}, byCat = {};
      items.forEach(function (it) {
        byId[it.id] = it;
        var c = catalogOf(it);
        if (c) byCat[c] = it;
      });
      return { items: items, byId: byId, byCat: byCat };
    });
    return memo[key];
  }
  function catalogOf(it) {
    if (it && it.catalog) return it.catalog;
    var id = String((it && it.id) || ''), m;
    if ((m = /^tr-cyc-([a-z]+)-(conj|opp|sq|tri|sext)-([a-z]+)$/.exec(id))) return m[1] + '|' + m[2] + '|' + m[3];
    if ((m = /^tr-([a-z]+)-in-h(\d+)$/.exec(id))) return m[1] + '|in|h' + m[2];
    if ((m = /^tr-([a-z]+)-in-([a-z]+)$/.exec(id))) return m[1] + '|in|' + m[2];
    return null;
  }
  function bodyOf(ch, key) {
    var list = (ch && ch.bodies) || [];
    for (var i = 0; i < list.length; i++) { if (String(list[i].key || '').toLowerCase() === key) return list[i]; }
    return null;
  }
  function houseOf(ch, lon) {
    var c = (ch && ch.cusps) || [];
    if (Array.isArray(c) && c.length >= 12) {
      var off = c.length >= 13 ? 1 : 0;
      for (var i = 0; i < 12; i++) {
        var a = norm(c[i + off]), b = norm(c[(i + 1) % 12 + off]);
        var span = norm(b - a), d = norm(lon - a);
        if (span === 0) span = 360;
        if (d < span) return i + 1;
      }
    }
    if (ch && ch.known && Number.isFinite(ch.asc)) return Math.floor(norm(lon - ch.asc) / 30) + 1;
    return null;
  }

  /* ---------- الستايل ---------- */
  function css() {
    if (document.getElementById('axt-css')) return;
    var s = document.createElement('style'); s.id = 'axt-css';
    s.textContent = [
      '.axt{margin:14px 0 0}',
      '.axt-h{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:1.02rem;color:#3a2a20;font-weight:800}',
      '.axt-h i{font-style:normal;color:#b98a3e}',
      '.axt-note{margin:0 0 10px;font-size:.82rem;line-height:1.8;color:#7b6552}',
      '.axt-row{background:#FFFCF6;border:1px solid #EBD8B6;border-radius:16px;margin:0 0 8px;overflow:hidden;box-shadow:0 6px 16px rgba(120,90,40,.06)}',
      '.axt-row>summary{list-style:none;cursor:pointer;display:flex;align-items:flex-start;gap:10px;padding:11px 13px}',
      '.axt-row>summary::-webkit-details-marker{display:none}',
      '.axt-g{flex:none;min-width:30px;text-align:center;font-size:1rem;color:#8A3350;direction:ltr}',
      '.axt-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;color:#40251a}',
      '.axt-t b{font-size:.94rem;line-height:1.6}',
      '.axt-t small{font-size:.78rem;line-height:1.7;color:#7b6552}',
      '.axt-b{padding:2px 15px 14px;color:#40251a;font-size:.95rem;line-height:1.95}',
      '.axt-b p{margin:0 0 10px}',
      '.axt-b h5{margin:12px 0 4px;font-size:.95rem;color:#6A2038;padding-inline-start:9px;border-inline-start:3px solid #B98A3E}',
      '.axt-quiet{color:#8a7366;font-size:.85rem}',
      '.axt-more{display:inline-flex;align-items:center;gap:6px;margin-top:6px;background:#FFF6E4;border:1px solid #E3C489;color:#6A2038;border-radius:999px;padding:5px 12px;font-size:.78rem;font-weight:700;cursor:pointer}',
      '.axt-grp{margin:12px 0 4px;font-size:.8rem;font-weight:800;color:#8a7366}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ---------- عرض نص طويل (ماركداون مبسّط) ---------- */
  function prose(t) {
    var out = [], buf = [];
    var flush = function () {
      if (!buf.length) return;
      out.push('<p>' + buf.map(function (x) { return esc(x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }).join('<br>') + '</p>');
      buf = [];
    };
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim();
      if (!v) { flush(); return; }
      var h = v.match(/^\*\*([^*]+)\*\*$/);
      if (h) { flush(); out.push('<h5>' + esc(h[1]) + '</h5>'); return; }
      buf.push(line);
    });
    flush();
    return out.join('');
  }
  function rowHtml(glyph, title, sub) {
    return '<details class="axt-row"><summary><span class="axt-g">' + esc(glyph || '•') + '</span><span class="axt-t"><b>' + esc(title || '') + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></summary><div class="axt-b"><p class="axt-quiet">نجهّز النص…</p></div></details>';
  }
  function fillRow(details, body) {
    var box = details && details.querySelector('.axt-b');
    if (box) box.innerHTML = body || '<p class="axt-quiet">لا يوجد نص محفوظ لهذا العنصر بعد.</p>';
  }
  /* نصوص المكتبة (أنماط/عبورات) تُفتح من ملفها عند أول فتح */
  function lazyLibrary(root) {
    if (!root || root.__axtLazy) return; root.__axtLazy = 1;
    root.addEventListener('toggle', function (e) {
      var d = e.target;
      if (!d || d.tagName !== 'DETAILS' || !d.open) return;
      var id = d.getAttribute('data-lib'); if (!id || d.__axtDone) return;
      d.__axtDone = 1;
      var name = d.getAttribute('data-libset') || 'patterns';
      index(name).then(function (ix) {
        var it = ix && ix.byId[id]; if (!it) return fillRow(d, '<p class="axt-quiet">تعذّر تحميل النص.</p>');
        return fetchJson(it.bodyUrl).then(function (j) {
          var blocks = (j && j.body) || [], html = '', firstP = true;
          blocks.forEach(function (b, bi) {
            var t = String(b.x == null ? '' : b.x); if (!t) return;
            if (bi === 0 && /\w\|\w/.test(t)) return;
            if (b.t === 'h2' || b.t === 'h3') { html += '<h5>' + esc(t) + '</h5>'; firstP = true; }
            else if (b.t === 'li') html += '<p>· ' + esc(t) + '</p>';
            else { html += '<p' + (firstP && /^الملخص/.test(t) ? ' class="axt-quiet"' : '') + '>' + esc(t) + '</p>'; firstP = false; }
          });
          fillRow(d, html);
        });
      }).catch(function () { fillRow(d, '<p class="axt-quiet">تعذّر تحميل النص. تحقق من الاتصال.</p>'); });
    }, true);
  }
  function libRow(item, sub, name) {
    return rowHtml((GLY[item.body || ''] || '✧'), item.title, sub || item.hook || '').replace('<details class="axt-row"', '<details class="axt-row" data-lib="' + esc(item.id) + '" data-libset="' + (name || 'patterns') + '"');
  }
  function section(title, inner, note) {
    return '<section class="axt"><h4 class="axt-h"><i>◆</i>' + esc(title) + '</h4>' + (note ? '<p class="axt-note">' + esc(note) + '</p>' : '') + inner + '</section>';
  }

  /* ---------- تثبيت البطاقة في الصفحة ---------- */
  var MOUNTED = {};
  function clear(key) { var el = MOUNTED[key]; if (el && el.parentNode) el.parentNode.removeChild(el); MOUNTED[key] = null; }
  function place(key, host, box) {
    clear(key);
    if (!host || !host.parentNode) return null;
    if (host.id === 'result' || host.id === 'eam-result') host.parentNode.insertBefore(box, host.nextSibling);
    else host.appendChild(box);
    MOUNTED[key] = box;
    return box;
  }

  var SHOW_PATTERNS_ON_CHART = false;

  /* ---------- 1) الأنماط داخل نتيجة الخريطة الفلكية ---------- */
  var PAT_GROUPS = [['house', 'كواكبك في البيوت'], ['sign', 'كواكبك في الأبراج'], ['asp', 'الزوايا بين نقاط خريطتك'], ['pair', 'كواكب تشترك في بيت أو برج'], ['triple', 'ثلاثية في برج واحد'], ['ruler', 'حكام بيوتك'], ['pat', 'أنماط خريطتك'], ['retro', 'كواكب راجعة في ميلادك']];
  function patterns(host, ch) {
    if (!host || !ch) return;
    if (MOUNTED.pat && MOUNTED.pat.parentNode && host.querySelector('.axt-pat')) return;
    var lib = window.AqYouLib;
    if (!lib || !lib.matchPatterns) return;
    css();
    var box = document.createElement('div');
    box.className = 'axt-pat';
    box.innerHTML = section('أنماطك من مكتبة الفلك', '<p class="axt-note">نجهّز صفات خريطتك من المكتبة…</p>');
    place('pat', host, box);
    lib.loadPatterns().then(function (ok) {
      if (!ok) { box.innerHTML = section('أنماطك من مكتبة الفلك', '<p class="axt-quiet">تعذّر تحميل المكتبة. تحقق من الاتصال.</p>'); return; }
      var m = [];
      try { m = lib.matchPatterns(ch) || []; } catch (e) { m = []; }
      if (!m.length) { box.innerHTML = section('أنماطك من مكتبة الفلك', '<p class="axt-quiet">لا توجد صفات مطابقة في المكتبة لهذه الخريطة.</p>'); return; }
      var total = m.length, html = '';
      PAT_GROUPS.forEach(function (g) {
        var rows = m.filter(function (x) { return x.g === g[0]; });
        if (!rows.length) return;
        html += '<p class="axt-grp">' + esc(g[1]) + ' · ' + rows.length + '</p>' + rows.map(function (x) { return libRow(x.it, x.note, 'patterns'); }).join('');
      });
      box.innerHTML = section('أنماطك من مكتبة الفلك', html, total + ' نصًا من مكتبة الأنماط مطابق لخريطتك. اضغط أي سطر ليُفتح نصه كاملًا.');
      lazyLibrary(box);
    });
  }

  /* ---------- 2) العبورات داخل نتيجة خريطة العبور ---------- */
  function transits(host, chart, natal, ms) {
    if (!host || !chart) return;
    css();
    var box = document.createElement('div');
    box.className = 'axt-tr';
    box.innerHTML = section('عبوراتك من مكتبة العبورات', '<p class="axt-note">نجهّز نصوص العبورات…</p>');
    place('tr', host, box);
    index('transits').then(function (ix) {
      if (!ix) { box.innerHTML = section('عبوراتك من مكتبة العبورات', '<p class="axt-quiet">تعذّر تحميل مكتبة العبورات.</p>'); return; }
      var rowsH = [], rowsS = [], seen = {};
      SLOW.concat(FAST).forEach(function (k) {
        var b = bodyOf(chart, k); if (!b) return;
        var lon = norm(b.lon), si = Math.floor(lon / 30), h = houseOf(natal && natal.ch ? natal.ch : chart, lon);
        if (h && !seen['h' + k]) {
          var ith = ix.byCat[k + '|in|h' + h];
          if (ith) { seen['h' + k] = 1; rowsH.push({ it: ith, sub: PN[k] + ' في بيتك ' + HN[h - 1] + ' · ' + SGAR[si] }); }
        }
        var its = ix.byCat[k + '|in|' + SGEN[si]];
        if (its) rowsS.push({ it: its, sub: PN[k] + ' في ' + SGAR[si] + (b.retro ? ' · راجع' : '') });
      });
      var cyc = [];
      try {
        if (window.AqeeqYou && window.AqeeqYou.cycles && natal && natal.ch) {
          var now = ms || Date.now();
          cyc = (window.AqeeqYou.cycles(natal.ch, now) || []).filter(function (c) { return c.start <= now && c.end >= now; }).slice(0, 6);
        }
      } catch (e) { cyc = []; }
      var cycRows = [];
      cyc.forEach(function (c) {
        var it = ix.byCat[c.t + '|' + c.asp + '|' + c.n]; if (!it) return;
        cycRows.push({ it: it, sub: c.tn + ' ' + c.an + ' ' + c.nn });
      });
      var out = '';
      if (rowsH.length) out += '<p class="axt-grp">تعبر بيوتك الآن · ' + rowsH.length + '</p>' + rowsH.map(function (r) { return libRow(r.it, r.sub, 'transits'); }).join('');
      if (cycRows.length) out += '<p class="axt-grp">دورات تعمل عليك الآن · ' + cycRows.length + '</p>' + cycRows.map(function (r) { return libRow(r.it, r.sub, 'transits'); }).join('');
      if (rowsS.length) out += '<p class="axt-grp">كواكب السماء في أبراجها · ' + rowsS.length + '</p>' + rowsS.map(function (r) { return libRow(r.it, r.sub, 'transits'); }).join('');
      if (!out) { box.innerHTML = section('عبوراتك من مكتبة العبورات', '<p class="axt-quiet">لا توجد نصوص عبور مطابقة لهذه اللحظة.</p>'); return; }
      var n = rowsH.length + cycRows.length + rowsS.length;
      box.innerHTML = section('عبوراتك من مكتبة العبورات', out, n + ' نص عبور مطابق لهذه اللحظة من مكتبة العبورات. اضغط أي سطر ليُفتح نصه كاملًا.');
      lazyLibrary(box);
    });
  }

  /* ---------- 3) نصوص الخرائط الغربية ---------- */
  var WEST_BODIES = { solar: ['sun', 'moon'], lunar: ['moon'], returns: ['jupiter', 'saturn', 'uranus', 'mars'], progressions: ['sun', 'moon', 'mercury', 'venus'], solararc: ['sun', 'moon', 'mercury'], draconic: ['sun', 'moon', 'mercury', 'venus', 'jupiter', 'mars', 'saturn'], year: ['sun', 'moon', 'mercury', 'venus'] };
  var WEST_TITLE = { solar: 'العودة الشمسية', lunar: 'العودة القمرية', returns: 'عودات الكواكب', progressions: 'التقدم الثانوي', solararc: 'القوس الشمسي', draconic: 'الخريطة الدراكونية', year: 'خريطة السنة' };
  function west(host, type, ch, opt) {
    if (!host || !type) return;
    css();
    var box = document.createElement('div');
    box.className = 'axt-west'; box.setAttribute('data-type', type);
    place('west', host, box);
    var label = WEST_TITLE[type] || type;
    if (!ch || !ch.known) {
      box.innerHTML = section('قراءة ' + label, '<p class="axt-quiet">نصوص هذه الخريطة تُقرأ من البيوت، وتحتاج وقت ميلاد دقيقًا ليظهر موضع كل كوكب في بيته.</p>');
      return;
    }
    box.innerHTML = section('قراءة ' + label, '<p class="axt-note">نجهّز قراءة ' + label + '…</p>');
    fetchJson('data/western/' + type + '.json').then(function (list) {
      if (!Array.isArray(list) || !list.length) { box.innerHTML = section('قراءة ' + label, '<p class="axt-quiet">لا يوجد نص محفوظ لهذه الخريطة بعد.</p>'); return; }
      var byId = {};
      list.forEach(function (x) { if (x && x.status === 'approved') byId[x.id] = x; });
      var bodies = (opt && opt.bodies) || WEST_BODIES[type] || [], rows = [], missing = [];
      bodies.forEach(function (k) {
        var b = bodyOf(ch, k); if (!b) return;
        var h = Number.isInteger(b.house) ? b.house : houseOf(ch, b.lon);
        if (!h) return;
        var e = byId[type + '.core.' + k + '.house' + h];
        if (!e) { missing.push(PN[k] || k); return; }
        rows.push({ e: e, sub: (PN[k] || k) + ' في البيت ' + HN[h - 1] + ' · ' + SGAR[Math.floor(norm(b.lon) / 30)] });
      });
      if (!rows.length) {
        box.innerHTML = section('قراءة ' + label, '<p class="axt-quiet">' + (missing.length ? 'لا يوجد نص محفوظ لهذا الموضع بعد: ' + esc(missing.join('، ')) + '.' : 'لا توجد نصوص مطابقة لهذه الخريطة.') + '</p>');
        return;
      }
      var html = rows.map(function (r) {
        return '<details class="axt-row" data-west-row="1"><summary><span class="axt-g">' + esc(GLY[r.e.body] || '•') + '</span><span class="axt-t"><b>' + esc(r.e.title || '') + '</b><small>' + esc(r.sub) + '</small></span></summary><div class="axt-b">' + prose(r.e.text || r.e.summary) + '</div></details>';
      }).join('');
      var note = rows.length + ' نصًا من مكتبة ' + label + ' مطابق لخريطتك. اضغط أي سطر ليُفتح نصه كاملًا.';
      if (missing.length) note += ' ولا يوجد نص محفوظ بعد لـ' + missing.join('، ') + '.';
      box.innerHTML = section('قراءة ' + label, html, note);
    });
  }

  /* ---------- 4) طبقة بيوت التوافق ---------- */
  function overlay(d) {
    if (!d || !d.first || !d.second) return;
    var out = document.getElementById('cp-out'); if (!out) return;
    var host = out.querySelector('.cp-res') || out;
    clear('ov');
    var A = d.first, B = d.second;
    if (!A.ch || !B.ch || !A.ch.known || !B.ch.known) {
      css();
      var note = document.createElement('section');
      note.className = 'axt-ov';
      note.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">طبقة البيوت تحتاج وقت ميلاد دقيق للطرفين، فبدون الوقت لا يُعرف بيت كل منهما.</p>');
      place('ov', host, note); return;
    }
    css();
    var box = document.createElement('section');
    box.className = 'axt-ov';
    box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-note">نجهّز نصوص طبقة البيوت…</p>');
    place('ov', host, box);
    loadOverlay().then(function (res) {
      if (res && res.locked) {
        /* وضع المراجعة: مفيش أي دعوة تسجيل دخول على شاشة محتوى */
        box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">' + (window.AQ_REVIEW_OPEN ? 'نصوص طبقة البيوت مش جاهزة دلوقتي، جرّب تحديث الصفحة بعد لحظات.' : 'نصوص طبقة البيوت محفوظة على السيرفر وتظهر بعد تسجيل الدخول.') + '</p>');
        return;
      }
      var list = Array.isArray(res) ? res : null;
      /* نسخة الـhook (زائر) بترجع بدون status: دي دعوة دخول مش نص كامل */
      if (list && list.length && !list.some(function (x) { return x && x.status; })) {
        box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">' + (window.AQ_REVIEW_OPEN ? 'نصوص طبقة البيوت مش جاهزة دلوقتي، جرّب تحديث الصفحة بعد لحظات.' : 'نصوص طبقة البيوت محفوظة على السيرفر وتظهر بعد تسجيل الدخول.') + '</p>');
        return;
      }
      if (!list || !list.length) {
        /* سقف الطلبات أو انقطاع: مفيش رسالة خطأ في وش المستخدم */
        var signed = !!(window.AqSession && window.AqSession.user);
        box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">' + ((signed || window.AQ_REVIEW_OPEN) ? 'نصوص طبقة البيوت مش جاهزة دلوقتي، جرّب تحديث الصفحة بعد لحظات.' : 'نصوص طبقة البيوت محفوظة على السيرفر وتظهر بعد تسجيل الدخول.') + '</p>');
        return;
      }
      var byId = {};
      list.forEach(function (x) { if (x && x.status === 'approved') byId[x.id] = x; });
      var n1 = A.name || 'الأول', n2 = B.name || 'الثاني';
      function block(ownerCh, otherCh, oname, oname2) {
        var rows = [];
        OVERLAY_BODIES.forEach(function (k) {
          var b = bodyOf(ownerCh, k); if (!b) return;
          var h = houseOf(otherCh, norm(b.lon)); if (!h) return;
          var e = byId['synastry.overlay.' + k + '.' + h]; if (!e) return;
          rows.push({ e: e, sub: (PN[k] || k) + ' ' + oname + ' في بيت ' + oname2 + ' ' + HN[h - 1] });
        });
        if (!rows.length) return '';
        return '<p class="axt-grp">' + esc('كواكب ' + oname + ' في بيوت ' + oname2) + ' · ' + rows.length + '</p>' + rows.map(function (r) {
          return '<details class="axt-row"><summary><span class="axt-g">' + esc(GLY[r.e.body] || '•') + '</span><span class="axt-t"><b>' + esc(r.e.title || r.e.summary || '') + '</b><small>' + esc(r.sub) + '</small></span></summary><div class="axt-b">' + prose(r.e.text || r.e.summary) + '</div></details>';
        }).join('');
      }
      var html = block(A.ch, B.ch, n1, n2) + block(B.ch, A.ch, n2, n1);
      if (!html) { box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">لا توجد نصوص مطابقة لهذه الخريطتين.</p>'); return; }
      box.innerHTML = section('طبقة بيوت التوافق', html, 'أين تقع كواكب كل منكما داخل بيوت الآخر، من مكتبة طبقة البيوت.');
    });
  }

  /* ---------- ربط الصفحات ---------- */
  /* الخريطة الفلكية: تُضاف بطاقة الأنماط بعد كل حساب */
  function natalHook() {
    /* محمد (6 ديسمبر): ممنوع أي تفريغ لمكتبة الأنماط تحت الخريطة — النصوص تظهر جوه أكورديوناتها بس */
    if (!SHOW_PATTERNS_ON_CHART) return;
    var last = null;
    var tick = function () {
      var host = document.getElementById('result');
      if (!host || host.hidden || host.offsetHeight < 40) return;
      if (host.querySelector('.axt-pat')) return;
      if (MOUNTED.pat && MOUNTED.pat.parentNode && MOUNTED.pat.parentNode === host.parentNode) return;
      var ctx = window.AqeeqChartContext, mine = null;
      try { mine = ctx && ctx.getNatal && ctx.getNatal(); } catch (e) { mine = null; }
      var ch = mine && (mine.ch || mine);
      if (!ch || !ch.bodies || !ch.bodies.length) return;
      if (!window.AqYouLib || !window.AqYouLib.matchPatterns) return;
      if (last === ch) return;
      last = ch;
      patterns(host, ch);
    };
    setInterval(tick, 1200);
    document.addEventListener('aqeeq:natal-ready', function () { last = null; setTimeout(tick, 800); });
  }
  window.addEventListener('aqeeq:chiron-synastry', function (e) { setTimeout(function () { overlay(e.detail); }, 500); });

  window.AqAstroTexts = { patterns: patterns, transits: transits, west: west, overlay: overlay, prose: prose, _src: src };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', natalHook); else natalHook();
})();
