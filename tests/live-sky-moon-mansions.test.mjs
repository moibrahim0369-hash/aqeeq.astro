import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url), Z=req('../astronomy.min.js');
const path='assets/js/aq-bundle-7-7c0095ea3d-sky-route.js', source=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const start=source.indexOf('/* assets/js/moon-sheet.js */'), end=source.indexOf('\n/* assets/js/',start+10);
const original=source.slice(start,end);
const box=vm.createContext({console,Date,Math,Intl,Astronomy:Z,document:{body:{classList:{contains:()=>true}},documentElement:{},addEventListener(){},getElementById(){return null;}}});box.window=box;
vm.runInContext(original,box);const api=box.AqeeqMoonMansionAt;
const step=360/28,starts=[348.75,11.25,78.75,101.25,168.75,191.25,258.75,281.25];
const idx=lon=>Math.min(27,Math.floor(((lon%360+360)%360)/step));
const phase=el=>el>=348.75||el<11.25?0:el<78.75?1:el<101.25?2:el<168.75?3:el<191.25?4:el<258.75?5:el<281.25?6:7;
test('all 28 names/reading fields/schematic art unique and historical sources present',()=>{
 const d=fs.readFileSync(new URL('../assets/js/sky-moon-mansions-data.js',import.meta.url),'utf8'), b={};vm.runInNewContext(d,b);const rows=b.MNM_DATA;
 assert.equal(rows.length,28);assert.equal(new Set(rows.map(r=>r[0])).size,28);
 assert.deepEqual(Array.from(rows,r=>r[0]),['الشرطان','البطين','الثريا','الدبران','الهقعة','الهنعة','الذراع','النثرة','الطرفة','الجبهة','الزبرة','الصرفة','العواء','السماك الأعزل','الغفر','الزبانا','الإكليل','قلب العقرب','الشولة','النعائم','البلدة','سعد الذابح','سعد بلع','سعد السعود','سعد الأخبية','الفرغ المقدم','الفرغ المؤخر','الرشاء (بطن الحوت)']);
 for(const r of rows){assert.equal(r.length,8);assert.ok(r.slice(2,7).every(v=>typeof v==='string'&&v.length>10));assert.ok(Array.isArray(r[7]));}
 assert.equal(rows[20][7].length,0);assert.ok(rows.filter((r,i)=>i!==20).every(r=>r[7].length>0));
 assert.match(d,/القزويني/);assert.match(d,/Muiniyya/);assert.match(d,/Samsó/);
});
test('actual ephemeris across 90 days and all boundaries: phases/mansions distinct; no wrap error',()=>{
 const first=Date.parse('2026-12-01T10:15:00Z'), mans=new Set(), phases=new Set();
 for(let i=0;i<90;i++){
  const ms=first+i*86400000,c=api(ms), lon=Z.EclipticGeoMoon(new Date(ms)).lon,el=Z.MoonPhase(new Date(ms));
  mans.add(c.index);phases.add(c.phase);assert.equal(c.index,idx(lon));assert.equal(c.phase,phase(el));assert.ok(c.nextM>new Date(ms));assert.ok(c.nextP>new Date(ms));
  assert.ok(c.nextM-new Date(ms)<36*3600000);assert.ok(c.nextP-new Date(ms)<9*86400000);
  assert.equal(idx(Z.EclipticGeoMoon(new Date(+c.nextM-2000)).lon),c.index);assert.equal(idx(Z.EclipticGeoMoon(new Date(+c.nextM+2000)).lon),(c.index+1)%28);
  assert.equal(phase(Z.MoonPhase(new Date(+c.nextP-90000))),c.phase);assert.equal(phase(Z.MoonPhase(new Date(+c.nextP+90000))),(c.phase+1)%8);
 }
 assert.equal(mans.size,28);assert.equal(phases.size,8);
});
test('the generated native route bundle is fingerprinted on each existing sky route only',()=>{
 const hash=crypto.createHash('sha256').update(source).digest('hex').slice(0,16);
 const manifests=JSON.parse(fs.readFileSync(new URL('../scripts/sky-route-manifest.json',import.meta.url),'utf8'));
 for(const item of [{path:'live-sky/index.html'},...manifests])assert.ok(fs.readFileSync(new URL('../'+item.path,import.meta.url),'utf8').includes(path+'?v=sha256-'+hash),item.path);
 for(const f of ['index.html','natal-chart/index.html'])assert.ok(!fs.readFileSync(new URL('../'+f,import.meta.url),'utf8').includes(path));
});
