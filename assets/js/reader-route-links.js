/* Keep the date selected on Home as the user opens the canonical daily reading. */
(function(){
  var sign=/^(?:aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/;
  var selector='a[href^="/forecast-reading/?"],a[href^="/transits/now/?"],a[href^="/?at="],a[href^="/?forecast="],a[href^="/live-sky/?at="],a[data-aq-transient-nofollow]';
  function map(root){
    if(!root || !root.querySelectorAll)return;
    function avoidVariant(a){
      if(!a.relList.contains('nofollow')){
        a.relList.add('nofollow');
        a.dataset.aqTransientNofollow='1';
      }
    }
    function restoreCanonical(a){
      if(a.dataset.aqTransientNofollow==='1'){
        a.relList.remove('nofollow');
        delete a.dataset.aqTransientNofollow;
      }
    }
    function update(a){
      var u=new URL(a.href,location.origin), s=u.searchParams.get('sign')||'', t=u.searchParams.get('at')||'';
      if(u.origin!==location.origin || !u.search){restoreCanonical(a);return;}
      if(u.pathname!=='/forecast-reading/'){
        if(u.pathname==='/transits/now/' || u.pathname==='/' && (u.searchParams.has('at')||u.searchParams.has('forecast')) || u.pathname==='/live-sky/' && u.searchParams.has('at') || /^\/signs\/[^/]+\/today\/$/.test(u.pathname) && u.searchParams.has('at'))avoidVariant(a);
        else restoreCanonical(a);
        return;
      }
      if(!sign.test(s)){avoidVariant(a);return;}
      var kind=u.searchParams.get('kind'), validTime=/^\d{13}$/.test(t);
      if(kind==='daily'){
        if(u.searchParams.has('period')&&u.searchParams.get('period')!=='1'){avoidVariant(a);return;}
        a.setAttribute('href','/signs/'+s+'/today/'+(validTime?'?at='+t:''));
      }else if(validTime && (kind==='highlight'||kind==='context') && window.AqForecastEventURL){
        var sky;
        if(a.dataset.aqArtKey)try{sky=JSON.parse(a.dataset.aqArtKey)[0];}catch(_){}
        var direct=window.AqForecastEventURL(kind,u.searchParams.get('event'),s,Number(t),sky);
        if(direct)a.setAttribute('href',direct);
      }
      // Leave exact-time fallback links functional, without promoting
      // the unbounded query variants as independent search documents.
      var finalURL=new URL(a.href,location.origin);
      if(finalURL.pathname==='/forecast-reading/' || finalURL.searchParams.has('at'))avoidVariant(a);
      else restoreCanonical(a);
    }
    if(root.matches?.(selector))update(root);
    root.querySelectorAll(selector).forEach(update);
  }
  map(document);
  new MutationObserver(function(records){
    records.forEach(function(r){
      if(r.type==='attributes')map(r.target);
      else r.addedNodes.forEach(map);
    });
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
})();
