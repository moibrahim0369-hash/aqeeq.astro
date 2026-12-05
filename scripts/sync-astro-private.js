#!/usr/bin/env node
// Uploads text JSON files (+ a computed 100-200 word hook) to the locked astro_private_files table. Never commit the texts.
// SUPABASE_ACCESS_TOKEN_FILE=<f> AQEEQ_ASTRO_SRC=<repo root> node scripts/sync-astro-private.js <prefix-dir> [<prefix-dir> ...]
// A prefix-dir is a path relative to the repo root, e.g. assets/data/transits ; the table key is the path without a leading assets/ or data/ ... see KEYMAP.
'use strict';const fs=require('fs'),path=require('path');
const root=process.env.AQEEQ_ASTRO_SRC,tf=process.env.SUPABASE_ACCESS_TOKEN_FILE,ref=process.env.SUPABASE_PROJECT_REF||'trcveoewbxqzhhvzawxy';
if(!root||!tf||process.argv.length<3)throw Error('AQEEQ_ASTRO_SRC, SUPABASE_ACCESS_TOKEN_FILE and at least one directory are required');
const token=fs.readFileSync(tf,'utf8').trim();
const keyOf=rel=>rel.replace(/^assets\/data\//,'').replace(/^data\//,'');
function walk(d,o=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?walk(p,o):/\.json$/.test(f.name)&&o.push(p);}return o;}
// structure-preserving hook: keep the first ~150 words of text across the file, blank everything after
function hook(v,st={left:150}){if(typeof v==='string'){if(st.left<=0)return '';const w=v.split(/\s+/);if(w.length<=st.left){st.left-=w.length;return v;}const t=w.slice(0,st.left).join(' ')+' …';st.left=0;return t;}
 if(Array.isArray(v))return v.map(x=>hook(x,st));if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=hook(v[k],st);return o;}return v;}
async function q(query,parameters,ro=false){const r=await fetch('https://api.supabase.com/v1/projects/'+ref+'/database/query',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,parameters,read_only:ro})});if(!r.ok)throw Error('query '+r.status);return r.json();}
(async()=>{let n=0,skip=0;for(const dir of process.argv.slice(2))for(const f of walk(path.join(root,dir))){const rel=path.relative(root,f).split(path.sep).join('/'),key=keyOf(rel);const raw=fs.readFileSync(f,'utf8');const obj=JSON.parse(raw);
 const pre=await q('select payload=$2::jsonb as m from public.astro_private_files where path=$1',[key,raw],true);if(pre[0]?.m===true){skip++;continue;}
 await q('insert into public.astro_private_files(path,payload,hook,updated_at) values($1,$2::jsonb,$3::jsonb,now()) on conflict(path) do update set payload=excluded.payload,hook=excluded.hook,updated_at=excluded.updated_at',[key,raw,JSON.stringify(hook(obj))]);
 const c=await q('select payload=$2::jsonb as m from public.astro_private_files where path=$1',[key,raw],true);if(c[0]?.m!==true)throw Error('verify failed '+key);n++;if(n%50===0)console.log('uploaded',n);}
 console.log('done: uploaded',n,'unchanged',skip);})().catch(e=>{console.error(e.message);process.exitCode=1;});
