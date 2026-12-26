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
for(const n of paths){const {records}=JSON.parse(readFileSync(new URL('studio/'+n+'.json',base),'utf8'));assert.ok(records.every(r=>validRow(r,keys(n))));const coreWords=countWords(selectChapter(records,n,'core'));assert.ok(coreWords>=1500&&coreWords<=2500,'core word count '+n+': '+coreWords);for(const row of records)all.set(row.source_version+'|'+row.reading_key,row);for(const [id] of chapters){assert.ok(selectChapter(records,n,id).length,'missing '+n+'/'+id);chapterCount++}}
for(const p of readdirSync(base,{recursive:true}).filter(p=>p.endsWith('.json')&&!p.startsWith('studio/'))){const {records}=JSON.parse(readFileSync(new URL(p,base),'utf8'));for(const row of records){assert.ok(validRow(row,[row.reading_key]));all.set(row.source_version+'|'+row.reading_key,row)}}
assert.equal(all.size,758);assert.equal(chapterCount,156);console.log('PASS: 758 records, 156 chapters, all 12 core chapters within word target');
