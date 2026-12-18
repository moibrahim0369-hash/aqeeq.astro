/* A minimal same-origin frame keeps enhanced measurement off the site's forms and links. */
(() => {
  'use strict';
  if (parent === window || !['aqeeqastro.com','www.aqeeqastro.com'].includes(location.hostname)) return;
  try { if (parent.location.origin !== location.origin || localStorage.getItem('aq.analytics.preference.v1') !== 'yes') return; } catch { return; }
  const opts = new URLSearchParams(location.hash.slice(1));
  const route = opts.get('route');
  if (!route || route.length > 220 || !/^\/(?:[a-z0-9][a-z0-9-]*\/)*$/.test(route)) return;
  let ref = '';
  try {
    const u = new URL(opts.get('ref'));
    if (/^https?:$/.test(u.protocol) && u.hostname !== location.hostname) ref = u.origin + '/';
  } catch {}
  history.replaceState(null, '', route);
  Object.defineProperty(document, 'referrer', { value: ref });
  document.title = 'عقيق أسترو';
  const id = 'G-LBG4F0V767';
  const page = {page_location: 'https://aqeeqastro.com' + route, page_referrer: ref};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  gtag('js', new Date());
  gtag('set', {...page, page_title:'عقيق أسترو'});
  gtag('config', id, {...page, send_page_view:true, allow_google_signals:false, allow_ad_personalization_signals:false});
  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(tag);
})();
