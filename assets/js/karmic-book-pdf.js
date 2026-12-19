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
function intro(c,m){
 heading(c,'قبل أن تبدأ القراءة',216);
 let y=320;
 y=para(c,'هذا الكتاب مساحة لفهم ما يتكرر في حياتك، وليس حكمًا عليك.',R,y,49,CW,{title:true,bold:true,color:C.wine,leading:78})+36;
 y=para(c,'في مصفوفة القدر، يشير الذيل الكرمي إلى ثلاثة مواضع رقمية تقرأ معًا. تبدأ من القاعدة، ثم تمر بالوسط، وتصل إلى القمة الأقرب إلى المركز. المعنى يتضح من العلاقة بين الأرقام الثلاثة، لا من كل رقم وحده.',R,y,35,CW,{leading:64})+40;
 y=para(c,'اقرأ على مهل. توقف عند المواقف التي تعرفها في حياتك، ولا تجبر نفسك على تبنّي ما لا يشبه تجربتك. يمكنك الانتقال من الفهرس إلى العلاقات أو المال والعمل أو أسئلة التأمل متى أردت.',R,y,35,CW,{leading:64})+55;
 if(m.report.tagline&&!m.longTagline){
   let n=43,rows=wrap(c,m.report.tagline,n,CW-85,false,true);
   while(rows.length>5&&n>29){n--;rows=wrap(c,m.report.tagline,n,CW-85,false,true);}
   let h=95+rows.length*65;
   rect(c,M,y,CW,h,C.soft);rect(c,R-6,y,6,h,C.gold);
   txt(c,'مفتاح القراءة',R-34,y+35,26,{bold:true,color:C.gold});
   rows.forEach((row,i)=>txt(c,row,R-42,y+92+i*65,n,{title:true,color:C.wine}));
   y+=h+42;
 }
 if(y<1470)para(c,'بعد أن تتعرف على موقع الأرقام، انتقل إلى تشريح الطاقات الثلاث، ثم اقرأ الفصول بالترتيب الذي يناسبك.',R,y,31,CW,{color:C.muted,leading:55});
}
/* The complete geometry is intentionally faded and all non-tail numbers are omitted. */
function fullMatrix(c,m,cx,cy,r){
 const bg='#D8CDBB',pale='#E8E1D5',fill='#F8F3E8';
 const xy=(x,y)=>[cx+r*x,cy+r*y],pt=Array.from({length:8},(_,i)=>{let a=-Math.PI/2+i*Math.PI/4;return xy(Math.cos(a),Math.sin(a));});
 const draw=(list,w=1.8,cl=false)=>line(c,list,bg,w,cl);
 draw(pt,2,true);draw([pt[0],pt[2],pt[4],pt[6]],2,true);draw([pt[1],pt[3],pt[5],pt[7]],2,true);
 draw([pt[0],pt[4]]);draw([pt[2],pt[6]]);draw([pt[1],pt[5]]);draw([pt[3],pt[7]]);
 c.save();c.setLineDash([6,9]);draw([xy(0,.42),xy(.45,0)],2);c.restore();
 const outer=pt.filter((_,i)=>i!==4);outer.forEach(([x,y])=>circle(c,x,y,36,fill,bg,2));
 let inner=[xy(0,0),xy(0,-.72),xy(0,-.46),xy(0,-.23),xy(-.72,0),xy(-.46,0),xy(-.23,0),xy(.46,0),xy(.72,0),xy(-.44,-.44),xy(.44,-.44),xy(-.44,.44),xy(.44,.44),xy(.14,.29),xy(.245,.19),xy(.35,.09)];
 inner.forEach(([x,y],i)=>circle(c,x,y,i===0?36:23,i===0?pale:fill,bg,2));
 const p0=xy(0,1),p1=xy(0,.70),p2=xy(0,.42);
 line(c,[p2,p1,p0],C.wine,6);
 [p0,p1,p2].forEach(([x,y],i)=>{circle(c,x,y,39,C.wine,C.gold,3);txt(c,m.nums[i],x,y,38,{align:'center',ltr:true,bold:true,color:C.white});});
}
function chart(c,m){
 heading(c,'مصفوفة القدر الشخصية',204);
 para(c,'تُعرض المصفوفة كاملة لتعرف مكان الذيل الكرمي. أُخفيت بقية الأرقام للتركيز على المواضع الثلاثة محل هذا التقرير.',R,285,31,CW,{leading:51});
 const gap=18,w=(CW-gap)/2;
 rect(c,M,414,w,100,C.soft);rect(c,M+w+gap,414,w,100,C.soft);
 txt(c,'تاريخ الميلاد',M+w-22,440,24,{color:C.muted});fit(c,m.date,M+w-22,485,32,w-42,{bold:true,ltr:true,color:C.wine});
 txt(c,'صاحب التقرير',R-22,440,24,{color:C.muted});fit(c,m.person||'صاحب التقرير',R-22,485,36,w-42,{title:true,bold:true,color:C.wine});
 fullMatrix(c,m,W/2,925,342);
 rect(c,M,1345,CW,94,C.wine);
 txt(c,'مسار القراءة: القاعدة ثم الوسط ثم القمة',R-24,1392,28,{color:C.white,bold:true});
 txt(c,m.nums.join(' - '),M+28,1392,35,{align:'left',ltr:true,bold:true,color:C.white});
 const orientation=m.code!==m.triad?'تُظهر الخريطة أرقامك من القاعدة إلى القمة. أما النص الأصلي لهذه التركيبة فيتبع الترتيب المعتمد المعاكس، دون تغيير مواضع الأرقام.':'يبدأ الذيل من أسفل الخريطة، ويصعد باتجاه المركز. أما ترتيب الأرقام على الغلاف فيطابق مواضعها في الرسم من أعلى إلى أسفل.';
 para(c,orientation,R,1495,29,CW,{leading:52,color:C.muted});
}
function energies(c,m){
 heading(c,'تشريح الطاقات الثلاث',204);
 para(c,'من القاعدة في أسفل الخريطة إلى القمة الأقرب إلى المركز. الأركانا الثلاثة تعمل معًا في هذه القراءة.',R,280,34,CW,{leading:57});
 m.nums.forEach((n,i)=>{
   let y=410+i*349;rect(c,M,y,CW,302,C.soft,'#DDCBAA');
   circle(c,M+148,y+150,90,C.paper,C.gold,2);icon(c,n,M+148,y+150,130);
   circle(c,R-76,y+61,34,C.wine,C.gold,2);txt(c,n,R-76,y+61,32,{ltr:true,bold:true,align:'center',color:C.white});
   txt(c,['القاعدة - الرقم الخارجي','الوسط - الرقم الثاني','القمة - الأقرب إلى المركز'][i],R-133,y+61,30,{color:C.muted});
   fit(c,arc[n],R-45,y+150,57,CW-350,{title:true,bold:true,color:C.wine});
   const labels=['ابدأ من هذا الموضع في أسفل الخريطة.','لاحظ ارتباط الطاقة الأولى بالثانية.','اقرأ تفاعل هذه الطاقة مع الرقمين الآخرين.'];
   para(c,labels[i],R-45,y+230,30,CW-350,{leading:50,color:C.muted});
 });
}
function model(d,adapter){if(!d||!keys[d.triad]||keys[d.triad]!==d.code||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))throw Error('invalid report identity');let [year,month,day]=d.date.split('-').map(Number),mat=adapter.calculateDestinyMatrix({year,month,day});if([mat.anchors.D,mat.intermediate.D3,mat.intermediate.D2].join('-')!==d.triad)throw Error('calculation mismatch');if(!d.report||!Array.isArray(d.report.intro)||!Array.isArray(d.report.sections)||!d.report.sections.length)throw Error('missing report');return {...d,person:String(d.person||'').trim(),name:names[d.triad],nums:d.triad.split('-').map(Number),mat};}
function blocks(r){let a=[];for(let b of r||[]){if(b.t==='ul')for(let x of b.items||[])a.push({t:'p',v:'– '+x});else a.push({t:b.t,v:String(b.text||'')});}return a;}
/* Reviewed topic assignments, guarded by the actual ordered heading fingerprint.
 * No paid text or source headings are included in the public renderer. */
