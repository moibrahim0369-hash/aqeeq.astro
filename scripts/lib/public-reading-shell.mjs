import { withForecastWay } from './forecast-way.mjs';
// Reuse the current site's own header brand, join action and shortcut links.
// Keep the published reading HTML, scripts, canonical URLs and private-content gates.
const ORIGIN = 'https://aqeeqastro.com';
const START = '<!-- aq-public-shell:start -->', END = '<!-- aq-public-shell:end -->';
const CSS = '<link rel="stylesheet" href="/assets/css/public-reading-shell.css?v=20261216-public-reader">';
function need(s,re,label) { const m=s.match(re); if(!m) throw Error('Missing '+label); return m[0]; }
function absolute(fragment) {
  return fragment.replace(/href="#([^"]+)"/g, (_,hash) => 'href="'+({home:'/',sky:'/live-sky/',signs:'/daily-horoscope/'}[hash] || '/#'+hash)+'"')
    .replace(/src="assets\//g,'src="/assets/');
}
export function sharedHeader(shell) {
  const header=need(shell,/<header class="top top-nav aqh-header"[\s\S]*?<\/header>/,'native header');
  const brand=absolute(need(header,/<a class="brand aqh-brand"[\s\S]*?<\/a>/,'native wordmark')).replace('fetchpriority="high"','');
  const join=absolute(need(header,/<a class="aqh-join"[\s\S]*?<\/a>/,'native join action'));
  const shortcuts=need(header,/<div class="aq-strip-shell">[\s\S]*?<\/nav><\/div>/,'native shortcuts')
    .replace(/<button\b[^>]*class="aq-strip-search"[\s\S]*?<\/button>/,'<a class="aq-strip-search" href="/all-pages/">دليل الموقع</a>');
  const menu='<details class="aq-public-menu"><summary aria-label="فتح قائمة الموقع">☰</summary><nav aria-label="قائمة الموقع"><a href="/">الرئيسية</a><a href="/live-sky/">السماء الآن</a><a href="/daily-horoscope/">توقعات الأبراج</a><a href="/transits/">العبور الفلكي</a><a href="/natal-chart/">الخريطة الفلكية</a><a href="/destiny-matrix/">مصفوفة القدر</a><a href="/life-path/">مسار الحياة</a><a href="/library/">المكتبة</a><a href="/invest/">التقارير المدفوعة</a><a href="/all-pages/">دليل الموقع</a></nav></details>';
  return START+'<header class="top top-nav aqh-header aq-public-header"><div class="hd top-in wrap aqh-header-in">'+brand+'<div class="hd-act aq-header-tools aqh-tools">'+menu+join+'</div></div>'+shortcuts+'</header>'+END;
}
export function canonicalOf(html) { return need(html,/<link rel="canonical" href="[^"]+"/,'canonical').split('"')[3]; }
export function renderPublicReading(html,shell,relative) {
  const canonical=ORIGIN+'/'+relative.replace(/index\.html$/,'');
  if(canonicalOf(html)!==canonical) throw Error('Unexpected canonical '+relative);
  const isTransit=/^transits\/[a-z]+-in-[a-z]+\/index\.html$/.test(relative);
  const forecast=/^signs\/[a-z]+\/(?:today|week|month|year)\/index\.html$/.test(relative);
  const kind=isTransit?'transit':forecast?'forecast':relative==='transits/index.html'?'hub':'traits';
  let out=html;
  // The old full-app pilot must be recovered from the original static source first.
  if(out.includes('id="aq-canonical-reading"')) throw Error('Recover original pilot content first: '+relative);
  if(out.includes(START)){
    out=out.replace(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/,()=>sharedHeader(shell));
    return forecast?withForecastWay(out,relative):out;
  }
  const oldHeader=out.match(/<header class="t">[\s\S]*?<\/header>|<div class="sgt-bar">[\s\S]*?<\/div>/);
  if(!oldHeader)throw Error('Unexpected old header: '+relative);
  out=out.replace(oldHeader[0],()=>sharedHeader(shell));
  out=out.replace(/<body(?:\s[^>]*)?>/,m=>m.slice(0,-1)+' data-aq-public-reading="'+kind+'">');
  out=out.replace('</head>',CSS+'\n</head>');
  if(isTransit){
    const slug=relative.split('/')[1],planet=slug.split('-in-')[0];
    const main=need(out,/<main>[\s\S]*?<\/main>/,'transit article');
    const title=need(main,/<h1>[\s\S]*?<\/h1>/,'reading title');
    const lead=need(main,/<p class="lead">[\s\S]*?<\/p>/,'reading intro');
    const body=main.slice(6,-7).replace(title,'').replace(lead,'');
    if(main.includes('class="aq-shared-guide"')) {
      const reader='<main id="swp-transits" class="aq-guide-page"><div class="aq-tr-sheet" open><div class="aq-tr-sheet-body"><a class="aq-guide-return" href="/live-sky/?view=transits#sky">← السماء الآن · العبورات</a><article class="nt-one"><header class="aq-tr-sheet-head"><div class="aq-tr-art" aria-hidden="true"><span class="aq-tr-glyph">♆</span></div><div><small class="aq-tr-kind">غربي · عبور</small>'+title+lead+'</div></header><div class="aq-tr-reading">'+body+'</div></article></div><p class="aq-guide-return"><a href="/transits/">كل صفحات العبورات</a></p></div></main>';
      out=out.replace(main,()=>reader).replace('data-aq-public-reading="transit"','data-aq-public-reading="transit" class="aq-live-sky-tabs aq-guide-native"').replace('</head>','<link rel="stylesheet" href="/assets/css/live-sky-transit-sheet.css?v=1"><style>html:has(body.aq-guide-native){overflow:auto!important}body.aq-guide-native #swp-transits .aq-tr-sheet[open]{position:relative;inset:auto;display:block;max-block-size:none;overflow:visible;inline-size:min(720px,calc(100% - 24px));margin:20px auto;box-shadow:0 9px 30px #43192b18}body.aq-guide-native #swp-transits .aq-tr-sheet-body{overflow:visible}body.aq-guide-native .aq-tr-sheet-head h1{margin:2px 0;font:850 clamp(1.25rem,4.8vw,1.5rem)/1.45 Cairo,sans-serif;color:#542034}body.aq-guide-native .aq-tr-glyph{font-size:1.8rem}body.aq-guide-native .aq-tr-reading :is(h2,h3){color:#632539;font-weight:800;margin:20px 0 8px;line-height:1.55}body.aq-guide-native .aq-tr-reading h2{font-size:1.25rem}body.aq-guide-native .aq-tr-reading h3{font-size:1.05rem}body.aq-guide-native .aq-tr-reading li{margin:8px 0;line-height:1.7}body.aq-guide-native .aq-tr-reading a,.aq-guide-return a,a.aq-guide-return{color:#632539;text-decoration:underline}body.aq-guide-native .aq-guide-return{display:block;margin:0 0 12px;padding:8px 12px;text-align:center}body.aq-guide-native .aq-tr-reading section{margin:12px 0}body.aq-guide-native .aq-tr-reading nav a{display:inline-block;padding:4px 7px}</style></head>');
      return out;
    }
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
  return forecast?withForecastWay(out,relative):out;
}
