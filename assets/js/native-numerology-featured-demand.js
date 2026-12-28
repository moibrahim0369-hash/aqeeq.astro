/* Native number calculators do not display the Home/article panels. The legacy
 * shared shell initializes their readers anyway; wait until the visitor asks
 * for articles, search or notifications before downloading the full corpus.
 * Do not change AQ_FC's normal cache, parsing, authorization or retry behavior.
 */
(function () {
  'use strict';
  var routes = /^\/(?:destiny-matrix(?:-child|-compatibility)?|life-path(?:-compatibility)?)\/(?:index\.html)?$/;
  if (!routes.test(location.pathname) || !window.AqNativeRoute || typeof window.AQ_FC !== 'function') return;
  function numberScreen() {
    var hash = location.hash || window.AqNativeRoute.hash || '';
    return /^#(?:matrix(?:-child|-compat)?|lifepath(?:-compat)?)(?:$|[/?])/.test(hash);
  }
  if (!numberScreen()) return;
  var previous = window.AQ_FC, opened = false, release;
  var demand = new Promise(function (resolve) { release = resolve; });
  function open() {
    if (opened) return;
    opened = true;
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('hashchange', onNavigate, true);
    window.removeEventListener('popstate', onNavigate, true);
    release();
  }
  function onClick(event) {
    var source = event.target && event.target.closest && event.target.closest('#aq-bell,[data-aqh-search],[data-aqn-search]');
    if (source) open();
  }
  function onNavigate() { if (!numberScreen()) open(); }
  window.AQ_FC = function () {
    if (opened) return previous.apply(this, arguments);
    var args = arguments, self = this;
    return demand.then(function () { return previous.apply(self, args); });
  };
  document.addEventListener('click', onClick, true);
  window.addEventListener('hashchange', onNavigate, true);
  window.addEventListener('popstate', onNavigate, true);
})();
