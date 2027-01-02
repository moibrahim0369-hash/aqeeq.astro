const test=require('node:test'),assert=require('node:assert/strict'),E=require('../assets/js/aqeeq-identity-engine.js'),R=require('../assets/js/aqeeq-identity-readings.js');
const ids=['birth-context','original','selected','relationship','inner','contrast','compare','purpose-context','timing','suggest','method'],lp=['attitude','periods','grid','passion','lessons','balance','self','timing','pathbridge','soulbridge'];
function fixture(opts={}){return E.compare({birthDate:'1996-06-14',birthName:'أحمد علي حسن',latinBirthName:'AHMAD ALI HASAN',currentName:'أحمد حسن',latinCurrentName:'AHMAD HASAN',aliasName:'نور',latinAliasName:'NOUR',asOf:'2026-12-24',purpose:'business',candidates:[{name:'عقيق',latinName:'AQEEQ'}],...opts});}
function validate(rows){assert(rows.length);for(let s of rows){assert(s.title.trim());assert(s.paragraphs.length);assert(s.paragraphs.every(p=>typeof p==='string'&&p.trim()));}assert(!R.html(rows).includes('undefined'));}
test('all native sections have an independent expanded reading, preserving calculator output',()=>{let d=fixture(),before=JSON.stringify(d);for(let id of ids)validate(R.forIdentity(id,d,{mode:'suggest'}));for(let id of lp)validate(R.forLifePath(id,d.base));assert.equal(JSON.stringify(d),before);assert.equal(d.base.names.birth.latin.expression.value,11);assert.equal(d.base.names.alias.abjad.total,256);assert.equal(R.forLifePath('grid',d.base).length,18);});
test('all reachable values and variants in actual calculations render without empty prose',()=>{let values=new Set(),bridges=new Set();for(let year=1970;year<2000;year++)for(let month=1;month<=12;month++){let d=fixture({birthDate:year+'-'+String(month).padStart(2,'0')+'-22',birthName:'A'.repeat(month)+' BCD EFGHI',latinBirthName:''});values.add(d.base.birth.lifePath.value);bridges.add(d.base.bridges.lifePathExpression.value);for(let id of lp)validate(R.forLifePath(id,d.base));for(let id of ['original','birth-context','relationship'])validate(R.forIdentity(id,d));}assert.equal(bridges.size,9);assert(values.has(11)&&values.has(22)&&values.has(33));});
test('no transliteration guessed, distinct Jummal, missing vowels and safe HTML',()=>{let d=fixture({birthName:'محمد',latinBirthName:'',currentName:'',aliasName:'',latinCurrentName:'',latinAliasName:''});assert.equal(d.base.names.birth.latin,null);let html=R.html(R.forIdentity('original',d));assert(html.includes('الجُمّل')&&html.includes('لا يترجم'));assert(!html.includes('رقم التعبير ·'));d=fixture({birthName:'BCDF',latinBirthName:''});assert(R.html(R.forIdentity('original',d)).includes('لا تتوافر'));assert.equal(R.html([{title:'<img>',paragraphs:['&']}]),'<h4>&lt;img&gt;</h4><p>&amp;</p>');});

test('second editorial pass adds substantive native readings across all actual values',()=>{
 const length=rows=>rows.flatMap(x=>x.paragraphs).join(' ').trim().split(/\s+/).length;
 let shortest={attitude:Infinity,periods:Infinity,grid:Infinity,balance:Infinity,pathbridge:Infinity,soulbridge:Infinity};
 for(let year=1970;year<2000;year++)for(let month=1;month<=12;month++){
  let d=fixture({birthDate:year+'-'+String(month).padStart(2,'0')+'-22',birthName:'A'.repeat(month)+' BCD EFGHI',latinBirthName:''});
  for(let id of Object.keys(shortest))shortest[id]=Math.min(shortest[id],length(R.forLifePath(id,d.base)));
 }
 for(let [id,min] of Object.entries({attitude:500,periods:580,grid:1400,balance:500,pathbridge:250,soulbridge:250})){assert(shortest[id]>=min,id+': '+shortest[id]);}
 let a=fixture({birthName:'NOUR',latinBirthName:''}).base;
 assert(length(R.forLifePath('lessons',a))>500,'missing letter values get actual reflections');
 assert(length(R.forLifePath('passion',a))>=300,'actual hidden passion gets deep reading');
 assert(length(R.forLifePath('self',a))>=150);
 const d=fixture();
 assert(length(R.forIdentity('original',d))>=2000);
 assert(length(R.forIdentity('purpose-context',d))>=130);
});

test('Life Path Latin core returns only distinct authored role readings, never duplicate or an Abjad substitute',()=>{
 const different=E.analyze({birthDate:'1996-06-14',birthName:'اختبار',latinBirthName:'AHMAD ALI HASAN'});
 const rows=R.forLifePath('latinCore',different);
 validate(rows);assert.equal(rows.length,4);
 assert.match(rows[0].title,/التعبير اللاتيني · 11/);
 assert.match(rows[1].title,/رغبة الروح باللاتينية · 5/);
 assert.match(rows[2].title,/الشخصية باللاتينية · 33/);
 assert.match(rows[3].title,/النضج باللاتينية · 2/);
 assert.equal(R.forLifePath('latinCore',E.analyze({birthDate:'1996-06-14',birthName:'AHMAD ALI HASAN'})).length,0);
 assert.equal(R.forLifePath('latinCore',E.analyze({birthDate:'1996-06-14',birthName:'اختبار'})).length,0);
});
