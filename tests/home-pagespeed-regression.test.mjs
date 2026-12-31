import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const read=(p)=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('home CSS split is byte-for-byte identical to the existing cascades',()=>{
  const css=(n)=>read('assets/css/'+n+'.css');
  assert.equal(css('aq-home-input-critical')+css('aq-home-calculator-late'),css('aq-bundle-4-187d4d53aa'));
  assert.equal(css('aq-home-sky-critical-a')+css('aq-home-signs-late')+css('aq-home-sky-critical-b'),css('aq-bundle-9-44d263bd63'));
  const root=read('index.html');
  for(const name of ['aq-home-calculator-late','aq-home-signs-late']){
    assert.match(root,new RegExp(name+'\\.css\\?v=[^"]+"'));
    assert.match(root,/id="aq-home-css-demand-/);
  }
  assert.ok(root.indexOf('aq-home-sky-critical-a.css')<root.indexOf('aq-home-signs-late.css'));
  assert.ok(root.indexOf('aq-home-signs-late.css')<root.indexOf('aq-home-sky-critical-b.css'));
});

test('article home thumbnails are responsive and all alternatives resolve locally',()=>{
  const root=read('index.html');
  const sets=[...root.matchAll(/srcset="([^"]*\/assets\/images\/home-thumbs\/[^"]+)" sizes="([^"]+)"/g)];
  assert.equal(sets.length,9);
  for(const [,locations,sizes] of sets){
    assert.ok(sizes.includes('44vw'));
    for(const entry of locations.split(', ')){
      const [path,width]=entry.split(' ');
      assert.equal(fs.existsSync(new URL('..'+path,import.meta.url)),true,path);
      assert.match(width,/^\d+w$/);
    }
  }
});

test('inactive legacy sky and calculator code is gated only on stable home shell',()=>{
  const root=read('assets/js/aq-bundle-7-7c0095ea3d.js');
  const sky=read('assets/js/aq-bundle-11-8ea9d1d92b.js');
  assert.match(root,/var homeOnly = .*document.documentElement.hasAttribute\('data-aq-home-stable'\) && \/\^\(#home\)\?\$\/.test\(location.hash\)/);
  assert.match(root,/addEventListener\('hashchange',runAll\)/);
  assert.match(sky,/var gated = nativePage \|\| .*root.hasAttribute\("data-aq-home-stable"\)/);
  assert.match(sky,/getAttribute\("data-aqr"\) !== "sky"\) return;/);
});

test('home transit list uses the validated worker while retaining its synchronous fallback',()=>{
  for(const file of ['assets/js/home-now-transits.js','assets/js/aq-bundle-9-60dd97291b.js']){
    const s=read(file);
    assert.ok(s.includes("worker.postMessage({id:1,type:'list',stamp:at})"));
    assert.ok(s.includes("if(Array.isArray(value))finish(value);else setTimeout(fallback,0)"));
    assert.ok(s.includes("finish(build(at))"));
  }
});

// Public route first-paint/cache and scoped navigation regression checks.
import './public-route-fast-open.test.mjs';
