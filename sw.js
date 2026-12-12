/* عقيق أسترو — Service Worker: إشعارات الويب + تحديث فوري للصفحات.
   سياسة التخزين: شبكة-أولًا للصفحات (HTML). مفيش خدمة نسخة قديمة أبدًا.
   الأصول الثابتة بأسماء فيها بصمة بتتخدم من الشبكة عادي، والكاش بيتشال عند كل تفعيل. */

/* كاش الصور: GitHub Pages بيفرض max-age=600 على كل حاجة، فالصور كانت بتتنزّل كل 10 دقايق.
   الصور هنا بتتخدم من الكاش فورًا وبتتحدّث في الخلفية (stale-while-revalidate) — نفس الصورة لو اتغيّر
   محتواها بنفس الاسم بتوصل في الزيارة اللي بعدها. */
var IMG = 'aq-sw-img-1', IMG_MAX = 400;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('aq-sw-pages-') === 0; }).map(function (k) { return caches.delete(k); }));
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

/* Never substitute stale HTML (or the homepage) for an unavailable route. */
function unavailable() {
  return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تعذّر تحميل الصفحة | عقيق أسترو</title><style>body{background:#fffbf3;color:#541f34;font:1rem/1.7 system-ui,sans-serif;margin:12vh auto;padding:24px;max-width:28rem}button{font:inherit;padding:.45rem 1rem;color:inherit;background:#f2e3ca;border:1px solid #bd9971;border-radius:18px}</style><h1>تعذّر تحميل الصفحة</h1><p>اتأكد من اتصالك بالإنترنت وحاول تاني.</p><button type="button" onclick="location.reload()">حاول مرة تانية</button>', {
    status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
  });
}
self.addEventListener('fetch', function (event) {
  var req=event.request;
  if(req.method!=='GET')return;
  var u=new URL(req.url);
  if(u.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req,{cache:'no-store'}).then(function(response){
      return response.status>=500?unavailable():response;
    }).catch(unavailable));
    return;
  }
  if(/^\/assets\/(images|art)\//.test(u.pathname))event.respondWith(imgServe(req));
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
