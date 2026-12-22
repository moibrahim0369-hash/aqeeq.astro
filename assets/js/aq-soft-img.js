/* يعلّم أي صورة لسه بتتحمل، ويشيل العلامة ويشغّل التوضيح أول ما توصل. */
(function(){if(window.__aqSoftImg)return;window.__aqSoftImg=1;
function done(i){i.removeAttribute("data-aql");i.classList.add("aq-in");setTimeout(function(){i.classList.remove("aq-in")},700)}
function watch(i){if(i.__aq||!i.getAttribute("src")||i.complete)return;
 if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute("data-aq-home-stable")&&/^(#|#home)?$/.test(location.hash)&&(i.getAttribute("fetchpriority")==="high"||i.getAttribute("loading")==="lazy"||i.closest(".aqh-hero,header.aqh-header")||(!new URLSearchParams(location.search).has("legacy")&&i.closest("#dfx"))))return;i.__aq=1;i.setAttribute("data-aql","1");
 var f=function(){done(i)};i.addEventListener("load",f,{once:true});i.addEventListener("error",function(){i.removeAttribute("data-aql")},{once:true})}
function scan(r){var l=(r||document).querySelectorAll?(r||document).querySelectorAll("img"):[];for(var k=0;k<l.length;k++)watch(l[k])}
scan();
new MutationObserver(function(m){for(var a=0;a<m.length;a++){var n=m[a].addedNodes;for(var b=0;b<n.length;b++){var e=n[b];if(e.nodeType!==1)continue;if(e.tagName==="IMG")watch(e);else scan(e)}}}).observe(document.documentElement,{childList:true,subtree:true});
})();
