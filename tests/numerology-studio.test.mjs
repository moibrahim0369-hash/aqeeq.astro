import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {paths,chapters,keys,parseNumber,selectChapter,validRow,countWords,newVersion,oldVersion} from '../numerology-studio/model.mjs';
const require=createRequire(import.meta.url),core=require('../assets/js/aqeeq-lifepath-core.js');
assert.equal(paths.length,12);assert.equal(chapters.length,13);
assert.equal(core.fromISO('1999-09-25'),8);assert.equal(core.fromISO('2023-02-29'),null);assert.equal(core.fromISO('2000-02-29'),6);
assert.equal(parseNumber('١٥',core),6);assert.equal(parseNumber('۲۲',core),22);assert.equal(parseNumber('33',core),33);assert.equal(parseNumber('0',core),null);assert.equal(parseNumber('2e2',core),null);
assert.ok(!keys(1).some(k=>/karmic_debt|birthday|pinnacle|name_|challenge/.test(k)));
assert.equal(keys(99).length,0);
const k='individual/studio/8/core',r={reading_key:k,source_version:newVersion,payload:{schemaVersion:1,readingKey:k,sourceVersion:newVersion,locale:'ar-EG',status:'approved',title:'اختبار',blocks:[{heading:'عنوان',paragraphs:['واحد اتنين تلاتة']}],questions:['سؤال؟']}};
assert.ok(validRow(r,keys(8)));assert.equal(validRow(r,keys(1)),false);assert.equal(validRow({...r,payload:{...r.payload,status:'draft'}},keys(8)),false);assert.equal(selectChapter([r],8,'core').length,1);assert.equal(selectChapter([r],8,'love').length,0);assert.equal(countWords([r]),3);assert.equal(countWords([]),0);
assert.equal(oldVersion,'life-path-editorial-v1');
console.log('PASS: 12 paths, 13 chapters, dates, Arabic digits, public payload scope and word count');

import {readFileSync,readdirSync} from 'node:fs';
const base=new URL('../assets/data/life-path-eg/v1/',import.meta.url);const all=new Map();let chapterCount=0;
for(const n of paths){const {records}=JSON.parse(readFileSync(new URL('studio/'+n+'.json',base),'utf8'));assert.ok(records.every(r=>validRow(r,keys(n))));const coreWords=countWords(selectChapter(records,n,'core'));assert.ok(coreWords>=1500&&coreWords<=2500,'core word count '+n+': '+coreWords);if(n===8){const words=countWords(selectChapter(records,n,'love'));assert.ok(words>=1500&&words<=2500,'love 8 '+words)}for(const id of ['karma','spirit']){const rows=selectChapter(records,n,id),words=countWords(rows);assert.ok(rows[0].payload.blocks.length>=4,'depth '+n+'/'+id);assert.ok(words>=140,'word count '+n+'/'+id);if(n===8)assert.ok(words>=1500&&words<=2500,'target '+n+'/'+id+': '+words)}for(const row of records)all.set(row.source_version+'|'+row.reading_key,row);for(const [id] of chapters){assert.ok(selectChapter(records,n,id).length,'missing '+n+'/'+id);chapterCount++}}
for(const p of readdirSync(base,{recursive:true}).filter(p=>p.endsWith('.json')&&!p.startsWith('studio/'))){const {records}=JSON.parse(readFileSync(new URL(p,base),'utf8'));for(const row of records){assert.ok(validRow(row,[row.reading_key]));all.set(row.source_version+'|'+row.reading_key,row)}}
assert.equal(all.size,759);assert.equal(chapterCount,156);console.log('PASS: 759 records, 156 chapters, all 12 core chapters within word target');

import {cairoISO,parts,personal,universal,parseBirthInput,formatBirthInput} from '../numerology-studio/cycles.mjs';
import vm from 'node:vm';
const sandbox={window:{}};vm.runInNewContext(readFileSync(new URL('../name_readings.js',import.meta.url),'utf8'),sandbox);const native=sandbox.window.AqeqNameReadings;
assert.equal(cairoISO(new Date('2026-12-27T21:59:59Z')),'2026-12-27');assert.equal(cairoISO(new Date('2026-12-27T22:00:00Z')),'2026-12-28');assert.equal(cairoISO(new Date('2027-07-01T21:00:00Z')),'2027-07-02');assert.equal(parts('2026-02-29'),null);
const cycle=personal('1999-09-25','2026-12-27',native);assert.deepEqual([cycle.year.value,cycle.month.value,cycle.day.value],[8,2,11]);assert.equal(personal('1999-09-25','2027-01-01',native).year.value,9);assert.equal(personal('2027-01-01','2026-12-27',native),null);assert.equal(universal('2026-12-27').day,4);assert.equal(universal('2026-12-26').day,3);assert.equal(personal('1999-09-25','2026-12-28',native).day.value,3);assert.equal(personal('1999-09-25','2026-12-27',native).day.rawTotal,29);
for(const [kind,valid] of [['year',[1,2,3,4,5,6,7,8,9]],['month',[1,2,3,4,5,6,7,8,9,11,22]],['day',[1,2,3,4,5,6,7,8,9,11,22]]]){const rows=JSON.parse(readFileSync(new URL('individual/personal_'+kind+'.json',base),'utf8')).records;for(const v of valid)assert.ok(rows.some(r=>r.reading_key==='individual/personal_'+kind+'/'+v));}
console.log('PASS: native personal cycles, dates, Cairo midnight winter and summer and static readings');

import {cycleGuide} from '../numerology-studio/cycles-guide.mjs';
assert.equal(Object.keys(cycleGuide.year).length,9);assert.equal(Object.keys(cycleGuide.month).length,11);assert.equal(Object.keys(cycleGuide.day).length,11);for(const group of Object.values(cycleGuide))for(const v of Object.values(group)){assert.equal(v.length,4);assert.ok(v.join(' ').split(/\s+/).length>=60)}

assert.equal(parseBirthInput('٢٥٠٩١٩٩٩'),'1999-09-25');assert.equal(parseBirthInput('1/2/2000'),'2000-02-01');assert.equal(parseBirthInput('25-09-1999'),'1999-09-25');assert.equal(parseBirthInput('1999-09-25'),'1999-09-25');assert.equal(parseBirthInput('29/02/2000'),'2000-02-29');assert.equal(parseBirthInput('29/02/2023'),null);assert.equal(parseBirthInput('31/04/2000'),null);assert.equal(parseBirthInput('250999'),null);assert.equal(formatBirthInput('1999-09-25'),'25/09/1999');

import * as direct from '../numerology-studio/direct-model.mjs';
assert.equal(direct.chapters.length,7);let directCount=0,totalDirectWords=0;for(const n of paths){const {records}=JSON.parse(readFileSync(new URL('../numerology-studio/readings/'+n+'.json',import.meta.url),'utf8'));assert.equal(records.length,7);assert.ok(records.every(r=>direct.validRow(r,direct.keys(n))));for(const [id] of direct.chapters){const rs=direct.selectChapter(records,n,id);assert.equal(rs.length,1);const words=direct.countWords(rs);assert.ok(words>=60,'short '+n+'/'+id);totalDirectWords+=words;directCount++;if([1,4,5,8,9].includes(n)||(n===2&&id!=='growth'))assert.ok(words>=1500&&words<=2500,'direct depth '+n+'/'+id+': '+words)}}assert.equal(directCount,84);assert.ok(totalDirectWords>10000);assert.equal(direct.selectChapter([r],8,'core').length,0);console.log('PASS: 84 new direct Egyptian chapters; archived library unchanged; seven chapters, no old reading fallback');
