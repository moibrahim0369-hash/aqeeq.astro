/* Scroll to the existing chart without changing its route or selected tab. */
(function () {
  const root=document.querySelector('body.aq-live-sky-tabs #sky');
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
