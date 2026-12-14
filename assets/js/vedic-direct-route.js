/* Old directory bookmarks land on the current Vedic tab, not another list. */
(() => {
  const params = new URLSearchParams(location.search);
  if (location.pathname === '/vedic-varga-charts/' && location.hash === '#astro-maps/sidereal' && !params.has('vedic')) {
    location.replace('/?maps=vedic#individual');
    return;
  }
  if (params.get('maps') !== 'vedic') return;
  const select = () => {
    if (location.hash === '#individual') document.getElementById('mg-tab-vedic')?.click();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', select, {once:true});
  else select();
})();
