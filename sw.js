/* عقيق أسترو — Service Worker: إشعارات الويب + تحديث فوري للصفحات.
   سياسة التخزين: شبكة-أولًا للصفحات (HTML). مفيش خدمة نسخة قديمة أبدًا.
   الأصول الثابتة بأسماء فيها بصمة بتتخدم من الشبكة عادي، والكاش بيتشال عند كل تفعيل. */
var CACHE = 'aq-sw-pages-202612071015';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    });
  }));
});

/* شبكة-أولًا للصفحات: أي تحديث في الموقع بيوصل على طول. الكاش للطوارئ بس. */
self.addEventListener('fetch', function (event) {
  var req = event.request;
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
