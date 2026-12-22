#!/usr/bin/env node
// Build durable, crawlable snapshots from the same real events and copy as Home.
// Run with --from YYYY-MM-DD --through YYYY-MM-DD. Without dates, use Cairo today.
import fs from 'node:fs';
import path from 'node:path';
import { loadForecastBuildEngine } from './lib/forecast-build-engine.mjs';
import { fileURLToPath } from 'node:url';
import { sharedHeader, PUBLIC_HEADER_ASSETS } from './lib/public-reading-shell.mjs';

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
const today=new Date(),refreshExisting=process.argv.includes('--refresh-existing');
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
const knownDates=[...new Set(old.map(x=>x.date))].sort();
if(refreshExisting && !knownDates.length)throw Error('No existing archive');
const from=day(arg('--from')??(refreshExisting?knownDates[0]:dayKey(today)));
const through=day(arg('--through')??(refreshExisting?knownDates.at(-1):dayKey(today)));
if(from>through||(through-from)>31*864e5)throw Error('Specify a forward range of at most 32 days');
function aspectKey(r){
  const key=r.kind==='context'?r.key.match(/^(?:quick|long-angle):(\d+):(\d+):(\d+)$/):null;
  const e=key?{kind:'aspect',i:+key[1],j:+key[2],degree:+key[3]}:r.source;
  if(e?.kind!=='aspect')return '';
  const shape={0:'conj',60:'sext',90:'square',120:'trine',180:'opp'}[Math.min(e.degree,360-e.degree)];
  const order=['sun','moon',...bodies.slice(2)];
  return shape?[bodies[e.i],bodies[e.j]].sort((a,b)=>order.indexOf(a)-order.indexOf(b)).join('|')+'|'+shape:'';
}
const readStart='<div class="aq-event-reading">';
const readEnd='</div>\n<footer class="aq-event-footer">';
const aspectScript='<script defer src="/assets/js/forecast-event-editorial.js?v=1"></script>';
const patched=new Map();
function seoFor(heading,description,href){
 if(href===baseIndex)return {title:'الزوايا الفلكية والعبورات: تأثيرها على الأبراج حسب التاريخ | عقيق أسترو',desc:'تصفّح القراءات المؤرخة لزوايا الكواكب والتراجعات والانتقالات ومواضع القمر، واختر برجك والتاريخ للاطلاع على التوقيت والدلالة الفلكية.'};
 const [event,sign,when,...rest]=heading.split(' · ');
 if(!event||!sign||!when||rest.length)throw Error('Unexpected event heading: '+heading);
 const date=when.replace(/^[^،]+،\s*/,'');
 const slug=href.split('/').filter(Boolean).at(-1),extended=slug.startsWith('long-angle-'),quick=slug.startsWith('quick-');
 const topic=extended?'تأثير ممتد':quick?'تأثير متغير':'تأثيره';
 const title=`${event}: ${topic} على ${sign} | ${date}`;
 const lead=String(description||'').trim();
 let summary;
 if(/^في قراءة برج/.test(lead)) summary=lead;
 else if(extended) summary='قراءة للتأثير الممتد للزاوية وسياق الكواكب وتوقيت اكتمالها بتوقيت القاهرة.';
 else if(quick) summary='قراءة لسياق الزاوية المتغير بحسب مواضع الكواكب وتوقيت القراءة.';
 else if(/^retro-/.test(slug)) summary='قراءة لدلالات التراجع ونطاق تأثيره العام في هذه الفترة، مع سياقه الفلكي.';
 else if(/^moon-in-/.test(slug)) summary='قراءة لدلالات موضع القمر وبيته بالنسبة إلى برجك، وطور القمر في هذا التاريخ.';
 else if(/^solar-context|^ingress-/.test(slug)) summary='قراءة لسياق انتقال الكوكب ودلالاته على مجالات الحياة المرتبطة ببرجك.';
 else summary='قراءة للحدث الفلكي ودلالاته على برجك، مع توقيته بتوقيت القاهرة.';
 return {title,desc:`${event} · ${sign} · ${date}. ${summary}`};
}
function social(title,desc,absolute,hub){return `<meta property="og:type" content="${hub?'website':'article'}"><meta property="og:locale" content="ar_AR"><meta property="og:description" content="${esc(desc)}">\n<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">\n<script type="application/ld+json">${JSON.stringify(hub?{"@context":"https://schema.org","@type":"CollectionPage","@id":absolute,url:absolute,name:title,description:desc,inLanguage:"ar"}:{"@context":"https://schema.org","@type":"Article",headline:title,description:desc,url:absolute,mainEntityOfPage:absolute,inLanguage:"ar",publisher:{"@type":"Organization",name:"عقيق أسترو",url:origin+"/"}}).replace(/</g,'\\u003c')}</script>`}
function html({heading,description,href,content}){
  const absolute=origin+href;
  const {title,desc}=seoFor(heading,description,href);
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${absolute}"><meta property="og:url" content="${absolute}">
<meta property="og:site_name" content="عقيق أسترو"><meta property="og:title" content="${esc(title)}">
${social(title,desc,absolute,href===baseIndex)}
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="stylesheet" href="/assets/css/public-reading-shell.css?v=20261216-public-reader">
<link rel="stylesheet" href="/assets/css/forecast-event-page.css?v=1"><script defer src="/assets/js/public-guide-footer.js?v=1" data-aq-footer-static></script>${PUBLIC_HEADER_ASSETS}</head>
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
      const aspect=aspectKey(r);
      const contentBody=mainBody.replace(/<(\/?)(h4)\b/g,'<$1h2')+
        (aspect?'<section data-aq-event-aspect="'+esc(aspect)+'" hidden></section>':'');
      if(refreshExisting) {
        const original=indexed.get(href);
        if(!original)continue;
        if(original.sign!==sign||original.date!==key||original.title!==r.title)throw Error('Archive identity changed: '+href);
        const file=href.slice(1)+'index.html', before=read(file);
        if(!before.includes('<time datetime="'+new Date(r.at).toISOString()+'">'))throw Error('Archive time changed: '+href);
        const a=before.indexOf(readStart), b=before.indexOf(readEnd,a);
        if(a<0||b<0)throw Error('Archive reader markup changed: '+href);
        const next=(before.slice(0,a+readStart.length)+contentBody+before.slice(b))
          .replace('</body>', (aspect&&!before.includes(aspectScript)?aspectScript:'')+'</body>');
        patched.set(file,next);
        continue;
      }
      const assets=r.sky.map(([z,b])=>`<span>${esc(({moon:'القمر',sun:'الشمس',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو'})[b])} في ${esc(build.names[z])}</span>`).join('');
      const content=`<main class="aq-event-main"><article>
<header class="aq-event-mast"><h1>${esc(r.title)}</h1><p>توقعات برج ${esc(signName)}</p>
<time datetime="${new Date(r.at).toISOString()}">${esc(when)} · ${esc(timing)}</time></header>
<div class="aq-event-art" aria-hidden="true">${r.art||''}</div>
<div class="aq-event-sky">${assets}</div>
<p class="aq-event-lead">${esc(r.lead)}</p>
<div class="aq-event-reading">${contentBody}</div>
<footer class="aq-event-footer"><a href="/signs/${sign}/today/">توقعات برج ${esc(signName)} اليوم</a><a href="${baseIndex}">كل قراءات الزوايا والعبورات</a></footer>
</article></main>${aspect?aspectScript:''}`;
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
if(refreshExisting) {
  const count=old.filter(x=>x.date>=dayKey(from)&&x.date<=dayKey(through)).length;
  if(patched.size!==count)throw Error('Refusing partial archive rebuild: '+patched.size+'/'+count);
  for(const [file,body] of patched) if(read(file)!==body)write(file,body);
  console.log('Verified '+count+' original archive URLs and updated only their reader bodies.');
  process.exit(0);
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
