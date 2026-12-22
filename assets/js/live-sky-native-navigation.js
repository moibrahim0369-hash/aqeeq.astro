/* Native Sky keeps its own interactive screen. Legacy section links load the
   actual destination, rather than revealing a hidden/partially loaded screen. */
(function(){
  if(!document.documentElement.hasAttribute('data-aq-native-performance')||!/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  const direct={home:'/',signs:'/daily-horoscope/', 'sign-traits':'/zodiac-traits/',chart:'/natal-chart/',matrix:'/destiny-matrix/',lifepath:'/life-path/',saju:'/saju/'};
  const known=new Set(['account','home','signs','sign-traits','chart','matrix','matrix-child','matrix-compat','lifepath','lifepath-compat','saju','compat','individual','astro-maps','featured-content','for-you','invest','year2027','karmic','tarot-chamber']);
  function destination(hash){
    const id=hash.slice(1).split(/[/?]/)[0];
    if(!id||id==='sky'||id==='world')return null;
    const section=document.getElementById(id);
    return known.has(id)||(section&&section.matches('main > section'))?direct[id]||'/'+hash:null;
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href^="#"]');
    if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const to=destination(a.getAttribute('href'));if(!to)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(a.hasAttribute('data-aqn-signup'))try{sessionStorage.setItem('aq-native-signup','1');}catch(_){}
    location.assign(to);
  },true);
  addEventListener('hashchange',()=>{const to=destination(location.hash);if(to)location.replace(to);});
})();
