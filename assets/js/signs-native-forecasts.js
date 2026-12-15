(() => {
  'use strict';
  const base = document.getElementById('sg-editorial');
  const picker = document.getElementById('picker');
  const page = document.getElementById('signs');
  const pane = page?.querySelector('#panel');
  if (!base || !picker || !page || !pane) return;
  base.setAttribute('role','tabpanel');
  base.setAttribute('aria-labelledby','sgf-native-tab');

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
  let active = args.has('forecast'), nativeSelection = 'pulse';

  // The host re-creates its native tab row on every sign/tab selection. Reattach
  // our existing panel and tab after each native render; don't replace its engine.
  function syncTabs() {
    const row = pane.querySelector('.sg-tabs-sub');
    const onPage = location.hash === '#signs';
    if (!row) {
      pane.classList.remove('sgf-open');
      base.hidden = true;
      return null;
    }
    const original = Array.from(row.querySelectorAll('button[data-sgsub]'));
    if (original.length !== 3) return null;
    const nativeActive = original.find(b => b.getAttribute('aria-selected') === 'true');
    if (nativeActive) nativeSelection = nativeActive.dataset.sgsub;
    let tab = row.querySelector('#sgf-native-tab');
    if (!tab) {
      tab = make('button');
      tab.type = 'button';
      tab.id = 'sgf-native-tab';
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',base.id);
      tab.innerHTML = '<i class="sg-sti" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1zM4 9h16M8 3v3m8-3v3m-7 8h6m-3-3v6"/></svg></i><span>التوقعات</span>';
      row.append(tab);
      // The original stylesheet fixes the number of columns to three.
      row.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr))','important');
    }
    if (base.parentElement !== pane) row.after(base);
    const open = active && onPage;
    original.forEach(b => {
      const current = !open && b.dataset.sgsub === nativeSelection;
      b.setAttribute('aria-selected',String(current));
      b.tabIndex = current ? 0 : -1;
    });
    tab.setAttribute('aria-selected',String(open));
    tab.tabIndex = open ? 0 : -1;
    pane.classList.toggle('sgf-open',open);
    base.hidden = !open;
    return row;
  }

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
    let row = syncTabs();
    if (location.hash !== '#signs') return;
    const choices = Array.from(picker.querySelectorAll('.sg-pick'));
    if (choices.length !== 12) return;
    let mode = page.querySelector('[data-sgtab][aria-selected="true"]');
    if (!applied && requestedSign >= 0) {
      applied = true;
      if (mode?.dataset.sgtab === 'traits') page.querySelector('[data-sgtab="forecast"]')?.click();
      if (choices[requestedSign].getAttribute('aria-pressed') !== 'true') choices[requestedSign].click();
      mode = page.querySelector('[data-sgtab][aria-selected="true"]');
      row = syncTabs();
    }
    const index = choices.findIndex(el => el.getAttribute('aria-pressed') === 'true');
    if (!row || !active || mode?.dataset.sgtab === 'traits' || index < 0) return;
    const key = period;
    const sig = index + ':' + key + (key === 'today' ? ':' + new Date().toDateString() : '');
    if (sig === prior) return;
    prior = sig;
    const mine = ++request;
    buttons.forEach(b => {
      const current = b.dataset.sgfPeriod === key;
      b.setAttribute('aria-pressed',String(current));
      // Host styles use many important selectors targeting all sign controls.
      // Scope the guaranteed contrast to these four buttons only.
      b.style.setProperty('background',current ? '#6b263a' : 'transparent','important');
      b.style.setProperty('color',current ? '#fff8eb' : '#4b222f','important');
      b.style.setProperty('border-color',current ? '#6b263a' : 'transparent','important');
    });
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
  new MutationObserver(refresh).observe(pane,{childList:true});
  // Let the host's original button handler run for its three tabs. Restore the
  // selected state first, including if the host doesn't re-render the same tab.
  page.addEventListener('click',e => {
    if (e.target.closest('#sgf-native-tab')) {
      active = true;
      refresh();
    } else if (e.target.closest('.sg-tabs-sub [data-sgsub]')) {
      if (active) {
        active = false;
        syncTabs();
      }
      queueMicrotask(refresh);
    } else if (e.target.closest('[data-sgtab]')) {
      if (e.target.closest('[data-sgtab]').dataset.sgtab === 'traits') active = false;
      queueMicrotask(refresh);
    }
  },true);
  page.addEventListener('keydown',e => {
    const row = e.target.closest('.sg-tabs-sub');
    if (!row || !['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
    const tabs = Array.from(row.querySelectorAll('button[role="tab"]'));
    const at = tabs.indexOf(e.target);
    if (at < 0) return;
    e.preventDefault();
    const rtl = getComputedStyle(row).direction === 'rtl';
    const offset = (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
    const target = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs.at(-1) : tabs[(at + offset + tabs.length) % tabs.length];
    const native = target.dataset.sgsub;
    target.click();
    queueMicrotask(() => (native ? pane.querySelector('[data-sgsub="' + native + '"]') : pane.querySelector('#sgf-native-tab'))?.focus());
  });
  window.addEventListener('hashchange',refresh);
  window.addEventListener('focus',refresh);
  refresh();
})();

/* سياق واحد للتنقل بين D1 وD9 وبقية الخرائط الفيدية. */
(() => {
  const saveNatalDraft = () => {
    try {
      const ctx = window.AqeeqChartContext, n = ctx?.getNatal?.();
      if (!n || !n.y || !n.m || !n.d || !n.placeName || !ctx?.cityIndexByName || ctx.cityIndexByName(n.placeName) < 0) return;
      const pad = value => String(value).padStart(2,'0');
      const payload = JSON.stringify({date:n.y+'-'+pad(n.m)+'-'+pad(n.d),time:n.known?pad(n.hh)+':'+pad(n.mm):'',noTime:!n.known,city:n.placeName,name:n.name||'',gender:n.gender||''});
      sessionStorage.setItem('aq-vedic-birth-v1',payload);
      localStorage.setItem('aq-last-birth-v1',payload);
    } catch (_) {}
  };
  document.addEventListener('aqeeq:natal-ready',saveNatalDraft);
})();

/* لا يُعرض شرط D1 منفردًا كحكم بيتري نهائي. */
(() => {
  const core = window.AqDoshaCore;
  if (!core?.compute || core.__aqPitruQualified) return;
  const compute = core.compute;
  core.compute = function (chart) {
    const result = compute(chart), pitru = result?.doshas?.pitru;
    if (pitru?.present) {
      pitru.present = 'partial';
      pitru.cancel = Array.from(new Set([...(pitru.cancel || []), 'هذه علامة أولية في D1 وليست إثباتًا لبيتري دوشا كاملة. يُراجع الحكم مع الشمس وD12 والنظرات والتخفيفات.']));
    }
    return result;
  };
  core.__aqPitruQualified = true;
  if (window.AqDoshaTexts?.doshas?.pitru) window.AqDoshaTexts.doshas.pitru.name = 'مؤشر بيتري محتمل';
})();

/* جدول الحقائق الفيدي: يشرح الحالة الحسابية بدل أيقونات مبهمة. */
(() => {
  const VC = window.AqVedicChart;
  if (!VC?.mount || VC.__aqFactsTable) return;
  const mount = VC.mount;
  const signs = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const nk = ['أشويني','بهراني','كريتيكا','روهيني','مريغاشيرا','أردرا','بونارفاسو','بوشيا','أشليشا','ماغا','بورفا فالغوني','أوتارا فالغوني','هاستا','تشيترا','سواتي','فيشاكا','أنورادا','جيشتا','مولا','بورفا أشادا','أوتارا أشادا','شرافانا','دهانيشتا','شاتابيشا','بورفا بهادرابادا','أوتارا بهادرابادا','ريفاتي'];
  const ex = {sun:0,moon:1,mars:9,mercury:5,jupiter:3,venus:11,saturn:6};
  const own = {sun:[4],moon:[3],mars:[0,7],mercury:[2,5],jupiter:[8,11],venus:[1,6],saturn:[9,10]};
  const rel = {sun:{moon:'صديق',mars:'صديق',jupiter:'صديق',venus:'عدو',saturn:'عدو',mercury:'محايد'},moon:{sun:'صديق',mercury:'صديق'},mars:{sun:'صديق',moon:'صديق',jupiter:'صديق',mercury:'عدو',venus:'محايد',saturn:'محايد'},mercury:{sun:'صديق',venus:'صديق',mars:'محايد',jupiter:'محايد',saturn:'محايد',moon:'عدو'},jupiter:{sun:'صديق',moon:'صديق',mars:'صديق',mercury:'عدو',venus:'عدو',saturn:'محايد'},venus:{mercury:'صديق',saturn:'صديق',mars:'محايد',jupiter:'محايد',sun:'عدو',moon:'عدو'},saturn:{mercury:'صديق',venus:'صديق',jupiter:'محايد',mars:'محايد',sun:'عدو',moon:'عدو'}};
  const lord = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  const names = {sun:'الشمس',moon:'القمر',mars:'المريخ',mercury:'عطارد',jupiter:'المشتري',venus:'الزهرة',saturn:'زحل',node:'راهو',ketu:'كيتو'};
  const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const degree = lon => { const d=((lon%30)+30)%30, g=Math.floor(d), m=Math.floor((d-g)*60); return g+'°'+String(m).padStart(2,'0')+'′'; };
  function state(x,items){
    const p=((x.lon%30)+30)%30, out=[];
    if(x.key in ex){ if(ex[x.key]===x.sign)out.push('مرتفع'); else if((ex[x.key]+6)%12===x.sign)out.push('هابط'); else if(own[x.key]?.includes(x.sign))out.push('في بيته'); else { const r=rel[x.key]?.[lord[x.sign]]; if(r)out.push(r); } }
    if(x.retro)out.push('متراجع');
    const sun=items.find(y=>y.key==='sun'); if(sun&&['moon','mars','mercury','jupiter','venus','saturn'].includes(x.key)){const a=Math.abs(((x.lon-sun.lon+540)%360)-180), lim={moon:12,mars:17,mercury:14,jupiter:11,venus:10,saturn:15}[x.key]-(x.retro&&['mercury','venus'].includes(x.key)?2:0);if(a<=lim)out.push('محترق');}
    const water=[3,7,11].includes(x.sign)&&p>=29.2, fire=[0,4,8].includes(x.sign)&&p<0.8; if(water||fire)out.push('غاندانتا');
    return out.length?out.join(' · '):'طبيعي';
  }
  VC.mount=function(host,ch,natal,only){
    mount.apply(this,arguments);
    if(!host || only===undefined || String(only)!=='1' || host.querySelector('.aq-vedic-facts'))return;
    const map=VC.build(ch,1), rows=map.items.map(x=>{const n=Math.floor(x.lon/(360/27))%27,p=Math.floor((x.lon%(360/27))/(360/108))+1;return '<tr><th>'+esc(names[x.key]||x.name)+'</th><td>'+signs[x.sign]+'</td><td dir="ltr">'+degree(x.lon)+'</td><td>'+ (x.house+1)+'</td><td>'+nk[n]+' '+p+'</td><td>'+esc(state(x,map.items))+'</td></tr>';}).join('');
    const box=document.createElement('section'); box.className='aq-vedic-facts'; box.innerHTML='<h5>جدول الكواكب والحالات</h5><p>الكرامة والحالة موضحتان بسببها: البرج، الرجوع، القرب من الشمس، أو حدّ غاندانتا.</p><div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>البرج</th><th>الدرجة</th><th>البيت</th><th>المنزلة / القدم</th><th>الحالة</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    host.appendChild(box);
  };
  VC.__aqFactsTable=true;
})();

/* الداشا تعرض القاهرة افتراضيًا، مع إبقاء توقيت الجهاز وUTC كاختيارات صريحة. */
(() => {
  const api = window.AqPratyantar;
  if (!api?.createCard || api.__aqCairoZone) return;
  const create = api.createCard;
  api.createCard = function () {
    const card = create.apply(this, arguments), select = card?.querySelector?.('.vpd-zone');
    if (!select || select.querySelector('option[value="Asia/Cairo"]')) return card;
    const cairo = document.createElement('option');
    cairo.value = 'Asia/Cairo'; cairo.textContent = 'Asia/Cairo · توقيت عقيق';
    select.prepend(cairo); select.value = 'Asia/Cairo';
    select.dispatchEvent(new Event('change'));
    return card;
  };
  api.__aqCairoZone = true;
})();

/* بعض صفحات الخرائط تُعرّف المحرك بعد هذا الملف. أعد ربط الإضافات مرة واحدة
   بعد اكتمال التحميل، من غير polling دائم أو إعادة إنشاء واجهة المستخدم. */
(() => {
  let tries = 0;
  const retry = () => {
    const ready = window.AqVedicChart?.mount && window.AqPratyantar?.createCard;
    if (ready && !window.__aqVedicHooksReloaded) {
      window.__aqVedicHooksReloaded = true;
      const script = document.createElement('script');
      script.src = Array.from(document.scripts).find(s => /signs-native-forecasts\.js/.test(s.src))?.src + '&vedic-hooks=1';
      if (script.src && script.src !== 'undefined&vedic-hooks=1') document.head.appendChild(script);
      return;
    }
    if (!ready && tries++ < 30) setTimeout(retry, 250);
  };
  document.addEventListener('aqeeq:natal-ready', retry);
  retry();
})();

/* حارس إصدار موحّد للـVargas: لا يغيّر أي درجة أو قاعدة حساب؛ يوضح المنهج
   ويمنع خلط الرسم الغربي داخل صفحات الفيدي، حتى عند فتح أي خريطة مباشرة. */
(() => {
  const SPECIAL = new Set(['D5', 'D6', 'D8', 'D11']);
  const SENSITIVE = new Set(['D30', 'D40', 'D45', 'D60']);
  const noteFor = text => {
    const m = /\bD(?:1|2|3|4|5|6|7|8|9|10|11|12|16|20|24|27|30|40|45|60)\b/.exec(text || '');
    const key = m?.[0] || '';
    let copy = 'نظام الحساب: سيديريال لاهيري · تقسيمات باراشارا · البيوت بالبرج الكامل. الرسم المتاح هنا شمالي أو جنوبي فقط.';
    if (SPECIAL.has(key)) copy += ' هذه خريطة إضافية متقدمة؛ قواعدها ووزنها يختلفان بين المدارس وليست ضمن شُوداشافارغا الكلاسيكية.';
    if (SENSITIVE.has(key)) copy += ' وقت الميلاد هنا شديد الأثر: حرّك الوقت بضع دقائق للمقارنة قبل تثبيت قراءة تفصيلية.';
    return { key, copy };
  };
  const cleanWheels = root => {
    (root || document).querySelectorAll?.('[data-eam-page="sidereal"] button,[data-eam-page="sidereal"] a,[data-eam-page="sidereal"] summary').forEach(el => {
      if (/عجلة الخريطة/i.test(el.textContent || '')) el.remove();
    });
  };
  const annotate = root => {
    cleanWheels(root);
    (root || document).querySelectorAll?.('.vc-card,.vx.vc-card').forEach(card => {
      if (card.querySelector('.aq-varga-method')) return;
      const { key, copy } = noteFor(card.textContent || '');
      if (!key) return;
      const p = document.createElement('p'); p.className = 'aq-varga-method eam-note'; p.textContent = copy;
      const chart = card.querySelector('.vc-chartwrap');
      if (chart) chart.insertAdjacentElement('afterend', p); else card.appendChild(p);
    });
  };
  const install = () => {
    annotate(document);
    const body = document.body;
    if (body && !body.__aqVargaGuard) {
      body.__aqVargaGuard = true;
      new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType === 1) annotate(n);
      }))).observe(body, { childList: true, subtree: true });
    }
  };
  document.addEventListener('aqeeq:natal-ready', () => setTimeout(install, 0));
  document.addEventListener('DOMContentLoaded', install);
  setTimeout(install, 1200);
})();
