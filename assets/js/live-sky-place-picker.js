(function () {
  'use strict';
  if (!document.body.classList.contains('aq-live-sky-tabs')) return;

  var selector = document.getElementById('swc-city');
  var bridge = window.AqeeqLiveSkyCities;
  var cityField = selector && selector.closest('.swc-city');
  if (!bridge || !cityField) return;
  var box = document.createElement('div');
  box.className = 'aq-sky-place';
  box.innerHTML = '<label for="aq-sky-place-query">ابحث عن مدينة أو دولة</label>' +
    '<input id="aq-sky-place-query" type="text" inputmode="search" enterkeyhint="search" dir="auto" placeholder="القاهرة، Paris، أو +20" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-controls="aq-sky-place-results" aria-expanded="false">' +
    '<ul id="aq-sky-place-results" role="listbox" aria-label="الأماكن المطابقة" hidden></ul>' +
    '<p class="aq-sky-place-note" role="status"></p>' +
    '<small class="aq-sky-place-source">بيانات الأماكن: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a></small>';
  cityField.before(box);

  var query = box.querySelector('input');
  var results = box.querySelector('ul');
  var note = box.querySelector('p');
  var dataset = null, request = null, matches = [], active = -1, timer = 0, version = 0, scope = '';
  var local = bridge.list();

  function digits(s) {
    return s.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
  }
  function norm(s) {
    return String(s || '').normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase()
      .replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'')
      .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  function load() {
    if (dataset) return Promise.resolve(dataset);
    if (request) return request;
    request = fetch('/assets/data/live-sky-places.v1.json').then(function (response) {
      if (!response.ok) throw Error('places');
      return response.json();
    }).then(function (data) {
      var countries = Object.entries(data.countries).map(function (entry) {
        var c = entry[1];
        return { code: entry[0], title: c[0], en:c[1], names: [norm(c[0]),norm(c[1])], capital: norm(c[2]),
          dial: c[3].split(/[,;/]/).map(function (x) { return x.replace(/[^0-9]/g,''); }).filter(Boolean) };
      });
      var byCode = new Map(countries.map(function (c) { return [c.code,c]; }));
      var cities = data.cities.map(function (row) {
        return { name: row[0]===361320?'الفيوم':(row[2]||row[1]), id:row[0], en:row[1], terms:[row[1],row[2],row[3]].concat(row[0]===361320?['الفيوم','فيوم','فايوم','Fayoum','Faiyum','Fayyum']:[]).filter(Boolean).map(norm),
          country: byCode.get(row[4]), lat: row[5], lon: row[6], zone: data.zones[row[7]], population:row[8], capital:row[9] };
      });
      dataset = { countries:countries, cities:cities };
      return dataset;
    }).catch(function (error) {
      request = null;
      throw error;
    });
    return request;
  }
  function rank(data, raw) {
    var items = raw.split(/[,،]/, 2);
    var q = norm(items[0]), suffix = norm(items[1]);
    var dial = /^\s*(?:\+|00)?\s*([\d\s-]+)\s*$/.test(digits(raw))
      ? digits(raw).replace(/[^0-9]/g,'').replace(/^00/,'') : '';
    var countries = new Set(), exactCountries = new Set();
    data.countries.forEach(function (c) {
      var lookup = suffix || q;
      if (!dial && (c.code.toLowerCase() === lookup || c.names.includes(lookup))) exactCountries.add(c.code);
      if (dial ? c.dial.some(function (n) { return n === dial || (dial === '1' && n.startsWith('1')); })
        : c.code.toLowerCase() === lookup || c.names.some(function (n) {
            return n && (n === lookup || (lookup.length >= 3 && n.includes(lookup)));
          })) countries.add(c.code);
    });
    if (!scope && !suffix && (dial || exactCountries.size)) return data.countries.filter(function(c){return countries.has(c.code)}).map(function(c){return {country:c,kind:'country'}});
    var found = [], seen = new Set();
    for (var i=0;i<data.cities.length;i++) {
      var place = data.cities[i], c = place.country;
      if (!c || (scope && c.code!==scope) || (exactCountries.size && !exactCountries.has(c.code)) || (suffix && !countries.has(c.code))) continue;
      var cityRank = !q&&scope ? 1 : place.terms.some(function (s) { return s === q; }) ? 0 :
        place.terms.some(function (s) { return s.startsWith(q); }) ? 2 :
        99;
      var namedCountry = countries.has(c.code) && !suffix;
      var cap = place.capital || (c.capital && place.terms.includes(c.capital));
      var countryOnly = Boolean(dial || (exactCountries.size && !suffix));
      var rankValue = countryOnly ? (namedCountry ? (cap ? 0 : 3) : 99) :
        Math.min(cityRank, namedCountry ? (cap ? 1 : 5) : 99);
      if (rankValue === 99) continue;
      found.push({place:place, rank:rankValue, cap:cap});
    }
    if(dial){ const best=new Map();for(const f of found){const code=f.place.country.code,old=best.get(code);if(!old||f.rank<old.rank||(f.rank===old.rank&&f.place.population>old.place.population))best.set(code,f)}return [...best.values()].sort((a,b)=>a.place.country.title.localeCompare(b.place.country.title,'ar')); }
    found.sort(function (a,b) { return a.rank-b.rank || b.place.population-a.place.population; });
    return found.filter(function (item) {
      var p = item.place, key = p.en + '|' + p.country.code + '|' + p.lat.toFixed(1) + '|' + p.lon.toFixed(1);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).slice(0,dial?250:24);
  }
  function close() {
    matches = []; active = -1; results.hidden = true;
    query.setAttribute('aria-expanded','false');
    query.removeAttribute('aria-activedescendant');
  }
  function render(rows) {
    results.replaceChildren();
    matches = rows; active = -1;
    query.removeAttribute('aria-activedescendant');
    rows.forEach(function (item,i) {
      var li = document.createElement('li'), b = document.createElement('b'), small = document.createElement('small');
      li.id = 'aq-sky-place-' + i;
      li.dataset.index = String(i);
      li.setAttribute('role','option');
      li.setAttribute('aria-selected','false');
      if(item.kind==='country'){b.textContent=item.country.title+' · '+item.country.en;small.textContent='اختر الدولة ثم المدينة '+item.country.dial.map(function(n){return '+'+n}).join(' / ');li.append(b,small);results.append(li);return;}
      b.textContent = item.place.name;
      small.textContent = item.place.country.title + (item.cap ? ' · العاصمة' : '');
      if (item.place.country.dial.length) {
        var phone = document.createElement('bdi'); phone.dir = 'ltr'; phone.textContent = '+' + item.place.country.dial[0];
        small.append(document.createTextNode(' · '), phone);
      }
      if (item.place.en && item.place.en !== item.place.name) {
        var roman = document.createElement('bdi'); roman.dir = 'ltr'; roman.textContent = item.place.en;
        b.append(document.createTextNode(' · '), roman);
      }
      li.append(b,small);
      results.append(li);
    });
    results.hidden = !rows.length;
    query.setAttribute('aria-expanded',String(Boolean(rows.length)));
    note.textContent = rows.length ? 'اختر المدينة التي تريد عرض السماء فوقها.' : 'لا توجد نتيجة مطابقة؛ لم يتغير موقع السماء الحالي. اختر مدينة من النتائج.';
  }
  function select(i) {
    var chosen = matches[i]; if (!chosen) return;
    if(chosen.kind==='country'){scope=chosen.country.code;version++;close();query.value='';query.placeholder='اختر مدينة في '+chosen.country.title;query.focus();process('',version);return;}
    var p = chosen.place;
    /* A country-qualified label prevents the old bridge's approximate local-city
       deduplication from substituting nearby coordinates. Disambiguate only
       collisions, while keeping the label human-readable in normal use. */
    var label=p.name+' — '+p.country.title;
    if(bridge.list().some(function(x){return x.name===label&&x.zone===p.zone&&(x.lat!==p.lat||x.lon!==p.lon)&&Math.abs(x.lat-p.lat)<.035&&Math.abs(x.lon-p.lon)<.035}))label+=' · '+p.id;
    if(!bridge.choose({name:label,lat:p.lat,lon:p.lon,zone:p.zone,id:p.id})){
      note.textContent='تعذّر عرض الخريطة لهذا الاختيار. جرّب مدينة أخرى.';return;
    }
    var exact=bridge.list().find(function(x){return x.index===Number(selector.value)});
    if(!exact||exact.lat!==p.lat||exact.lon!==p.lon||exact.zone!==p.zone){
      note.textContent='تعذّر التحقق من إحداثيات المدينة المختارة.';return;
    }
    selector.dataset.aqGeoNameId=String(p.id);
    version++;
    scope='';query.placeholder='القاهرة، Paris، أو +20';
    close();
    query.value = '';
    note.textContent = 'تعرض الخريطة سماء ' + selector.options[selector.selectedIndex].textContent + '.';
  }
  function process(raw,token) {
    if (!raw&&!scope) return;
    note.textContent = dataset ? '' : 'جارٍ تحميل دليل الأماكن…';
    load().then(function (data) {
      if (token === version) render(rank(data,raw));
    },function () {
      if (token === version) note.textContent = 'لم يُحمّل البحث الآن. أعد المحاولة أو اختر من القائمة بالأسفل.';
    });
  }
  query.addEventListener('input',function () {
    var token = ++version, raw = query.value.trim();
    close(); clearTimeout(timer);
    if (raw.length < 2 && !/^[1-9]$/.test(digits(raw)) && !scope) { note.textContent=''; return; }
    timer = setTimeout(function () { process(raw,token); },120);
  });
  query.addEventListener('aqeeq:place-clear',function(){scope='';query.placeholder='القاهرة، Paris، أو +20';version++;close();note.textContent='';});
  query.addEventListener('keydown',function (event) {
    if (event.key === 'Escape') { if (!results.hidden) { event.preventDefault(); version++; close(); } return; }
    if (event.key === 'Enter') { event.preventDefault(); if (active >= 0) select(active); return; }
    if (!matches.length || !['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    active = active < 0 ? (event.key === 'ArrowDown' ? 0 : matches.length-1) :
      (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
    Array.from(results.children).forEach(function (li,i) { li.setAttribute('aria-selected',String(i===active)); });
    var item = results.children[active];
    query.setAttribute('aria-activedescendant', item.id);
    item.scrollIntoView({block:'nearest'});
  });
  results.addEventListener('click',function (event) {
    var li = event.target.closest('[data-index]'); if (li) select(+li.dataset.index);
  });
  document.addEventListener('click',function (event) {
    if (!box.contains(event.target)) { version++; clearTimeout(timer); close(); }
  });
}());
