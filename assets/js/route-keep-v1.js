/* إبقاء مسار الشاشة في العنوان (#library / #account / #saved / #my-reports).
   الموقع بيعرض الأقسام بالـ:target، يعني الشاشة اللي بتظهر هي اللي اسمها = الهاش.
   فبنفتح القسم باسمه الحقيقي (عشان كل قواعد التصميم تشتغل زي ما هي)، وبعدها
   نرجّع الاسم اللي المستخدم شايفه في العنوان. لو المتصفح فقد الـ:target بعد
   الإرجاع، بنرجع فورًا للاسم الحقيقي — يعني أسوأ حالة = السلوك القديم بالظبط. */
(function () {
  'use strict';
  if (window.AqKeepRoute) return;
  function h(x) { return '#' + String(x || '').replace(/^#/, ''); }
  window.AqKeepRoute = function (alias, canonical) {
    var a = h(alias), c = h(canonical);
    try { if (location.hash !== c) location.replace(c); } catch (e) { return; }
    setTimeout(function () {
      var back = false;
      try {
        history.replaceState(history.state, '', a);
        var t = document.querySelector(':target');
        if (!t || t.id !== c.slice(1)) back = true;
      } catch (e) { back = true; }
      if (back) { try { location.replace(c); } catch (e2) {} }
    }, 90);
  };
})();
