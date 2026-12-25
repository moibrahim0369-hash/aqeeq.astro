/* Add traditional glyph labels to reading headings only. Keep text/SEO, artwork,
   cards, chart calculations and existing glyph marks intact. */
(function () {
  'use strict';
  if (window.__aqReadingGlyphHeadings) return;
  window.__aqReadingGlyphHeadings = true;

  const planets = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','rahu','node','ketu','chiron','truenode'];
  const signs = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const angles = {conjunction:'conj',conj:'conj',sextile:'sextile',sext:'sextile',square:'square',sq:'square',trine:'trine',tri:'trine',opposition:'opp',opp:'opp'};
  const planetAR = [['الشمس','sun'],['القمر','moon'],['عطارد','mercury'],['الزهرة','venus'],['المريخ','mars'],['المشتري','jupiter'],['زحل','saturn'],['اورانوس','uranus'],['نبتون','neptune'],['بلوتو','pluto'],['راهو','node'],['كيتو','ketu'],['كيرون','chiron']];
  const signAR = ['الحمل','الثور','الجوزاء','السرطان','الاسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const aspectAR = [['اقتران','conj'],['تسديس','sextile'],['تربيع','square'],['تثليث','trine'],['مقابلة','opp']];
  const normal = s => String(s || '').normalize('NFC').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,' ').trim();
  const signKey = s => signs.includes(s) ? 's'+signs.indexOf(s) : '';
  const angular = s => angles[s] || '';
  const hasPlanet = p => planets.includes(p);
  const symbolPattern = /[☉☽☾☿♀♂♃♄♅♆♇☊☋⚷⚸♈♉♊♋♌♍♎♏♐♑♒♓☌☍⚹△□⚻℞]/u;
  const marks = '.aqpr-badge,.horo-sheet-icon,.aq-tr-art,.sgday-symbol,.pv-ic,.aq-classic-symbol,.sg-svg';

  function fromSlug(slug) {
    const p = String(slug || '').split('-');
    if (p[0] === 'long' && p[1] === 'angle') {
      const [, , a, relation, b, , za, zb] = p;
      if (hasPlanet(a) && hasPlanet(b) && angular(relation) && signKey(za) && signKey(zb)) return [signKey(za), a, angular(relation), signKey(zb), b];
      return [];
    }
    const retro = p[0] === 'retro';
    if (retro) p.shift();
    if (!hasPlanet(p[0])) return [];
    if (p.length === 3 && ['in','enters'].includes(p[1]) && signKey(p[2])) return retro ? [p[0],'retro',signKey(p[2])] : [p[0],signKey(p[2])];
    if (!retro && p.length === 3 && angular(p[1]) && hasPlanet(p[2])) return [p[0],angular(p[1]),p[2]];
    return [];
  }
  function fromPath(path) {
    let m = path.match(/^\/transits\/([^/]+)\/(?:index\.html)?$/);
    if (m) return fromSlug(m[1]);
    m = path.match(/^\/signs\/[^/]+\/events\/\d{4}-\d{2}-\d{2}\/([^/]+)\/(?:index\.html)?$/);
    if (m) return fromSlug(m[1]);
    m = path.match(/^\/signs\/([^/]+)\/(?:today|week|month|year)\/(?:index\.html)?$/);
    if (m && signKey(m[1])) return [signKey(m[1])];
    return [];
  }

  // Dynamic reading titles without explicit slug. Accept only complete known
  // placement/aspect/phase title forms; never scan ordinary reading paragraphs.
  function fromTitle(value) {
    const title = normal(value).replace(/\s*·\s*البيت\s+[0-9٠-٩]+$/,'');
    for (const [name,key] of planetAR) {
      for (const [i,sign] of signAR.entries()) {
        if ([name+' في '+sign,name+' في برج '+sign,'انتقال '+name+' الى '+sign,'انتقال '+name+' الى برج '+sign].includes(title)) return [key,'s'+i];
        if ([name+' متراجع في '+sign,'تراجع '+name+' في '+sign].includes(title)) return [key,'retro','s'+i];
      }
      if (title === name+' متراجع' || title === 'تراجع '+name) return [key,'retro'];
      for (const [rel,angle] of aspectAR) for (const [other,p2] of planetAR) {
        if (key===p2) continue;
        if ([name+' '+rel+' '+other,name+' '+rel+' مع '+other,rel+' '+name+' مع '+other,rel+' '+name+' و'+other].includes(title)) return [key,angle,p2];
      }
    }
    if (/^القمر الان: (محاق|هلال متزايد|التربيع الاول|احدب متزايد|بدر|احدب متناقص|التربيع الاخير|هلال متناقص)$/.test(title) || title==='البدر القادم' || title==='القمر الجديد القادم') return ['moon'];
    return [];
  }

  const owned = new WeakMap();
  const headingSelector = '.nt-one .nt-reading-title, #swp-transits .aq-tr-sheet-head h3, #sgs-sheet .sgs-hero h3, #for-you .yp-det h3, #for-you .yp-pop-hd h3';
  function alreadyMarked(heading,row) {
    if (symbolPattern.test(heading.textContent || '')) return true;
    const header = heading.closest('.aq-tr-sheet-head,.sgs-hero,.yp-det,.yp-pop-hd,.nt-top');
    const candidates = [heading.previousElementSibling,heading.nextElementSibling];
    if (header) {
      candidates.push(...header.querySelectorAll(marks));
    }
    for (const candidate of candidates) if (candidate) {
      const found=candidate.matches(marks)?candidate:candidate.querySelector(marks);
      if(!found || row?.contains(found) || found.closest('.nt-big,.nt-vis,.nt-ed-art')) continue;
      if(found.closest('p,blockquote') && !candidate.matches(marks)) continue;
      return true;
    }
    return false;
  }
  function mount(heading,keys) {
    const api = window.AqeeqGlyphs;
    if (!api || !heading?.isConnected || typeof api.char !== 'function' || typeof api.element !== 'function') return;
    const current = owned.get(heading);
    const row = current?.row;
    if (alreadyMarked(heading,row) || heading.hidden) {
      if (row?.isConnected) row.remove();
      owned.delete(heading);
      return;
    }
    const valid = keys.map(key=>key==='rahu'?'node':key).map(key=>[key,api.char(key)]).filter(([,ch])=>typeof ch==='string' && symbolPattern.test(ch));
    if (!valid.length) {
      if (row?.isConnected) row.remove();
      owned.delete(heading);
      return;
    }
    const sig = valid.map(([,ch])=>ch).join('|');
    if (current?.sig === sig && row?.isConnected && row.nextElementSibling === heading) return;
    const badge = document.createElement('span');
    badge.className='aq-astro-symbol-line';
    badge.setAttribute('aria-hidden','true');
    badge.dir='ltr';
    valid.forEach(([key])=>badge.append(api.element(key)));
    if (row?.isConnected) row.remove();
    heading.before(badge);
    owned.set(heading,{row:badge,sig});
  }
  let queued = false;
  function scan() {
    queued=false;
    if (!window.AqeeqGlyphs) return;
    const routeKeys=fromPath(location.pathname);
    if (routeKeys.length) {
      const heading=document.querySelector('main h1');
      if(heading) mount(heading,routeKeys);
    }
    for (const heading of document.querySelectorAll(headingSelector)) {
      // When a static transit heading also matches native selector, keep its
      // exact route-derived glyphs (including retro/sign) rather than guessing.
      if(routeKeys.length && heading.matches('main h1')) continue;
      let keys=fromTitle(heading.textContent);
      if(!keys.length) {
        const chip=heading.closest('.yp-det')?.querySelector(':scope > .yp-chip');
        if(chip) {
          // Structured existing chip: transit planet · aspect · natal planet.
          const values=chip.textContent.split('·').map(normal);
          if(values.length===3){
            const first=planetAR.find(([name])=>name===values[0]);
            const relation=aspectAR.find(([name])=>name===values[1]);
            const last=planetAR.find(([name])=>name===values[2]);
            if(first&&relation&&last) keys=[first[1],relation[1],last[1]];
          }
        }
      }
      mount(heading,keys);
    }
  }
  function queue() { if (!queued) { queued=true; requestAnimationFrame(scan); } }
  function start() {
    scan();
    const host=document.body;
    if (host) new MutationObserver(queue).observe(host,{childList:true,subtree:true,characterData:true});
    window.addEventListener('hashchange',queue);
    document.addEventListener('aq:glyphs-ready',queue);
    window.addEventListener('aq:classical-glyphs-ready',queue);
    // Canonical loader may finish just after this script. Retry only while
    // missing; once available all updates arrive through observer/events.
    if(!window.AqeeqGlyphs){let attempt=0;const timer=setInterval(()=>{if(window.AqeeqGlyphs||++attempt>=20){clearInterval(timer);queue();}},100);}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
})();
