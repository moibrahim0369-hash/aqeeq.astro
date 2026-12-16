#!/usr/bin/env node
// Build durable, crawlable snapshots from the same real events and copy as Home.
// Run with --from YYYY-MM-DD --through YYYY-MM-DD. Without dates, use Cairo today.
import fs from 'node:fs';
import path from 'node:path';
import { loadForecastBuildEngine } from './lib/forecast-build-engine.mjs';
import { fileURLToPath } from 'node:url';
import { sharedHeader } from './lib/public-reading-shell.mjs';

process.env.TZ='Africa/Cairo';
const root=fileURLToPath(new URL('../',import.meta.url));
const origin='https://aqeeqastro.com';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(file,txt)=>{
  const target=path.join(root,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,txt);
};
const signs='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const bodies='moon sun mercury venus mars jupiter saturn uranus neptune pluto'.split(' ');
const aspects={0:'conjunction',60:'sextile',90:'square',120:'trine',180:'opposition',240:'trine',270:'square',300:'sextile'};
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dates=new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'});
const scene=new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-latn',{hour:'numeric',minute:'2-digit',timeZone:'Africa/Cairo'});
const arg=n=>{const i=process.argv.indexOf(n);if(i<0)return null;return process.argv[i+1]||'';};
function day(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid calendar date '+s);
  const [y,m,d]=s.split('-').map(Number), dt=new Date(y,m-1,d,12);
  if(dayKey(dt)!==s)throw Error('Invalid calendar date '+s);
  return dt;
}
const today=new Date(), from=day(arg('--from')??dayKey(today)), through=day(arg('--through')??dayKey(today));
if(from>through||(through-from)>31*864e5)throw Error('Specify a forward range of at most 32 days');
const dataFile='assets/js/forecast-event-routes-data.js';
const dataMarker='window.AqForecastEventRoutes = ';
const data=fs.existsSync(path.join(root,dataFile))?JSON.parse(read(dataFile).split(dataMarker)[1].trim().replace(/;$/,'')):{};
const build=loadForecastBuildEngine(root);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell=sharedHeader(read('index.html'));
const kindOf=r=>{
  if(r.kind==='context'){
    const [k,i,j,a]=r.key.split(':');
    if(k==='moon')return 'moon-in-'+signs[r.sky[0][0]];
    if(k==='solar-context')return 'sun-in-'+signs[r.sky[0][0]];
    if(k==='retro'||k==='ingress')return k+'-'+bodies[i]+'-in-'+signs[r.sky[0][0]];
    return k+'-'+bodies[i]+'-'+aspects[a]+'-'+bodies[j]+'-in-'+r.sky.map(x=>signs[x[0]]).join('-');
  }
  const e=r.source;
  if(e.kind==='aspect')return bodies[e.i]+'-'+aspects[e.degree]+'-'+bodies[e.j];
  if(e.kind==='ingress')return bodies[e.i]+'-enters-'+signs[e.to];
  return bodies[e.i]+(e.direct?'-direct':'-retrograde');
};
const baseIndex='/signs/forecast-events/';
const metaPath='assets/data/forecast-event-index.json';
let old=[];
if(fs.existsSync(path.join(root,metaPath)))old=JSON.parse(read(metaPath));
const indexed=new Map(old.map(x=>[x.href,x]));
function html({heading,description,href,content}){
  const absolute=origin+href;
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)} | عقيق أسترو</title>
<meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${absolute}"><meta property="og:url" content="${absolute}">
<meta property="og:site_name" content="عقيق أسترو"><meta property="og:title" content="${esc(heading)}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="stylesheet" href="/assets/css/public-reading-shell.css?v=20261216-public-reader">
<link rel="stylesheet" href="/assets/css/forecast-event-page.css?v=1"></head>
<body data-aq-public-reading="forecast-event">${shell}${content}</body></html>\n`;
}
for(let dt=new Date(from);dt<=through;dt.setDate(dt.getDate()+1)){
  const key=dayKey(dt), routes=data[key]={h:{},c:{}};
  const moments=(process.argv.includes('--noon-only')?[12]:[12,0,6,18,23]).map(h=>new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),h,h===23?59:0).getTime());
  const byTime=moments.map(t=>signs.map((_,idx)=>build.get(t,idx)));
  for(const [idx,sign] of signs.entries()){
    const signName=build.names[idx];
    const dayRead=byTime[0][idx];
    const variants=byTime.flatMap(a=>a[idx].contexts);
    const snapshots=[...dayRead.events,...variants], written=new Map();
    for(const r of snapshots){
      const slug=kindOf(r), previous=written.get(slug);
      if(!/^[a-z0-9-]+$/.test(slug)||!r.title||!r.lead||!r.body)throw Error('Invalid source reading '+JSON.stringify({key,sign,slug}));
      if(previous&&previous.kind==='highlight')throw Error('Repeated event slug on one day '+slug);
      if(previous)continue;
      written.set(slug,r);
      const href='/signs/'+sign+'/events/'+key+'/'+slug+'/', when=dates.format(r.at);
      const title=r.title+' · برج '+signName+' · '+when;
      const timing=scene.format(r.at)+' بتوقيت القاهرة', mainBody=r.kind==='highlight'?
        r.body.replace('بتوقيت جهازك.','بتوقيت القاهرة.'):r.body;
      const assets=r.sky.map(([z,b])=>`<span>${esc(({moon:'القمر',sun:'الشمس',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو'})[b])} في ${esc(build.names[z])}</span>`).join('');
      const content=`<main class="aq-event-main"><article>
<header class="aq-event-mast"><h1>${esc(r.title)}</h1><p>توقعات برج ${esc(signName)}</p>
<time datetime="${new Date(r.at).toISOString()}">${esc(when)} · ${esc(timing)}</time></header>
<div class="aq-event-art" aria-hidden="true">${r.art||''}</div>
<div class="aq-event-sky">${assets}</div>
<p class="aq-event-lead">${esc(r.lead)}</p>
<div class="aq-event-reading">${mainBody.replace(/<(\/?)(h4)\b/g,'<$1h2')}</div>
<footer class="aq-event-footer"><a href="/signs/${sign}/today/">توقعات برج ${esc(signName)} اليوم</a><a href="${baseIndex}">كل قراءات الزوايا والعبورات</a></footer>
</article></main>`;
      write(href.slice(1)+'index.html',html({heading:title,description:r.lead,href,content}));
      indexed.set(href,{href,title:r.title,sign,date:key});
    }
    for(const r of snapshots){
      const slug=kindOf(r);
      if(r.kind==='highlight'){
        const id=r.key.replace(/-\d+$/,'');
        (routes.h[sign]??={})[id]=slug;
        if(r.source.kind==='aspect'&&r.source.i===0){
          ((routes.a??={})[sign]??={})[bodies[r.source.j]+':'+Math.min(r.source.degree,360-r.source.degree)]=slug;
        }
      }else{
        const s=((routes.c[sign]??={})[r.key]??={});
        const v=r.sky.map(x=>x[0]).join('-');
        s[v]=slug;
      }
    }
  }
}
const index=[...indexed.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.href.localeCompare(b.href));
write(metaPath,JSON.stringify(index)+'\n');
const sections=signs.map((sign,i)=>{
 const links=index.filter(x=>x.sign===sign).map(x=>`<li><a href="${x.href}">${esc(x.title)} · <time datetime="${x.date}">${x.date}</time></a></li>`).join('');
 return `<section><h2>برج ${build.names[i]}</h2><ul>${links}</ul></section>`;
}).join('');
write(baseIndex.slice(1)+'index.html',html({heading:'قراءات الزوايا والعبورات حسب البرج',description:'الزوايا الفلكية والعبورات وحركة الكواكب بحسب التاريخ وتأثيرها على الأبراج.',href:baseIndex,content:`<main class="aq-event-main"><h1>قراءات الزوايا والعبورات حسب البرج</h1>${sections}</main>`}));
write('sitemap-forecast-events.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin+baseIndex}</loc></url>
${index.map(x=>'  <url><loc>'+origin+x.href+'</loc></url>').join('\n')}
</urlset>\n`);
write(dataFile,'/* Generated by scripts/build-forecast-event-pages.mjs */\n'+dataMarker+JSON.stringify(data)+';\n');
console.log('Verified and built '+index.length+' sign/event URLs, covering '+Object.keys(data).length+' Cairo dates.');
