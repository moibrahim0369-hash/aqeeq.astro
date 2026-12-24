const assert=require('node:assert/strict');require('../assets/js/public-birth-places.js');const A=globalThis.AqBirthAtlas;const data=A.prepare(require('../assets/data/live-sky-places.v1.json'));assert.equal(data.countries.length,252);for(const q of ['الفيوم','فيوم','Fayoum','Faiyum','Fayyum']){assert(A.search(data,q).some(r=>r.place?.id===361320),q)}for(const q of ['الغيوم','الكيوم'])assert.equal(A.search(data,q).length,0,q);assert(A.search(data,'+20').some(r=>r.country.code==='EG'));assert(A.search(data,'+٢٠').some(r=>r.country.code==='EG'));const shared=A.search(data,'+1').map(r=>r.country.code);assert(shared.includes('US')&&shared.includes('CA'));assert(A.search(data,'Paris').some(r=>r.place?.country.code==='FR'));console.log('Birth atlas search OK');

/* Search keyboard and accessibility survive; a custom clear button is the only control. */
const fs=require('node:fs'),path=require('node:path');
for(const [file,id] of [
 ['human-design/index.html','hd-place'],['vedic-gemstones/index.html','vg-place'],
 ['today/index.html','td-city-q'],['assets/js/live-sky-place-picker.js','aq-sky-place-query']
]){
 const html=fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
 const input=html.match(new RegExp('<input[^>]*id="'+id+'"[^>]*>'))?.[0]||'';
 assert(input.includes('type="text"'),id+' must not expose the native search clear');
 assert(input.includes('inputmode="search"'),id+' must retain search keyboard');
 assert(input.includes('enterkeyhint="search"'),id+' must retain the search key');
}
console.log('Single clear control markup OK');
