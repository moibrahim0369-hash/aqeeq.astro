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

/* مؤشرات خريطتك الآن: طبقة عرض فوق الحساب الموجود، لا تغيّر درجة أو قاعدة. */
(() => {
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const context = () => {
    const p = location.pathname;
    if (/shadbala/.test(p)) return 'shadbala';
    if (/ashtakavarga/.test(p)) return 'ashtakavarga';
    if (/d9|navamsa/.test(p)) return 'relationship';
    if (/d10|dashamsha/.test(p)) return 'career';
    if (/d12|dvadashamsha/.test(p)) return 'family';
    if (/d60|shashtiamsha/.test(p)) return 'deep';
    if (/sade-sati/.test(p)) return 'sade';
    if (/dasha|pratyantar/.test(p)) return 'timing';
    return 'birth';
  };
  const icon = { red:'!', gold:'◐', green:'✦', neutral:'i' };
  function css() {
    if (document.getElementById('aq-indicators-css')) return;
    const s = document.createElement('style'); s.id = 'aq-indicators-css'; s.textContent = `
      .aq-indicators{margin:18px 0;padding:18px;border:1px solid #e6d9c2;border-radius:20px;background:#fffdf8;box-shadow:0 10px 24px rgba(57,25,36,.06)}
      .aq-indicators h4{margin:0;color:#5a1828;font-size:1.15rem}.aq-indicators>p{margin:5px 0 14px;color:#625b56;font-size:.9rem}
      .aq-indicator{border:1px solid #e6dccb;border-radius:15px;margin:9px 0;overflow:hidden;background:#fff}.aq-indicator summary{display:flex;align-items:center;gap:9px;padding:12px;cursor:pointer;list-style:none}.aq-indicator summary::-webkit-details-marker{display:none}
      .aq-indicator .aqi-icon{inline-size:25px;block-size:25px;border-radius:50%;display:grid;place-items:center;font-weight:800;flex:none}.aq-indicator b{color:#2d2630}.aq-indicator small{display:block;color:#716862;margin-top:2px}.aq-indicator .aqi-body{padding:0 13px 13px;color:#4e4541;font-size:.91rem;line-height:1.75}.aq-indicator .aqi-help{margin-top:7px;padding:8px 10px;border-radius:9px;background:#eef5ed;color:#285d46}
      .aq-indicator.red{border-color:#9c4a59;background:#fffafb}.aq-indicator.red .aqi-icon{background:#74283b;color:#fff4e8}.aq-indicator.gold{border-color:#d8b86d;background:#fffdf7}.aq-indicator.gold .aqi-icon{background:#e8d39b;color:#553c15}.aq-indicator.green{border-color:#a9c5ad;background:#fbfffb}.aq-indicator.green .aqi-icon{background:#347154;color:white}.aq-indicator.neutral{background:#fbfaf7}.aq-indicator.neutral .aqi-icon{background:#e9e4dc;color:#25354b}.aq-indicator-more{margin-top:10px}.aq-indicator-more>summary{color:#5a1828;cursor:pointer;font-weight:700}
    `; document.head.appendChild(s);
  }
  function card(level, title, reason, brief, relief) {
    return { level, title, reason, brief, relief };
  }
  function relevant(key, ctx) {
    if (ctx === 'relationship') return ['manglik','grahan','shrapit','kaalsarp'].includes(key);
    if (ctx === 'family') return key === 'pitru';
    if (ctx === 'career') return false;
    if (ctx === 'deep') return ['pitru','kaalsarp','grahan','shrapit','kemadruma'].includes(key);
    return true;
  }
  function build(res, ctx) {
    const cards = [], d = res.doshas || {};
    Object.keys(d).forEach(key => {
      const x = d[key]; if (!x || !x.present || !relevant(key, ctx)) return;
      const label = key === 'pitru' ? 'مؤشر بيتري محتمل' : ({manglik:'مانجليك دوشا',kaalsarp:'كال سارب',grahan:'غراهان',shrapit:'شرابيت',guruchandal:'غورو تشاندال',kemadruma:'كيمادروما'}[key] || key);
      const severe = x.present === true && ['kaalsarp','grahan','shrapit'].includes(key);
      const level = key === 'pitru' || x.present === 'partial' ? 'gold' : (severe ? 'red' : 'gold');
      const brief = key === 'pitru' ? 'شرط من D1 ظهر في الحساب؛ لا يثبت الحكم وحده ويُقرأ مع الشمس وD12 والنظرات.' : 'هذه قراءة للشرط الفلكي المتحقق، وليست حكمًا قطعيًا على حياتك.';
      cards.push(card(level, label, (x.lines || []).join(' '), brief, (x.cancel || []).join(' ')));
    });
    /* لا يتحول مؤشر ارتباط واحد إلى «تأخر زواج». لا نعرض هذا التنبيه إلا عند
       اجتماع شرطين معتبرين أو أكثر، وفقط في صفحة نافامشا. */
    if (ctx === 'relationship') {
      const joint = ['manglik','shrapit','grahan','kaalsarp','kemadruma'].filter(key => d[key]?.present);
      if (joint.length >= 2) cards.push(card('gold','مؤشرات نضج وتأخير محتمل في الارتباط',joint.map(key => ({manglik:'مانجليك',shrapit:'شرابيت',grahan:'غراهان',kaalsarp:'كال سارب',kemadruma:'كيمادروما'}[key])).join(' + '),'اجتماع أكثر من مؤشر يستحق قراءة هادئة للالتزام والتوقيت؛ لا يثبت تأخرًا ولا يحدد موعد زواج.','تُقرأ نافامشا مع D1 وحاكم السابع والداشا قبل أي خلاصة.'));
      const navamsa = window.AqVedicChart?.build?.(window.AqVedic?.last?.ch, 9);
      const venus = navamsa?.items?.find(x => x.key === 'venus');
      if (venus && [1,6,11].includes(venus.sign)) cards.push(card('green','عامل دعم للارتباط في D9','الزهرة في '+(['الثور','الميزان','الحوت'][[1,6,11].indexOf(venus.sign)])+' في النافامشا.','إشارة قوة تقليدية في خريطة الارتباط؛ تُستثمر بالاختيار والوضوح ولا تضمن نتيجة بعينها.',''));
    }
    if (ctx === 'career') {
      const dasamsa = window.AqVedicChart?.build?.(window.AqVedic?.last?.ch, 10);
      const saturn = dasamsa?.items?.find(x => x.key === 'saturn');
      if (saturn && [6,9,10].includes(saturn.sign)) cards.push(card('green','عامل مهني داعم في D10','زحل في '+(['الميزان','الجدي','الدلو'][[6,9,10].indexOf(saturn.sign)])+' في الداشامشا.','إشارة تقليدية للانضباط والبناء على المدى البعيد؛ لا تضمن منصبًا أو عائدًا.',''));
      (res.yogas || []).filter(y => /raja|dhana|viparita|gajakesari|budhaaditya|saraswati|ruchaka|bhadra|hamsa|malavya|shasha/.test(y.id)).forEach(y => cards.push(card('green','نقطة قوة',y.line,'تشكيل داعم في D1؛ يستحق أن يُقرأ مع D10 ولا يضمن منصبًا أو مكسبًا.','')));
    }
    else (res.yogas || []).slice(0,4).forEach(y => cards.push(card('green','نقطة قوة',y.line,'تشكيل داعم في الخريطة؛ يصف قابلية يمكن استثمارها، لا نتيجة مضمونة.','')));
    if (ctx === 'shadbala') {
      try {
        const rows = window.AqShadbala?.calculate?.(window.AqVedic?.last?.ch, window.AqVedic?.last?.natal)?.rows || [];
        rows.filter(x => Number.isFinite(x.ratio) && x.ratio >= 1.15).sort((a,b) => b.ratio-a.ratio).slice(0,2).forEach(x => cards.push(card('green','نقطة قوة محسوبة','قوة '+x.name+' '+x.rupas.toFixed(2)+' روبا؛ النسبة '+x.ratio.toFixed(2)+' من الحد التقليدي.','قوة شادبالا تصف موردًا داخل الحساب، ولا تعد بنتيجة أو حدث.','')));
      } catch (_) {}
    }
    if (ctx === 'ashtakavarga') {
      try {
        const r = window.AqAshtakavarga?.calculate?.(window.AqVedic?.last?.ch), names = window.AqVedic?.T?.SG || [];
        const top = r?.sav?.map((points, sign) => ({points,sign})).filter(x => x.points >= 30).sort((a,b) => b.points-a.points).slice(0,2) || [];
        top.forEach(x => cards.push(card('green','تركيز نقاط داعم','برج '+names[x.sign]+' لديه '+x.points+' نقطة في سارفا أشتاكافارغا.','كثافة نقاط ملائمة لقراءة هذا البرج؛ لا تعِد بحدث أو مكسب محدد.','')));
      } catch (_) {}
    }
    return cards;
  }
  function dashaCard() {
    const api = window.AqVedic, last = api?.last, moon = last?.ch?.bodies?.find(x => String(x.key).toLowerCase() === 'moon');
    if (!api?.dashas || !moon?.lon || !last?.natal?.utcMs) return null;
    const list = api.dashas(moon.lon, last.natal.utcMs), now = Date.now();
    const current = list?.find(x => now >= x.s && now < x.e);
    if (!current) return null;
    const name = api.T?.LORDS?.[current.lord] || 'الكوكب الحاكم';
    return card('neutral','الفترة الكوكبية الحالية',name+' · '+new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeZone:'Africa/Cairo'}).format(new Date(current.s))+' – '+new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeZone:'Africa/Cairo'}).format(new Date(current.e)),'معلومة توقيتية من الداشا الحالية؛ المعنى التفصيلي يُقرأ مع الخريطة لا كحكم منفرد.','التوقيت المعروض بحسب Africa/Cairo.');
  }
  function sadeCard(root) {
    const text = root.querySelector('.vh-sade-now')?.textContent || '';
    if (!text) return null;
    if (/داخل ساتي ساتي/.test(text)) {
      const peak = /المرحلة الثانية/.test(text);
      return card(peak ? 'red' : 'gold',peak ? 'ساتي ساتي: الذروة الحالية' : 'ساتي ساتي: مرحلة نشطة',text,'التاريخ والمرحلة محسوبان من القمر وزحل الحالي؛ اللون يصف شدة المرحلة لا حكمًا على مصيرك.','');
    }
    return card('neutral','لا توجد دورة زحل نشطة',text,'معلومة توقيتية محايدة؛ لا تظهر كتحذير.','');
  }
  function render() {
    const root = document.querySelector('#eam-result');
    const core = window.AqDoshaCore, last = window.AqVedic?.last;
    if (!root || root.querySelector('.aq-indicators') || !core || !last?.ch) return false;
    const ctx = context(), cards = build(core.compute(last.ch) || {}, ctx);
    const sade = ctx === 'sade' ? sadeCard(root) : null; if (sade) cards.unshift(sade);
    const dasha = ctx === 'timing' ? dashaCard() : null; if (dasha) cards.unshift(dasha);
    /* الواجهة القديمة كانت تعرض كل الفحوصات حتى غير المتحققة؛ يبقى دليل الخرائط
       متاحًا، لكن يستبدل قسم الدوشات بالمؤشرات الانتقائية الجديدة. */
    root.querySelectorAll('.dq-wrap > .dq').forEach(section => { section.hidden = true; });
    if (!cards.length) cards.push(card('neutral','فحوصات سليمة','لم يتحقق في الحساب الحالي شرط نشط من الفحوصات المرتبطة بهذه الصفحة.','لا يعني ذلك وعدًا بنتيجة؛ فقط لا توجد بطاقة ضغط أو تحذير تستحق أن تشغل الواجهة الآن.',''));
    css();
    const visible = cards.slice(0,3), rest = cards.slice(3);
    const view = x => '<details class="aq-indicator '+x.level+'" open><summary><i class="aqi-icon" aria-hidden="true">'+icon[x.level]+'</i><span><b>'+esc(x.title)+'</b><small>'+esc(x.reason)+'</small></span></summary><div class="aqi-body">'+esc(x.brief)+(x.relief?'<div class="aqi-help"><b>عامل تخفيف</b><br>'+esc(x.relief)+'</div>':'')+'</div></details>';
    const box=document.createElement('section'); box.className='aq-indicators'; box.innerHTML='<h4>مؤشرات خريطتك الآن</h4><p>تظهر الشروط المتحققة فقط، مع سببها وما يخففها عند وجوده.</p>'+visible.map(view).join('')+(rest.length?'<details class="aq-indicator-more"><summary>تفاصيل أعمق ('+rest.length+')</summary>'+rest.map(view).join('')+'</details>':'');
    const first=root.querySelector('.eam-result-head,.vx-top,.vh-tabs'); (first?.parentNode || root).insertBefore(box, first?.nextSibling || root.firstChild);
    return true;
  }
  let tries=0; const retry=()=>{ if(!render() && tries++<80) setTimeout(retry,250); };
  document.addEventListener('aqeeq:natal-ready',()=>{tries=0;setTimeout(retry,30)}); document.addEventListener('DOMContentLoaded',retry); retry();
})();
