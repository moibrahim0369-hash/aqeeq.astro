/* Load the shared display-only astrological glyph standard once per document. */
(function(){
  if(window.__aqGlyphLoaderStarted)return;
  window.__aqGlyphLoaderStarted=true;
  const h=document.head||document.documentElement;
  const css=document.createElement('link'); css.rel='stylesheet'; css.href='/assets/css/reading-glyph-headings.css?v=sha256-294ef50208383f02'; h.append(css);
  function script(src){return new Promise((resolve,reject)=>{const x=document.createElement('script');x.src=src;x.onload=resolve;x.onerror=reject;h.append(x);});}
  (window.AqeeqGlyphs?Promise.resolve():script('/assets/js/aq-classical-glyphs.js?v=sha256-47b8d4dcd930b76b'))
    .then(()=>window.__aqReadingGlyphHeadings?null:script('/assets/js/reading-glyph-headings.js?v=sha256-40c666491a7595e9'))
    .catch(()=>{window.__aqGlyphLoaderStarted=false;});
})();
