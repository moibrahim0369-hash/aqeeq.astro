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
    note.textContent = 'نستخدم ملفات الكوكيز الاختيارية لفهم استخدامك للموقع وتحسينه. يمكنك الموافقة أو الرفض.';
    const buttons = document.createElement('div');
    const button = (label, action) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.addEventListener('click', action);
      return b;
    };
    let openedFromPrivacy = false;
    const settings = button('تغيير اختيارات الكوكيز', () => {
      openedFromPrivacy = true;
      box.hidden = false;
      accept.focus();
    });
    settings.className = 'aq-ga-privacy-button';
    const set = (next) => {
      if (choice !== next) {
        choice = next;
        try { localStorage.setItem(key, next); } catch {}
        if (next === 'yes') start(); else stop();
      }
      box.hidden = true;
      if (openedFromPrivacy) settings.focus({preventScroll:true});
      openedFromPrivacy = false;
    };
    const accept = button('موافق', () => set('yes'));
    const refuse = button('رفض', () => set('no'));
    buttons.append(accept, refuse);
    box.append(note, buttons);
    box.hidden = choice === 'yes' || choice === 'no';
    const addPrivacySettings = () => {
      const article = document.querySelector('#privacy .sp-body');
      if (!article || article.contains(settings)) return Boolean(article);
      const block = document.createElement('section');
      block.className = 'aq-ga-privacy';
      const title = document.createElement('h2');
      title.textContent = 'قياس الزيارات والكوكيز';
      const text = document.createElement('p');
      text.textContent = 'قياس الزيارات اختياري. يمكنك الموافقة عليه أو رفضه في أي وقت من هنا.';
      block.append(title, text, settings);
      article.append(block);
      return true;
    };
    function installPrivacySettings() {
      if (!addPrivacySettings()) {
        const observer = new MutationObserver(() => { if (addPrivacySettings()) observer.disconnect(); });
        observer.observe(document.body, {childList:true, subtree:true});
        setTimeout(() => observer.disconnect(), 3000);
      }
      window.addEventListener('hashchange', () => { if (location.hash === '#privacy') addPrivacySettings(); });
    }
    const style = document.createElement('style');
    style.textContent = '.aq-ga-box[hidden]{display:none!important}.aq-ga-box{position:fixed;z-index:1100;bottom:max(1rem,env(safe-area-inset-bottom));right:1rem;left:1rem;max-width:27rem;margin-inline:auto;padding:.75rem 1rem;border:1px solid #d5bd85;border-radius:1rem;background:#fffaf0;color:#3b2330;box-shadow:0 6px 24px #32132226;font:normal .88rem/1.6 system-ui;text-align:right}.aq-ga-box div{display:flex;gap:.45rem;margin-top:.45rem}.aq-ga-box button,.aq-ga-privacy-button{font:inherit;cursor:pointer;background:#fffaf0;color:#612336;border:1px solid #bca572;border-radius:.65rem;padding:.38rem .8rem}.aq-ga-box button{min-height:44px;flex:1}.aq-ga-box button:hover,.aq-ga-privacy-button:hover{background:#f4e7ca}.aq-ga-box button:focus-visible,.aq-ga-privacy-button:focus-visible{outline:2px solid #612336;outline-offset:2px}';
    document.head.append(style);
    document.body.append(box);
    const ready = () => { installPrivacySettings(); if (choice === 'yes') start(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once:true});
    else ready();
    window.addEventListener('storage', (event) => {
      if (event.key !== key) return;
      choice = read();
      if (choice === 'yes') start(); else stop();
      box.hidden = choice === 'yes' || choice === 'no';
    });
  }
  if (document.body) init();
  else {
    const observer = new MutationObserver(() => { if (document.body) { observer.disconnect(); init(); } });
    observer.observe(document.documentElement, {childList:true});
  }
})();
