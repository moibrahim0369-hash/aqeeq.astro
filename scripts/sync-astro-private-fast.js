#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=process.env.AQEEQ_ASTRO_SRC,tf=process.env.SUPABASE_ACCESS_TOKEN_FILE,ref=process.env.SUPABASE_PROJECT_REF||'trcveoewbxqzhhvzawxy';
if(!root||!tf||process.argv.length<3)throw Error('need AQEEQ_ASTRO_SRC, SUPABASE_ACCESS_TOKEN_FILE, dirs');
const token=fs.readFileSync(tf,'utf8').trim();
const keyOf=rel=>rel.replace(/^assets\/data\//,'').replace(/^data\//,'');
function walk(d,o=[]){const st=fs.statSync(d);if(st.isFile())return /\.json$/.test(d)?[d]:o;for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?walk(p,o):/\.json$/.test(f.name)&&o.push(p);}return o;}
function hook(v,st={left:200}){if(typeof v==='string'){if(st.left<=0)return '';const w=v.split(/\s+/);if(w.length<=st.left){st.left-=w.length;return v;}const t=w.slice(0,st.left).join(' ')+' …';st.left=0;return t;}
 if(Array.isArray(v))return v.map(x=>hook(x,st));if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=hook(v[k],st);return o;}return v;}
/* سقف الطعم: 200 كلمة أو نص الملف، الأقل */
function hookCap(obj){let n=0;const cnt=v=>{if(typeof v==='string'){n+=v.split(/\s+/).filter(Boolean).length;return;}if(Array.isArray(v)){v.forEach(cnt);return;}if(v&&typeof v==='object')Object.keys(v).forEach(k=>cnt(v[k]));};cnt(obj);return Math.min(200,Math.floor(n*0.5));}
async function q(query,parameters){const r=await fetch('https://api.supabase.com/v1/projects/'+ref+'/database/query',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,parameters})});if(!r.ok)throw Error('query '+r.status+' '+await r.text());return r.json();}
(async()=>{
 const files=[];for(const dir of process.argv.slice(2))for(const f of walk(path.join(root,dir)))files.push(f);
 const items=files.map(f=>{const rel=path.relative(root,f).split(path.sep).join('/');const raw=fs.readFileSync(f,'utf8');return{key:keyOf(rel),raw,md5:crypto.createHash('md5').update(raw).digest('hex'),obj:null};});
 console.error('files:',items.length);
 const done=new Set();
 const CH=100;
 for(let i=0;i<items.length;i+=CH){
  const b=items.slice(i,i+CH);
  const rows=await q('select u.p from unnest($1::text[],$2::text[]) u(p,m) join public.astro_private_files f on f.path=u.p and f.src_md5=u.m',[b.map(x=>x.key),b.map(x=>x.md5)]);
  for(const r of rows)done.add(r.p);
 }
 console.error('unchanged:',done.size);
 const todo=items.filter(x=>!done.has(x.key));
 let up=0;
 const BIG=850000,CHUNK=700000;
 const big=todo.filter(x=>x.raw.length>BIG),small=todo.filter(x=>x.raw.length<=BIG);
 const batches=[];{let cur=[],sz=0;for(const x of small){if(cur.length&&(cur.length>=40||sz+x.raw.length>800000)){batches.push(cur);cur=[];sz=0;}cur.push(x);sz+=x.raw.length;}if(cur.length)batches.push(cur);}
 for(let i=0;i<batches.length;i++){
  const b=batches[i];
  await q('insert into public.astro_private_files(path,payload,hook,src_md5,updated_at) select p,pay::jsonb,h::jsonb,m,now() from unnest($1::text[],$2::text[],$3::text[],$4::text[]) u(p,pay,h,m) on conflict(path) do update set payload=excluded.payload,hook=excluded.hook,src_md5=excluded.src_md5,updated_at=now()',
   [b.map(x=>x.key),b.map(x=>x.raw),b.map(x=>JSON.stringify(hook(x.obj||(x.obj=JSON.parse(x.raw)),{left:hookCap(x.obj||(x.obj=JSON.parse(x.raw)))}))),b.map(x=>x.md5)]);
  const v=await q('select count(*)::int c from unnest($1::text[],$2::text[]) u(p,m) join public.astro_private_files f on f.path=u.p and f.src_md5=u.m',[b.map(x=>x.key),b.map(x=>x.md5)]);
  if(v[0].c!==b.length)throw Error('verify failed at batch '+i);
  up+=b.length;console.error('uploaded',up,'/',todo.length);
 }
 for(const x of big){
  await q('insert into public.astro_private_files(path,payload,payload_text,hook,src_md5,updated_at) values($1,null,$2,$3::jsonb,$4,now()) on conflict(path) do update set payload=null,payload_text=excluded.payload_text,hook=excluded.hook,src_md5=excluded.src_md5,updated_at=now()',
   [x.key,'',JSON.stringify(hook(JSON.parse(x.raw),{left:hookCap(JSON.parse(x.raw))})),x.md5]);
  for(let i=0;i<x.raw.length;i+=CHUNK){
   await q('update public.astro_private_files set payload_text=payload_text||$2 where path=$1',[x.key,x.raw.slice(i,i+CHUNK)]);
  }
  const v=await q('select md5(payload_text) m from public.astro_private_files where path=$1',[x.key]);
  if(v[0].m!==x.md5)throw Error('chunk verify failed '+x.key);
  up++;console.error('uploaded-big',x.key,up,'/',todo.length);
 }
 console.log('done: uploaded',up,'unchanged',done.size);
})().catch(e=>{console.error('ERR',e.message);process.exitCode=1;});
