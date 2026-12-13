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
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();


(function(){function go(){var tk=document.querySelector("#dfx .dfx-track");if(!tk||!tk.children.length){return setTimeout(go,400)}
var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;if(rm)return;
function upd(){var r=tk.getBoundingClientRect(),c=r.left+r.width/2;Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){var b=k.getBoundingClientRect(),d=Math.min(1,Math.abs(b.left+b.width/2-c)/(r.width*.7));k.style.transform="translateY("+(d*7).toFixed(1)+"px) scale("+(1-d*.05).toFixed(3)+")";k.style.opacity=(1-d*.18).toFixed(2)})}
tk.addEventListener("scroll",function(){requestAnimationFrame(upd)},{passive:true});window.addEventListener("resize",upd);upd();
if("IntersectionObserver"in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!e.target.__in&&!e.target.classList.contains("dfx-daily")){e.target.__in=1;e.target.animate([{filter:"brightness(1.12)"},{filter:"brightness(1)"}],{duration:700,easing:"ease-out"})}})},{root:tk,threshold:.4});Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){io.observe(k)})}}
go()})();

