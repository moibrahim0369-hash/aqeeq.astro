/* Browser navigation; retain the tab bar for the installed standalone app. */
(function () {
  'use strict';
  var root = document.documentElement;
  var installed = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (installed) root.setAttribute('data-aqn-installed', '');

  // The existing router may delay the hash change for its entrance animation.
  var signupIntent = false;
  function showSignup() {
    if (!signupIntent || location.hash !== '#account') return;
    signupIntent = false;
    var user = document.getElementById('acct-user');
    var tab = document.querySelector('#account .acct-tabs [data-mode="signup"]');
    if (tab && (!user || user.hidden)) tab.click();
  }
  window.addEventListener('hashchange', function () {
    if (location.hash === '#account') showSignup();
    else signupIntent = false;
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-aqn-signup]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    signupIntent = true;
    showSignup();
  });

  document.addEventListener('DOMContentLoaded', function () {
    var user = document.getElementById('acct-user');
    var signup = document.querySelector('#aqh-menu [data-aqn-signup]');
    if (!user || !signup) return;
    var sync = function () { signup.hidden = !user.hidden; };
    new MutationObserver(sync).observe(user, { attributes: true, attributeFilter: ['hidden'] });
    sync();
  });
})();
