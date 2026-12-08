/* نصوص زي وي / كيجاكو / ساجو بقت على السيرفر المقفول (texts-small/*.json).
   السكربت ده بيطلبها عبر AqLockFile (نفس الجلسة والطابور والكاش بتاع قفل النصوص)
   ويحطّها في globals اللي الواجهات بتقراها: AQ_ZW / AQ_KG / AQ_SJ.
   الزائر بياخد نسخة الطعم، والمسجّل النص الكامل، ولو الطلب اتأخر مفيش رسالة خطأ —
   الواجهة بترجع للنص القديم بهدوء. */
(function () {
  'use strict';
  /* ملفات texts-small/*.json غير موجودة في المستودع ولا على الموقع، فكل طلب لها كان يفشل. النسخ المعروضة
     في الواجهات كاملة بذاتها. عند نشر الملفات أرجِع الخريطة من تاريخ git. */
  var MAP = [];
  var done = {};
  function one(g, path) {
    if (done[path] || window[g]) return;
    done[path] = 1;
    window.AqLockFile(path).then(function (v) {
      if (!v || typeof v !== 'object') return;
      window[g] = v;
      try { document.dispatchEvent(new Event('aqeeq:locked-texts')); } catch (e) {}
    }).catch(function () {});
  }
  function load() {
    if (!window.AqLockFile) return;
    for (var i = 0; i < MAP.length; i++) one(MAP[i][0], MAP[i][1]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
