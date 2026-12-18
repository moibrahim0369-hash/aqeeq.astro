/* Optional traffic measurement. Nothing is sent to Google before consent. */
(() => {
  'use strict';
  if (!['aqeeqastro.com','www.aqeeqastro.com'].includes(location.hostname) || window.top !== window) return;
  if (window.__aqAnalyticsConsent) return;
  window.__aqAnalyticsConsent = true;
  const route = location.pathname.replace(/index\.html$/, '');
  if (!/^\/(?:[a-z0-9][a-z0-9-]*\/)*$/.test(route) || /^\/(?:assets|preview|preview-app|studio|reports|invest|account|checkout|auth)(?:\/|$)/.test(route)) return;
  const key = 'aq.analytics.preference.v1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  let choice = read(), frame;
  function start() {
    if (frame || choice !== 'yes') return;
    let ref = '';
    try {
      const u = new URL(document.referrer);
      if (/^https?:$/.test(u.protocol) && u.hostname !== location.hostname) ref = u.origin + '/';
    } catch {}
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'قياس زيارات عقيق أسترو';
    frame.setAttribute('aria-hidden', 'true');
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/assets/analytics/measurement.html#' + new URLSearchParams({ route, ref });
    document.body.append(frame);
  }
  function stop() {
    if (frame) { frame.remove(); frame = null; }
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!/^_ga(?:_LBG4F0V767)?$/.test(name)) continue;
      for (const domain of ['', '; Domain=aqeeqastro.com']) document.cookie = name+'=; Max-Age=0; Path=/; Secure'+domain;
    }
  }
  function init() {
    const box = document.createElement('aside');
    box.dir = 'rtl';
    box.setAttribute('aria-label','اختيار إحصاءات الزيارات');
    box.className = 'aq-ga-box';
    const note = document.createElement('span');
    note.textContent = 'نستخدم Google Analytics لقياس الزيارات. يمكنك الرفض أو تغيير اختيارك لاحقًا.';
    const buttons = document.createElement('div');
    const button = (label, action) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.addEventListener('click', action);
      return b;
    };
    const settings = button('إعدادات إحصاءات الزيارات', () => { box.hidden = !box.hidden; if (!box.hidden) accept.focus(); });
    const set = (next) => {
      if (choice !== next) {
        choice = next;
        try { localStorage.setItem(key, next); } catch {}
        if (next === 'yes') start(); else stop();
      }
      box.hidden = true;
      settings.focus({preventScroll:true});
    };
    const accept = button('موافقة', () => set('yes'));
    const refuse = button('رفض', () => set('no'));
    buttons.append(accept, refuse);
    box.append(note, buttons);
    box.hidden = choice === 'yes' || choice === 'no';
    const slot = document.createElement('div');
    slot.className = 'aq-ga-settings'; slot.append(settings);
    const style = document.createElement('style');
    style.textContent = '.aq-ga-box[hidden]{display:none!important}.aq-ga-box{position:fixed;z-index:1100;bottom:max(1rem,env(safe-area-inset-bottom));right:1rem;left:1rem;max-width:27rem;margin-inline:auto;padding:.75rem 1rem;border:1px solid #d5bd85;border-radius:1rem;background:#fffaf0;color:#3b2330;box-shadow:0 6px 24px #32132226;font:normal .88rem/1.6 system-ui;text-align:right}.aq-ga-box div{display:flex;gap:.45rem;margin-top:.45rem}.aq-ga-box button,.aq-ga-settings button{font:inherit;cursor:pointer;background:#fffaf0;color:#612336;border:1px solid #bca572;border-radius:.65rem;padding:.38rem .8rem}.aq-ga-box button:first-child{background:#612336;color:#fff}.aq-ga-settings{text-align:center;padding:.5rem;color:#612336;font:normal .78rem/1.6 system-ui}';
    document.head.append(style);
    document.body.append(slot, box);
    if (choice === 'yes') start();
    window.addEventListener('storage', (event) => {
      if (event.key !== key) return;
      choice = read();
      if (choice === 'yes') start(); else stop();
      box.hidden = choice === 'yes' || choice === 'no';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
