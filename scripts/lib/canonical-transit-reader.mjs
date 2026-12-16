// Pilot renderer for existing evergreen transit articles. Keeps their original text and permanent URL.
export function renderCanonicalTransit(original,shell,slug){
 const requireMatch=(s,re,label)=>{const m=s.match(re);if(!m)throw Error("Missing "+label);return m[1]||m[0]};
 const replace=(s,re,v)=>{if(!re.test(s))throw Error("Missing "+re);return s.replace(re,()=>v)};
 const canonical="https://aqeeqastro.com/transits/"+slug+"/";
 if(!/^(sun|moon|mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto)-in-(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/.test(slug))throw Error("Invalid slug");
 const title=requireMatch(original,/<title>([^<]+)<\/title>/,"title");
 const desc=requireMatch(original,/<meta name="description" content="([^"]+)"/,"description");
 const og=requireMatch(original,/<meta property="og:title" content="([^"]+)"/,"OG title");
 const article=requireMatch(original,/<script type="application\/ld\+json">(\{[^<]+\})<\/script>/,"article schema");
 const body=requireMatch(original,/<main>([\s\S]*?)<\/main>/,"original main");
 const h1=requireMatch(body,/<h1>([\s\S]*?)<\/h1>/,"heading");
 const lead=requireMatch(body,/<p class="lead">([\s\S]*?)<\/p>/,"lead");
 const content=body.replace(/<h1>[\s\S]*?<\/h1>/,"").replace(/<p class="lead">[\s\S]*?<\/p>/,"").replace(/href="\.\.\/([^"]+)"/g,'href="/transits/$1"');
 const planet=slug.split("-in-")[0];
 let result=shell;
 result=replace(result,/<title>[^<]*<\/title>/,`<title>${title}</title>`);
 result=replace(result,/<meta name="description" content="[^"]*"\s*\/?>/,`<meta name="description" content="${desc}">`);
 result=replace(result,/<link rel="canonical" href="[^"]*"\s*\/?>/,`<link rel="canonical" href="${canonical}">`);
 result=result.replace(/(<link rel="alternate" hreflang="[^"]+" href=")[^"]+(")/g,`$1${canonical}$2`);
 for(const [key,value] of [["og:type","article"],["og:title",og],["og:description",desc],["og:url",canonical],["twitter:title",og],["twitter:description",desc]]){
   const re=new RegExp('<meta (?:property|name)="'+key+'" content="[^"]*"\\s*/?>');
   if(re.test(result))result=replace(result,re,`<meta ${key.startsWith("og:")?"property":"name"}="${key}" content="${value}">`);
 }
 result=replace(result,/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${article}</script>`);
 result=replace(result,/var title="[^"]+", fallback=/,`var title=${JSON.stringify(title.replace(/&amp;/g,"&"))}, fallback=`);
 const style=`<style id="aq-public-transit-style">html[data-aqr="sky"] body[data-aq-public-transit] #sky>.wrap>:not(#swc),html[data-aqr="sky"] body[data-aq-public-transit] #swc>:not(#aq-canonical-reading){display:none!important}body[data-aq-public-transit] #aq-canonical-reading .nt-txt p{margin:0 0 1em}body[data-aq-public-transit] #aq-canonical-reading .nt-txt section{margin:1.5em 0}body[data-aq-public-transit] #aq-canonical-reading .nt-txt nav a{display:inline-block;margin:.3em;padding:.3em}body[data-aq-public-transit] #aq-canonical-reading .nt-txt footer{margin-top:2em}</style>`;
 result=replace(result,/<\/head><body\b[^>]*>/,style+`</head><body class="aq-live-sky-tabs" data-aq-public-transit="${slug}">`);
 const reading=`<div id="aq-canonical-reading"><div id="nowtr-standalone" data-sky-transits><div class="nt-bg" style="--bg:url('/assets/images/transits/tr-${planet}.jpg')"></div><div class="nt-sin"><div class="nt-backbar"><a class="nt-back" href="/live-sky/?view=transits#sky">العبورات الحالية</a></div><article class="nt-one"><div class="nt-top"><div class="nt-big"><span>✦</span></div><span class="nt-tg">العبور الفلكي · قراءة عامة</span><div class="nt-orn"><i></i><i></i></div><h1 class="nt-reading-title">${h1}</h1><p class="nt-ss">${lead}</p></div><div class="nt-pan"><div class="nt-txt"><!-- aq-transit-body:start -->${content}<!-- aq-transit-body:end --></div></div><div class="nt-foot"><a href="/live-sky/?view=transits#sky">السماء الآن</a><a href="/transits/">جميع العبورات</a></div></article></div></div></div>`;
 result=result.replace(/<section class="swc" id="swc"[^>]*>/,m=>m+reading);
 result=result.replace(/<header class="top top-nav[\s\S]*?<\/header>/,m=>m.replace(/href="#home"/g,'href="/"').replace(/href="#sky"/g,'href="/live-sky/"').replace(/href="#signs"/g,'href="/daily-horoscope/"'));
 if(!result.includes(reading)||!result.includes(canonical))throw Error("Injection failed");
 for(const id of ["details","effect"]){const section=requireMatch(original,new RegExp('(<section id="'+id+'">[\\s\\S]*?<\\/section>)'),id);if(!result.includes(section))throw Error("Lost original section "+id)}
 return result;
}
