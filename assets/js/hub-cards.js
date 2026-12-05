/* اكتشف hub cards: gives each card its image.
   The card markup stays as it is in index.html; this only sets --img so the
   stylesheet can paint it. One image per card, no image used twice, all taken
   from the free pool in assets/images/daily/_registry.json. */
(function () {
  var IMG = [
    'starhands',        // الخريطة الفلكية
    'walker',           // مسار الحياة
    'hexaglow',         // المصفوفة
    'redhorizon',       // الخرائط الفلكية الغربية
    'templedolphins',   // الخريطة الفيدية
    'witch',            // خرائط أخرى
    'swingmoon',        // خريطة التوافق الفلكي
    'hughaze',          // توافق مسارات الحياة
    'roseflame'         // توافق مصفوفة القدر
  ];

  function apply() {
    var cards = document.querySelectorAll('#aqh-cardswap .aqh-system');
    for (var i = 0; i < cards.length; i++) {
      var name = IMG[i];
      if (!name) continue;
      // the maps slide keeps its original icon cards, no photos
      if (cards[i].closest('#services-catalog-more')) continue;
      // absolute, because a relative url() inside a custom property resolves
      // against the stylesheet that uses it, not against the page
      var abs = new URL('assets/images/daily/' + name + '.jpg', document.baseURI).href;
      cards[i].style.setProperty('--img', "url('" + abs + "')");
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
  // the cardswap can rebuild its slides, so re-apply when it does
  var t = 0;
  new MutationObserver(function () {
    clearTimeout(t);
    t = setTimeout(apply, 120);
  }).observe(document.body, { childList: true, subtree: true });
})();
