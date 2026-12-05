/* Smooth section open/close: cross-fade between hash sections and home (View Transitions API, optional). */
(function(){
  if(!document.startViewTransition||window.__aqSmoothNav)return;window.__aqSmoothNav=1;
  var st=document.createElement('style');
  st.textContent='::view-transition-old(root),::view-transition-new(root){animation-duration:.28s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}';
  document.head.appendChild(st);
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var a=e.target.closest&&e.target.closest('a[href^="#"]');
    if(!a||a.target)return;
    var h=a.getAttribute('href');
    if(!h||h==='#'||h===location.hash)return;
    var t=null;try{t=document.querySelector(h)}catch(x){}
    if(!t||!(t.matches('.sec')||h==='#home'))return;
    e.preventDefault();
    document.startViewTransition(function(){location.hash=h});
  },false);
})();
