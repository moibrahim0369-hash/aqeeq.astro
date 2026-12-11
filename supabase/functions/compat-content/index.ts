import { createClient } from 'npm:@supabase/supabase-js@2';
import {isReviewAdmin} from '../_shared/review-admin.ts';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const ALLOWED=/^(synastry\/(aspect|composite|overlay)|matrix\/(gemini|additions)\/compat-\d{2})\.json$/;
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});if(req.method!=='POST')return response({error:'method_not_allowed'},405);
 try{
  const authz=req.headers.get('Authorization')||'',token=authz.replace(/^Bearer\s+/i,'').trim();
  const raw=await req.text();if(raw.length>400)return response({error:'invalid_input'},400);
  let body:any;try{body=JSON.parse(raw);}catch{return response({error:'invalid_input'},400);}
  const path=String(body?.path||'');if(!ALLOWED.test(path))return response({error:'not_found'},404);
  const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
  const OPEN=(await admin.from('astro_public_flags').select('open').eq('id','open_all').maybeSingle()).data?.open===true;
  const review=body?.review===true&&await isReviewAdmin(req,admin,Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!); // وضع المراجعة: للمالك المسجل فقط
  if(!review&&(!token||token.split('.').length!==3))return response({error:'sign_in_required'},401);
  if(!review){const {data:ud,error}=await admin.auth.getUser(token);if(error||!ud?.user)return response({error:'sign_in_required'},401);}
  const {data,error:e2}=await admin.from('compat_private_files').select('payload').eq('path',path).maybeSingle();
  if(e2)return response({error:'unavailable'},500);if(!data)return response({error:'not_found'},404);
  return response(data.payload);
 }catch{return response({error:'unavailable'},500);}
});
