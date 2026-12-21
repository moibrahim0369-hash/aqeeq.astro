'use strict';
// This bridge copies existing audited functions verbatim; it does not edit their math.
// Run from a full checkout, then commit only the generated preview file if upstream changes.
const fs=require('node:fs'),path=require('node:path');
const base=process.env.AQ_STUDIO_SOURCE_ROOT||path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
function take(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Source boundary changed: '+start);return s.slice(a,b);}
const city=take(read('assets/js/inline/page-06.js'),'const CITY_GROUPS =','/* ======================= الأركانا');
const e=read('assets/js/extended-astro-charts.js'),h=read('assets/js/vedic-hub.js');
const engine=take(e,'  function engineChart(utcMs,natal)','  function natalHouseFor');
const convert=take(e,'  function ayanamsa(jde)','  function renderChart(result,title,subtitle,ch');
const sade=take(h,'  function sadeCycles(L)','  function fillSade(result)');
const output=`/* Generated from audited site sources, not an independent ephemeris. Regenerate with build-native.cjs. */
(function(window){"use strict";const Astro=window.Astro,norm=Astro.norm;
${city.replace("window.__aqCITIES=function(){return CITIES;};\n","")}
${engine}${convert}
window.AqEam={engineChart,siderealChart,ayanamsa,norm,vedicSky:Astro.vedicSky,siderealLongitudeAt:Astro.siderealLongitudeAt};
${sade}
window.AqStudioNative={cities:CITIES,sadeCycles,revision:'lahiri-mean-v2'};
})(window);
`;
const p=path.join(__dirname,'studio-native.js');if(process.argv.includes('--check')){if(fs.readFileSync(p,'utf8')!==output)throw Error('Preview bridge differs from current sources. Regenerate and retest.');console.log('PASS: bridge matches current audited sources.');}else fs.writeFileSync(p,output);
