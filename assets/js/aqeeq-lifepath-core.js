/* AQEQ ASTRO · Life Path core — الدالة المرجعية الوحيدة لمسار الحياة.
 * المنهج المقفل: جمع كل خانات اليوم والشهر والسنة، ثم الاختزال مع إبقاء 11 و22 و33 عند المجموع النهائي.
 * كل صفحات الموقع تستدعي هذه الدالة حتى يظهر الرقم نفسه في كل مكان. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AqeqLifePathCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var MASTERS = Object.freeze([11, 22, 33]);
  function digitSum(n) { return String(Math.abs(Math.trunc(Number(n)))).split('').reduce(function (s, c) { return s + (+c || 0); }, 0); }
  function reduceKeepMaster(n) {
    n = Math.abs(Math.trunc(Number(n)));
    while (n > 9 && MASTERS.indexOf(n) < 0) n = digitSum(n);
    return n;
  }
  function validDate(d, m, y) {
    d = Number(d); m = Number(m); y = Number(y);
    if (![d,m,y].every(Number.isInteger) || y < 1 || y > 9999 || m < 1 || m > 12 || d < 1) return false;
    var leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    return d <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }
  function lifePath(d, m, y) {
    if (!validDate(d, m, y)) return null;
    return reduceKeepMaster(digitSum(d) + digitSum(m) + digitSum(y));
  }
  function fromISO(str) {
    var p = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(str || '').trim());
    if (!p) return null;
    return lifePath(+p[3], +p[2], +p[1]);
  }
  return Object.freeze({ MASTERS: MASTERS, digitSum: digitSum, reduceKeepMaster: reduceKeepMaster, lifePath: lifePath, fromISO: fromISO });
});
