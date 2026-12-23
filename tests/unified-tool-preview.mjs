import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('scripts/native-tool-pages.json',root),'utf8'));
const dir=new URL('scripts/native-tool-unified/',root);
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json'));
const canonicalFont='AqCairo,Cairo,IBM Plex Sans Arabic,sans-serif';
const normalizeFont=s=>s.replace(/["']/g,'').replace(/,\s*/g,',').trim();
const samples=new Set(['saju','name-numerology','gene-keys','tree-of-life','karmic-tail','solar-return','synastry','composite-chart','vedic-chart','vedic-d1-rashi','vedic-d9-navamsa','vedic-d60-shashtiamsha','vedic-dasha','vedic-marriage-match','vedic-year-2027']);
const configs=files.map(file=>{
 const slug=file.slice(0,-5),recipe=JSON.parse(fs.readFileSync(new URL(file,dir),'utf8'));
 assert.equal(recipe.slug,slug);
 assert(manifest[slug],slug);
 const source=fs.readFileSync(new URL(slug+'/index.html',root),'utf8');
 for(const [i,step] of recipe.replacements.entries())assert.equal(source.split(step.after).length-1,1,slug+' overlay step '+i);
 const fragment=recipe.replacements.map(s=>s.after).join('\n');
 const article=[...fragment.matchAll(/<article\b[^>]*>/g)].map(m=>m[0]).find(t=>t.includes('aq-editorial-guide')&&/(?:new-guide|unified-guide|aq-west-)/.test(t));
 assert(article,slug+' editorial article marker');
 const id=article.match(/aria-labelledby="([^"]+)"/)?.[1];
 assert(id,slug+' guide heading label');
 return {slug,target:manifest[slug].hash.split('/')[0],id};
});
assert.equal(configs.length,53,'all 53 native calculator routes have explicit overlays');
const jobs=configs.flatMap(c=>[390,...(samples.has(c.slug)?[320,1440]:[])].map(width=>({...c,width})));
const browser=await chromium.launch({headless:true});
let cursor=0,failures=[];
async function worker(){
 const context=await browser.newContext();
 const page=await context.newPage();
 try {
  for(;;){
   const c=jobs[cursor++];if(!c)break;
   try {
    await page.setViewportSize({width:c.width,height:900});
    await page.goto('http://127.0.0.1:8765/'+c.slug+'/',{waitUntil:'domcontentloaded',timeout:45000});
    const title=page.locator('#'+c.target+' h1.aqhero-title:visible');
    await title.first().waitFor({state:'visible',timeout:30000});
    await page.waitForTimeout(1200);
    assert.equal(await title.count(),1,'duplicate or missing visible title');
    const state=await title.evaluate(el=>{
     const style=getComputedStyle(el),host=el.parentElement,hook=host.querySelector('.aqhero-hook'),lead=host.querySelector('.aqhero-lead'),r=el.getBoundingClientRect();
     const usable=n=>!!n&&n.getBoundingClientRect().height>0&&getComputedStyle(n).visibility!=='hidden';
     return {title:el.textContent,font:style.fontFamily,weight:style.fontWeight,questions:hook?.textContent.trim().split(/\n+/).filter(Boolean)||[],hookVisible:usable(hook),leadVisible:usable(lead),left:r.left,right:r.right,viewport:innerWidth,moreVisible:[...el.closest('section.sec').querySelectorAll('.aqhero-title')].filter(usable).length};
    });
    assert.equal(normalizeFont(state.font),canonicalFont,'title font');
    assert.equal(state.weight,'800','title weight');
    assert.equal(state.questions.length,3,'three contextual questions');
    assert(state.hookVisible&&state.leadVisible,'questions or description hidden');
    assert.equal(state.moreVisible,1,'native and static title overlap');
    assert(state.left>=-2&&state.right<=state.viewport+2,'heading overflow');
    const guide=page.locator('article[aria-labelledby="'+c.id+'"]');
    assert.equal(await guide.count(),1,'missing or duplicate new guide');
    assert(await guide.isVisible(),'new guide hidden');
    assert((await guide.innerText()).trim().split(/\s+/).length>=300,'thin guide');
    const h=page.locator('#'+c.id);
    assert.equal(await h.count(),1,'guide title removed by runtime');
    assert(await h.isVisible(),'guide title hidden');
    const section=page.locator('#'+c.target);
    assert(await section.locator('form').count()>=1,'calculator form missing');
    if(c.slug==='saju'&&c.width===390){
     await page.getByLabel('اليوم',{exact:true}).selectOption({label:'15'});
     await page.getByLabel('الشهر',{exact:true}).selectOption({label:'مايو'});
     await page.getByLabel('السنة',{exact:true}).selectOption({label:'1994'});
     await page.getByLabel('لا أعرف وقت ميلادي').check();
     await page.getByRole('button',{name:'احسب أعمدتي'}).click();
     await page.locator('#sj-result').waitFor({state:'visible',timeout:15000});
     await page.locator('#saju h1.aqhero-title').waitFor({state:'hidden',timeout:5000});
     assert((await page.locator('#sj-result').innerText()).includes('1994/05/15'),'test result date');
     console.log('PASS saju result view (authored introduction hidden)');
    }
    console.log('PASS',c.slug,c.width,state.title);
   }catch(e){const reason=String(e?.message||e).slice(0,1400);failures.push([c.slug,c.width,reason]);console.error('FAIL',c.slug,c.width,reason);}
  }
 }finally{await context.close();}
}
try{await Promise.all(Array.from({length:4},worker));}finally{await browser.close();}
if(failures.length){console.error(JSON.stringify(failures,null,2));process.exitCode=1;}else console.log('Verified',jobs.length,'route/viewports.');
