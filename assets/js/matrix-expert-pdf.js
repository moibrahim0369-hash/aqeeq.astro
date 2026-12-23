/* Direct mobile PDF export. Draws the reviewed report locally; no remote rendering service. */
(function(root){
'use strict';
const W=1654,H=2338,M=138,TOP=150,BOTTOM=H-150,CW=W-2*M;
const INK='#352a29',WINE='#70263f',GOLD='#b69457',MUTED='#76685e',IVORY='#fffdf8';
let fontsPromise,libPromise;
const pause=()=>new Promise(r=>setTimeout(r,0));
function loadFonts(){
 if(!fontsPromise)fontsPromise=Promise.all([['400','IBMPlexSansArabic-Regular.woff2'],['700','IBMPlexSansArabic-Bold.woff2']].map(async ([weight,file])=>{const face=await new FontFace('AqMatrixPdf','url(/assets/fonts/'+file+')',{weight}).load();document.fonts.add(face)})).catch(e=>{fontsPromise=null;throw e});
 return fontsPromise;
}
function loadLibrary(){
 if(root.PDFLib)return Promise.resolve(root.PDFLib);
 if(!libPromise)libPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/assets/js/vendor/pdf-lib.min.js';s.onload=()=>root.PDFLib?resolve(root.PDFLib):reject(Error('تعذر تحميل مكتبة PDF'));s.onerror=()=>reject(Error('تعذر تحميل مكتبة PDF'));document.head.append(s)}).catch(e=>{libPromise=null;throw e});
 return libPromise;
}
function textPlain(v){return String(v??'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\r\n?/g,'\n').replace(/\d+(?:\s*[-–—·]\s*\d+)+/g,m=>'\u2066'+m.replace(/\s+/g,'')+'\u2069')}
function wrapText(ctx,value,max){
 const result=[];for(const paragraph of textPlain(value).split('\n')){
  const words=paragraph.trim().split(/\s+/).filter(Boolean);if(!words.length){result.push('');continue}
  let line='';for(const word of words){
   if(ctx.measureText(word).width>max){
    if(line){result.push(line);line=''}let piece='';
    const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ar',{granularity:'grapheme'}).segment(word)].map(x=>x.segment):Array.from(word);
    for(const ch of chars){if(piece&&ctx.measureText(piece+ch).width>max){result.push(piece);piece=''}piece+=ch}line=piece;continue;
   }
   const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>max){result.push(line);line=word}else line=next;
  }
  if(line)result.push(line);
 }return result;
}
function line(ctx,x1,y,x2,color=GOLD,w=2){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke()}
function setText(ctx,size=32,weight=400,color=INK,align='right'){
 ctx.font=weight+' '+size+'px AqMatrixPdf';ctx.fillStyle=color;ctx.direction='rtl';ctx.textAlign=align;ctx.textBaseline='top';
}
function checked(report,isCurrent){if(typeof isCurrent==='function'&&!isCurrent())throw Error('تغيّرت الخريطة أثناء تجهيز الملف.');if(!report?.chapters?.length||!Array.isArray(report.summary)||!report.chartSvg||!report.date||!report.name)throw Error('التقرير غير مكتمل.')}
async function guard(report,{ownerCheck,isCurrent,signal}){checked(report,isCurrent);if(signal?.aborted||typeof ownerCheck!=='function'||await ownerCheck()!==true)throw Error('تعذّر التحقق من صلاحية الخبير.');checked(report,isCurrent)}
async function loadLogo(){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='/assets/images/brand/logo-mark-512.png';setTimeout(()=>resolve(null),2000)})}
async function chartImage(xml){
 const doc=new DOMParser().parseFromString(xml,'image/svg+xml'),svg=doc.documentElement;
 if(doc.querySelector('parsererror')||svg.localName!=='svg')throw Error('تعذّر تجهيز الخريطة.');
 if(doc.querySelector('script,foreignObject,image,iframe,use'))throw Error('رسم غير صالح للتصدير.');
 for(const el of [svg,...svg.querySelectorAll('*')]){
  for(const a of [...el.attributes]){if(/^on/i.test(a.name)||/^(?:href|xlink:href)$/i.test(a.name)||/javascript\s*:|url\s*\(\s*[^#]/i.test(a.value))throw Error('رسم غير صالح للتصدير.')}
  if(el.localName==='style'&&/@import|url\s*\(\s*[^#]|expression\s*\(/i.test(el.textContent))throw Error('رسم غير صالح للتصدير.');
 }
 const vb=(svg.getAttribute('viewBox')||'').trim().split(/[ ,]+/).map(Number);if(vb.length!==4||!vb.every(Number.isFinite)||vb[2]<=0||vb[3]<=0)throw Error('مقياس الرسم غير متاح.');
 const factor=1320/Math.max(vb[2],vb[3]);svg.setAttribute('width',String(vb[2]*factor));svg.setAttribute('height',String(vb[3]*factor));
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));try{
  const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('تعذّر رسم الخريطة.'));img.src=url});return img;
 }finally{URL.revokeObjectURL(url)}
}
async function build(report,title,options={}){
 const {ownerCheck,isCurrent,notes='',onProgress=()=>{},signal}=options;
 await guard(report,{ownerCheck,isCurrent,signal});const [lib,img,,logo]=await Promise.all([loadLibrary(),chartImage(report.chartSvg),loadFonts(),loadLogo()]);
 await guard(report,{ownerCheck,isCurrent,signal});
 const pdf=await lib.PDFDocument.create();pdf.setTitle(String(title||'مصفوفة القدر'));pdf.setAuthor('Aqeeq Astro');pdf.setSubject('Aqeeq Astro · Matrix of Destiny');
 const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d',{alpha:false});let y=TOP,chapterName='',pages=0,dirty=false;
 function still(){checked(report,isCurrent);if(signal?.aborted)throw Error('أُلغي إعداد الملف.')}
 function newPage(cover=false){
  ctx.fillStyle=IVORY;ctx.fillRect(0,0,W,H);y=TOP;dirty=false;
  if(!cover){setText(ctx,25,700,WINE);ctx.fillText('عقيق أسترو · مصفوفة القدر',W-M,70);setText(ctx,20,400,MUTED,'left');ctx.fillText(chapterName||'قراءة شخصية',M,78);line(ctx,M,126,W-M)}
 }
 async function flush(){
  if(!dirty)return;still();line(ctx,M,H-100,W-M,GOLD,2);setText(ctx,22,700,WINE);ctx.fillText('عقيق أسترو · aqeeqastro.com',W-M,H-75);
  setText(ctx,24,400,MUTED,'left');ctx.fillText(String(pages+1),M,H-75);
  const jpg=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('تعذّر إخراج صفحة.')),'image/jpeg',0.94));
  const image=await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));const page=pdf.addPage([595.28,841.89]);page.drawImage(image,{x:0,y:0,width:595.28,height:841.89});pages++;onProgress(pages);await pause();
  if(pages%12===0)await guard(report,{ownerCheck,isCurrent,signal});newPage();
 }
 async function ensure(height){if(y+height>BOTTOM&&dirty)await flush()}
 async function paragraph(value,{size=31,weight=400,color=INK,spacing=14,leading=52,kind='p',keepNext=false,align='right'}={}){
  if(value===null||value===undefined||String(value).trim()==='')return;
  const max=CW-(kind==='li'||kind==='c'?80:0),x=align==='center'?W/2:W-M-(kind==='li'||kind==='c'?62:0);setText(ctx,size,weight,color,align);const lines=wrapText(ctx,value,max);
  if(keepNext)await ensure(Math.min(BOTTOM-TOP,lines.length*leading+88));
  for(let i=0;i<lines.length;i++){
   await ensure(leading);setText(ctx,size,weight,color,align);
   if(kind==='li'&&i===0){ctx.fillStyle=GOLD;ctx.beginPath();ctx.arc(W-M-19,y+24,5,0,Math.PI*2);ctx.fill();ctx.fillStyle=color}
   if(lines[i])ctx.fillText(lines[i],x,y);y+=leading;dirty=true;
  }y+=spacing;
 }
 // Cover
 newPage(true);ctx.strokeStyle=GOLD;ctx.lineWidth=5;ctx.strokeRect(M-26,110,W-2*(M-26),H-240);
 const center=W/2;if(logo)ctx.drawImage(logo,center-144,265,288,288);
 y=620;await paragraph('عقيق أسترو',{size:65,weight:700,color:WINE,leading:100,spacing:2,align:'center'});await paragraph('AQEEQ ASTRO',{size:33,weight:700,color:GOLD,leading:54,spacing:70,align:'center'});
 await paragraph(title||'التقرير الشامل لمصفوفة القدر',{size:58,weight:700,color:WINE,leading:90,spacing:40,align:'center'});
 await paragraph(report.name,{size:45,weight:700,leading:72,spacing:12,align:'center'});await paragraph('تاريخ الميلاد: '+report.date,{size:32,leading:55,spacing:40,align:'center'});
 await paragraph('قراءة شخصية وفق منهج مصفوفة القدر · 22 أركانا',{size:30,color:MUTED,leading:50,align:'center'});await flush();
 // Chart and actual calculated values
 chapterName='الخريطة والأرقام الأساسية';newPage();await paragraph('مصفوفة القدر الخاصة بك',{size:49,weight:700,color:WINE,leading:76,spacing:20});
 const ratio=Math.min(CW/img.naturalWidth,1150/img.naturalHeight);const iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;
 ctx.drawImage(img,(W-iw)/2,y,iw,ih);y+=ih+42;dirty=true;
 for(const [label,value] of report.summary)await paragraph(label+'  ·  '+value,{size:31,weight:700,color:WINE,leading:48,spacing:4});
 await flush();
 chapterName='الفهرس';newPage();await paragraph('الفهرس',{size:48,weight:700,color:WINE,leading:76,spacing:25});
 for(let i=0;i<report.chapters.length;i++)await paragraph(String(i+1).padStart(2,'0')+'  ·  '+report.chapters[i].title,{size:33,weight:700,leading:57,spacing:14});
 if(String(notes).trim())await paragraph('ملاحظات المختص',{size:33,weight:700,leading:57});await flush();
 for(const [i,ch] of report.chapters.entries()){
  chapterName=ch.title;newPage();await paragraph('الفصل '+String(i+1).padStart(2,'0'),{size:25,weight:700,color:GOLD,leading:42,spacing:3});
  await paragraph(ch.title,{size:48,weight:700,color:WINE,leading:76,spacing:18,keepNext:true});
  if(ch.numbers?.length)await paragraph('الأرقام: '+[...new Set(ch.numbers)].join(' · '),{size:27,color:WINE,leading:45});
  if(ch.id==='chakras')await paragraph('تُقرأ هذه المواضع في سياق العادات والانتباه والمشاعر، وليست تشخيصًا للصحة.',{size:27,color:MUTED,leading:45});
  if(ch.id==='karmic_tail')await paragraph('ترتيب الذيل من الأعلى إلى الأسفل. القراءة تطرح أنماطًا للتأمل ولا تثبت أحداثًا في الماضي.',{size:27,color:MUTED,leading:45});
  if(ch.noRepeat)await paragraph('لا توجد طاقات متكررة بين المواضع المعروضة في هذه الخريطة.');
  for(const r of ch.records){
   await paragraph(r.title,{size:38,weight:700,color:WINE,leading:60,spacing:12,keepNext:true});
   if(r.positions?.length)await paragraph('المواضع: '+r.positions.join('، '),{size:27,color:MUTED,leading:45});
   if(!Array.isArray(r.blocks)||!r.blocks.length)throw Error('لا يمكن تنزيل تقرير بنص ناقص.');
   for(const b of r.blocks){if(!b||typeof b.t!=='string'||!b.t.trim())throw Error('نص غير مكتمل.');const heading=b.k==='h1'||b.k==='h2';await paragraph(b.t,{kind:b.k,size:heading?34:31,weight:heading?700:400,color:heading?WINE:b.k==='q'?WINE:INK,leading:heading?54:51,spacing:heading?8:15,keepNext:heading})}
  }
  await flush();
 }
 if(String(notes).trim()){chapterName='ملاحظات المختص';newPage();await paragraph(chapterName,{size:48,weight:700,color:WINE,leading:76,keepNext:true});await paragraph(notes);await flush();}
 await guard(report,{ownerCheck,isCurrent,signal});const bytes=await pdf.save({useObjectStreams:true});c.width=c.height=1;return {bytes,pages};
}
async function download(report,title,options={}){
 const result=await build(report,title,options);await guard(report,options);
 const filename=('Aqeeq-Matrix-'+String(title||'تقرير')+'-'+report.date).replace(/[\\/:*?"<>|\u0000-\u001F]/g,'-').slice(0,150)+'.pdf';
 const url=URL.createObjectURL(new Blob([result.bytes],{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.download=filename;a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return {pages:result.pages,filename};
}
const api={build,download,wrapText};root.AqMatrixExpertPDF=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
