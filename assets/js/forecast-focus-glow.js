/* marks the forecast tile nearest the centre of the row so only its constellation glows */
(function(){function go(){var tk=document.querySelector("#dfx .dfx-track");if(!tk||!tk.children.length){return setTimeout(go,400)}
function upd(){var r=tk.getBoundingClientRect(),c=r.left+r.width/2,best=null,bd=1e9;Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){var b=k.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-c);if(d<bd){bd=d;best=k}});Array.prototype.forEach.call(tk.querySelectorAll(".dfx-card"),function(k){k.classList.toggle("dfx-focus",k===best)})}
function begin(){tk.addEventListener("scroll",function(){requestAnimationFrame(upd)},{passive:true});window.addEventListener("resize",upd);new MutationObserver(upd).observe(tk,{childList:true});upd();setTimeout(upd,800)}
var home=/^\/(?:index\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");
if(home&&"IntersectionObserver"in window){var near=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){near.disconnect();begin()}},{rootMargin:"80px"});near.observe(tk)}else begin();}
go()})();
