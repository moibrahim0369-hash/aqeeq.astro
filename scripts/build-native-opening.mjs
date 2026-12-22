/* Derive the early intro from the actual approved chart-result-banner registry. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),p=x=>path.join(root,x);
const source=fs.readFileSync(p('assets/js/chart-result-banner.js'),'utf8');
const parse=name=>JSON.parse(source.match(new RegExp('const '+name+'=(.*);\\n'))[1]);
const guides=parse('PRECALC_GUIDES'),prompts=parse('FORM_PROMPTS'),registry=JSON.parse(fs.readFileSync(p('scripts/native-tool-pages.json'),'utf8'));
const forms={matrix:['mform','.mxp-head'],lifepath:['lpform','.lpx-head'],'matrix-child':['mxk-form','.lpx-head'],'matrix-compat':['mxc-form','.lpx-head'],'lifepath-compat':['synastry-form','.lpx-head'],compat:['cp-form','.cpx-head'],'vedic-match':['vm-form','.cpx-head'],'astro-maps':['eam-form','.eam-hero'],saju:['sj-form','.mxp-head'],kigaku:['kg-form','.mxp-head'],ziwei:['zw-form','.mxp-head'],gk:['gk-form','.mxp-head'],tol:['tol-form','.mxp-head']};
const modes={solar:'solar-return',lunar:'lunar-return',returns:'planetary-returns',progressions:'secondary-progressions',solararc:'solar-arc',draconic:'draconic-chart',profections:'annual-profections',nodes:'lunar-nodes',transit:'astrological-transit',eclipses:'eclipses',year:'annual-return',sidereal:'vedic-chart'};
const special={'vedic-chart':'الخريطة الميلادية الفيدية','astrological-transit':'خريطة العبور الفلكي','annual-return':'خريطة السنة','composite-chart':'الخريطة المركّبة','name-numerology':'أرقام الاسم'};
const byVedic=Object.fromEntries(Object.entries(guides).filter(([,v])=>v[4]).map(([k,v])=>[v[4],k]));
const entries={};
for(const [slug,item] of Object.entries(registry)){
 const [target,mode]=item.hash.split('/'),form=forms[target];if(!form)continue;
 let key=slug;
 if(target==='astro-maps')key=mode==='sidereal'?(byVedic[item.params?.vedic]||(slug==='vedic-varga-charts'?slug:'vedic-chart')):modes[mode];
 const g=guides[key],copy=prompts[key];if(!g||!copy)continue;
 entries[slug]={key,target,form:form[0],selector:form[1],title:g[1],copy,division:g[4]?.match(/^c:(\d+)$/)?.[1]||'',special:special[key]||''};
}
const text='/* Generated from approved calculator intro text, never from calculation logic. */\n'+
 'window.__aqNativeOpenings='+JSON.stringify(entries)+';\n'+fs.readFileSync(p('scripts/native-opening-runtime.js'),'utf8');
const output=p('assets/js/native-opening.js');if(process.argv.includes('--check')){if(fs.readFileSync(output,'utf8')!==text)throw Error('Native opening stale');}else fs.writeFileSync(output,text);
console.log('Native first opening routes:',Object.keys(entries).length);