const editorialAssignments = {"10-13-3":["1dace38b","IPTPPPFFFPRRDMBAAAQCC"],"12-16-4":["2f03da91","ITPPPPPMFPRRMPDMAQC"],"12-19-7":["ce46d2d","IPTPPPFFFFPRRRDDMBAAAQCC"],"13-7-21":["d95f91fa","IPTPPPFFFFRRDMBAAAQCC"],"15-20-5":["79ed03cb","IPTPPFFFFPRRDMBAAAQCC"],"15-8-11":["d53b39f5","IPTPPPFFFFPRRPRDMBAAAQCCC"],"17-5-6":["4730e33f","IPTPPFFFPRRDMBAAAQCC"],"18-3-12":["477b68f8","IPTPPFFFRFRRRPDDMBAAAQCC"],"18-6-15":["cb04e05b","IPTPPFFFRRRRPDMBAAAQCC"],"18-9-9":["febb196c","IPTPPPFFFPPRRDDMBAAAQCC"],"20-8-6":["a08443a6","IPTPPFFFPRRRDMBAAAQCC"],"21-10-16":["efedc01f","IPTPPFFFRRPPPDMBAAAQCC"],"21-10-7":["243cf03d","IPTPPFFPRRPDMABRAAAAQCC"],"21-3-9":["1530225b","IPTPPFFRRRDMBAAAQCC"],"21-4-10":["6193ebe4","IPTPPFFPRRDFDMBAAAQCC"],"3-12-9":["f3f3ce4c","IPTPRRFFPRRRRPDMAAACCRAC"],"3-22-19":["4eb0a19a","IPTPPFFFFPPPRRRRDMBAAAQCCC"],"3-7-22":["7c04303a","IPTFFDDRRPDMFAAABPRRAACCAMCC"],"6-14-8":["992e750b","IPTPPPFFFFRRRDMPBAAAQCCC"],"6-17-11":["43fdefb7","IPTPPFFFFPPPRRDMBAAAQCCC"],"6-20-14":["cbbb14f9","IPTPPFFFFPRRRRRDMBAAAQCCC"],"6-6-18":["44210629","IPTFPRPRRRDMAAPRPRRACCARAC"],"8-5-15":["1c9b804e","IPTPPPFFFFPRMQPRRRDMMBBAAAAQCCCC"],"9-15-6":["eb5453fe","IPTPPPFFFFRRRRPDMBAAAQCCC"],"9-18-9":["70749b90","IPTPPPFFFFPARRRRQDMBAAAQCC"],"9-9-18":["8afb698c","IPTFPPPRRDMAAMRPAACCARRACBCC"]};
const themes = [
 ['I','ماذا يروي ذيلك الكرمي؟','مدخل لفهم التجربة قبل التفاصيل.'],
 ['T','قراءة الأرقام الثلاثة','معنى كل طاقة وكيف تعمل مع الطاقتين الأخريين.'],
 ['P','الأنماط النفسية في حياتك','كيف يظهر النمط في التصرفات اليومية، وما الذي يتكرر.'],
 ['F','جذور النمط في الأسرة','ما تعلّمته في البيت وتأثيره في تجربتك اليوم.'],
 ['R','في العلاقات','الحب والقرب والصداقة وطريقة التعامل مع الآخرين.'],
 ['M','في المال والعمل','علاقتك بالمهنة والفرص والمال والاستحقاق.'],
 ['D','في القرارات','ما يؤثر في اختياراتك وكيف تتعامل مع المفاضلة.'],
 ['B','الجسد والحياة اليومية','كيف تلاحظ أثر النمط في عاداتك وتجربتك اليومية.'],
 ['A','خطوات عملية للتغيير','تمارين واقتراحات للاستفادة من القراءة.'],
 ['Q','أسئلة للتأمل والمراجعة','مساحة للتوقف والكتابة ومراجعة ما لاحظته.'],
 ['U','فصول إضافية','نصوص أخرى من التقرير الأصلي.'],
 ['C','كلمة أخيرة','ختام القراءة وما يمكن أن تصنعه بعدها.']
];
function fingerprint(titles){let h=2166136261,s=titles.join('\n');for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16);}
function fallbackTheme(title,i){
 // A rewritten source can retain familiar subject headings; unfamiliar headings
 // remain in their own original wording rather than guessing what they mean.
 const t=String(title).replace(/[\u064B-\u065F\u0670]/g,'').trim();
 if(/الأرقام الثلاثة|الطاقات الثلاث|تشريح الأرقام|قراءة الأرقام/.test(t))return 'T';
 if(/أسئلة|مقياس الوعي|للتأمل|للمراجعة/.test(t))return 'Q';
 if(/الميثاق|^رسالة إلى|مشهد من الحياة بعد التحول|جملة تقال|^كلمة أخيرة|^الخاتمة|^ختام/.test(t))return 'C';
 if(/كيف تستثمر|خطة |^تمرين|ما تتجنبه|كيف تعرف أنك|خطوات عملية|التغيير|للتطبيق/.test(t))return 'A';
 if(/المال|العمل|المهنة|الدخل|الفرص المالية|الاستحقاق/.test(t))return 'M';
 if(/القرارات|^القرار|اتخاذ القرار|الاختيارات/.test(t))return 'D';
 if(/العلاقات|الأصدقاء|الصداقة|الانجذاب|الزوج|الشريك|الحب|الارتباط/.test(t))return 'R';
 if(/الأسرة|العائلة|السلالة|الطفولة|^الأب |^الأم |البيت/.test(t))return 'F';
 if(/الجسد|بالجسد|بجسدك|الحياة اليومية|العادات/.test(t))return 'B';
 if(/الأنماط النفسية|النمط المتكرر|كيف يهتز القناع|ردود الفعل|الظل/.test(t))return 'P';
 if(i===0||/مقدمة|افتتاحية|^مدخل|ماذا يروي/.test(t))return 'I';
 return 'U';
}
function organize(m){
 let sections=m.report.sections,assignment=editorialAssignments[m.code],exact=assignment&&assignment[0]===fingerprint(sections.map(s=>String(s.title)))&&assignment[1].length===sections.length;
 let grouped={};themes.forEach(([k,t,d])=>grouped[k]={key:k,title:t,desc:d,sections:[]});
 if(m.longTagline&&m.report.tagline)grouped.I.sections.push({title:'مفتاح القراءة',blocks:[{t:'p',v:String(m.report.tagline)}]});
 if(m.report.intro.length)grouped.I.sections.push({title:'مدخل القراءة',blocks:blocks(m.report.intro)});
 sections.forEach((s,i)=>{let title=String(s.title),key=exact?assignment[1][i]:fallbackTheme(title,i);grouped[key].sections.push({title,blocks:blocks(s.blocks),source:i});});
 return themes.map(([k])=>grouped[k]).filter(g=>g.sections.length);
}
/* Topic-specific visual exercises. These are prompts for the reader, not scores,
 * new paid interpretations, or claims inferred from the date of birth. */
