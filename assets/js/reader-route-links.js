/* Keep the date selected on Home as the user opens the canonical daily reading. */
(function(){
  var sign=/^(?:aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/;
  function map(root){
    if(!root || !root.querySelectorAll)return;
    function update(a){
      var u=new URL(a.href,location.origin), s=u.searchParams.get('sign')||'', t=u.searchParams.get('at')||'';
      if(u.origin!==location.origin || u.pathname!=='/forecast-reading/' || !sign.test(s))return;
      var kind=u.searchParams.get('kind'), validTime=/^\d{13}$/.test(t);
      if(kind==='daily'){
        if(u.searchParams.has('period')&&u.searchParams.get('period')!=='1')return;
        a.setAttribute('href','/signs/'+s+'/today/'+(validTime?'?at='+t:''));
      }else if(validTime && (kind==='highlight'||kind==='context') && window.AqForecastEventURL){
        var sky;
        if(a.dataset.aqArtKey)try{sky=JSON.parse(a.dataset.aqArtKey)[0];}catch(_){}
        var direct=window.AqForecastEventURL(kind,u.searchParams.get('event'),s,Number(t),sky);
        if(direct)a.setAttribute('href',direct);
      }
    }
    if(root.matches?.('a[href^="/forecast-reading/?"]'))update(root);
    root.querySelectorAll('a[href^="/forecast-reading/?"]').forEach(update);
  }
  map(document);
  new MutationObserver(function(records){
    records.forEach(function(r){
      if(r.type==='attributes')map(r.target);
      else r.addedNodes.forEach(map);
    });
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
})();
