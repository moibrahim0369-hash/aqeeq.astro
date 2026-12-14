import { createClient } from 'npm:@supabase/supabase-js@2';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const PATH=/^[A-Za-z0-9_\-]+(\/[A-Za-z0-9_\-.]+){0,4}\.json$/;
const DAILY_LIMIT=600,MAX_PATHS=40;
/* Mapped to the editor-only "general references" shelf; exact natal readings stay available. */
const internalReferenceId=/^natal\.reference\.(?:asteroids|arrows|asteroid_house|element|modality)\.|^natal\.reference\.house_position\.chiron\.|^natal\.reference\.planet\.chiron$/;
function visibleFile(path:string, value:any, owner:boolean=false){
  if(owner||path!=='interpretations/reference.json')return value;
  return Array.isArray(value)?value.filter((entry:any)=>entry&&typeof entry.id==='string'&&!internalReferenceId.test(entry.id)):null;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});if(req.method!=='POST')return response({error:'method_not_allowed'},405);
 try{
  const raw=await req.text();if(raw.length>6000)return response({error:'invalid_input'},400);let body:any;try{body=JSON.parse(raw);}catch{return response({error:'invalid_input'},400);}
  const paths:string[]=Array.isArray(body?.paths)?[...new Set<string>(body.paths.map(String))]:[];
  if(!paths.length||paths.length>MAX_PATHS||!paths.every(p=>PATH.test(p)&&!p.includes('..')))return response({error:'invalid_input'},400);
  const url=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_ANON_KEY')!;
  const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
  const authz=req.headers.get('Authorization')||'',token=authz.replace(/^Bearer\s+/i,'').trim();
  let user:any=null;if(token&&token.split('.').length===3){const {data}=await admin.auth.getUser(token);user=data?.user||null;}
  /* المفتاح الوحيد للفتح: صف astro_public_flags/open_all. */
  const OPEN=(await admin.from('astro_public_flags').select('open').eq('id','open_all').maybeSingle()).data?.open===true;
  const review=body?.review===true&&OPEN; // وضع المراجعة: النص الكامل للزائر
  if(!user){ // signed out: hooks only, rate limited per IP
   const ip=req.headers.get('x-forwarded-for')?.split(',')[0].trim()||'unknown';
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('astro|'+ip+'|'+new Date().toISOString().slice(0,13))))).map(b=>b.toString(16).padStart(2,'0')).join('');
   const rate=await admin.rpc('year2027_rate_limit',{p_key:digest,p_limit:60});if(rate.error||rate.data!==true)return response({error:'too_many_requests'},429);
   const cols=review?'path,hook,payload,payload_text':'path,hook';
   const {data,error}=await admin.from('astro_private_files').select(cols).in('path',paths);if(error)return response({error:'unavailable'},500);
   const files:any={};
   for(const r of (data||[]) as any[]){
     if(review){ files[r.path]=visibleFile(r.path,r.payload??(r.payload_text?JSON.parse(r.payload_text):null)); }
     else{ files[r.path]={locked:true,hook:visibleFile(r.path,r.hook)}; }
   }
   return response({locked:!review,files});
  }
  const sb=createClient(url,key,{global:{headers:{Authorization:'Bearer '+token}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:isOwner,error:oe}=await sb.rpc('is_app_admin');const owner=!oe&&isOwner===true;
  const birth=typeof body.birth==='string'?body.birth:null;
  const acc=await admin.rpc('astro_access',{p_user:user.id,p_birth:birth,p_paths:paths,p_owner:owner,p_limit:DAILY_LIMIT});
  if(acc.error)return response({error:'unavailable'},500);
  if(acc.data?.ok!==true)return response({error:acc.data?.reason||'denied'},403);
  const {data,error}=await admin.from('astro_private_files').select('path,payload,payload_text').in('path',paths);if(error)return response({error:'unavailable'},500);
  const files:any={};for(const r of data||[])files[r.path]=visibleFile(r.path,r.payload??(r.payload_text?JSON.parse(r.payload_text):null),owner);return response({locked:false,files});
 }catch{return response({error:'unavailable'},500);}
});
