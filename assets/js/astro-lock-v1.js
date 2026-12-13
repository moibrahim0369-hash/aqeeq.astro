/* قفل نصوص الفلك على السيرفر (astro-lock v1، 2026-12-05).
   كل نصوص المكتبة (تفسيرات، أنماط، عبورات، طاقة، مصفوفة، فيديك، غربيّة، توافق) بتيجي من الخادم:
   - زائر من غير تسجيل دخول: نسخة الـhook المختصرة بس + دعوة «سجّل دخول تكمل». مفيش أي نص كامل.
   - حساب مسجل: النص الكامل (astro-content بتاريخ ميلاد الحساب، أو compat-content للتوافق).
   مفتاح الإيقاف: window.AQ_ASTRO_LOCK_V1 = false قبل التحميل. */
(function () {
  'use strict';
  if (window.AQ_ASTRO_LOCK_V1 === false || window.__aqLockV1) return;
  window.__aqLockV1 = 1;

  /* ===== وضع المراجعة: مفتاح واحد لكل الأقفال =====
     true  = كل نصوص المكتبة ترجع كاملة لأي زائر (مسجّل أو لأ)، ومفيش أي جيت ولا شريط.
     false = الوضع العادي: الزائر ياخد الهوك بس.
     القفل وكوده زي ما هما، بيتخطّوا من هنا بس — الرجوع كوميت واحد. */
  var REVIEW_OPEN = true;
  window.AQ_REVIEW_OPEN = REVIEW_OPEN;

  var KEY = 'sb_publishable_48pQKHVWg0AXYDRlcNH-HQ_iRyfDMdC';
  var BASE = 'https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/';
  var FN_ASTRO = BASE + 'astro-content';
  var FN_COMPAT = BASE + 'compat-content';

  /* عائلات النصوص اللي اتنقلت للسيرفر (كل مسار منها موجود في astro_private_files) */
  var FAMILIES = /^(interpretations\/|western\/|patterns\/|sky-readings\/|texts-small\/|name\/|sky-live\/|sky-layer2\/|sky-sign-reads\/|transits\/|sign-traits\/|vedic\/|vedic-patterns\/|sky-aspects\/|matrix\/|synastry\/|chiron-extensions\.json$)/;
  /* التوافق: تسجيل دخول بس (مفيش تاريخ ميلاد مطلوب) */
  var COMPAT = /^(synastry\/|matrix\/(?:gemini|additions)\/compat-)/;

  var cache = {}, served = {}, signedIn = false, ctaShown = false, hasBirth = null;

  /* طابور طلبات: الصفحة بتفتح عشرات الطلبات ورا بعض، والسيرفر بيرد 429.
     بنعدّي أربع طلبات في المرة، ولو جالنا 429 بنحاول تاني بعد انتظار قصير. */
  var q = [], running = 0, MAXREQ = 4;
  function pump() {
    while (running < MAXREQ && q.length) {
      var job = q.shift(); running++;
      Promise.resolve().then(job.fn).then(job.resolve, job.reject).then(function () { running--; pump(); });
    }
  }
  function enqueue(fn, prio) { return new Promise(function (resolve, reject) { var job = { fn: fn, resolve: resolve, reject: reject }; if (prio) q.unshift(job); else q.push(job); pump(); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var astroCooldown = new Map();
  function req(url, opts, tries, prio) {
    var key = opts.headers.Authorization || '';
    return enqueue(function () {
      var blocked = url === FN_ASTRO && astroCooldown.get(key);
      if (blocked && blocked.until > Date.now()) return blocked.response;
      var options = opts;
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        options = Object.assign({}, opts, { signal: AbortSignal.timeout(12000) });
      }
      return (_fetch || window.fetch)(url, options).then(function (response) {
        // A fetch resolves at the headers. Keep the queue slot until the body is read.
        return response.text().then(function (body) {
          return {
            ok: response.ok,
            status: response.status,
            json: function () { return Promise.resolve(body).then(JSON.parse); }
          };
        });
      });
    }, prio).then(function (r) {
      if (!r || r.status !== 429) return r;
      return r.json().catch(function () { return null; }).then(function (body) {
        // The astro-content quota is hourly; immediate retries add work without restoring access.
        if (url === FN_ASTRO && body && body.error === 'too_many_requests') {
          var blocked = astroCooldown.get(key);
          if (!blocked || blocked.response !== r) astroCooldown.set(key, { until: Date.now() + 60000, response: r });
          return r;
        }
        if ((tries || 0) >= 2) return r;
        return wait(700 + 800 * (tries || 0)).then(function () { return req(url, opts, (tries || 0) + 1, prio); });
      });
    });
  }

  /* أي تغيير في حالة الدخول/الخروج بيلغي الكاش: مفيش رد زائر يفضل مخزّن لمستخدم داخل ولا العكس */
  function watchAuth() {
    var sb = window.aqeeqSupabase;
    if (!sb || !sb.auth || !sb.auth.onAuthStateChange) return setTimeout(watchAuth, 300);
    sb.auth.onAuthStateChange(function () { cache = {}; served = {}; });
  }
  watchAuth();

  function libPath(u) {
    var s = String(u || '').split('#')[0].split('?')[0];
    var i = s.indexOf('assets/data/');
    if (i > -1) return s.slice(i + 'assets/data/'.length);
    i = s.indexOf('/data/');
    if (i > -1) return s.slice(i + '/data/'.length);
    if (s.indexOf('data/') === 0) return s.slice('data/'.length);
    return null;
  }

  function json(o) {
    return new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  /* عميل سوبابيز بيتحمّل بعد سكربتات المحتوى (sky-readings-ph.js بيشتغل قبل supabase-umd.js)،
     فلو سألنا عنه في أول لحظة مش موجود ونحسب الزائر زائر غلط. بنستناه شوية قبل ما نحكم. */
  var clientWait = null;
  function client(ms) {
    if (window.aqeeqSupabase) return Promise.resolve(window.aqeeqSupabase);
    if (clientWait) return clientWait;
    clientWait = new Promise(function (resolve) {
      var waited = 0, iv = setInterval(function () {
        if (window.aqeeqSupabase) { clearInterval(iv); resolve(window.aqeeqSupabase); return; }
        waited += 100;
        if (waited >= (ms || 8000)) { clearInterval(iv); resolve(null); }
      }, 100);
    });
    return clientWait;
  }

  /* جلسة سليمة: بعض الحسابات بتفضل حاملة توكن ميت (السرڤر بيرد «session_id مش موجود»)،
     والكود كان بيعدّها مسجّلة فياخد تيزر بدل النص الكامل. بنتحقق مرة واحدة من getUser
     ولو الجلسة ميتة بنعتبرها مسجّلة خروج ونمسحها محليًا. */
  var liveSession = null, liveAt = 0;
  function session() {
    if (liveSession && Date.now() - liveAt < 60000) return Promise.resolve(liveSession);
    return client().then(function (sb) {
      if (!sb || !sb.auth || !sb.auth.getSession) return null;
      if (sb.auth.onAuthStateChange && !window.__aqLockAuthHooked) {
        window.__aqLockAuthHooked = 1;
        try { sb.auth.onAuthStateChange(function () { liveSession = null; liveAt = 0; }); } catch (e) {}
      }
      return sb.auth.getSession().then(function (r) {
        var ses = (r && r.data && r.data.session) || null;
        if (!ses) return null;
        if (!sb.auth.getUser) return ses;
        return sb.auth.getUser().then(function (u) {
          if (u && u.data && u.data.user) return ses;
          try { sb.auth.signOut({ scope: 'local' }); } catch (e) {}
          return null;
        }).catch(function () { return null; });
      }).catch(function () { return null; });
    }).then(function (v) {
      liveSession = v; liveAt = Date.now();
      return v;
    });
  }

  function pad(x) { return ('0' + x).slice(-2); }

  /* تاريخ الميلاد المحلي (الشارت اللي على الجهاز) — احتياطي بس */
  function localBirth() {
    var C = window.AqeeqChartContext, n = null;
    try { n = C && C.getOrPrefill ? C.getOrPrefill() : null; } catch (e) { n = null; }
    if (!n || !n.y || !n.m || !n.d) return null;
    return n.y + '-' + pad(n.m) + '-' + pad(n.d);
  }

  /* تاريخ الميلاد المعتمد: من حساب المستخدم (profiles.birth_date) — نفس اللي السيرفر بيعتمد عليه.
     بيتقرا مرة واحدة وبيتخزن. لو الحساب مالوش تاريخ، بنرجع للشارت المحلي. */
  var birthPromise = null;
  function accountBirth(ses) {
    if (birthPromise) return birthPromise;
    birthPromise = new Promise(function (resolve) {
      var sb = window.aqeeqSupabase;
      if (!ses || !ses.user || !sb || !sb.from) return resolve(null);
      sb.from('profiles').select('birth_date').eq('id', ses.user.id).single()
        .then(function (r) {
          var b = r && r.data && r.data.birth_date;
          resolve(b ? String(b).slice(0, 10) : null);
        })
        .catch(function () { resolve(null); });
    });
    return birthPromise;
  }

  function birthFor(ses) {
    return accountBirth(ses).then(function (b) { return b || localBirth(); });
  }

  /* تجميع الطلبات: الصفحة بتطلب عشرات المسارات في نفس اللحظة، فكان كل مسار بيطلع طلب لوحده.
     بنجمع اللي بيوصل في نفس الـ60ms في طلب واحد (بحد أقصى 12 مسارًا للطلب) — نفس الراوت، نفس الشكل. */
  /* السطحان اللي محمد فتحهم لكل زائر: النص الكامل من السيرفر (open_all مفتوح بقراره) */
  var FREE_FULL = /^(sky-live|sky-readings)\//;
  var BATCH_MAX = 12, BATCH_WAIT = 60;
  var bq = [], bt = null;
  window.__aqLockStats = { paths: 0, reqs: 0 };

  function batchPost(path, auth, birth) {
    window.__aqLockStats.paths++;
    return new Promise(function (resolve) {
      bq.push({ path: path, auth: auth || null, birth: birth || null, rev: FREE_FULL.test(path) ? 1 : 0, resolve: resolve });
      if (!bt) bt = setTimeout(flushBatch, BATCH_WAIT);
    });
  }

  function flushBatch() {
    bt = null;
    var all = bq.splice(0), groups = {};
    all.forEach(function (it) {
      var k = JSON.stringify([it.auth, it.birth, it.rev]);
      (groups[k] = groups[k] || []).push(it);
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      for (var i = 0; i < g.length; i += BATCH_MAX) sendGroup(g.slice(i, i + BATCH_MAX));
    });
  }

  function sendGroup(g) {
    var first = g[0], paths = Array.from(new Set(g.map(function (x) { return x.path; })));
    var h = { 'Content-Type': 'application/json', apikey: KEY };
    if (first.auth) h.Authorization = 'Bearer ' + first.auth;
    var body = { paths: paths };
    if (first.birth) body.birth = first.birth;
    if (first.rev) body.review = true;
    if (REVIEW_OPEN || (window.AqSession && window.AqSession.isAdmin)) body.review = true;
    document.addEventListener('aq:admin', function () { body.review = true; });
    window.__aqLockStats.reqs++;
    /* دفعة فيها ملف القراءة الفيدية اللي الصفحة بتعمله prefetch بتاخد أول الطابور
       بدل ما تقف ورا عشرات مسارات الصفحة. مفيش تغيير في الشكل ولا في المحتوى. */
    var prio = g.some(function (x) { return /^vedic\/chart-readings/.test(x.path); });
    req(FN_ASTRO, { method: 'POST', headers: h, body: JSON.stringify(body) }, 0, prio)
      .then(function (r) {
        if (!r.ok) {
          return r.json().catch(function () { return {}; }).then(function (e) {
            g.forEach(function (x) { x.resolve({ status: r.status, error: (e && e.error) || '' }); });
          });
        }
        return r.json().then(function (j) {
          g.forEach(function (x) {
            var f = j && j.files && j.files[x.path];
            x.resolve(f ? { file: f } : { status: 200, error: 'empty' });
          });
        }).catch(function () { g.forEach(function (x) { x.resolve({ status: 200, error: 'badjson' }); }); });
      })
      .catch(function () { g.forEach(function (x) { x.resolve({ status: 0, error: 'network' }); }); });
  }

  function hookFor(path) {
    return batchPost(path, null, null).then(function (res) {
      var f = res && res.file;
      if (!f || typeof f !== 'object') return null;
      if (f.hook !== undefined && f.hook !== null) return f.hook;
      return null;
    }).catch(function () { return null; });
  }

  function fail(status, code) { return { __fail: { status: status, code: code || '' } }; }

  /* الزائر: السيرفر بيرجّع النص الكامل في وضع المراجعة (body.review)، أو hook لما المراجعة مقفولة.
     من غير ده الطلب كان بيرجع null فيسقط على الشبكة ويطلع 404 للمسافر. */
  function visitorFor(path) {
    return batchPost(path, null, null).then(function (res) {
      var f = res && res.file;
      if (!f || typeof f !== 'object') return { data: null };
      if (f.locked === true) {
        var h = (f.hook !== undefined && f.hook !== null) ? f.hook : null;
        return { data: h, full: false };
      }
      if (f.hook !== undefined && f.payload === undefined) return { data: f.hook, full: false };
      return { data: f, full: true };
    }).catch(function () { return { data: null }; });
  }

  function compatFor(path) {
    return req(FN_COMPAT, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ path: path, review: true }) })
      .then(function (r) {
        if (!r.ok) return { data: null };
        return r.json().then(function (j) { return { data: j, full: true }; }).catch(function () { return { data: null }; });
      })
      .catch(function () { return { data: null }; });
  }

  function fullFor(path, ses, birth) {
    var h = { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + ses.access_token };
    if (COMPAT.test(path)) {
      return req(FN_COMPAT, { method: 'POST', headers: h, body: JSON.stringify({ path: path, review: (REVIEW_OPEN || !!(window.AqSession && window.AqSession.isAdmin)) }) })
        .then(function (r) {
          if (!r.ok) return r.json().catch(function () { return {}; }).then(function (e) { return fail(r.status, e && e.error); });
          return r.json();
        })
        .catch(function () { return fail(0, 'network'); });
    }
    return batchPost(path, ses.access_token, birth)
      .then(function (res) {
        if (!res || res.error) return fail((res && res.status) || 0, (res && res.error) || 'network');
        var f = res.file;
        if (!f || typeof f !== 'object') return fail(200, 'empty');
        if (f.locked === true) return fail(200, 'locked');
        if (f.hook !== undefined && f.payload === undefined) return fail(200, 'hook_only');
        return f;
      })
      .catch(function () { return fail(0, 'network'); });
  }

  var pathCache = {};

  /* نفس المسار مايتطلبش مرتين في نفس الجلسة، حتى لو اتطلب بـ?v= مختلف. */
  function serve(path) {
    if (pathCache[path]) return Promise.resolve(json(pathCache[path]));
    return serveRaw(path).then(function (r) {
      if (!r || !r.clone) return r;
      return r.clone().json().then(function (v) { pathCache[path] = v; return r; }).catch(function () { return r; });
    });
  }

  function serveRaw(path) {
    return session().then(function (ses) {
      signedIn = !!ses;
      if (!ses) {                                  /* زائر: النص الكامل لو المراجعة مفتوحة، وإلا الطعم */
        /* ملفات التوافق مش في astro_private_files: ليها جدولها وراوت لوحده (compat-content)،
           فالزائر كان بياخد {} مكان نص طبقة البيوت. في وضع المراجعة بنطلبها من راوتها. */
        if (REVIEW_OPEN && COMPAT.test(path)) return compatFor(path).then(function (v) {
          if (v.data === null) return null;
          return json(v.data);
        });
        return visitorFor(path).then(function (v) {
          if (v.data === null) return null;
          if (!v.full) noteShort();
          return json(v.data);
        });
      }
      return birthFor(ses).then(function (birth) {
        hasBirth = !!birth;
        return fullFor(path, ses, birth);
      }).then(function (payload) {
        if (payload && !payload.__fail) { hideShort(); return json(payload); }
        var f = (payload && payload.__fail) || { status: 0, code: 'network' };
        return hookFor(path).then(function (h) {
          /* سقف الطلبات مش خطأ للمستخدم: نعرض القراءة المختصرة بهدوء بدل «الخدمة مشغولة» */
          if (f.status === 429) noteShort(); else noteError(f);
          if (h === null) return null;
          return json(h);
        });
      });
    });
  }

  /* الشريط العايم «قراءة مختصرة» اتشال من الموقع بقرار محمد — 2026-12-05.
     الحالة بتتسجّل في served.short للقياس بس، ومفيش أي عنصر بيتحط في الصفحة. */
  function noteError(f) {
    var msg;
    if (f.code === 'birth_locked') msg = 'birth_locked';
    else if (f.status === 429) msg = 'busy';
    else if (f.code === 'birth_required') msg = 'birth_required';
    else msg = 'error';
    try { console.warn('[astro-lock]', f.status, f.code, msg); } catch (e) {}
    served.short = true;
  }

  function hideShort() {
    served.short = false;
    var b = document.getElementById('aql-cta');
    if (b && b.parentNode) { b.parentNode.removeChild(b); ctaShown = false; }
  }

  function noteShort() {
    served.short = true;
  }

  /* واجهة صغيرة لبقية سكربتات المحتوى: تطلب مسار من نفس الراوت المقفول
     (نفس الجلسة، نفس الطابور، نفس إعادة المحاولة) بدل ما تروح للمسار العام. */
  window.AqLockFile = function (path) {
    return serve(path).then(function (r) { return r ? r.json() : null; });
  };

  var _fetch = window.fetch ? window.fetch.bind(window) : null;
  if (!_fetch) return;
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    var p = libPath(u);
    if (!p || !FAMILIES.test(p)) return _fetch(input, init);
    var key = u;
    if (!cache[key]) {
      cache[key] = serve(p).then(function (r) { return r || _fetch(input, init); });
    }
    return cache[key].then(function (r) { return r.clone(); });
  };
})();
