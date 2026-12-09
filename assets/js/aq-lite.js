/* يقيس سلاسة الصفحة بعد التحميل. لو الجهاز بطيء (فريمات قليلة أو مهام طويلة) يضيف html.aq-lite ويحفظها يوم واحد، بعد عينة 6 ثواني بدل 3. */
(function(){if(window.__aqLite)return;window.__aqLite=1;
var h=document.documentElement,KEY="aq-lite-v1",DAYS=864e5;
function on(){h.classList.add("aq-lite")}
try{var s=localStorage.getItem(KEY);if(s&&Date.now()-(+s)<DAYS)on();else if(s)localStorage.removeItem(KEY)}catch(e){}
try{if(matchMedia("(prefers-reduced-motion:reduce)").matches)on()}catch(e){}
if(h.classList.contains("aq-lite"))return;
var lt=0;try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){lt+=e.duration})}).observe({entryTypes:["longtask"]})}catch(e){}
function sample(){
 if(document.hidden){document.addEventListener("visibilitychange",function f(){if(!document.hidden){document.removeEventListener("visibilitychange",f);setTimeout(sample,1500)}});return}
 var n=0,t0=performance.now(),lt0=lt;
 (function f(){n++;var el=performance.now()-t0;
  if(document.hidden){setTimeout(sample,1500);return}
  if(el<6000){requestAnimationFrame(f);return}
  var fps=n/(el/1000),busy=lt-lt0;
  window.__aqLiteStat={fps:+fps.toFixed(1),busy:Math.round(busy)};
  if(fps<30){on();try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}}
 })()}
function start(){setTimeout(sample,5000)}
function go(){if(h.classList.contains("aq-ready"))start();else{var i=setInterval(function(){if(h.classList.contains("aq-ready")){clearInterval(i);start()}},400);setTimeout(function(){clearInterval(i)},60000)}}
if(document.readyState==="complete")go();else window.addEventListener("load",go);
})();

/* مسار الحياة: تحميل طبقة الكروت البيضاء الزجاجية (بتشتغل بس لما تكون صفحة النتيجة موجودة) */
(function () {
  function go() {
    try {
      if (!document.getElementById('lpresult')) return;
      if (!document.querySelector('link[data-lpm]')) {
        var l = document.createElement('link');
        l.rel = 'stylesheet'; l.href = 'assets/css/lp-matrix-cards.css?v=3'; l.setAttribute('data-lpm', '1');
        document.head.appendChild(l);
      }
      if (!document.querySelector('script[data-lpm]')) {
        var s = document.createElement('script');
        s.src = 'assets/js/lp-matrix-cards.js?v=3'; s.defer = true; s.setAttribute('data-lpm', '1');
        document.head.appendChild(s);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
