(function(){
  var icons=[
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 13h18m-11 0v2h4v-2"/>',
    '<path d="M12 19S3 13.4 3 8.8a4.6 4.6 0 0 1 9-1.1 4.6 4.6 0 0 1 9 1.1c0 4.6-9 10.2-9 10.2Z"/>',
    '<path d="M3 12h4l2-5 4 10 2-5h6"/><circle cx="12" cy="12" r="10"/>',
    '<path d="m3 11 9-7 9 7m-2-1v10H5V10m5 10v-5h4v5"/>'
  ];
  var tones=['#89502e','#8b3654','#33634e','#4c596f'];
  var labels=['يومك في المهنة','يومك في الحب','يومك في الصحة','يومك مع العائلة'];
  function scan(){
    var sh=document.getElementById('dfx-sheet');
    if(!sh||sh.dataset.polished)return;
    sh.dataset.polished='true';
    sh.querySelectorAll('.dfx-en .dfx-ac-h').forEach(function(b,i){
      var ring=b.querySelector('.dfx-rgc'), title=b.querySelector('.dfx-ac-t b');
      if(!ring||!title||!icons[i])return;
      ring.style.setProperty('--domain',tones[i]);
      ring.insertAdjacentHTML('afterbegin','<svg class="dfx-domain-ring" viewBox="0 0 48 48" aria-hidden="true"><circle class="track" cx="24" cy="24" r="20"/><circle class="meter" cx="24" cy="24" r="20" pathLength="100"/></svg>');
      b.insertAdjacentHTML('afterbegin','<span class="dfx-domain-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+icons[i]+'</svg></span>');
    });
  }
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
