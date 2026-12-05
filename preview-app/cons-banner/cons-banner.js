/* preview only: the sheet script hides every .dfx-s-img child except tag+title with an inline
   !important rule; the glass banner needs the constellation figure and the general facts visible. */
(function () {
  var n = 0, t = setInterval(function () {
    var sh = document.getElementById('dfx-sheet');
    if (!sh) { if (++n > 2000) clearInterval(t); return; }
    var host = sh.querySelector('.dfx-s-img'); if (!host) return;
    [].forEach.call(host.querySelectorAll('.dfx-cons,.dfx-facts'), function (e) {
      if (e.style.getPropertyValue('display')) e.style.removeProperty('display');
    });
  }, 250);
})();
