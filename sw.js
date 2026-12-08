/* عقيق أسترو — Service Worker: إشعارات الويب + تحديث فوري للصفحات.
   سياسة التخزين: شبكة-أولًا للصفحات (HTML). مفيش خدمة نسخة قديمة أبدًا.
   الأصول الثابتة بأسماء فيها بصمة بتتخدم من الشبكة عادي، والكاش بيتشال عند كل تفعيل. */
var CACHE = 'aq-sw-pages-202612071015';
/* كاش الصور: GitHub Pages بيفرض max-age=600 على كل حاجة، فالصور كانت بتتنزّل كل 10 دقايق.
   الصور هنا بتتخدم من الكاش فورًا وبتتحدّث في الخلفية (stale-while-revalidate) — نفس الصورة لو اتغيّر
   محتواها بنفس الاسم بتوصل في الزيارة اللي بعدها. */
var IMG = 'aq-sw-img-1', IMG_MAX = 400;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== IMG; }).map(function (k) { return caches.delete(k); }));
    });
  }));
});

/* الصور: كاش-أولًا + تحديث في الخلفية. */
function imgPrune(c) {
  return c.keys().then(function (keys) {
    if (keys.length <= IMG_MAX) return;
    return Promise.all(keys.slice(0, keys.length - IMG_MAX).map(function (k) { return c.delete(k); }));
  }).catch(function () {});
}
function imgServe(req) {
  return caches.open(IMG).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type !== 'opaque') {
          var copy = res.clone();
          c.put(req, copy).then(function () { return imgPrune(c); }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }).catch(function () { return fetch(req); });
}

/* شبكة-أولًا للصفحات: أي تحديث في الموقع بيوصل على طول. الكاش للطوارئ بس. */
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method === 'GET') {
    var u;
    try { u = new URL(req.url); } catch (e) { u = null; }
    if (u && u.origin === self.location.origin && /^\/assets\/(images|art)\//.test(u.pathname)) {
      event.respondWith(imgServe(req));
      return;
    }
  }
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      return res;
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('/'); }); })
  );
});

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: event.data ? event.data.text() : '' }; }
  var title = data.title || 'عقيق';
  var options = {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/favicon-96.png',
    dir: 'rtl',
    lang: 'ar',
    tag: data.tag || 'aqeeq',
    renotify: false,
    data: { url: data.url || '/#for-you' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '/#for-you';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.location.origin) === 0) {
        if (c.navigate) { c.navigate(url); }
        return c.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  }));
});
