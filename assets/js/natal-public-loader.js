/* Owner-approved public Western natal readings (reviewed entries only).
 * Serve public static data before the legacy astro-content/auth fetch. No chart,
 * birthday, account, expert, or payment data is sent to the static endpoints.
 * Other content families and unfinished Western files retain their old route. */
(function(){
  'use strict';
  if(window.__aqNatalPublicLoader||!window.fetch)return;
  window.__aqNatalPublicLoader=true;
  var original=window.fetch.bind(window), pending=new Map(), manifest=null;
  var BASE='/assets/data/natal-public/';
  var PATH=/^\/(?:assets\/)?data\/interpretations\/([a-z_]+)\.json$/;
  function localBody(path){try{var u=new URL(String(path||''),document.baseURI);return u.origin===location.origin&&PATH.test(u.pathname)?u.pathname.match(PATH)[1]:null;}catch(e){return null;}}
  function readManifest(){
    if(!manifest)manifest=original(BASE+'manifest.json?v='+Date.now(),{credentials:'omit',cache:'no-store'}).then(function(r){if(!r.ok)throw Error('natal manifest');return r.json();}).then(function(m){if(!m||m.schema!==1||!m.bodies||typeof m.bodies!=='object')throw Error('natal manifest schema');return m;}).catch(function(){manifest=null;return null;});
    return manifest;
  }
  var ANGLE=/^(asc|dsc|mc|ic)$/;
  var SIGN=/^(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/;
  var ASPECT_BODIES=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','chiron'];
  var ASPECT_TYPE=/^(conjunction|sextile|square|trine|opposition)$/;
  function allowedAspect(body,id){
    var p=id.split('.');
    if(p.length!==5||p[0]!=='natal'||p[1]!=='aspect'||p[2]!==body||!ASPECT_TYPE.test(p[3]))return false;
    var a=ASPECT_BODIES.indexOf(p[2]),b=ASPECT_BODIES.indexOf(p[4]);
    if(a<0||b<=a)return false;
    // The reviewed inventory excludes these geometrically unavailable major aspects.
    if(p[2]==='sun'&&(p[4]==='mercury'||p[4]==='venus')&&p[3]!=='conjunction')return false;
    if(p[2]==='mercury'&&p[4]==='venus'&&/^(square|trine|opposition)$/.test(p[3]))return false;
    return true;
  }
  function allowedId(body,id){
    if(typeof id!=='string')return false;
    if(ANGLE.test(body)){
      var parts=id.split('.');
      return parts.length===4&&parts[0]==='natal'&&parts[1]==='angle'&&parts[2]===body&&SIGN.test(parts[3]);
    }
    if(id.indexOf('natal.aspect.')===0)return allowedAspect(body,id);
    return id.indexOf('natal.core.'+body+'.')===0||id.indexOf('natal.sign_only.'+body+'.')===0;
  }
  function lookup(body){
    if(pending.has(body))return pending.get(body);
    var p=readManifest().then(function(m){
      if(!m||!Object.hasOwn(m.bodies,body))return null;
      var spec=m.bodies[body];
      if(!spec||!Number.isInteger(spec.count)||spec.count<1||!/^[a-f0-9]{64}$/.test(spec.sha256))return null;
      return original(BASE+body+'.json?v='+spec.sha256.slice(0,20),{credentials:'omit'}).then(function(r){if(!r.ok)throw Error('natal public '+body);return r.json();}).then(function(rows){
        if(!Array.isArray(rows)||rows.length!==spec.count||rows.some(function(e){return !e||e.status!=='approved'||typeof e.text!=='string'||!e.text.trim()||!allowedId(body,e.id)||((ANGLE.test(body)||e.id.indexOf('natal.aspect.')===0)&&Object.keys(e).sort().join(',')!=='id,status,summary,text,title,version');}))throw Error('natal public integrity '+body);
        return rows;
      });
    }).catch(function(){pending.delete(body);return null;});
    pending.set(body,p);return p;
  }
  window.fetch=function(input,init){
    var method=(init&&init.method)||(input&&input.method)||'GET';
    var body=String(method).toUpperCase()==='GET'?localBody(typeof input==='string'?input:input&&input.url):null;
    if(!body)return original(input,init);
    return lookup(body).then(function(rows){return rows?new Response(JSON.stringify(rows),{status:200,headers:{'Content-Type':'application/json; charset=utf-8','X-Aqeeq-Natal-Source':'public-review'}}):original(input,init);});
  };
})();
