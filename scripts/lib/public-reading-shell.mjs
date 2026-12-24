import { withForecastWay } from './forecast-way.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
// Reuse the current site's own header brand, join action and shortcut links.
// Keep the published reading HTML, scripts, canonical URLs and private-content gates.
const FOOTER_HOOK = '<script defer src="/assets/js/public-guide-footer.js?v=1" data-aq-footer-static></script>';
const ORIGIN = 'https://aqeeqastro.com';
const START = '<!-- aq-public-shell:start -->', END = '<!-- aq-public-shell:end -->';
const CSS = '<link rel="stylesheet" href="/assets/css/public-reading-shell.css?v=20261216-public-reader">';
const assetVersion = p => 'sha256-'+createHash('sha256').update(readFileSync(new URL('../..'+p,import.meta.url))).digest('hex').slice(0,16);
export const PUBLIC_HEADER_ASSETS = '<link rel="stylesheet" href="/assets/css/public-forecast-header.css?v='+assetVersion('/assets/css/public-forecast-header.css')+'"><script defer src="/assets/js/public-forecast-header.js?v='+assetVersion('/assets/js/public-forecast-header.js')+'"></script>';
// Shared public header assets are intentionally network-validated by sw.js.
// The previous deployed pair remains compatible: its exact legacy HTML label
// is updated by the shared runtime, while all original content and URLs remain
// byte-identical. Newly generated pages still receive the latest fingerprints.
const LEGACY_PUBLIC_HEADER_ASSETS = '<link rel="stylesheet" href="/assets/css/public-forecast-header.css?v=sha256-a6019c875442cadb"><script defer src="/assets/js/public-forecast-header.js?v=sha256-f39e821a2b385797"></script>';
export function hasCompatiblePublicHeaderAssets(html){
  const versions=html.match(/<link rel="stylesheet" href="\/assets\/css\/public-forecast-header\.css\?[^"]+">|<script defer src="\/assets\/js\/public-forecast-header\.js\?[^"]+"><\/script>/g)||[];
  return versions.length===2 && [PUBLIC_HEADER_ASSETS,LEGACY_PUBLIC_HEADER_ASSETS].includes(versions.join(''));
}
export function normalizeLegacyPublicHeader(html){
  if(!hasCompatiblePublicHeaderAssets(html)||!html.includes(LEGACY_PUBLIC_HEADER_ASSETS))return html;
  // Only the known historical asset pair and exact link label may differ.
  return html.replace(LEGACY_PUBLIC_HEADER_ASSETS,PUBLIC_HEADER_ASSETS)
    .replace(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/,header=>header.replace('<span data-i18n-ar="انضم الآن" data-i18n-en="Join now">انضم الآن</span>','<span data-i18n-ar="دخول" data-i18n-en="Sign in">دخول</span>'));
}
export function publicHeaderAssets(html){return html.replace(/<link rel="stylesheet" href="\/assets\/css\/public-forecast-header\.css\?[^"]+">/g,'').replace(/<script defer src="\/assets\/js\/public-forecast-header\.js\?[^"]+"><\/script>/g,'').replace('</head>',PUBLIC_HEADER_ASSETS+'</head>');}
function need(s,re,label) { const m=s.match(re); if(!m) throw Error('Missing '+label); return m[0]; }
function absolute(fragment) {
  return fragment.replace(/href="#([^"]+)"/g, (_,hash) => 'href="'+({home:'/',sky:'/live-sky/',signs:'/daily-horoscope/'}[hash] || '/#'+hash)+'"')
    .replace(/src="assets\//g,'src="/assets/');
}
export function sharedHeader(shell,forecast=true) {
  const header=need(shell,/<header class="top top-nav aqh-header"[\s\S]*?<\/header>/,'native header');
  const brand=absolute(need(header,/<a class="brand aqh-brand"[\s\S]*?<\/a>/,'native wordmark')).replace('fetchpriority="high"','');
  const join=absolute(need(header,/<a class="aqh-join"[\s\S]*?<\/a>/,'native join action'));
  const rawShortcuts=need(header,/<div class="aq-strip-shell">[\s\S]*?<\/nav><\/div>/,'native shortcuts');
  const shortcuts=forecast?rawShortcuts:rawShortcuts.replace(/<button\b[^>]*class="aq-strip-search"[\s\S]*?<\/button>/,'<a class="aq-strip-search" href="/all-pages/">دليل الموقع</a>');
  const menu='<details class="aq-public-menu"><summary aria-label="فتح قائمة الموقع">☰</summary><nav aria-label="قائمة الموقع"><a href="/">الرئيسية</a><a href="/live-sky/">السماء الآن</a><a href="/daily-horoscope/">توقعات الأبراج</a><a href="/transits/">العبور الفلكي</a><a href="/natal-chart/">الخريطة الفلكية</a><a href="/destiny-matrix/">مصفوفة القدر</a><a href="/life-path/">مسار الحياة</a><a href="/library/">المكتبة</a><a href="/invest/">التقارير المدفوعة</a><a href="/all-pages/">دليل الموقع</a></nav></details>';
  const bell=forecast?'<details class="aq-public-bell"><summary aria-label="الإشعارات"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/></svg></summary><div class="aq-public-bell-panel"><strong>الإشعارات</strong><div data-public-bell-items><p>أحدث المقالات والتحديثات</p></div><a href="/#account">إشعارات حسابي</a></div></details>':'';
  const fullMenu=forecast?menu.replace('☰','<span aria-hidden="true" class="aq-public-bars"><i></i><i></i><i></i></span>'):menu;
  return START+'<header class="top top-nav aqh-header aq-public-header'+(forecast?' aq-public-forecast-header':'')+'"><div class="hd top-in wrap aqh-header-in">'+brand+'<div class="hd-act aq-header-tools aqh-tools">'+fullMenu+bell+join+'</div></div>'+shortcuts+'</header>'+END;
}
export function canonicalOf(html) { return need(html,/<link rel="canonical" href="[^"]+"/,'canonical').split('"')[3]; }
export function renderPublicReading(html,shell,relative) {
  const canonical=ORIGIN+'/'+relative.replace(/index\.html$/,'');
  if(canonicalOf(html)!==canonical) throw Error('Unexpected canonical '+relative);
  const isTransit=/^transits\/[a-z]+-in-[a-z]+\/index\.html$/.test(relative);
  const forecast=/^signs\/[a-z]+\/(?:today|week|month|year)\/index\.html$/.test(relative);
  const kind=isTransit?'transit':forecast?'forecast':relative==='transits/index.html'?'hub':'traits';
  let out=html;
  if ((isTransit || kind==='hub') && !out.includes(FOOTER_HOOK)) out=out.replace('</head>',FOOTER_HOOK+'</head>');
  // The old full-app pilot must be recovered from the original static source first.
  if(out.includes('id="aq-canonical-reading"')) throw Error('Recover original pilot content first: '+relative);
  if(out.includes(START)){
    out=out.replace(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/,()=>sharedHeader(shell,true));
    return publicHeaderAssets(forecast?withForecastWay(out,relative):out);
  }
  const oldHeader=out.match(/<header class="t">[\s\S]*?<\/header>|<div class="sgt-bar">[\s\S]*?<\/div>/);
  if(!oldHeader)throw Error('Unexpected old header: '+relative);
  out=out.replace(oldHeader[0],()=>sharedHeader(shell,true));
  out=out.replace(/<body(?:\s[^>]*)?>/,m=>m.slice(0,-1)+' data-aq-public-reading="'+kind+'">');
  out=out.replace('</head>',CSS+'\n</head>');
  if(isTransit){
    const slug=relative.split('/')[1],planet=slug.split('-in-')[0];
    const main=need(out,/<main>[\s\S]*?<\/main>/,'transit article');
    const title=need(main,/<h1>[\s\S]*?<\/h1>/,'reading title');
    const lead=need(main,/<p class="lead">[\s\S]*?<\/p>/,'reading intro');
    const body=main.slice(6,-7).replace(title,'').replace(lead,'');
    const visual='<div class="nt-bg" style="--bg:url(/assets/images/transits/tr-'+planet+'.jpg)" aria-hidden="true"></div>';
    const reader='<main id="swc" class="aq-public-transit"><div id="nowtr-standalone" data-sky-transits>'+visual+
      '<div class="nt-sin"><div class="nt-backbar"><a class="nt-back" href="/live-sky/?view=transits#sky">السماء الآن · العبورات</a></div><article class="nt-one">'+
      '<div class="nt-top"><span class="nt-tg">غربي · قراءة عامة</span><div class="nt-orn" aria-hidden="true"><i></i><i></i></div>'+
      title.replace('<h1>','<h1 class="nt-reading-title">')+lead.replace('class="lead"','class="nt-ss"')+'</div>'+
      '<div class="nt-pan"><div class="nt-txt">'+body+'</div></div>'+
      '<div class="nt-foot"><a class="nt-b1" href="/live-sky/?view=transits#sky">العبورات الحالية</a><a class="nt-b2" href="/transits/">كل صفحات العبورات</a></div></article></div></div></main>';
    out=out.replace(main,()=>reader).replace('</head>','<link rel="stylesheet" href="/assets/css/home-now-transits.css?v=20261216-transit-schools">\n</head>');
    for(const id of ['details','effect']){
      const section=need(main,new RegExp('<section id="'+id+'">[\\s\\S]*?<\\/section>'),id);
      if(!out.includes(section))throw Error('Changed original reading: '+relative);
    }
  }else if(forecast){
    // Keep the exact .np-card, sign index and .np-flow consumed by the native forecast controller.
    out=out.replace('<main class="sgt-main">','<main class="sgt-main" id="signs">');
    if(!out.includes('id="signs"'))throw Error('Missing forecast main');
    out=out.replace('</h1>','</h1><div id="sg-editorial">');
    out=out.replace('</main>','</div></main>');
    out=out.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,m=>m.replace(/class="np-flow"/g,'class="np-flow sgf-body"').replace('id="sgt-body"','id="sgt-body" class="sgf-body"'));
    out=out.replace('</head>','<link rel="stylesheet" href="/assets/css/signs-native-forecasts.css?v=20261215-stable-daily">\n</head>');
  }
  if(canonicalOf(out)!==canonical)throw Error('Canonical changed: '+relative);
  return publicHeaderAssets(forecast?withForecastWay(out,relative):out);
}
