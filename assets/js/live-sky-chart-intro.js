/* Scroll to the existing chart without changing its route or selected tab. */
(function () {
  const root=document.querySelector('body.aq-live-sky-tabs #sky');
  if (root && /^\/live-sky(?:\/|$)/.test(location.pathname)) {
    document.documentElement.setAttribute('data-aq-native-performance','');
    const brand=document.querySelector('a#top[href="#home"]');
    if(brand)brand.href='/';
  }
  const jump=root?.querySelector('.aq-sky-hero-jump');
  const chart=root?.querySelector('#aq-sky-map');
  if (!jump || !chart) return;
  jump.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chart.focus({preventScroll:true});
    chart.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
})();
