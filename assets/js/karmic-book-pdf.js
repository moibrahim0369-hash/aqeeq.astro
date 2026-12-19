/* Aqeeq Astro — personal karmic book, generated only from the authorized report.
 * Uses the existing calculation adapter, Arabic fonts and PDF-lib. No public paid text.
 */
(function(root){
'use strict';
const W=1240,H=1754,M=100,R=W-M,CW=R-M;
const C={paper:'#FBF6EB',soft:'#F2E8D8',wine:'#59132D',gold:'#A77B35',ink:'#33292B',muted:'#76666B',white:'#FFF9EB'};
const names={
'10-13-3':'الحياة التي تحتاج إلى حماية','10-4-21':'الروح المقيّدة','11-17-6':'الموهبة غير المحققة','11-8-15':'القوة والعدوان','12-3-18':'معاناة الجسد','13-7-21':'المدمّر','14-20-6':'الضحية','15-6-18':'الساحر الأسود','16-10-21':'المعلم الروحي','17-5-6':'الجمال والغرور','18-9-9':'المعرفة الخفية','19-22-3':'الطفل غير المولود','20-8-6':'عار الأسرة','21-3-9':'المراقب','22-7-3':'السجين','3-12-9':'المرأة الوحيدة','4-16-12':'الإمبراطور','5-20-15':'المتمرّد','6-15-9':'الحب أم الشغف','6-6-18':'سحر الحب','7-10-21':'محارب الإيمان','7-19-12':'المحارب','8-14-6':'المستبد','8-5-15':'الخيانة والرغبات داخل الأسرة','9-18-9':'التضحية والمعرفة الخفية','9-9-18':'المعرفة المحرّمة'
};
const arc=['','الساحر','الكاهنة','الإمبراطورة','الإمبراطور','الكاهن','العشاق','العربة','العدالة','الناسك','عجلة الحظ','القوة','المعلّق','الموت والتحول','الاعتدال','الشيطان','البرج','النجمة','القمر','الشمس','الحُكم','العالم','الأحمق'];
const keys={'10-13-3':'10-13-3','10-4-21':'21-4-10','11-17-6':'6-17-11','11-8-15':'15-8-11','12-3-18':'18-3-12','13-7-21':'13-7-21','14-20-6':'6-20-14','15-6-18':'18-6-15','16-10-21':'21-10-16','17-5-6':'17-5-6','18-9-9':'18-9-9','19-22-3':'3-22-19','20-8-6':'20-8-6','21-3-9':'21-3-9','22-7-3':'3-7-22','3-12-9':'3-12-9','4-16-12':'12-16-4','5-20-15':'15-20-5','6-15-9':'9-15-6','6-6-18':'6-6-18','7-10-21':'21-10-7','7-19-12':'12-19-7','8-14-6':'6-14-8','8-5-15':'8-5-15','9-18-9':'9-18-9','9-9-18':'9-9-18'};
let loading;
function script(path,ready){if(ready())return Promise.resolve();return new Promise((ok,bad)=>{let s=document.createElement('script');s.src=path;s.onload=()=>ready()?ok():bad(Error(path));s.onerror=()=>bad(Error(path));document.head.appendChild(s);});}
function deps(){if(!loading)loading=Promise.all([
 ...[['AqBookBody','IBMPlexSansArabic-Regular.woff2',400],['AqBookBody','IBMPlexSansArabic-Bold.woff2',700],['AqBookTitle','Amiri-Regular.woff2',400],['AqBookTitle','Amiri-Bold.woff2',700]].map(async ([n,p,w])=>{let f=await new FontFace(n,'url(/assets/fonts/'+p+')',{weight:String(w)}).load();document.fonts.add(f);}),
 script('/assets/js/vendor/pdf-lib.min.js',()=>!!root.PDFLib),script('/assets/js/matrix-method-adapter.js',()=>!!root.AqeeqMatrixMethodAdapter)
]).catch(e=>{loading=null;throw e;});return loading;}
function f(c,n,b,t){c.font=(b?700:400)+' '+n+'px '+(t?'AqBookTitle':'AqBookBody')+', sans-serif';}
function txt(c,v,x,y,n,o={}){f(c,n,o.bold,o.title);if(o.ltr&&/[a-z]/i.test(v))c.font=(o.bold?700:400)+' '+n+'px sans-serif';c.fillStyle=o.color||C.ink;c.textAlign=o.align||'right';c.textBaseline='middle';c.direction=o.ltr?'ltr':'rtl';c.fillText(String(v),x,y);}
function fit(c,v,x,y,n,w,o={}){f(c,n,o.bold,o.title);while(c.measureText(v).width>w&&n>18)f(c,--n,o.bold,o.title);txt(c,v,x,y,n,o);}
function line(c,pts,color=C.gold,width=2,close=false){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(close)c.closePath();c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();}
function circle(c,x,y,r,fill,stroke=C.gold,width=2){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
function rect(c,x,y,w,h,col,stroke){c.fillStyle=col;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}}
function wrap(c,v,n,max,b=false,t=false){f(c,n,b,t);let rows=[],s='';for(let w of String(v||'').replace(/\*\*/g,'').trim().split(/\s+/)){if(!w)continue;if(s&&c.measureText(s+' '+w).width>max){rows.push(s);s='';}while(c.measureText(w).width>max&&w.length>1){let k=w.length-1;while(k>1&&c.measureText(w.slice(0,k)).width>max)k--;rows.push(w.slice(0,k));w=w.slice(k);}s+=(s?' ':'')+w;}if(s)rows.push(s);return rows;}
function para(c,v,x,y,n,max,o={}){let rows=wrap(c,v,n,max,o.bold,o.title);rows.forEach((r,i)=>txt(c,r,x,y+i*(o.leading||n*1.65),n,o));return y+rows.length*(o.leading||n*1.65);}
function star(c,k,r,r2){const pts=[];for(let i=0;i<k*2;i++){let a=-Math.PI/2+i*Math.PI/k,rr=i%2?r2:r;pts.push([Math.cos(a)*rr,Math.sin(a)*rr]);}line(c,pts,C.gold,3,true);}
function icon(c,num,x,y,sz){c.save();c.translate(x,y);c.scale(sz/100,sz/100);let L=(p,cl)=>line(c,p,C.gold,3,cl),O=(a,b,r)=>circle(c,a,b,r,null,C.gold,3),A=(x,y,r,a,b)=>{c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=C.gold;c.lineWidth=3;c.stroke();};
 switch(num){
case 1:L([[-25,35],[28,-35]]);star(c,4,18,7);break;
case 2:L([[-33,34],[-33,-34],[33,-34],[33,34]]);A(0,0,20,0,Math.PI*2);A(9,-6,16,1.6,4.6);break;
case 3:L([[-35,19],[-40,-24],[-13,0],[0,-34],[13,0],[40,-24],[35,19]],true);O(0,29,6);break;
case 4:L([[-32,32],[-32,-28],[32,-28],[32,32]],true);L([[-23,8],[23,8], [23,-17],[-23,-17]],true);break;
case 5:L([[0,-39],[0,40]]);[-23,0,23].forEach(y=>L([[-23,y],[23,y]]));O(0,-39,5);break;
case 6:O(-18,-11,22);O(18,-11,22);L([[-34,11],[0,40],[34,11]]);break;
case 7:L([[-39,-24],[38,-24],[31,12],[-31,12]],true);O(-22,24,12);O(22,24,12);break;
case 8:L([[0,-34],[0,31],[-20,31],[20,31]]);L([[-39,-18],[39,-18]]);[-28,28].forEach(a=>{L([[a,-18],[a-13,11],[a+13,11],[a,-18]]);A(a,11,13,0,Math.PI);});break;
case 9:L([[-20,24],[-20,-16],[20,-16],[20,24]],true);L([[-20,-16],[0,-36],[20,-16]]);O(0,5,10);break;
case 10:O(0,0,35);O(0,0,8);for(let i=0;i<8;i++){let a=i*Math.PI/4;L([[10*Math.cos(a),10*Math.sin(a)],[35*Math.cos(a),35*Math.sin(a)]]);}break;
case 11:L([[-35,0],[-22,-24],[0,-10],[22,-24],[35,0],[0,32]],true);O(-12,-3,5);O(12,-3,5);break;
case 12:L([[-30,-34],[30,-34],[0,-34],[0,-2],[17,16],[0,34],[-17,16],[0,-2]]);break;
case 13:L([[-26,-36],[26,-36],[0,0],[-26,36],[26,36],[0,0]],true);break;
case 14:L([[-34,-20],[-5,3],[29,24]]);L([[-32,-29],[-10,-18],[-15,0],[-32,-8]],true);L([[10,5],[32,13],[30,35],[8,27]],true);break;
case 15:L([[-31,18],[-35,-29],[-11,-13],[0,-30],[11,-13],[35,-29],[31,18],[0,37]],true);L([[-16,8],[16,8]]);break;
case 16:L([[-22,38],[-22,-26],[22,-26],[22,38]],true);L([[-35,-30],[-10,-43],[5,-20],[26,-43],[35,-30]]);break;
case 17:star(c,8,38,16);O(0,0,8);break;
case 18:A(-4,0,32,-Math.PI/2,Math.PI*1.5);A(10,-7,25,1.8,4.5);O(30,-25,4);break;
case 19:O(0,0,20);for(let i=0;i<12;i++){let a=i*Math.PI/6;L([[27*Math.cos(a),27*Math.sin(a)],[39*Math.cos(a),39*Math.sin(a)]]);}break;
case 20:L([[-29,-20],[12,-7],[12,7],[-29,20]],true);L([[12,-7],[33,-20],[33,20],[12,7]],true);break;
case 21:O(0,0,36);A(0,0,24,0,Math.PI*2);L([[-36,0],[36,0],[0,0],[0,-36],[0,36]]);break;
case 22:L([[-30,25],[0,-33],[30,25]],true);O(0,7,7);break;
 }c.restore();}
function matrix(c,m,cx,cy,r,cover){let pts=Array.from({length:8},(_,i)=>{let a=-Math.PI/2+i*Math.PI/4;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];});
circle(c,cx,cy,r+27,null,'#D4BC91',2);line(c,pts,C.gold,2,true);line(c,[pts[0],pts[2],pts[4],pts[6]],C.gold,2,true);line(c,[pts[1],pts[3],pts[5],pts[7]],C.gold,2,true);line(c,[pts[0],pts[4]]);line(c,[pts[2],pts[6]]);line(c,[pts[1],pts[5]],'#DDCBAA');line(c,[pts[3],pts[7]],'#DDCBAA');
let a=m.mat.anchors,k=m.mat.corners;let vals=[a.B,k.G,a.C,k.H,a.D,k.I,a.A,k.F];
pts.forEach(([x,y],i)=>{if(i===4)return;circle(c,x,y,cover?10:33,C.paper);if(!cover)txt(c,vals[i],x,y,29,{align:'center',ltr:true,bold:true});});
if(cover){circle(c,cx,cy-r*.09,r*.39,C.paper,C.gold,3);icon(c,m.nums[0],cx,cy-r*.09,r*.59);}
else {circle(c,cx,cy,34,C.soft);txt(c,a.E,cx,cy,31,{align:'center',ltr:true,bold:true});}
let ny=[cy+r*.99,cy+r*.70,cy+r*.40];line(c,[[cx,ny[2]],[cx,ny[0]]],C.wine,5);ny.forEach((yy,i)=>{circle(c,cx,yy,34,C.wine,C.gold,3);txt(c,m.nums[i],cx,yy,31,{align:'center',ltr:true,bold:true,color:C.white});});}
function frame(c,page){rect(c,0,0,W,H,C.paper);rect(c,0,0,W,18,C.wine);line(c,[[M,120],[R,120]],C.gold);txt(c,'عقيق أسترو',R,76,31,{title:true,bold:true,color:C.wine});txt(c,'تقرير الذيل الكرمي',M,76,25,{align:'left',color:C.muted});
line(c,[[M,H-86],[R,H-86]],C.gold);txt(c,page,W/2,H-44,23,{align:'center',ltr:true,color:C.muted});txt(c,'aqeeqastro.com',M,H-44,20,{align:'left',ltr:true,color:C.muted});}
function centered(c,v,y,n,o={}){fit(c,v,W/2,y,n,CW,{...o,align:'center'});}
function cover(c,m){rect(c,0,0,W,H,C.paper);rect(c,0,0,W,18,C.wine);c.strokeStyle=C.gold;c.lineWidth=2;c.strokeRect(48,48,W-96,H-96);c.strokeStyle='#D8C8AB';c.strokeRect(61,61,W-122,H-122);
centered(c,'عقيق أسترو',145,52,{bold:true,title:true,color:C.wine});centered(c,'موسوعة الذيول الكرمية',222,28,{color:C.muted});
matrix(c,m,W/2,571,270,true);centered(c,'أرقام ذيلك الكرمي',925,29,{color:C.muted});centered(c,m.nums.slice().reverse().join('  -  '),996,58,{ltr:true,bold:true,color:C.wine});line(c,[[M+150,1050],[R-150,1050]],C.gold,2);
centered(c,'تقرير الذيل الكرمي',1133,76,{title:true,bold:true,color:C.wine});centered(c,'مسمّى ذيلك الكرمي',1220,28,{color:C.muted});centered(c,m.name,1280,54,{title:true,bold:true,color:C.wine});
rect(c,M+60,1380,CW-120,203,C.wine);centered(c,'أُعدّ خصيصًا لـ',1424,29,{color:'#E9C989'});centered(c,m.person||'صاحب التقرير',1490,47,{title:true,bold:true,color:C.white});centered(c,m.date,1550,29,{ltr:true,color:C.white});centered(c,'aqeeqastro.com',1660,24,{ltr:true,color:C.muted});}
function heading(c,v,y=195){fit(c,v,R,y,56,CW,{title:true,bold:true,color:C.wine});}
function intro(c,m){heading(c,'كيف تقرأ هذا الكتاب؟');let y=275;y=para(c,'الذيل الكرمي هو مجموعة من ثلاث طاقات تظهر أسفل مركز مصفوفة القدر. يقرأ التقرير تفاعلها وما قد يتكرر في الخبرات والعلاقات والاختيارات اليومية.',R,y,37,CW)+43;
const cards=[['١','ابدأ بالخريطة','سترى موقع الأرقام الثلاثة، وتتعرف على كل طاقة بصورة منفصلة.'],['٢','اقرأ التركيبة','اجمع بين الطاقات الثلاث؛ فاسم التركيبة وحده لا يلخص تجربتك الشخصية.'],['٣','طبّق ما تقرأه','اربط الأنماط بمواقف حقيقية، واختر ما يساعدك على بناء وعيك وقراراتك.']];
cards.forEach(([n,h,p])=>{rect(c,M,y,CW,245,C.soft,'#D5BD95');circle(c,R-65,y+67,35,C.wine,C.gold);txt(c,n,R-65,y+67,29,{align:'center',color:C.white,bold:true});txt(c,h,R-125,y+67,42,{title:true,bold:true,color:C.wine});para(c,p,R-40,y+145,31,CW-80);y+=275;});
para(c,'لا تحتاج إلى معرفة مسبقة بالتاروت أو المصفوفة؛ اقرأ الصفحات بالترتيب، ثم عد إلى الفهرس عند الحاجة.',R,y+12,31,CW,{color:C.muted});}
function chart(c,m){heading(c,'ذيلك داخل مصفوفة القدر');para(c,'هذه خريطة مبسطة من حساب تاريخ ميلادك. الأرقام العنابية تحدد الذيل أسفل المركز.',R,274,33,CW);matrix(c,m,W/2,835,350,false);rect(c,M,1260,CW,104,C.wine);txt(c,'أرقام الذيل من الداخل إلى القاعدة',R-25,1310,29,{color:C.white,bold:true});txt(c,m.nums.slice().reverse().join(' - '),M+25,1310,36,{align:'left',ltr:true,color:C.white,bold:true});para(c,'في هذا الكتاب نعرض الأرقام من الداخل نحو القاعدة، كما تظهر من أعلى إلى أسفل الرسم. يعرض الموقع الأرقام من القاعدة صعودًا؛ إنها التركيبة نفسها.',R,1415,32,CW);if(m.code!==m.nums.slice().reverse().join('-'))para(c,'شفرة القراءة الأصلية: '+m.code+'. قد يظهر ترتيب الأرقام داخل نص الفصول بصيغة معاكسة.',R,1540,28,CW,{color:C.muted});}
function energies(c,m){heading(c,'الطاقات الثلاث');para(c,'تعرّف على الأركانا المرتبطة بأرقام ذيلك قبل قراءة التقرير التفصيلي.',R,280,34,CW);m.nums.slice().reverse().forEach((n,i)=>{let y=410+i*350;rect(c,M,y,CW,305,C.soft,'#D5BD95');circle(c,M+150,y+150,96,C.paper,C.gold,3);icon(c,n,M+150,y+150,138);txt(c,['الرقم الأقرب إلى المركز','الرقم الأوسط','الرقم الخارجي'][i],R-45,y+55,28,{color:C.muted});fit(c,arc[n],R-45,y+135,56,CW-350,{title:true,bold:true,color:C.wine});txt(c,n,R-45,y+228,51,{ltr:true,bold:true,color:C.wine});});}
function model(d,adapter){if(!d||!keys[d.triad]||keys[d.triad]!==d.code||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))throw Error('invalid report identity');let [year,month,day]=d.date.split('-').map(Number),mat=adapter.calculateDestinyMatrix({year,month,day});if([mat.anchors.D,mat.intermediate.D3,mat.intermediate.D2].join('-')!==d.triad)throw Error('calculation mismatch');if(!d.report||!Array.isArray(d.report.intro)||!Array.isArray(d.report.sections)||!d.report.sections.length)throw Error('missing report');return {...d,person:String(d.person||'').trim(),name:names[d.triad],nums:d.triad.split('-').map(Number),mat};}
function blocks(r){let a=[];for(let b of r||[]){if(b.t==='ul')for(let x of b.items||[])a.push({t:'p',v:'– '+x});else a.push({t:b.t,v:String(b.text||'')});}return a;}
function layout(c,m){
 let chapters=[{title:'افتتاحية تقريرك',blocks:[...(m.report.tagline?[{t:'p',v:m.report.tagline}]:[]),...blocks(m.report.intro)]},...m.report.sections.map(s=>({title:String(s.title),blocks:blocks(s.blocks)}))];
 let pages=[],toc=[],p=null,y=0;
 const bottom=1600;
 function fresh(){p={items:[]};pages.push(p);y=172;}
 function section(title,continued){p.items.push({type:'section',title,continued,y});y+=112;}
 function carry(title){fresh();section(title,true);}
 fresh();
 for(let ch of chapters){
   if(y+112+2*59>bottom)fresh();
   if(p.items.length)y+=22;
   if(y+112+2*59>bottom)fresh();
   toc.push({title:ch.title,index:pages.length-1});section(ch.title,false);
   for(let b of ch.blocks){
     let n=b.t==='h'?41:35,lead=b.t==='h'?65:59,rows=wrap(c,b.v,n,CW-36,b.t==='h',b.t==='h');
     if(!rows.length)continue;
     if(b.t==='h'&&y+lead*rows.length+2*59>bottom)carry(ch.title);
     let i=0;
     while(i<rows.length){
       let remaining=rows.length-i, slots=Math.floor((bottom-y)/lead)+1;
       if(slots<Math.min(2,remaining)){carry(ch.title);slots=Math.floor((bottom-y)/lead)+1;}
       let count=Math.min(slots,remaining);
       if(remaining-count===1&&count>2)count--;
       for(let k=0;k<count;k++)p.items.push({type:'line',v:rows[i++],y:y+k*lead,n,bold:b.t==='h'});
       y+=count*lead;
       if(i<rows.length)carry(ch.title);
     }
     y+=22;
   }
 }
 return {pages,toc};
}
function content(c,p){
 for(let item of p.items){
  if(item.type==='section'){
   rect(c,M,item.y-14,CW,78,C.soft,'#D5BD95');
   rect(c,R-8,item.y-14,8,78,C.wine);
   fit(c,item.title+(item.continued?' - تابع':''),R-29,item.y+26,42,CW-62,{title:true,bold:true,color:C.wine});
  }else txt(c,item.v,R-15,item.y,item.n,{bold:item.bold,title:item.bold,color:item.bold?C.wine:C.ink});
 }
}
async function build(d,opts={}){if(!opts.canvas)await deps();let cv=opts.canvas||(()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c;}),P=opts.pdf||root.PDFLib,adapter=opts.adapter||root.AqeeqMatrixMethodAdapter,m=model(d,adapter),doc=await P.PDFDocument.create(),cvs=cv(),c=cvs.getContext('2d'),pageNum=0;let plan=layout(c,m),per=17,count=Math.ceil(plan.toc.length/per),start=4+count+1;
doc.setTitle('تقرير الذيل الكرمي - '+m.name);doc.setAuthor('Aqeeq Astro');
async function add(draw,first=false){pageNum++;if(first)draw(c);else{frame(c,pageNum);draw(c);}let jpg=await doc.embedJpg(cvs.toDataURL('image/jpeg',.91));let p=doc.addPage([595.28,841.89]);p.drawImage(jpg,{x:0,y:0,width:595.28,height:841.89});if(opts.progress)opts.progress(pageNum,4+count+plan.pages.length);await new Promise(ok=>setTimeout(ok,0));}
await add(c=>cover(c,m),true);await add(c=>intro(c,m));await add(c=>chart(c,m));await add(c=>energies(c,m));for(let i=0;i<count;i++)await add(c=>{heading(c,'فهرس التقرير');plan.toc.slice(i*per,(i+1)*per).forEach((v,j)=>{let y=300+j*74;if(j%2===0)rect(c,M,y-30,CW,61,C.soft);fit(c,v.title,R-22,y,33,CW-130,{bold:true});txt(c,v.index+start,M+42,y,30,{align:'left',ltr:true,color:C.wine,bold:true});});});for(let p of plan.pages)await add(c=>content(c,p));return doc.save();}
root.AqeeqKarmicBookPDF={build,model,names,keys};if(typeof module!=='undefined'&&module.exports)module.exports=root.AqeeqKarmicBookPDF;
})(typeof window!=='undefined'?window:globalThis);
