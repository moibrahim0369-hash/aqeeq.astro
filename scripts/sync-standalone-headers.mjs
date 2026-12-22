#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharedHeader,publicHeaderAssets} from './lib/public-reading-shell.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));const read=p=>fs.readFileSync(path.join(root,p),'utf8');const shell=read('index.html');const check=process.argv.includes('--check');
const libs=['','diary/','energy/','family/','lifepath/','relations/','secrets/'].map(s=>'library/'+s+'index.html');
const pages=[...libs,'today/index.html','vedic-maps/index.html','2027/index.html','chinese-zodiac/index.html'];
const bridge='assets/css/public-standalone-header.css';const bridgeTag='<link rel="stylesheet" href="/'+bridge+'?v=sha256-'+createHash('sha256').update(read(bridge)).digest('hex').slice(0,16)+'">';
for(const p of pages){
 const old=read(p),kind=p.startsWith('library/')?'library':p==='today/index.html'?'today':'guide';
 // The older tiny library/Today mastheads duplicate the same links in the
 // approved header; leave each actual hero, filters, search and content intact.
 let out=old.replace(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/,'').replace(/<header class="lb-top">[\s\S]*?<\/header>/,'').replace(/<div class="td-bar">[\s\S]*?<\/div>/,'');
 out=out.replace(/<body(?:\s[^>]*)?>/,m=>m.includes('data-aq-public-reading')?m:m.slice(0,-1)+' data-aq-public-reading="'+kind+'">');
 out=out.replace(/<body\b[^>]*>/,m=>m+sharedHeader(shell,true));
 out=out.replace(/<link rel="stylesheet" href="\/assets\/css\/public-standalone-header\.css\?[^\"]+">/g,'').replace('</head>',bridgeTag+'</head>');
 out=publicHeaderAssets(out);
 const tags=x=>[...x.matchAll(/<(?:link[^>]*rel="canonical"|meta[^>]*name="robots")[^>]*>/g)].map(m=>m[0]);
 if(JSON.stringify(tags(old))!==JSON.stringify(tags(out)))throw Error('SEO directives changed '+p);
 const content=x=>x.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
 if(content(old)!==content(out))throw Error('Main content changed '+p);
 if(check&&old!==out)throw Error('Stale standalone header '+p);
 if(!check&&old!==out)fs.writeFileSync(path.join(root,p),out);
}
console.log('Verified '+pages.length+' standalone library, Today and guide headers; canonical and main content unchanged.');
