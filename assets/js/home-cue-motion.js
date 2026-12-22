/* سهم «كل باب يكشف جزءاً منك»: بينزل بهدوء لتحت وبيخفت وبيتكرر (زي سكرول داون). الجملة ثابتة، بدون توهج.
   Web Animations API لأن @keyframes على صفحة الهوم بيتعطّل بعد التحميل. */
(function () {
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  function apply() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var g = document.querySelector('.aqh-cue svg');
    if (!g || g.getAnimations().length) return;
    g.animate(
      [{ transform: 'translateY(-4px)', opacity: 0 },
       { transform: 'translateY(0)', opacity: 1, offset: .3 },
       { transform: 'translateY(9px)', opacity: 0 }],
      { duration: 3200, iterations: Infinity, easing: 'ease-in-out' });
  }
  if (document.readyState === 'complete') { apply(); } else { addEventListener('load', apply); }
  [800, 2000, 4000, 7000].forEach(function (t) { setTimeout(apply, t); });
})();
