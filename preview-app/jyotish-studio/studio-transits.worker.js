'use strict';
// Static same-origin audited engine; the only message is a local date range and ascendant.
self.window=self; // Exposes the existing engine's window.Astro export in this worker.
const bundle=self.location.search==='?hosted=1'?'.':'../..';
importScripts(bundle+'/astronomy.min.js',bundle+'/assets/js/astro-engine.js','./studio-provider.js');
self.onmessage=({data})=>{
 try{self.postMessage({scan:self.AqStudioProvider.scanTransits(self.Astro,data.start,data.end,data.asc)});}
 catch(error){self.postMessage({error:error?.message||'تعذر حساب العبور.'});}
};
