#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderPublicReading, canonicalOf, sharedHeader, publicHeaderAssets, normalizeLegacyPublicHeader } from './lib/public-reading-shell.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const shell=read('index.html');
const signs='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const planets='sun moon mercury venus mars jupiter saturn uranus neptune pluto'.split(' ');
const periods=['today','week','month','year'];
const routes=['transits/index.html',...planets.flatMap(p=>signs.map(s=>'transits/'+p+'-in-'+s+'/index.html')),...signs.flatMap(s=>periods.map(p=>'signs/'+s+'/'+p+'/index.html'))];
// Also pick up any remaining public guide using the same old static header.
const sitemap=read('sitemap.xml');
const allReadingSitemaps=sitemap+'\n'+read('sitemap-forecast-events.xml');
// Verify native traits pages separately; they are not forecast readings.
const directory=read('zodiac-traits/index.html');
const directoryUrl='https://aqeeqastro.com/zodiac-traits/';
if(canonicalOf(directory)!==directoryUrl||!sitemap.includes('<loc>'+directoryUrl+'</loc>')||
   !directory.includes('id="aq-tp-directory-title"'))throw Error('Incorrect traits directory');
for(const sign of signs){
 const relative='signs/'+sign+'/index.html';
 const url='https://aqeeqastro.com/signs/'+sign+'/';
 const html=read(relative);
 if(canonicalOf(html)!==url||!html.includes('name="aq-traits-sign" content="'+sign+'"')||
    !html.includes('class="aq-tp-title"')||!(html.includes('/assets/js/zodiac-traits-page.js')||(['gemini','taurus'].includes(sign)&&html.includes('/assets/js/aq-sign-encyclopedia.js'))) ||
    !directory.includes('class="aq-tp-tile" href="/signs/'+sign+'/"')||
    !sitemap.includes('<loc>'+url+'</loc>')||/<meta[^>]+(?:noindex|http-equiv="refresh")/.test(html)){
   throw Error('Incorrect standalone traits route: '+relative);
 }
}
if(!read('daily-horoscope/index.html').includes('/assets/js/native-traits-entry.js?v=1'))throw Error('Native traits entry is missing');
for(const match of allReadingSitemaps.matchAll(/<loc>https:\/\/aqeeqastro\.com\/([^<]*)<\/loc>/g)){
 const relative=match[1]+'index.html';
 if(routes.includes(relative)||['index.html','signs/index.html','today/index.html'].includes(relative))continue;
 if(!/^[a-z0-9/-]+\/index\.html$/.test(relative)||!fs.existsSync(path.join(root,relative)))continue;
 const html=read(relative);
 if(!html.includes('id="aq-native-route"') && !/name="robots"[^>]*noindex/.test(html) && (html.includes('<header class="t">')||html.includes('<!-- aq-public-shell:start -->')) && canonicalOf(html)==='https://aqeeqastro.com/'+match[1])routes.push(relative);
}
const check=process.argv.includes('--check');
const staged=[];
for(const relative of routes){
 let previous=read(relative), source=previous;
 if(source.includes('id="aq-canonical-reading"')){
   // Only the two previous full-shell pilots; recover exact article from their parent.
   if(!['transits/moon-in-taurus/index.html','transits/neptune-in-aries/index.html'].includes(relative))throw Error('Unexpected full-app copy '+relative);
   source=execFileSync('git',['show','5f7dfc76b7c3c05a36ea1ba1a90b93525f27058f:'+relative],{cwd:root,encoding:'utf8'});
 }
 const next=renderPublicReading(source,shell,relative);
 if(canonicalOf(source)!==canonicalOf(next))throw Error('Canonical changed '+relative);
 if(next!==renderPublicReading(next,shell,relative))throw Error('Non-idempotent '+relative);
 if((next.match(/<!-- aq-public-shell:start -->/g)||[]).length!==1)throw Error('Duplicated masthead '+relative);
 if(next.length>source.length+16000)throw Error('Unexpected payload growth '+relative);
 if(relative.startsWith('signs/')){
   const originalMain=source.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
   if(!originalMain)throw Error('Missing original content '+relative);
   // Every original text paragraph, heading and inline script must still exist.
   const preservedMain=relative==='signs/taurus/today/index.html'
     ?originalMain.replace(/<section id="taurus-compatibility"[\s\S]*?<\/section>/,''):originalMain;
   for(const m of preservedMain.matchAll(/<(?:p|h[234]|li)\b[^>]*>[\s\S]*?<\/(?:p|h[234]|li)>/g)){
     if(!next.includes(m[0]))throw Error('Changed source reading '+relative);
   }
   for(const m of source.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g))if(!next.includes(m[0])&&!(/<script defer src="\/assets\/js\/public-forecast-header\.js\?[^"]+"><\/script>/.test(m[0])&&next.includes('/assets/js/public-forecast-header.js?v=sha256-'))&&!(relative==='signs/taurus/today/index.html'&&
     m[0]==='<script defer src="/assets/js/taurus-pair-preview.js?v=1"></script>'&&
     next.includes('<script defer src="/assets/js/taurus-pair-preview.js?v=2"></script>')))throw Error('Changed source script '+relative);
 }
 staged.push({relative,previous,next});
}
// The generic reading utility is intentionally noindex and has no canonical.
// Update its shared header without changing either indexing directive.
const utility='forecast-reading/index.html',utilityOld=read(utility);
const utilityNew=publicHeaderAssets(utilityOld.replace(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/,()=>sharedHeader(shell,true)));
if(!utilityNew.includes('name="robots" content="noindex,follow"'))throw Error('Changed generic reading indexing');
staged.push({relative:utility,previous:utilityOld,next:utilityNew});
if(check && staged.some(x=>normalizeLegacyPublicHeader(x.previous)!==x.next))throw Error('Run node scripts/sync-public-reading-pages.mjs; public reading shell is stale outside the supported header migration');
if(!check)for(const x of staged)if(x.previous!==x.next)fs.writeFileSync(path.join(root,x.relative),x.next);
console.log('Verified '+routes.length+' public reading URLs; canonical and original content preserved.');
