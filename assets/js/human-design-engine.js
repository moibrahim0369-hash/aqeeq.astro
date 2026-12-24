/* AQEEQ ASTRO · Human Design calculation engine v1.0
 * Independent traditional chart calculation; not a medical or scientifically
 * validated personality test. No interpretation text or visual assets.
 * Dependency: the existing bundled Astronomy Engine (astronomy.min.js).
 * Public API: AqeeqHumanDesign.compute(birthUtcMs, {nodeMode:'true'|'mean'}).
 * Use Astro.localToUtcMs(y,m,d,h,m,tz,'reject') before calling; do not guess birth time.
 * Tropical apparent geocentric ecliptic of date. True (osculating) node default.
 */
(function(root, factory){
  'use strict';
  var A = typeof Astronomy !== 'undefined' ? Astronomy :
      (typeof module === 'object' && module.exports ? require('../../astronomy.min.js') : null);
  var api = factory(A);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AqeeqHumanDesign = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(A){
  'use strict';
  var VERSION = 'hd-tropical-apparent-v2';
  var DAY = 86400000, START = 302, GATE_WIDTH = 360/64, LINE_WIDTH = GATE_WIDTH/6, DESIGN_ARC = 88;
  // Same established Rave Wheel used by the Gene Keys calculation in this repository.
  var WHEEL = Object.freeze([41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60]);
  var BODIES = Object.freeze(['Sun','Earth','Moon','NorthNode','SouthNode','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
  var CENTERS = Object.freeze(['head','ajna','throat','g','heart','spleen','solarPlexus','sacral','root']);
  var MOTORS = Object.freeze(['heart','solarPlexus','sacral','root']);
  var CENTER_GATES = Object.freeze({
    head: Object.freeze([64,61,63]),
    ajna: Object.freeze([47,24,4,17,43,11]),
    throat: Object.freeze([62,23,56,16,20,31,8,33,35,12,45]),
    g: Object.freeze([7,1,13,10,25,15,2,46]),
    heart: Object.freeze([21,26,51,40]),
    spleen: Object.freeze([48,57,44,50,32,28,18]),
    solarPlexus: Object.freeze([36,22,37,6,49,55,30]),
    sacral: Object.freeze([5,14,29,34,27,59,42,3,9]),
    root: Object.freeze([53,60,52,54,38,58,19,39,41])
  });
  var CENTER_BY_GATE = {};
  CENTERS.forEach(function(c){CENTER_GATES[c].forEach(function(g){
    if (CENTER_BY_GATE[g]) throw new Error('Duplicate Human Design gate');
    CENTER_BY_GATE[g] = c;
  });});
  Object.freeze(CENTER_BY_GATE);
  // Unordered authentic connection pairs; numeric order provides stable channel IDs.
  var CHANNEL_PAIRS = Object.freeze([
    [1,8],[2,14],[3,60],[4,63],[5,15],[6,59],[7,31],[9,52],[10,20],[10,34],
    [10,57],[11,56],[12,22],[13,33],[16,48],[17,62],[18,58],[19,49],[20,34],
    [20,57],[21,45],[23,43],[24,61],[25,51],[26,44],[27,50],[28,38],[29,46],
    [30,41],[32,54],[34,57],[35,36],[37,40],[39,55],[42,53],[47,64]
  ].map(Object.freeze));
  // Traditional individual, collective and tribal groups and their subcircuits.
  var CIRCUITS=Object.freeze({
    knowing:['1-8','2-14','3-60','12-22','20-57','23-43','24-61','28-38','39-55'],
    centering:['10-34','25-51'],
    integration:['10-20','10-57','20-34','34-57'],
    logic:['4-63','5-15','7-31','9-52','16-48','17-62','18-58'],
    sensing:['11-56','13-33','29-46','30-41','35-36','42-53','47-64'],
    ego:['19-49','21-45','26-44','32-54','37-40'],
    defense:['6-59','27-50']
  });
  var CIRCUIT_GROUP={knowing:'individual',centering:'individual',integration:'individual',
    logic:'collective',sensing:'collective',ego:'tribal',defense:'tribal'};
  var CIRCUIT_BY_CHANNEL={};
  Object.keys(CIRCUITS).forEach(function(k){CIRCUITS[k].forEach(function(id){
    if(CIRCUIT_BY_CHANNEL[id])throw new Error('Duplicate circuit channel');
    CIRCUIT_BY_CHANNEL[id]=k;
  });Object.freeze(CIRCUITS[k]);});
  Object.freeze(CIRCUIT_BY_CHANNEL);
  var CHANNELS = Object.freeze(CHANNEL_PAIRS.map(function(pair){
    return Object.freeze({id:pair.join('-'),circuit:CIRCUIT_BY_CHANNEL[pair.join('-')],group:CIRCUIT_GROUP[CIRCUIT_BY_CHANNEL[pair.join('-')]],gates:pair,centers:Object.freeze(pair.map(function(g){return CENTER_BY_GATE[g];}))});
  }));
  var STRATEGY = Object.freeze({
    generator:'wait-to-respond',
    'manifesting-generator':'wait-to-respond',
    projector:'wait-for-invitation',
    manifestor:'inform-before-acting',
    reflector:'wait-lunar-cycle'
  });
  var SIGNATURE = Object.freeze({
    generator:'satisfaction','manifesting-generator':'satisfaction',projector:'success',manifestor:'peace',reflector:'surprise'
  });
  var NOT_SELF = Object.freeze({
    generator:'frustration','manifesting-generator':'frustration',projector:'bitterness',manifestor:'anger',reflector:'disappointment'
  });
  function norm(lon){
    var x = lon % 360;
    return x < 0 ? x + 360 : x;
  }
  function signedDiff(a,b){
    var d = norm(a-b);
    return d > 180 ? d-360 : d;
  }
  function validInstant(ms){
    // Site input supports 1900..2100; extra computational margin supports UTC
    // offsets and independent research without rejecting local year boundaries.
    if (!Number.isFinite(ms) || ms < Date.UTC(1800,0,1) || ms >= Date.UTC(2201,0,1))
      throw new RangeError('Human Design requires a valid, exact birth UTC millisecond timestamp (1800–2200).');
  }
  function requireAstronomy(){
    if (!A || typeof A.GeoVector !== 'function' || typeof A.GeoMoonState !== 'function' || typeof A.SunPosition !== 'function')
      throw new Error('Astronomy Engine is required for Human Design calculations.');
  }
  function gateLine(lon){
    if (!Number.isFinite(lon)) throw new RangeError('Finite ecliptic longitude required.');
    var lng=norm(lon), off=norm(lng-START), pos=Math.floor(off/GATE_WIDTH),
        within=off-pos*GATE_WIDTH, lineIndex=Math.floor(within/LINE_WIDTH),
        withinLine=within-lineIndex*LINE_WIDTH;
    var line=Math.min(6,lineIndex+1);
    return {gate:WHEEL[pos],line:line,lon:lng,position:pos,degreesInGate:within,
      degreesToGateBoundary:Math.min(within,GATE_WIDTH-within),
      degreesToLineBoundary:Math.min(withinLine,LINE_WIDTH-withinLine)};
  }
  // A gate contains 6 lines, each line 6 colors, each color 6 tones,
  // each tone 5 bases. A base is 1/192 degree (18.75 arcseconds).
  function substructure(lon){
    var g=gateLine(lon), off=norm(lon-START),
        unit=Math.floor(off*192+1e-9)%69120, fraction=off*192-Math.floor(off*192);
    function edge(n){var t=(off*192)%n; return Math.min(t,n-t)/192;}
    return Object.assign(g,{
      color:Math.floor(unit/30)%6+1,tone:Math.floor(unit/5)%6+1,base:unit%5+1,
      degreesToColorBoundary:edge(30),degreesToToneBoundary:edge(5),
      degreesToBaseBoundary:Math.min(fraction,1-fraction)/192,
      // Geometric sensitivity heuristic, not an ephemeris accuracy guarantee.
      precision: 'base-approximate',
      nearColorBoundary:edge(30)*3600<15,nearToneBoundary:edge(5)*3600<15
    });
  }
  var VARIABLE_FAMILIES=Object.freeze({
    determination:Object.freeze(['Appetite','Taste','Thirst','Touch','Sound','Light']),
    environment:Object.freeze(['Caves','Markets','Kitchens','Mountains','Valleys','Shores']),
    perspective:Object.freeze(['Survival','Possibility','Power','Wanting','Probability','Personal']),
    motivation:Object.freeze(['Fear','Hope','Desire','Need','Guilt','Innocence'])
  });
  function variableSet(p,d){
    function arrow(kind,a){
      return {kind:kind,side:a.side,body:a.body,color:a.color,tone:a.tone,
        orientation:a.tone<=3?'left':'right',family:VARIABLE_FAMILIES[kind][a.color-1],
        nearBoundary:a.nearColorBoundary||a.nearToneBoundary};
    }
    var a=arrow('determination',d[0]),b=arrow('environment',d[3]),
        c=arrow('motivation',p[0]),v=arrow('perspective',p[3]);
    function ab(x){return x.orientation==='left'?'L':'R';}
    return {code:'P'+ab(c)+ab(v)+' D'+ab(a)+ab(b),determination:a,
      environment:b,motivation:c,perspective:v};
  }
  function meanNodeAt(t) {
    // Meeus/IAU conventional polynomial in TT Julian centuries from J2000.
    var T=t.tt/36525, T2=T*T;
    return norm(125.0445479-1934.1362891*T+0.0020754*T2+T2*T/467441-T2*T2/60616000);
  }
  function trueNodeAt(t){
    // Same osculating lunar node algorithm as Aqeeq's Western engine:
    // h=r×v; ascending vector = z×h. Rotate geocentric state to true ecliptic
    // and equinox of date; atan2(hx,-hy) gives its longitude.
    var state=A.RotateState(A.Rotation_EQJ_ECT(t),A.GeoMoonState(t)),
        hx=state.y*state.vz-state.z*state.vy,
        hy=state.z*state.vx-state.x*state.vz;
    return norm(Math.atan2(hx,-hy)*180/Math.PI);
  }
  function getNodeMode(options){
    var mode=options && options.nodeMode !== undefined ? options.nodeMode : 'true';
    if (mode!=='true' && mode!=='mean') throw new RangeError('nodeMode must be true or mean.');
    return mode;
  }
  function sunAt(ms){
    return norm(A.SunPosition(A.MakeTime(new Date(ms))).elon);
  }
  function longitudeAt(body,ms,nodeMode){
    var t=A.MakeTime(new Date(ms));
    if (body==='Sun') return norm(A.SunPosition(t).elon);
    if (body==='Earth') return norm(A.SunPosition(t).elon+180);
    if (body==='NorthNode' || body==='SouthNode'){
      var node=nodeMode==='mean'?meanNodeAt(t):trueNodeAt(t);
      return norm(node+(body==='SouthNode'?180:0));
    }
    return norm(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t),A.GeoVector(body,t,true))).lon);
  }
  function lonOf(body,ms,options){
    requireAstronomy(); validInstant(ms);
    if (BODIES.indexOf(body)<0) throw new RangeError('Unknown Human Design body.');
    return longitudeAt(body,ms,getNodeMode(options));
  }
  function designMs(birthMs){
    requireAstronomy(); validInstant(birthMs);
    var target=norm(sunAt(birthMs)-DESIGN_ARC);
    // Solar movement is monotonic here; 80..100 days brackets the 88° arc
    // throughout the supported date range, including across 0° Aries.
    var lo=birthMs-100*DAY, hi=birthMs-80*DAY;
    if (!(signedDiff(sunAt(lo),target)<0 && signedDiff(sunAt(hi),target)>0))
      throw new Error('Could not bracket the 88° solar design moment.');
    for(var i=0;i<55 && hi-lo>1;i++){
      var mid=(lo+hi)/2;
      if(signedDiff(sunAt(mid),target)<0)lo=mid; else hi=mid;
    }
    return Math.round((lo+hi)/2);
  }
  function gateSet(values){
    if(!Array.isArray(values)) throw new TypeError('Expected a gate number array.');
    var out=new Set();
    values.forEach(function(v){
      if(!Number.isInteger(v)||v<1||v>64) throw new RangeError('Gate must be an integer 1–64.');
      out.add(v);
    });
    return out;
  }
  function buildGraph(personalityGates, designGates){
    var P=gateSet(personalityGates), D=gateSet(designGates), gates=[], adj={}, groups=[];
    CENTERS.forEach(function(c){adj[c]=new Set();});
    for(var num=1;num<=64;num++){
      var p=P.has(num), d=D.has(num);
      gates.push({gate:num,center:CENTER_BY_GATE[num],personality:p,design:d,active:p||d,
        source:p&&d?'both':p?'personality':d?'design':'none',defined:false});
    }
    var channels=CHANNELS.map(function(c){
      var a=gates[c.gates[0]-1], b=gates[c.gates[1]-1], on=a.active&&b.active;
      if(on){
        adj[c.centers[0]].add(c.centers[1]); adj[c.centers[1]].add(c.centers[0]);
        a.defined=true; b.defined=true;
      }
      return {id:c.id,circuit:c.circuit,group:c.group,gates:c.gates.slice(),centers:c.centers.slice(),defined:on,
        sources:[a.source,b.source]};
    });
    var found=new Set();
    CENTERS.forEach(function(c){
      if(!adj[c].size||found.has(c))return;
      var group=[], stack=[c];found.add(c);
      while(stack.length){
        var cur=stack.pop();group.push(cur);
        adj[cur].forEach(function(n){if(!found.has(n)){found.add(n);stack.push(n);}});
      }
      groups.push(CENTERS.filter(function(x){return group.indexOf(x)>=0;}));
    });
    var centers=CENTERS.map(function(c){
      var active=CENTER_GATES[c].filter(function(g){return gates[g-1].active;});
      return {id:c,gates:CENTER_GATES[c].slice(),defined:adj[c].size>0,
        activeGates:active,completelyOpen:active.length===0};
    });
    var def=function(c){return adj[c].size>0;};
    var throatGroup=groups.find(function(g){return g.indexOf('throat')>=0;})||[];
    var motorToThroat=MOTORS.some(function(c){return throatGroup.indexOf(c)>=0;});
    var type=!groups.length?'reflector':def('sacral')
      ?(motorToThroat?'manifesting-generator':'generator')
      :(motorToThroat?'manifestor':'projector');
    // Traditional hierarchical authority, with Ego distinguished by type.
    var authority=def('solarPlexus')?'emotional':def('sacral')?'sacral':def('spleen')?'splenic':
      def('heart')?(type==='manifestor'?'ego-manifested':'ego-projected'):
      def('g')?'self-projected':type==='reflector'?'lunar':'mental';
    return {
      type:type,strategy:STRATEGY[type],authority:authority,
      hasInnerAuthority:authority!=='mental'&&authority!=='lunar',
      signature:SIGNATURE[type],notSelf:NOT_SELF[type],
      definition:['none','single','split','triple-split','quadruple-split'][groups.length],
      definitionGroups:groups,motorToThroat:motorToThroat,
      centers:centers,gates:gates,channels:channels,
      activeGates:gates.filter(function(g){return g.active;}).map(function(g){return g.gate;}),
      definedCenters:centers.filter(function(c){return c.defined;}).map(function(c){return c.id;}),
      undefinedCenters:centers.filter(function(c){return !c.defined;}).map(function(c){return c.id;}),
      definedChannels:channels.filter(function(c){return c.defined;}).map(function(c){return c.id;}),
      circuits:Object.keys(CIRCUITS).map(function(key){return {id:key,group:CIRCUIT_GROUP[key],channels:channels.filter(function(c){return c.defined&&c.circuit===key;}).map(function(c){return c.id;})};}),
      hangingGates:gates.filter(function(g){return g.active&&!g.defined;}).map(function(g){return g.gate;})
    };
  }
  function activationSet(ms,nodeMode,side){
    return BODIES.map(function(body){
      var g=substructure(longitudeAt(body,ms,nodeMode));
      g.body=body;g.side=side;g.center=CENTER_BY_GATE[g.gate];
      return g;
    });
  }
  function compute(birthMs,options){
    requireAstronomy(); validInstant(birthMs);
    var nodeMode=getNodeMode(options), dMs=designMs(birthMs),
        p=activationSet(birthMs,nodeMode,'personality'), d=activationSet(dMs,nodeMode,'design');
    var g=buildGraph(p.map(function(x){return x.gate;}),d.map(function(x){return x.gate;}));
    var profile=p[0].line+'/'+d[0].line;
    var angle=profile==='4/1'?'juxtaposition':p[0].line>=5?'left-angle':'right-angle';
    return Object.assign({version:VERSION,birthMs:birthMs,designMs:dMs,nodeMode:nodeMode,
      zodiac:'tropical',frame:'apparent-geocentric-ecliptic-of-date',designArc:DESIGN_ARC,
      personality:p,design:d,variables:variableSet(p,d),profile:profile,profileLines:[p[0].line,d[0].line],
      incarnationCross:{personality:[p[0].gate,p[1].gate],design:[d[0].gate,d[1].gate],angle:angle},
      // This is a geometric edge flag, not a quantified time or ephemeris error.
      boundaryActivations:p.concat(d).filter(function(x){return x.degreesToLineBoundary<0.02;})
        .map(function(x){return {side:x.side,body:x.body,degreesToLineBoundary:x.degreesToLineBoundary};})
    },g);
  }
  return Object.freeze({VERSION:VERSION,WHEEL:WHEEL,BODIES:BODIES,CENTERS:CENTERS,
    CENTER_GATES:CENTER_GATES,CENTER_BY_GATE:CENTER_BY_GATE,CHANNELS:CHANNELS,MOTORS:MOTORS,CIRCUITS:CIRCUITS,
    gateLine:gateLine,substructure:substructure,lonOf:lonOf,designMs:designMs,buildGraph:buildGraph,compute:compute});
});
