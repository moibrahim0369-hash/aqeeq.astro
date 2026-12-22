/* Fit each existing full-screen sheet under the current top bar without changing its original spacing on other routes. */
(() => {
  const bar = document.querySelector('body > header.aqh-header');
  const main = document.querySelector('body > main');
  if (!bar || !main) return;
  const root = document.documentElement;
  const links = Array.from(bar.querySelectorAll('.aq-strip a')).map(link => [link, new URL(link.href)]);
  let frame = 0, touched = null, saved = null;
  function restore() {
    if (!touched) return;
    if (saved.value) touched.style.setProperty('padding-top', saved.value, saved.priority);
    else touched.style.removeProperty('padding-top');
    touched = null; saved = null;
  }
  function fit() {
    frame = 0;
    restore();
    const hash = location.hash.slice(1).split('/')[0];
    const section = hash && document.getElementById(hash);
    if (!section || section.parentElement !== main || section.id === 'home' || !section.classList.contains('sec')) return;
    const style = getComputedStyle(section);
    if (style.position !== 'fixed' || style.display === 'none') return;
    const below = Math.ceil(bar.getBoundingClientRect().bottom) + 8;
    const top = parseFloat(style.top);
    const naturalPad = parseFloat(style.paddingTop) || 0;
    const pad = below - (Number.isFinite(top) ? top : 0);
    if (pad <= naturalPad) return;
    touched = section;
    saved = {value:section.style.getPropertyValue('padding-top'), priority:section.style.getPropertyPriority('padding-top')};
    section.style.setProperty('padding-top', pad + 'px', 'important');
  }
  function onRoute() {
    const current = new URL(location.href);
    const samePath = ([, dest]) => dest.pathname === current.pathname;
    const active = links.find(item => samePath(item) && item[1].hash && item[1].hash === current.hash)
      || links.find(item => samePath(item) && !item[1].hash);
    for (const item of links) {
      const [link] = item;
      if (item === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    queue();
  }
  function queue() { if (!frame) frame = requestAnimationFrame(fit); }
  new MutationObserver(queue).observe(root, {attributes:true, attributeFilter:['data-aqr','data-aq-route','dir']});
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(bar);
  else addEventListener('resize', queue, {passive:true});
  addEventListener('hashchange', onRoute);
  addEventListener('pageshow', onRoute);
  addEventListener('load', onRoute, {once:true});
  onRoute();
})();

/* Only the account shell contains the locally saved reading dashboard. */
(() => {
  if (!document.getElementById('account') || document.getElementById('aq-account-layout-style')) return;
  const css = document.createElement('link');
  css.id = 'aq-account-layout-style';
  css.rel = 'stylesheet';
  css.href = '/assets/css/aq-account-layout.css?v=202612122231';
  document.head.append(css);
})();

