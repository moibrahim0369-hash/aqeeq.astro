import { createClient } from 'npm:@supabase/supabase-js@2';
/* Public Karmic tail client report only; private expert copy remains in the admin-only RPC. Keep storage private and existing rate limit. */
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'private, no-store'};
const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});

type Block={t:'p',text:string}|{t:'ul',items:string[]}|{t:'h',text:string};
/* Small markdown reader for the report files: "# title", "شفرة:" line, "## section", "### sub", "- item", paragraphs. */
export function parseReport(md:string){
 const lines=md.replace(/\r/g,'').split('\n');
 let title='',tagline='';const intro:Block[]=[];const sections:{title:string,blocks:Block[]}[]=[];
 let cur:Block[]=intro,para:string[]=[],list:string[]=[];
 const flush=()=>{if(para.length){cur.push({t:'p',text:para.join(' ')});para=[];}if(list.length){cur.push({t:'ul',items:list});list=[];}};
 for(const raw of lines){
  const line=raw.trim();
  if(/^# /.test(line)&&!title){title=line.slice(2).trim();continue;}
  if(/^شفرة:/.test(line)&&!tagline){tagline=line.replace(/^شفرة:\s*/,'').trim();continue;}
  if(/^## /.test(line)){flush();const s={title:line.slice(3).trim(),blocks:[] as Block[]};sections.push(s);cur=s.blocks;continue;}
  if(/^### /.test(line)){flush();cur.push({t:'h',text:line.slice(4).trim()});continue;}
  if(/^[-*] /.test(line)){if(para.length){cur.push({t:'p',text:para.join(' ')});para=[];}list.push(line.slice(2).trim());continue;}
  if(line===''){flush();continue;}
  if(list.length){cur.push({t:'ul',items:list});list=[];}
  para.push(line);
 }
 flush();
 return {title,tagline,intro,sections};
}

Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});if(req.method!=='POST')return response({error:'method_not_allowed'},405);
 try{
  const raw=await req.text();if(raw.length>2000)return response({error:'invalid_input'},400);let body;try{body=JSON.parse(raw);}catch{return response({error:'invalid_input'},400);}
  const mode=String(body?.mode||'');const date=String(body?.date||'');
  if((mode!=='report'&&mode!=='pdf')||!/^\d{4}-\d{2}-\d{2}$/.test(date))return response({error:'invalid_input'},400);
  const url=Deno.env.get('SUPABASE_URL')!,admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
  const ip=req.headers.get('x-forwarded-for')?.split(',')[0].trim()||'unknown';const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('karmic|'+ip+'|'+new Date().toISOString().slice(0,10))))).map(b=>b.toString(16).padStart(2,'0')).join('');
  const rate=await admin.rpc('year2027_rate_limit',{p_key:digest,p_limit:60});if(rate.error||rate.data!==true)return response({error:'too_many_requests'},429);
  // The original client report is now free for every visitor. No payment or session is required.
  const {data:code}=await admin.rpc('karmic_code_for',{p_date:date});if(!code)return response({error:'report_unavailable'},404);
  if(mode==='pdf'){
   /* The branded PDF lives in the private bucket karmic-pdfs and is only streamed here, after the same
      public-report validation as the text. No signed URL is handed out, so there is nothing to leak or cache. */
   const {data:file,error:dlError}=await admin.storage.from('karmic-pdfs').download(`karmic-tail-${code}.pdf`);
   if(dlError||!file)return response({error:'pdf_unavailable'},404);
   return new Response(file,{status:200,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/pdf','Content-Disposition':`attachment; filename="aqeeq-karmic-${code}.pdf"`,'Cache-Control':'private, no-store'}});
  }
  const {data:row,error:readError}=await admin.from('karmic_content').select('body').eq('code',code).maybeSingle();if(readError||!row?.body)return response({error:'report_unavailable'},404);
  return response({code,ownerPreview:false,report:parseReport(row.body)});
 }catch{return response({error:'report_temporarily_unavailable'},500);}
});
