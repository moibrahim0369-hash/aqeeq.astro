/* Anchor retry for the bold-articles page's back arrow.
   The arrow returns to ./#dfx-tr, but that section is built by the daily
   script during render, so on a slow first paint the browser has nothing to
   scroll to and silently lands at the top. This retries the jump once after
   render, and only when the hash target is still missing. It never moves the
   page for any other hash. */
(function () {
  var ID = 'dfx-tr';
  function jump() {
    var el = document.getElementById(ID);
    if (!el) return false;
    el.scrollIntoView({ block: 'start', behavior: 'auto' });
    return true;
  }
  function start() {
    if (location.hash !== '#' + ID) return;
    if (jump()) return;
    setTimeout(jump, 1200);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
