#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const excluded = /^(?:\.|assets\/|content\/|data\/|docs\/|i18n\/|preview(?:-app)?\/|scripts\/|studio\/|supabase\/|tests\/)/;
const start='<!-- aq-motion:start -->', end='<!-- aq-motion:end -->';
const snippet = [
  start,
  '<link rel="stylesheet" href="/assets/css/aq-motion.css?v=202612122158">',
  '<script defer src="/assets/js/aq-motion.js?v=202612122158"></script>',
  end
].join('\n');
const check = process.argv.includes('--check');
const paths = execFileSync('git',['ls-files','-z','--','*.html'],{encoding:'utf8'}).split('\0').filter(f=>f && !excluded.test(f));
let pages=0, changed=0;
for(const f of paths){
  const before=fs.readFileSync(f,'utf8');
  if(!/<head(?:\s[^>]*)?>/i.test(before))continue;
  const clean=before.replace(/\n?<!-- aq-motion:start -->[\s\S]*?<!-- aq-motion:end -->/g,'');
  const marker=/<head(?:\s[^>]*)?>(?:\s*<meta\b[^>]*\bcharset\s*=\s*[^>]*>)?/i;
  const target=clean.replace(marker,m=>m+'\n'+snippet);
  pages++;
  if(target===before)continue;
  changed++;
  if(!check)fs.writeFileSync(f,target);
}
console.log(`${pages} pages; ${changed} ${check?'need refresh':'updated'}`);
if(check&&changed)process.exitCode=1;
