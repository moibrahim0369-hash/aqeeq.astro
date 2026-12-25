import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('canonical Unicode glyphs and pure display outlines',()=>{
 const source=read('assets/js/aq-classical-glyphs.js');
 const w={dispatchEvent(){}};
 vm.runInNewContext(source,{window:w,document:{readyState:'loading',addEventListener(){}},CustomEvent:class{}});
 const api=w.AqeeqGlyphs;
 assert.equal(['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'].map(k=>api.char(k)).join(''),'☉☽☿♀♂♃♄♅♆♇');
 assert.equal(Array.from({length:12},(_,i)=>api.char('s'+i)).join(''),'♈♉♊♋♌♍♎♏♐♑♒♓');
 assert.equal(['conj','square','trine','sextile','opp'].map(k=>api.char(k)).join(''),'☌□△⚹☍');
 assert.equal(api.text('saturn'),'♄\uFE0E');
 assert.equal(api.char('fake'),'');
 for(const path of ['index.html','assets/js/web-navigation.js','assets/js/public-forecast-header.js','assets/js/article-end.js','assets/js/public-guide-footer.js'])assert.match(read(path),/aq-astro-glyph-loader\.js\?v=sha256-/);
 assert.match(read('assets/js/aq-astro-glyph-loader.js'),/aq-classical-glyphs\.js\?v=sha256-/);
 assert.match(read('assets/js/aq-astro-glyph-loader.js'),/reading-glyph-headings\.js\?v=sha256-/);
});
