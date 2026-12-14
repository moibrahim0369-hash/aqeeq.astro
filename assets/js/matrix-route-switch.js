/* The three calculators are already in this document. Keep the anchors as
   canonical links for new tabs and no-JS, but switch in place on an ordinary tap. */
(() => {
  const routes = {
    '/destiny-matrix/': 'matrix',
    '/destiny-matrix-compatibility/': 'matrix-compat',
    '/destiny-matrix-child/': 'matrix-child'
  };
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('nav[data-matrix-mode-links] a');
    if (!link || link.target || link.hasAttribute('download')) return;
    const id = routes[link.pathname];
    const dest = id && document.getElementById(id);
    if (!dest?.hasAttribute('data-matrix-flow')) return;
    event.preventDefault();
    if (location.hash === '#' + id) return;
    location.hash = id;
    // Leave history and forms intact; avoid the site's whole-page view transition.
  }, true);
})();
