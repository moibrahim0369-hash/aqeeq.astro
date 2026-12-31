/* Load the untouched original cascade if a legacy hash opens a different
 * panel within a native reading document. The normal canonical route never
 * downloads these originals. Keep the slim copy until the full sheet loads. */
(function(){
  'use strict';
  var own=(window.AqNativeRoute&&window.AqNativeRoute.hash||'').replace(/^#/,'').split(/[/?]/)[0];
  if(own!=='sky'&&own!=='signs')return;
  function restore(){
    var current=(location.hash||'#'+own).replace(/^#/,'').split(/[/?]/)[0];
    if(!current||current===own)return;
    document.querySelectorAll('link[data-aq-public-full-css]').forEach(function(slim){
      if(slim.hasAttribute('data-aq-public-css-restoring'))return;
      slim.setAttribute('data-aq-public-css-restoring','');
      var full=document.createElement('link');
      full.rel='stylesheet';
      full.href=slim.getAttribute('data-aq-public-full-css');
      full.addEventListener('load',function(){slim.remove();},{once:true});
      full.addEventListener('error',function(){full.remove();slim.removeAttribute('data-aq-public-css-restoring');},{once:true});
      slim.after(full);
    });
  }
  window.addEventListener('hashchange',restore,true);
  restore();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});
})(); 
