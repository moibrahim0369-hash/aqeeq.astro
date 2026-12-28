'use strict';
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const vm=require('node:vm');
const source=readFileSync('assets/js/numeric/public-birth-places.js','utf8');
const start=source.indexOf('function numberRoute()'),end=source.indexOf('function scan()',start);
assert.ok(start>0&&end>start);
const scopeSource=source.slice(start,end);
const routes=[['destiny-matrix','matrix'],['destiny-matrix-child','matrix-child'],['destiny-matrix-compatibility','matrix-compat'],['life-path','lifepath'],['life-path-compatibility','lifepath-compat']];
function context(pathname,hash,native=true,exists=true){
  const location={pathname,hash};
  const window=native?{AqNativeRoute:{hash}}:{};
  const section={tag:'active numeric screen'};
  const document={getElementById(id){return exists&&id===window.AqNativeRoute?.hash.slice(1).split(/[/?]/)[0]?section:null}};
  const sandbox={location,window,document};vm.runInNewContext(scopeSource+'\nthis.root=numberRoot; this.route=numberRoute;',sandbox);
  return {location,document,section,root:sandbox.root,route:sandbox.route};
}
test('only the 5 date-only native routes limit city and clear-control scans; all other screens remain unrestricted',()=>{
 for(const [route,hash] of routes){let c=context('/'+route+'/','#'+hash);assert.equal(c.route(),true);assert.equal(c.root(),c.section);c.location.hash='#chart';assert.equal(c.root(),c.document);c.location.hash='#astro-maps/sidereal';assert.equal(c.root(),c.document);c.location.hash='#account';assert.equal(c.root(),c.document);}
 for(const [path,hash,native] of [['/natal-chart/','#chart',true],['/vedic-chart/','#astro-maps/sidereal',true],['/','#matrix',false],['/destiny-matrix/','#matrix',false],['/vedic-marriage-match/','#vedic-match',true]]){let c=context(path,hash,native);assert.equal(c.root(),c.document);}
 const absent=context('/life-path/','#lifepath',true,false);assert.equal(absent.root(),absent.document);
});
test('numeric route loads the same authoritative chooser once and fingerprints it ahead of the navigation loader',()=>{
 const fp=createHash('sha256').update(source).digest('hex').slice(0,16);
 for(const [route] of routes){const html=readFileSync(route+'/index.html','utf8');const tag='<script defer src="/assets/js/numeric/public-birth-places.js?v=sha256-'+fp+'"></script>';assert.equal(html.split(tag).length-1,1,route);assert.ok(html.indexOf(tag)<html.indexOf('web-navigation.js'),route);}
 assert.ok(source.includes("if(numberRoute())window.addEventListener('hashchange',schedule)"));
 assert.ok(!readFileSync('assets/js/public-birth-places.js','utf8').includes('function numberRoot()')); 
 assert.ok(source.includes('root.AqBirthAtlas.selectSaved=')&&source.includes('function validate(container)')&&source.includes('function enforce()'));
});
