#!/usr/bin/env node
// Uploads compat text files from a LOCAL private directory to the locked table. Never commit the texts.
// SUPABASE_ACCESS_TOKEN_FILE=<file> AQEEQ_COMPAT_DIR=<dir with synastry/ and matrix/gemini|additions/> node scripts/sync-compat-private.js
'use strict';const fs=require('fs'),path=require('path');
const dir=process.env.AQEEQ_COMPAT_DIR,tf=process.env.SUPABASE_ACCESS_TOKEN_FILE,ref=process.env.SUPABASE_PROJECT_REF||'trcveoewbxqzhhvzawxy';
if(!dir||!tf)throw Error('AQEEQ_COMPAT_DIR and SUPABASE_ACCESS_TOKEN_FILE are required');const token=fs.readFileSync(tf,'utf8').trim();
const OK=/^(synastry\/(aspect|composite|overlay)|matrix\/(gemini|additions)\/compat-\d{2})\.json$/;
function walk(d,o=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?walk(p,o):o.push(p);}return o;}
async function q(query,parameters,ro=false){const r=await fetch('https://api.supabase.com/v1/projects/'+ref+'/database/query',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,parameters,read_only:ro})});if(!r.ok)throw Error('query '+r.status);return r.json();}
(async()=>{let n=0;for(const f of walk(dir)){const rel=path.relative(dir,f).split(path.sep).join('/');if(!OK.test(rel))continue;const raw=fs.readFileSync(f,'utf8');JSON.parse(raw);
 const pre=await q('select payload=$2::jsonb as m from public.compat_private_files where path=$1',[rel,raw],true);if(pre[0]?.m===true){n++;continue;}
 await q('insert into public.compat_private_files(path,payload,updated_at) values($1,$2::jsonb,now()) on conflict(path) do update set payload=excluded.payload,updated_at=excluded.updated_at',[rel,raw]);
 const c=await q('select payload=$2::jsonb as m from public.compat_private_files where path=$1',[rel,raw],true);if(c[0]?.m!==true)throw Error('verify failed '+rel);n++;console.log('ok',rel);}
 console.log('uploaded',n,'files');})().catch(e=>{console.error(e.message);process.exitCode=1;});
