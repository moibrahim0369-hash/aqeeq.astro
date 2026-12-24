/* عقيق أسترو — Service Worker: إشعارات الويب + تحديث فوري للصفحات.
   سياسة التخزين: شبكة-أولًا للصفحات (HTML). مفيش خدمة نسخة قديمة أبدًا.
   الأصول المتغيرة تُحدَّث من الشبكة؛ ذات بصمة المحتوى والخطوط تُخدَّم فورًا من الكاش. */

/* كاش الصور: GitHub Pages بيفرض max-age=600 على كل حاجة، فالصور كانت بتتنزّل كل 10 دقايق.
   الصور هنا بتتخدم من الكاش فورًا وبتتحدّث في الخلفية (stale-while-revalidate) — نفس الصورة لو اتغيّر
   محتواها بنفس الاسم بتوصل في الزيارة اللي بعدها. */
var IMG = 'aq-sw-img-1', IMG_MAX = 400;
var STATIC = 'aq-sw-static-3', STATIC_MAX = 220;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('aq-sw-pages-') === 0 || (k.indexOf('aq-sw-static-') === 0 && k !== STATIC); }).map(function (k) { return caches.delete(k); }));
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
/* Code and styles with a mutable URL must be network-validated before use.
   Otherwise a fresh HTML page may pair with cached CSS/JS from an older deployment.
   Content-fingerprinted assets are fast cache-first, after verifying the bytes.
   Never cache HTML, API data, or a private/no-store response. */
function assetFingerprint(url){var parsed=new URL(url);/* The shared bootstrap is referenced by historical generated pages, so always network-validate it. */if(['/assets/css/web-navigation.css','/assets/css/public-forecast-header.css','/assets/js/public-forecast-header.js'].includes(parsed.pathname)||parsed.pathname==='/assets/js/web-navigation.js'||parsed.pathname==='/assets/js/public-birth-places.js'||parsed.pathname==='/assets/js/chart-result-banner.js'||parsed.pathname==='/assets/js/saju-ui.js'||parsed.pathname==='/assets/dist/aq-bundle-js2-bdeaca2ae4.js'||/^\/assets\/js\/aq-bundle-10-(?:e3d3d5254c|a568bf5f1e)\.js$/.test(parsed.pathname))return null;var v=parsed.searchParams.get('v')||'';var m=/^sha256-([a-f0-9]{16})$/.exec(v);return m?m[1]:null;}
function validFingerprint(response,expected){
  if(!expected)return Promise.resolve(true);
  if(!self.crypto||!self.crypto.subtle)return Promise.resolve(false);
  return response.clone().arrayBuffer().then(function(bytes){return self.crypto.subtle.digest('SHA-256',bytes);}).then(function(buf){var hex=Array.from(new Uint8Array(buf)).map(function(n){return n.toString(16).padStart(2,'0');}).join('');return hex.slice(0,16)===expected;}).catch(function(){return false;});
}
function staticServe(event, req) {
  var fingerprint=assetFingerprint(req.url), font=req.destination==='font';
  var work=caches.open(STATIC).then(function(c){return c.match(req).then(function(hit){
    if(hit&&(fingerprint||font))return {response:hit,background:Promise.resolve()};
    var write=Promise.resolve();
    var net=fetch(req,{cache:fingerprint?'default':'no-cache'}).then(function(res){
      if(res.ok&&res.type!=='opaque'&&!/text\/html/i.test(res.headers.get('Content-Type')||'')&&!/\b(?:private|no-store)\b/i.test(res.headers.get('Cache-Control')||'')){
        var copy=res.clone();
        write=validFingerprint(copy,fingerprint).then(function(valid){if(valid)return c.put(req,copy);}).then(function(){return c.keys();}).then(function(keys){if(keys.length>STATIC_MAX)return Promise.all(keys.slice(0,keys.length-STATIC_MAX).map(function(k){return c.delete(k);}));}).catch(function(){});
      }
      return res;
    }).catch(function(err){if(hit)return hit;throw err;});
    return {response:net,background:net.then(function(){return write;},function(){})};
  });}).catch(function(){return {response:fetch(req,{cache:'no-cache'}),background:Promise.resolve()};});
  event.respondWith(work.then(function(x){return x.response;}));event.waitUntil(work.then(function(x){return x.background;}));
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
  if(/^\/assets\/(images|art)\//.test(u.pathname)){event.respondWith(imgServe(req));return;}
  if((req.destination==='script'||req.destination==='style')&&(/^\/assets\/(?:css|js|dist)\/[^?#]+\.(?:js|css)$/.test(u.pathname)||/^\/(?:auth|supabase-client|astronomy\.min)\.js$/.test(u.pathname))||req.destination==='font'&&/^\/assets\/fonts\/[^/]+\.woff2?$/.test(u.pathname))staticServe(event,req);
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
