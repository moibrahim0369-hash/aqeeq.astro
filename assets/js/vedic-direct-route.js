/* Allowlisted direct entry to the existing Vedic tools. Selection only, never submits a form. */
(() => {
  const section = document.getElementById('astro-maps');
  const tool = new URLSearchParams(location.search).get('vedic') || window.AqNativeRoute?.params?.vedic;
  const tools = new Set(["ashtakavarga", "c:1", "c:10", "c:11", "c:12", "c:16", "c:2", "c:20", "c:24", "c:27", "c:3", "c:30", "c:4", "c:40", "c:45", "c:5", "c:6", "c:60", "c:7", "c:8", "c:9", "c:moon", "c:sun", "dasha", "lunar", "pratyantar", "sade", "shadbala", "varshaphala"]);
  const matches = () => section && location.hash === '#astro-maps/sidereal' && tools.has(tool);
  if (!matches()) return;
  let stopTimer;
  const observer = new MutationObserver(enter);
  function stop(){
    observer.disconnect(); clearTimeout(stopTimer);
    removeEventListener('hashchange', onRouteChange);
  }
  function onRouteChange(){ if (!matches()) stop(); }
  function enter(){
    if (!matches()) return stop();
    const card = Array.from(section.querySelectorAll('.vh-pre button[data-g]'))
      .find(button => button.dataset.g === tool && !button.disabled && button.getClientRects().length);
    if(!card)return;
    stop();
    const bridge = !card.classList.contains("vh-tile");
    if (bridge) card.classList.add("vh-tile");
    try { card.click(); } finally { if (bridge) card.classList.remove("vh-tile"); }
  }
  observer.observe(section, {childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-eam-page']});
  addEventListener('hashchange',onRouteChange);
  stopTimer=setTimeout(stop,6500);
  enter();
})();
