/* Home forecast cards: sign/planet label + stylized constellation drawing on the tile (visual only, texts untouched). */
(function () {
  var PN = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  function pairs(card) {
    var SG = window.AqConsSG, so = window.AqConsSignOf, st = (card.querySelector('.dfx-mid strong') || {}).textContent || '', out = [], m, k;
    m = st.match(new RegExp('(' + Object.keys(PN).map(function (x) { return PN[x]; }).join('|') + ')\\s+في\\s+(' + SG.join('|') + ')'));
    if (m) { for (k in PN) if (PN[k] === m[1]) out.push([k, SG.indexOf(m[2])]); return out; }
    var asp = card.getAttribute('data-asp');
    if (asp) { var p = asp.split(':')[0]; ['moon', p].forEach(function (x) { var i = so(x); if (i >= 0) out.push([x, i]); }); return out; }
    for (var i = 0; i < SG.length; i++) if (st.indexOf(SG[i]) > -1) return [[null, i]];
    var i2 = so('moon'); return i2 >= 0 ? [['moon', i2]] : [];
  }
  function one(card) {
    if (card.querySelector('.dfx-cc') || !window.AqConsFig || !window.AqConstData || !window.AqConsSG) return;
    var ps = pairs(card); if (!ps.length) return;
    var el = document.createElement('span'); el.className = 'dfx-cc n' + ps.length;
    el.innerHTML = ps.map(function (p) { return window.AqConsFig(p[1], p[0], (p[0] ? PN[p[0]] + ' · ' : '') + window.AqConsSG[p[1]]); }).join('');
    card.insertBefore(el, card.querySelector('.dfx-mid'));
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('#dfx .dfx-card'), one); }
  var home = /^\/(?:index\.html)?$/.test(location.pathname) && /^(#|#home)?$/.test(location.hash) && !new URLSearchParams(location.search).has('legacy');
  if (home) {
    // The Home rail is one small subtree. Unrelated menu, account, footer,
    // image and sky mutations must not repeatedly scan the entire document.
    var root, railObserver = new MutationObserver(scan);
    function attachRail() {
      if (root && root.isConnected) {
        if (!window.AqConsFig || !window.AqConstData || !window.AqConsSG || !root.querySelector('.dfx-cc')) scan();
        return;
      }
      railObserver.disconnect();
      root = document.getElementById('dfx');
      if (root) { railObserver.observe(root, {childList:true,subtree:true}); scan(); }
    }
    new MutationObserver(attachRail).observe(document.documentElement, {childList:true,subtree:true});
    window.addEventListener('load', scan, {once:true});
    attachRail();
  } else {
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    scan();
  }
})();


(function(){function go(){var tk=document.querySelector("#dfx .dfx-track");if(!tk||!tk.children.length){return setTimeout(go,400)}
var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;if(rm)return;
var home=/^\/(?:index\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");
function upd(){var r=tk.getBoundingClientRect(),c=r.left+r.width/2;
if(home){
  // Read every card before changing styles to avoid repeated synchronous layout.
  var values=Array.prototype.map.call(tk.querySelectorAll(".dfx-card"),function(k){var b=k.getBoundingClientRect(),d=Math.min(1,Math.abs(b.left+b.width/2-c)/(r.width*.7));return [k,d]});
  values.forEach(function(v){v[0].style.transform="translateY("+(v[1]*7).toFixed(1)+"px) scale("+(1-v[1]*.05).toFixed(3)+")";v[0].style.opacity=(1-v[1]*.18).toFixed(2)});
}else Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){var b=k.getBoundingClientRect(),d=Math.min(1,Math.abs(b.left+b.width/2-c)/(r.width*.7));k.style.transform="translateY("+(d*7).toFixed(1)+"px) scale("+(1-d*.05).toFixed(3)+")";k.style.opacity=(1-d*.18).toFixed(2)})}
function begin(){tk.addEventListener("scroll",function(){requestAnimationFrame(upd)},{passive:true});window.addEventListener("resize",upd);upd()}
if(home&&"IntersectionObserver"in window){var near=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){near.disconnect();begin()}},{rootMargin:"80px"});near.observe(tk)}else begin();
if("IntersectionObserver"in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!e.target.__in&&!e.target.classList.contains("dfx-daily")){e.target.__in=1;e.target.animate([{filter:"brightness(1.12)"},{filter:"brightness(1)"}],{duration:700,easing:"ease-out"})}})},{root:tk,threshold:.4});Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){io.observe(k)})}}
go()})();

