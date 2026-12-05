/* مقالات الأبراج ليها صفحتها (signs.html) — بنشيلها من مكتبة المحتوى المميز
   عشان ما تتكررش. مفيش أي حذف من featured-content.json: الفلترة على القراءة بس،
   وصفحة الأبراج بتحمّل featured-store لوحدها فبتفضل شايفة كل حاجة. */
(function () {
  'use strict';
  var SHARED = ['sun-in-twelve-signs', 'moon-in-twelve-signs', 'mars-in-twelve-signs', 'moon-in-signs',
    'rising-sign-compatibility', 'venus-sign-compatibility', 'synastry-vs-sun-sign'];
  var MYTH = /^(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)-myth$/;
  function hidden(a) {
    if (!a || !a.slug) return false;
    if (a.category === 'أساسيات الأبراج') return true;
    if (a.category === 'الكواكب') return true;
    if (a.category === 'العبور') return true;
    if (a.category === 'التراجعات') return true;
    if (SHARED.indexOf(a.slug) > -1) return true;
    return MYTH.test(a.slug);
  }
  window.AQ_LIB_HIDDEN = hidden;
  var orig = window.AQ_FC;
  if (typeof orig !== 'function') return;
  window.AQ_FC = function () {
    return orig.apply(null, arguments).then(function (d) {
      if (d && Array.isArray(d.articles)) d.articles = d.articles.filter(function (a) { return !hidden(a); });
      return d;
    });
  };
})();
