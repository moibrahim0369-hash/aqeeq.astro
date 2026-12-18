/* مكتبة توقعات الأسبكتات في صفحة السماء: نص خاص لكل كوكبين وزاوية، يُضاف إلى النص القديم ولا يمحوه.
   الملفات في assets/data/sky-aspects: index.json (المجموعات المتاحة) وstages.json (سطر حالة الزاوية)
   وملف لكل مجموعة (moon.json ...) مفتاح كل نص: كوكب|كوكب|زاوية بترتيب الكواكب المعتاد.
   إن لم يوجد نص للتركيبة يبقى القالب القديم كما هو. */
(function () {
  'use strict';
  var BASE = 'sky-aspects/';
  var LIB = Object.create(null), jobs = Object.create(null), STAGES = null, ready = false;
  var order = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];

  function groupOf(pair) {
    var p=String(pair||'').split('|'), a=order.indexOf(p[0]), b=order.indexOf(p[1]);
    if (p.length!==3 || a<0 || b<=a || ['conj','sext','square','trine','opp','era'].indexOf(p[2])<0) return '';
    return p[0]==='moon'||p[1]==='moon'?'moon':p[0];
  }
  function ensure(group) {
    var j=jobs[group];
    if (!j) j=jobs[group]={pending:false, loaded:false, retryAt:0, failures:0};
    if (j.pending || j.loaded || Date.now()<j.retryAt || typeof window.AqLockFile!=='function') return;
    j.pending=true;
    Promise.resolve().then(function () {
      return window.AqLockFile(BASE+group+'.json');
    }).then(function (file) {
      if (!file || typeof file!=='object' || file.locked===true) return false;
      if (group==='stages') {
        if (!['conj','hard','soft'].some(function(k){return file[k]&&typeof file[k]==='object';})) return false;
        STAGES=file;
      } else {
        var ids=Object.keys(file).filter(function(k){
          var e=file[k];return groupOf(k)===group && e && Array.isArray(e.t) && e.t.some(function(p){return typeof p==='string' && p.trim();});
        });
        if (!ids.length) return false;
        ids.forEach(function(k){LIB[k]=file[k];});
        ready=true;
      }
      return true;
    }).catch(function(){return false;}).then(function (ok) {
      j.pending=false;
      if (!ok) {
        // A busy or unavailable response is not a loaded group. Retry only on
        // a later visit/open, with backoff; no polling or extra authorization.
        j.retryAt=Date.now()+Math.min(300000,30000*Math.pow(2,j.failures++));
        return;
      }
      j.loaded=true;
      if (!apply()) notify();
    });
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function stageLine(pair, ph) {
    if (!STAGES || !ph) return '';
    var k = pair.split('|')[2], type = k === 'conj' ? 'conj' : (k === 'square' || k === 'opp') ? 'hard' : 'soft';
    var arr = STAGES[type] && STAGES[type][ph]; if (!arr || !arr.length) return '';
    return arr[(hash(pair) + Math.floor(Date.now() / 864e5)) % arr.length];
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function notify() { document.dispatchEvent(new Event('aq:sky-aspects-ready')); }
  function apply() {
    if (!ready) return false;
    var changed = false, list = document.querySelectorAll('#sky-asp .ax[data-pair]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], e = LIB[el.getAttribute('data-pair')];
      if (e && e.alt && (hash(el.getAttribute('data-pair')) + Math.floor(Date.now() / 864e5)) % 2) e = e.alt;
      if (!e) continue;
      var bx = el.querySelector('.ax-b'); if (!bx) continue;
      if (el.getAttribute('data-lib') === '1') {
        var stage=stageLine(el.getAttribute('data-pair'),el.getAttribute('data-ph'));
        if (stage && !bx.querySelector('.ax-stage')) {
          var p=document.createElement('p'); p.className='ax-note ax-stage'; p.textContent=stage;
          bx.appendChild(p); changed=true;
        }
        continue;
      }
      var kids = [].slice.call(bx.children), intro = '', reality = '', oldQ = '', keep = '';
      kids.forEach(function (c) {
        if (c.classList.contains('ax-q')) oldQ += c.outerHTML;
        else if (c.classList.contains('ax-note')) keep += c.outerHTML;
        else if (c.querySelector('b')) reality += c.outerHTML;
        else intro += c.outerHTML;
      });
      var st = stageLine(el.getAttribute('data-pair'), el.getAttribute('data-ph'));
      var pk = el.getAttribute('data-pair').split('|'), era = LIB[pk[0] + '|' + pk[1] + '|era'];
      bx.innerHTML = intro + (era ? (era.t || []).map(function (p) { return '<p class="ax-era">' + esc(p) + '</p>'; }).join('') : '') + (e.t || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + reality +
        (st ? '<p class="ax-note ax-stage">' + esc(st) + '</p>' : '') + keep +
        (e.q ? '<p class="ax-q">' + esc(e.q) + '</p>' : '') + oldQ;
      el.setAttribute('data-lib', '1');
      changed = true;
    }
    if (changed) notify();
    return changed;
  }
  window.AqAspLib = {
    get: function (pair, request, stages) {
      var group=groupOf(pair);
      if (!group || /\|era$/.test(pair)) return null;
      if (request!==false) {
        if (stages) ensure('stages');
        ensure(group);
      }
      var e=LIB[pair];
      if (!e) return null;
      if (e.alt && (hash(pair)+Math.floor(Date.now()/864e5))%2) e=e.alt;
      var t=Array.isArray(e.t)?e.t.filter(function(p){return typeof p==='string' && p.trim();}):[];
      return {t:t,q:typeof e.q==='string'?e.q:''};
    },
    ready: function () {return ready;}
  };
  function boot() {
    var host=document.getElementById('sky-asp');
    if (!host) return;
    new MutationObserver(apply).observe(host,{childList:true});
    apply();
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
