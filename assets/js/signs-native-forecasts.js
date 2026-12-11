(() => {
  'use strict';
  const base = document.getElementById('sg-editorial');
  const picker = document.getElementById('picker');
  const page = document.getElementById('signs');
  if (!base || !picker || !page) return;

  const periods = { today:'اليوم', week:'الأسبوع', month:'الشهر', year:'السنة' };
  const signs = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const names = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const args = new URLSearchParams(location.search);
  const requestedSign = signs.indexOf(args.get('sign'));
  const buttons = Array.from(base.querySelectorAll('[data-sgf-period]'));
  const title = base.querySelector('[data-sgf-title]');
  const content = base.querySelector('[data-sgf-copy]');
  const cache = new Map();
  let period = Object.hasOwn(periods,args.get('forecast')) ? args.get('forecast') : 'today';
  let request = 0, prior = '', applied = false, retried = 0;

  const make = (name, value, cls) => {
    const n = document.createElement(name);
    if (value) n.textContent = value;
    if (cls) n.className = cls;
    return n;
  };
  // Copy only the text and the approved typographic elements from our published pages.
  const allowed = new Set(['P','B','STRONG','EM','I','UL','OL','LI','H3','H4','BR']);
  function copy(node, out) {
    if (node.nodeType === 3) { out.append(document.createTextNode(node.textContent)); return; }
    if (!allowed.has(node.nodeName)) return;
    const dest = make(node.nodeName.toLowerCase());
    node.childNodes.forEach(child => copy(child, dest));
    out.append(dest);
  }
  async function editorial(index, key) {
    const url = '/signs/' + signs[index] + '/' + key + '/';
    if (!cache.has(url)) {
      const job = fetch(url,{headers:{Accept:'text/html'}}).then(async response => {
        if (!response.ok) throw Error('Forecast status ' + response.status);
        const doc = new DOMParser().parseFromString(await response.text(),'text/html');
        const card = doc.getElementById('np-card');
        const heading = card?.querySelector('h2')?.textContent?.trim();
        const flow = card?.querySelector('.np-flow');
        if (card?.dataset.signIndex !== String(index) || !heading || !flow?.textContent.trim()) throw Error('Forecast content unavailable');
        return {heading, parts:Array.from(flow.children)};
      }).catch(error => { cache.delete(url); throw error; });
      cache.set(url,job);
    }
    return cache.get(url);
  }
  function waitForDaily() {
    return new Promise((resolve,reject) => {
      let remaining=24;
      const attempt = () => {
        if (window.AqSignDaily && window.AqLive && window.Astro) resolve(window.AqSignDaily);
        else if (--remaining) setTimeout(attempt,200);
        else reject(Error('Daily text unavailable'));
      };
      attempt();
    });
  }
  async function daily(index) {
    const D = await waitForDaily();
    const c = D.compose(index);
    if (!c?.paras?.length) throw Error('Daily text unavailable');
    const parts = [];
    if (c.lead) { const p=make('p'); p.append(make('strong',c.lead)); parts.push(p); }
    c.paras.forEach(t => parts.push(make('p',t)));
    if (c.q) { const p=make('p'); p.append(make('strong','سؤال اليوم: '),document.createTextNode(c.q)); parts.push(p); }
    const heading = new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
    return {heading,parts};
  }
  function showReading(data, key) {
    content.replaceChildren(make('p',data.heading,'sgf-date'));
    const first = key === 'today' ? 2 : 1;
    const readable = data.parts.filter(n => n.textContent.trim());
    const sample = make('div','','sgf-body');
    readable.slice(0,first).forEach(n => copy(n,sample));
    content.append(sample);
    if (readable.length > first) {
      const rest = make('details','','sgf-more');
      rest.append(make('summary','اقرأ التوقع كاملًا'));
      const body = make('div','','sgf-body');
      readable.slice(first).forEach(n => copy(n,body));
      rest.append(body);
      content.append(rest);
    }
  }
  async function refresh() {
    if (location.hash !== '#signs') return;
    const choices = Array.from(picker.querySelectorAll('.sg-pick'));
    if (choices.length !== 12) return;
    let mode = page.querySelector('[data-sgtab][aria-selected="true"]');
    if (!applied && requestedSign >= 0) {
      applied = true;
      if (mode?.dataset.sgtab === 'traits') page.querySelector('[data-sgtab="forecast"]')?.click();
      if (choices[requestedSign].getAttribute('aria-pressed') !== 'true') choices[requestedSign].click();
      mode = page.querySelector('[data-sgtab][aria-selected="true"]');
    }
    const index = choices.findIndex(el => el.getAttribute('aria-pressed') === 'true');
    base.hidden = mode?.dataset.sgtab === 'traits' || index < 0;
    if (base.hidden) return;
    const key = period;
    const sig = index + ':' + key + (key === 'today' ? ':' + new Date().toDateString() : '');
    if (sig === prior) return;
    prior = sig;
    const mine = ++request;
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.sgfPeriod === key)));
    title.textContent = 'توقعات برج ' + names[index];
    content.setAttribute('aria-busy','true');
    content.replaceChildren(make('p','جارٍ تحميل توقعات ' + periods[key] + '…','sgf-date'));
    try {
      const data = await (key === 'today' ? daily(index) : editorial(index,key));
      if (mine !== request) return;
      showReading(data,key);
      retried = 0;
    } catch (error) {
      if (mine !== request) return;
      content.replaceChildren(make('p','تعذّر تحميل القراءة الآن.','sgf-date'));
      const retry = make('button','إعادة المحاولة','sgf-retry'); retry.type='button';
      retry.addEventListener('click',() => { prior=''; refresh(); },{once:true});
      const link = make('a','فتح نسخة النص','sgf-fallback');
      link.href = '/signs/' + signs[index] + '/' + key + '/';
      content.append(retry,link);
      if (key === 'today' && retried++ === 0) setTimeout(() => { if (mine === request) { prior=''; refresh(); } },500);
    } finally { if (mine === request) content.removeAttribute('aria-busy'); }
  }
  for (const b of buttons) b.addEventListener('click',() => { period=b.dataset.sgfPeriod; refresh(); });
  new MutationObserver(refresh).observe(picker,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  page.addEventListener('click',e => { if (e.target.closest('[data-sgtab]')) queueMicrotask(refresh); });
  window.addEventListener('hashchange',refresh);
  window.addEventListener('focus',refresh);
  refresh();
})();