const visualCards={
 P:{h:270,title:'دائرة النمط المتكرر',hint:'تتبّع ما يحدث قبل رد فعلك وما يترتب عليه.'},
 F:{h:334,title:'من البيت إلى الحاضر',hint:'ميّز ما تريد الاحتفاظ به مما تريد مراجعته.'},
 R:{h:345,title:'مساحة العلاقة المتبادلة',hint:'ما الذي تحتاجه أنت؟ وما الذي يحتاجه الطرف الآخر؟'},
 M:{h:365,title:'جدول مراجعة المال والعمل',hint:'دوّن مثالًا من واقعك أمام كل مجال.'},
 D:{h:270,title:'خريطة اتخاذ القرار',hint:'مرّ بهذه المحطات قبل الحسم.'},
 B:{h:270,title:'خريطة ملاحظة يومية',hint:'لاحظ دون إصدار حكم على نفسك.'},
 A:{h:356,title:'خطة تطبيق شخصية',hint:'اختر خطوتين صغيرتين ووقتًا لمراجعتهما.'}
};
function sketchBox(c,x,y,w,h,headline,detail){
 rect(c,x,y,w,h,C.paper,'#D9C8AA');
 fit(c,headline,x+w/2,y+(detail?29:h/2),34,w-24,{align:'center',bold:true,color:C.wine});
 if(detail)fit(c,detail,x+w/2,y+65,25,w-20,{align:'center',color:C.muted});
}
function arrow(c,x1,y1,x2,y2){line(c,[[x1,y1],[x2,y2]],C.gold,2.6);let a=Math.atan2(y2-y1,x2-x1),l=11;line(c,[[x2-l*Math.cos(a-.48),y2-l*Math.sin(a-.48)],[x2,y2],[x2-l*Math.cos(a+.48),y2-l*Math.sin(a+.48)]],C.gold,2.6);}
function drawVisual(c,item){
 const key=item.key,v=visualCards[key],y=item.y,h=v.h,mid=W/2;
 rect(c,M,y,CW,h,C.soft);rect(c,R-5,y,5,h,C.gold);
 txt(c,v.title,R-28,y+34,35,{title:true,bold:true,color:C.wine});
 const boxY=y+82,iw=CW-56,ix=M+28;
 if(key==='P'||key==='D'||key==='B'){
   const labels=key==='P'?[['الموقف','ما الذي حدث؟'],['رد الفعل','ما الذي فعلته؟'],['النتيجة','ما الذي تكرر؟']]:key==='D'?[['الخيار','ما المتاح؟'],['الأثر','ما الذي قد يتغير؟'],['القرار','ما الأنسب الآن؟']]:[['الموقف','ما الذي حدث؟'],['الإحساس','ماذا لاحظت؟'],['الاستجابة','ماذا احتجت؟']];
   const bw=(iw-80)/3;
   labels.forEach((a,i)=>{let x=R-28-bw-i*(bw+40);sketchBox(c,x,boxY,bw,98,a[0],a[1]);if(i<2)arrow(c,x-7,boxY+49,x-33,boxY+49);});
   if(key==='P'){let x1=ix+bw/2,x2=R-28-bw/2;line(c,[[x1,boxY+99],[x1,boxY+122],[x2,boxY+122]],C.gold,2);arrow(c,x2,boxY+122,x2,boxY+101);}
 }else if(key==='F'){
   const topW=375,botW=360,topY=boxY,botY=y+190;
   sketchBox(c,mid-topW/2,topY,topW,74,'ما تعلّمته في البيت','');
   const bx1=M+60,bx2=R-60-botW;
   line(c,[[mid,topY+74],[mid,topY+89]],C.gold,2.3);
   line(c,[[bx1+botW/2,topY+89],[bx2+botW/2,topY+89]],C.gold,2.3);
   arrow(c,bx1+botW/2,topY+89,bx1+botW/2,botY);arrow(c,bx2+botW/2,topY+89,bx2+botW/2,botY);
   sketchBox(c,bx2,botY,botW,75,'ما أحتفظ به','');sketchBox(c,bx1,botY,botW,75,'ما أعيد النظر فيه','');
 }else if(key==='R'){
   const cy=y+176,r=92,dx=48;
   circle(c,mid-dx,cy,r,'#FBF6EB',C.gold,2.1);circle(c,mid+dx,cy,r,null,C.wine,2.1);
   // Three labels remain outside the narrow overlap and point to the relevant areas.
   const lx=mid-350,rx=mid+350,ty=cy-5;
   fit(c,'احتياج الآخر',lx,ty,32,235,{align:'center',bold:true,color:C.wine});
   fit(c,'احتياجي',rx,ty,32,235,{align:'center',bold:true,color:C.wine});
   line(c,[[lx+105,ty+25],[mid-dx-r,ty+25]],C.gold,2);
   line(c,[[rx-82,ty+25],[mid+dx+r,ty+25]],C.gold,2);
   const cy2=cy-13;
   txt(c,'اتفاق',mid,cy2,25,{align:'center',bold:true,color:C.wine});
   txt(c,'مشترك',mid,cy2+33,24,{align:'center',color:C.wine});
 }else{
   const columns=key==='M'?['مجال المراجعة','ملاحظتي']:['الخطوة','متى؟','كيف أراجعها؟'];
   const rows=key==='M'?[['الوقت والجهد',''],['الدخل والفرص',''],['حدودي في العمل','']]:[['١','',''],['٢','','']];
   const widths=key==='M'?[iw*.42,iw*.58]:[iw*.37,iw*.25,iw*.38];
   const headH=50,rowH=key==='M'?55:80;let xx=R-28;
   columns.forEach((label,i)=>{xx-=widths[i];rect(c,xx,boxY,widths[i],headH,C.wine,'#E9DCC5');fit(c,label,xx+widths[i]/2,boxY+25,29,widths[i]-18,{bold:true,align:'center',color:C.white});});
   rows.forEach((row,i)=>{let x=R-28,yy=boxY+headH+i*rowH;row.forEach((val,j)=>{x-=widths[j];rect(c,x,yy,widths[j],rowH,C.paper,'#D9C8AA');if(val)fit(c,val,x+widths[j]-16,yy+rowH/2,29,widths[j]-30,{bold:true,color:C.wine});if(!val||key==='A')line(c,[[x+21,yy+rowH-16],[x+widths[j]-(val?65:21),yy+rowH-16]],'#D9C8AA',1.8);});});
 }
 fit(c,v.hint,R-28,y+h-27,29,CW-56,{color:C.muted});
}
function layout(c,m){
 let groups=organize(m),pages=[],toc=[],p=null,y=0,g,sTitle='';
 const bottom=1580;
 function fresh(continued=false){
   p={title:g.title,desc:continued?'تابع الفصل':g.desc,continued,items:[]};pages.push(p);y=330;
 }
 function sub(title,continued=false){
   p.items.push({type:'sub',title,continued,y});y+=91;sTitle=title;
 }
 function carry(){fresh(true);if(sTitle)sub(sTitle,true);}
 for(g of groups){
   sTitle='';toc.push({title:g.title,index:pages.length});fresh();
   const hasSpecificCycle=g.key==='P'&&g.sections.some(s=>s.title==='كيف يهتز القناع'&&/ضغط/.test(s.blocks.map(b=>b.v).join(' '))&&/استراحة/.test(s.blocks.map(b=>b.v).join(' '))&&/المحاكمة/.test(s.blocks.map(b=>b.v).join(' ')));
   if(visualCards[g.key]&&!hasSpecificCycle){p.items.push({type:'visual',key:g.key,y:340});y=340+visualCards[g.key].h+48;}
   for(let section of g.sections){
     const nonempty=section.blocks.filter(b=>b.v.trim());
     if(!nonempty.length){if(y+90>bottom)fresh(true);sub(section.title);continue;}
     if(p.items.length)y+=25;
     if(y+91+2*58>bottom)fresh(true);
     sub(section.title);
     for(let b of nonempty){
       let n=b.t==='h'?39:35,lead=b.t==='h'?65:56,rows=wrap(c,b.v,n,CW-28,b.t==='h',b.t==='h');
       const question=g.key==='Q'&&/أسئلة/.test(section.title)&&b.t!=='h'&&/؟\s*$/.test(b.v)&&rows.length<=4;
       if(question){
         const need=rows.length*lead+117;
         if(y+need>bottom)carry();
         rows.forEach((v,i)=>p.items.push({type:'line',v,y:y+i*lead,n,bold:true}));
         y+=rows.length*lead+11;
         p.items.push({type:'rules',y});y+=108;
         continue;
       }
       if(b.t==='h'&&y+lead*rows.length+2*58>bottom)carry();
       let i=0;
       while(i<rows.length){
         let remaining=rows.length-i,slots=Math.floor((bottom-y)/lead)+1;
         if(slots<Math.min(2,remaining)){carry();slots=Math.floor((bottom-y)/lead)+1;}
         let count=Math.min(slots,remaining);
         if(remaining-count===1&&count>2)count--;
         for(let k=0;k<count;k++)p.items.push({type:'line',v:rows[i++],y:y+k*lead,n,bold:b.t==='h'});
         y+=count*lead;
         if(i<rows.length)carry();
       }
       y+=18;
     }
     const combined=nonempty.map(b=>b.v).join(' ');
     if(section.title==='كيف يهتز القناع'&&/ضغط/.test(combined)&&/استراحة/.test(combined)&&/المحاكمة/.test(combined)){
       if(y+135>bottom)carry();
       p.items.push({type:'cycle',y:y+12});y+=151;
     }
   }
 }
 // Avoid leaving an isolated handful of lines at the end of a long chapter.
 for(let j=1;j<pages.length;j++){
   const last=pages[j],prev=pages[j-1];
   if(!last.continued||last.title!==prev.title||(j+1<pages.length&&pages[j+1].title===last.title))continue;
   if(last.items.length<2||last.items.length>6||last.items[0].type!=='sub'||!last.items[0].continued||last.items.slice(1).some(it=>it.type!=='line'))continue;
   const priorSub=[...prev.items].reverse().find(it=>it.type==='sub');
   if(!priorSub||priorSub.title!==last.items[0].title)continue;
   let move=0;
   for(let k=prev.items.length-1;k>=0&&move<6&&prev.items[k].type==='line';k--)move++;
   if(move<4)continue;
   const transferred=prev.items.splice(-move),start=last.items[1].y;
   const delta=transferred[transferred.length-1].y-transferred[0].y+56;
   const moved=transferred.map(it=>({...it,y:start+it.y-transferred[0].y}));
   const rest=last.items.slice(1).map(it=>({...it,y:it.y+delta}));
   last.items=[last.items[0],...moved,...rest];
 }
 return {pages,toc,groups};
}
function content(c,p){
 heading(c,p.title,209);
 if(p.continued)txt(c,'تابع الفصل',R,272,26,{color:C.gold,bold:true});
 else fit(c,p.desc,R,278,29,CW,{color:C.muted});
 line(c,[[R-178,309],[R,309]],C.gold,2);
 for(let item of p.items){
  if(item.type==='sub'){
   rect(c,M,item.y-18,CW,66,C.soft);rect(c,R-5,item.y-18,5,66,C.gold);
   fit(c,item.title+(item.continued?' - تابع':''),R-25,item.y+16,39,CW-52,{title:true,bold:true,color:C.wine});
  }else if(item.type==='visual'){drawVisual(c,item);
  }else if(item.type==='cycle'){
   const labels=['ضغط','استراحة','محاكمة'],w=(CW-96)/3;
   labels.forEach((label,i)=>{let x=R-w-i*(w+48);rect(c,x,item.y,w,108,C.soft);line(c,[[x,item.y],[x+w,item.y]],C.gold,3);txt(c,label,x+w/2,item.y+56,38,{align:'center',bold:true,color:C.wine});if(i<2)txt(c,'←',x-24,item.y+56,38,{align:'center',ltr:true,color:C.gold});});
  }else if(item.type==='rules'){
   [0,39].forEach(d=>line(c,[[M,item.y+d],[R,item.y+d]],'#DACDB9',2));
  }else txt(c,item.v,R-10,item.y,item.n,{bold:item.bold,title:false,color:item.bold?C.wine:C.ink});
 }
}
async function build(d,opts={}){
 if(!opts.canvas)await deps();
 let cv=opts.canvas||(()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c;}),P=opts.pdf||root.PDFLib,adapter=opts.adapter||root.AqeeqMatrixMethodAdapter,m=model(d,adapter),doc=await P.PDFDocument.create(),cvs=cv(),c=cvs.getContext('2d'),pageNum=0;
 m.longTagline=!!(m.report.tagline&&wrap(c,m.report.tagline,29,CW-85,false,true).length>5);
 let plan=layout(c,m),per=16,count=Math.ceil((plan.toc.length+3)/per),chartIndex=3+count,energyIndex=4+count,start=5+count;
 let toc=[{title:'قبل أن تبدأ القراءة',page:2},{title:'مصفوفة القدر الشخصية',page:chartIndex},{title:'تشريح الطاقات الثلاث',page:energyIndex},...plan.toc.map(v=>({title:v.title,page:v.index+start}))];
 doc.setTitle('تقرير الذيل الكرمي - '+m.name);doc.setAuthor('Aqeeq Astro');
 async function add(draw,first=false){
  pageNum++;if(first)draw(c);else{frame(c,pageNum);draw(c);}
  let jpg=await doc.embedJpg(cvs.toDataURL('image/jpeg',.91));let p=doc.addPage([595.28,841.89]);p.drawImage(jpg,{x:0,y:0,width:595.28,height:841.89});
  if(opts.progress)opts.progress(pageNum,4+count+plan.pages.length);await new Promise(ok=>setTimeout(ok,0));
 }
 await add(c=>cover(c,m),true);await add(c=>intro(c,m));
 for(let i=0;i<count;i++)await add(c=>{
   heading(c,'محتويات الكتاب',204);
   para(c,'من الخريطة إلى فهم النمط، ومن الفهم إلى العمل على الذات.',R,279,32,CW,{leading:54,color:C.muted});
   toc.slice(i*per,(i+1)*per).forEach((v,j)=>{
     let y=373+j*76; if(j%2===0)rect(c,M,y-32,CW,65,C.soft);
     txt(c,String(i*per+j+1).padStart(2,'0'),R-18,y,29,{ltr:true,color:C.gold,bold:true});
     fit(c,v.title,R-82,y,35,CW-190,{bold:true});
     txt(c,String(v.page).padStart(2,'0'),M+35,y,31,{align:'left',ltr:true,color:C.wine,bold:true});
   });
   para(c,'اختر الفصل الذي تريد الرجوع إليه من رقم الصفحة.',R,1614,27,CW,{color:C.muted});
 });
 await add(c=>chart(c,m));await add(c=>energies(c,m));
 for(let p of plan.pages)await add(c=>content(c,p));return doc.save();
}
root.AqeeqKarmicBookPDF={build,model,names,keys,organize,layout};if(typeof module!=='undefined'&&module.exports)module.exports=root.AqeeqKarmicBookPDF;
})(typeof window!=='undefined'?window:globalThis);
