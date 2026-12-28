const assert=require("node:assert/strict");const fs=require("node:fs");global.Astronomy=require("../astronomy.min.js");const A=require("./engine.generated.js"),L=require("./lab.js");
const t=Date.UTC(2000,0,1,12),c=A.chart({utcMs:t,lat:51.4779,lon:0,hs:"placidus"});assert.equal(c.hs,"placidus");assert.equal(c.cusps.length,12);assert.ok(Math.abs(c.bodies.find(b=>b.key==="sun").lon-280.37)<.05);assert.ok(Math.abs(c.bodies.find(b=>b.key==="moon").lon-223.32)<.05);assert.ok(Math.abs(c.mc-279.61)<.05);assert.ok(Math.abs(c.asc-24.27)<.05);
for(let i=0;i<6;i++)assert.ok(L.dist(c.cusps[i],c.cusps[i+6])>179.99999);
assert.equal(A.chart({utcMs:t,lat:51.4779,lon:0,hs:"whole"}).cusps[0],0);
assert.equal(new Date(A.localToUtcMs(2024,7,1,12,0,"Africa/Cairo")).toISOString(),"2024-07-01T09:00:00.000Z");
assert.throws(()=>A.localToUtcMs(2024,3,10,2,30,"America/New_York"),e=>e.code==="NONEXISTENT_LOCAL_TIME");
assert.throws(()=>A.localToUtcMs(2024,11,3,1,30,"America/New_York"),e=>e.code==="AMBIGUOUS_LOCAL_TIME");
assert.equal(A.localToUtcMs(2024,11,3,1,30,"America/New_York","later")-A.localToUtcMs(2024,11,3,1,30,"America/New_York","earlier"),3600000);
assert.equal(L.dist(359,1),2);assert.equal(L.aspects([{key:"sun",lon:359,speed:1},{key:"moon",lon:1,speed:0}],6)[0].phase,"مقبلة");
assert.equal(L.aspects([{key:"sun",lon:1,speed:1},{key:"moon",lon:359,speed:0}],6)[0].phase,"منفصلة");
assert.equal(L.ruler(7,"traditional"),"mars");assert.equal(L.ruler(7,"modern"),"pluto");assert.equal(L.dignity("sun",0),"شرف (Exaltation)");assert.equal(L.dignity("sun",6),"هبوط (Fall)");
assert.ok(L.chain("mars",[{key:"mars",sign:1},{key:"venus",sign:0}],"traditional").mutual);
const triple=[{key:"sun",lon:0,speed:1},{key:"moon",lon:120,speed:1},{key:"mars",lon:240,speed:1}];assert.ok(L.patterns(triple,L.aspects(triple,6)).some(p=>p.n==="مثلث كبير"));
if(fs.existsSync("assets/js/inline/page-06.js")){const s=fs.readFileSync("assets/js/inline/page-06.js","utf8"),a=s.indexOf("const Astro = (() => {"),b=s.indexOf("/* ============================== منطق الموقع",a);assert.ok(a>=0&&b>a);assert.equal(fs.readFileSync("astrology-lab/engine.generated.js","utf8"),"// Generated from assets/js/inline/page-06.js. Do not edit by hand.\n"+s.slice(a,b),"Engine snapshot needs regeneration");}
console.log("Passed: J2000 regression fixture (existing engine, not independent validation), cusps, timezone DST, aspects, rulers, dignities, patterns");
