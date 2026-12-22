/* يقيس ارتفاع الهيدر الظاهر فعلاً ويضبط فراغ أعلى الصفحات الداخلية. عرض فقط. */
(function () {
  var r = document.documentElement;
  function set() {
    /* أثناء فتح ورقة سفلية يغطي الغطاء الهيدر فيُقرأ كأنه مخفي؛ نُبقي القيمة السابقة كي لا يقفز المحتوى */
    if (r.classList.contains('aqm-sheet-open') || document.querySelector('.aqm-sheet:not([hidden])')) return;
    var h = document.querySelector('.aqh-header'); var v = 0;
    if (h) { var b = h.getBoundingClientRect(); var cs = getComputedStyle(h); if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.1 && b.bottom > 4) { var hit = document.elementFromPoint(Math.max(2, window.innerWidth / 2), Math.min(b.bottom - 4, 40)); if (hit && hit.closest && hit.closest('.aqh-header')) v = Math.max(0, Math.min(120, Math.round(b.bottom))); } }
    r.style.setProperty('--aq-hdr', v + 'px');
  }
  if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute('data-aq-home-stable')){
    var pending=0;function queue(){if(!pending)pending=requestAnimationFrame(function(){pending=0;set();});}
    var head=document.querySelector('.aqh-header');
    if(head&&window.ResizeObserver)new ResizeObserver(queue).observe(head);
    ['resize','orientationchange','load','hashchange'].forEach(function(e){window.addEventListener(e,queue,{passive:true});});
    window.addEventListener('scroll',function(){if(!/^(#home)?$/.test(location.hash))queue();},{passive:true});
    queue();return;
  }
  ['resize', 'hashchange', 'scroll', 'load', 'orientationchange'].forEach(function (e) { window.addEventListener(e, set, { passive: true }); });
  document.addEventListener('DOMContentLoaded', set); set(); setInterval(set, 800);
})();
