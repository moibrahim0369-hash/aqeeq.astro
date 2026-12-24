/* AQEEQ ASTRO · Original Human Design preview renderer (unpublished)
 * Requires a computed AqeeqHumanDesign result. Original visual geometry.
 * No copied artwork, no calculation, DOM event handling, or network requests.
 * Render chart data, not fabricated sample placements.
 */
(function(root,factory){
  'use strict';
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AqeeqHumanDesignSVG=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  var COL={border:'#d4bc92',gold:'#a3804f',dark:'#352829',burgundy:'#66243e',
    muted:'#74675d',design:'#a7434b',personality:'#312629',inactive:'#ffffff',line:'#bbaa8d'};
  var SHAPES={
    head:{kind:'polygon',coords:'500,179 444,245 556,245',label:'الرأس',lx:500,ly:219,tint:'#efdb9e'},
    ajna:{kind:'polygon',coords:'435,274 565,274 500,356',label:'الأجنا',lx:500,ly:310,tint:'#c3d8c6'},
    throat:{kind:'rect',x:423,y:390,w:154,h:113,rx:11,label:'الحلق',lx:500,ly:453,tint:'#ddc79d'},
    g:{kind:'polygon',coords:'500,542 606,615 500,688 394,615',label:'الهوية',lx:500,ly:616,tint:'#ecd29a'},
    heart:{kind:'polygon',coords:'646,527 731,583 646,628',label:'الإرادة',lx:682,ly:519,tint:'#dfaaa6'},
    spleen:{kind:'polygon',coords:'204,712 364,793 204,868',label:'الطحال',lx:243,ly:791,tint:'#ddcba1'},
    solarPlexus:{kind:'polygon',coords:'796,712 636,793 796,868',label:'الضفيرة الشمسية',lx:754,ly:810,tint:'#dfc3a1'},
    sacral:{kind:'rect',x:431,y:729,w:138,h:120,rx:11,label:'العجزي',lx:500,ly:800,tint:'#dfaaa6'},
    root:{kind:'rect',x:431,y:907,w:138,h:118,rx:11,label:'الجذر',lx:500,ly:974,tint:'#dcc29b'}
  };
  // A custom arrangement of the traditional center topology. Each original
  // numbered gate appears once, anchored to its own center. Shared gates
  // (10,20,34,57) are distinct single points with multiple incident channels.
  var P={
    64:[462,236],61:[500,236],63:[538,236],
    47:[462,284],24:[500,284],4:[538,284],17:[465,312],43:[500,342],11:[535,312],
    62:[462,399],23:[500,399],56:[538,399],16:[431,425],20:[431,466],
    31:[462,493],8:[500,493],33:[538,493],35:[569,417],12:[569,451],45:[569,485],
    7:[463,573],1:[500,558],13:[537,573],10:[406,615],25:[594,615],
    15:[463,657],2:[500,673],46:[537,657],
    21:[655,548],51:[655,575],26:[655,611],40:[705,583],
    48:[216,734],57:[268,758],44:[348,793],50:[292,819],32:[265,836],28:[231,848],18:[216,815],
    36:[784,734],22:[732,758],37:[770,778],6:[652,793],
    49:[708,819],55:[739,835],30:[783,846],
    5:[459,739],14:[500,739],29:[541,739],34:[440,769],27:[440,813],59:[560,800],
    42:[459,839],3:[500,839],9:[541,839],
    53:[459,917],60:[500,917],52:[541,917],
    54:[440,949],38:[440,978],58:[440,1007],
    19:[560,949],39:[560,978],41:[560,1007]
  };
  // Route waypoints keyed by sorted gate-pair ID. Long lateral routes are
  // explicitly shaped to keep the traditional centers legible. Short routes
  // connect directly. No line is inferred from geometric proximity.
  var BENDS={
    '10-20':[[410,524]],
    '10-34':[[402,683],[420,725]],
    '10-57':[[346,664]],
    '12-22':[[631,493],[747,549],[748,647],[737,702]],
    '16-48':[[334,465],[240,548],[219,651]],
    '20-34':[[386,520],[378,636],[393,702]],
    '20-57':[[350,517],[295,612]],
    '25-51':[[624,592]],
    '26-44':[[612,671],[533,704],[447,704],[384,724]],
    '35-36':[[699,443],[781,505],[787,632]],
    '37-40':[[777,689]],
    '18-58':[[219,899],[300,966],[378,997]],
    '28-38':[[286,911],[358,961]],
    '32-54':[[336,887]],
    '19-49':[[621,914]],
    '39-55':[[627,955],[691,919]],
    '30-41':[[780,904],[704,977],[624,1000]]
  };
  var BODY_NAMES={Sun:'الشمس',Earth:'الأرض',Moon:'القمر',NorthNode:'العقدة الشمالية',SouthNode:'العقدة الجنوبية',
    Mercury:'عطارد',Venus:'الزهرة',Mars:'المريخ',Jupiter:'المشتري',Saturn:'زحل',Uranus:'أورانوس',Neptune:'نبتون',Pluto:'بلوتو'};
  var BODY_ABBR={NorthNode:'العقدة الشّمالية',SouthNode:'العقدة الجنوبية'};
  var BODY_GLYPHS={Sun:'☉',Earth:'⊕',Moon:'☽',NorthNode:'☊',SouthNode:'☋',Mercury:'☿',
    Venus:'♀',Mars:'♂',Jupiter:'♃',Saturn:'♄',Uranus:'♅',Neptune:'♆',Pluto:'♇'};
  var TYPES={generator:'المولّد','manifesting-generator':'المولّد المُجسِّد',manifestor:'المُجسِّد',projector:'المُوجِّه',reflector:'العاكس'};
  var AUTHORITIES={emotional:'عاطفية',sacral:'عجزية',splenic:'حدسية','ego-manifested':'الإرادة المُجسِّدة','ego-projected':'الإرادة المُوجِّهة','self-projected':'الهوية الذاتية',mental:'ذهنية (خارجية)',lunar:'قمرية (خارجية)'};
  var DEFINITIONS={none:'بلا تعريف',single:'مترابط',split:'منقسم إلى جزأين','triple-split':'منقسم إلى ثلاثة','quadruple-split':'منقسم إلى أربعة'};
  var STRATEGIES={'wait-to-respond':'انتظر ثم استجب','wait-for-invitation':'انتظر الدعوة','inform-before-acting':'أخبر قبل أن تبدأ','wait-lunar-cycle':'انتظر دورة قمرية'};
  var SIDE={personality:'شخصية',design:'تصميم',both:'الجانبان',none:'غير مفعّلة'};
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function num(n){return Math.round(n*100)/100;}
  function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
  function path(points){return points.map(function(p,i){return (i?'L':'M')+num(p[0])+','+num(p[1]);}).join(' ');}
  function centerShape(c){
    var f=SHAPES[c.id];
    if(!f)throw Error('Missing Human Design center '+c.id);
    var common=' fill="'+(c.defined?f.tint:'#ffffff')+'" stroke="'+(c.defined?'#a17e47':'#b9a68a')+'" stroke-width="'+(c.defined?1.8:1.3)+'"';
    return f.kind==='rect'?'<rect x="'+f.x+'" y="'+f.y+'" width="'+f.w+'" height="'+f.h+'" rx="'+f.rx+'"'+common+'/>':
      '<polygon points="'+f.coords+'" stroke-linejoin="round"'+common+'/>';
  }
  // Divides each routed polyline at exactly half its total visible geometric
  // length, rather than coloring an entire channel for a single active gate.
  function splitRoute(points){
    var total=0,lengths=[];
    for(var i=1;i<points.length;i++){var n=distance(points[i-1],points[i]);lengths.push(n);total+=n;}
    var acc=0,target=total/2;
    for(var j=0;j<lengths.length;j++){
      if(acc+lengths[j]>=target){
        var a=points[j],b=points[j+1],ratio=(target-acc)/lengths[j],
            mid=[a[0]+(b[0]-a[0])*ratio,a[1]+(b[1]-a[1])*ratio];
        return [points.slice(0,j+1).concat([mid]),[mid].concat(points.slice(j+1))];
      }
      acc+=lengths[j];
    }
    throw Error('Invalid channel route.');
  }
  function routes(chart){
    if(!chart||!Array.isArray(chart.channels)||chart.channels.length!==36)throw Error('Full chart required.');
    return chart.channels.map(function(c){
      var first=P[c.gates[0]],last=P[c.gates[1]], middle=BENDS[c.id]||[];
      if(!first||!last)throw Error('Missing gate location: '+c.id);
      var points=[first].concat(middle,[last]),halves=splitRoute(points);
      return {id:c.id,gates:c.gates,defined:c.defined,sources:c.sources,points:points,first:halves[0],second:halves[1]};
    });
  }
  function t(x,y,value,size,weight,color,extra){
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" '+(extra||'')+'>'+esc(value)+'</text>';
  }
  function defs(prefix){
    return '<defs><linearGradient id="'+prefix+'-paper" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>'+
      '<pattern id="'+prefix+'-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#bb9250" stroke-width=".75" opacity=".37"/></pattern>'+
      '<pattern id="'+prefix+'-both" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="'+COL.personality+'"/><rect width="3.5" height="7" fill="'+COL.design+'"/></pattern></defs>';
  }
  function color(source,prefix){
    return source==='both'?'url(#'+prefix+'-both)':source==='design'?COL.design:source==='personality'?COL.personality:COL.inactive;
  }
  function graphMarkup(chart,prefix){
    if(chart.gates.length!==64||chart.centers.length!==9)throw Error('Full chart required.');
    var svg='<g aria-hidden="true"><path d="M500 179 C389 181 357 271 356 376 C283 424 217 492 205 586 C183 733 245 930 388 1017 M500 179 C611 181 643 271 644 376 C717 424 783 492 795 586 C817 733 755 930 612 1017" fill="none" stroke="#d6c29b" stroke-width="1.2" opacity=".25"/>'+
      '<path d="M500 171V1031M199 615H801" fill="none" stroke="#c9ac78" stroke-dasharray="3 8" opacity=".3"/></g>';
    // Draw neutral routes first so active half-colors always sit above them.
    var all=routes(chart);
    all.forEach(function(c){
      var d=path(c.points);
      svg+='<g aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
        '<path d="'+d+'" stroke="#b9a98d" stroke-width="9.2"/><path d="'+d+'" stroke="#ffffff" stroke-width="6.5"/></g>';
    });
    all.forEach(function(c){
      var label='قناة '+c.id+' · '+(c.defined?'محدَّدة':'غير محدَّدة');
      svg+='<g data-hd-channel="'+c.id+'" data-defined="'+String(c.defined)+'" role="img" aria-label="'+esc(label)+'"><title>'+esc(label)+'</title><path d="'+path(c.points)+'" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke"/>';
      [c.first,c.second].forEach(function(halves,i){
        if(c.sources[i]!=='none')
          svg+='<path data-hd-channel-half="'+c.gates[i]+'" data-source="'+c.sources[i]+'" d="'+path(halves)+'" fill="none" stroke="'+color(c.sources[i],prefix)+'" stroke-width="6.4" stroke-linejoin="round" stroke-linecap="butt"/>';
      });
      svg+='</g>';
    });
    chart.centers.forEach(function(c){
      var f=SHAPES[c.id], label=f.label+' · '+(c.defined?'محدَّد':'غير محدَّد');
      svg+='<g data-hd-center="'+c.id+'" data-defined="'+String(c.defined)+'" role="img" aria-label="'+esc(label)+'"><title>'+esc(label)+'</title>'+centerShape(c)+
        t(f.lx,f.ly,f.label,c.id==='solarPlexus'?11.8:13,750,COL.burgundy,'direction="rtl"')+'</g>';
    });
    chart.gates.forEach(function(g){
      var q=P[g.gate];
      if(!q)throw Error('Missing gate '+g.gate);
      var label='بوابة '+g.gate+' · '+SIDE[g.source]+' · '+(g.defined?'اتصال مكتمل':g.active?'تفعيل غير مكتمل':'غير مفعّلة');
      svg+='<g data-hd-gate="'+g.gate+'" data-source="'+g.source+'" role="img" aria-label="'+esc(label)+'"><title>'+esc(label)+'</title>'+
        '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="10.7" fill="'+color(g.source,prefix)+'" stroke="'+(g.active?'#fdf9f2':'#c6b69c')+'" stroke-width="'+(g.active?1.3:1)+'"/>'+
        t(q[0],q[1]+4.2,g.gate,11.5,g.active?700:550,g.active?'#fffdf8':'#432f2c','font-family="Cairo, Arial, sans-serif" direction="ltr"')+'</g>';
    });
    // Conventional Variable placement: Design on visual left, Personality
    // on visual right; Sun-derived arrows above Node-derived arrows.
    if(chart.variables){
      var positions=[['determination',333,219,'الاستيعاب',COL.design],
        ['environment',333,304,'البيئة',COL.design],
        ['motivation',667,219,'الدافع',COL.personality],
        ['perspective',667,304,'المنظور',COL.personality]];
      positions.forEach(function(p){
        var a=chart.variables[p[0]],x=p[1],y=p[2],dir=a.orientation==='left'?-1:1,
            end=x+dir*21,tip=end-dir*8,label=p[3]+' · '+a.color+'/'+a.tone+' · '+(dir<0?'يسار':'يمين');
        svg+='<g data-hd-variable="'+p[0]+'" data-direction="'+a.orientation+'" role="img" aria-label="'+esc(label)+'"><title>'+esc(label)+'</title>'+
          '<rect x="'+(x-40)+'" y="'+(y-27)+'" width="80" height="63" rx="10" fill="#fff" stroke="#e5d2ac" stroke-width=".8"/>'+
          t(x,y-11,p[3],10.5,650,COL.muted,'direction="rtl"')+
          '<path d="M'+(x-dir*20)+','+y+'H'+end+' M'+tip+','+(y-8)+'L'+end+','+y+'L'+tip+','+(y+8)+'" fill="none" stroke="'+p[4]+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
          t(x,y+23,a.color+' · '+a.tone,11.5,700,p[4],'direction="ltr"')+'</g>';
      });
    }
    return svg;
  }
  function panel(chart,side,x,prefix){
    var items=chart[side],isDesign=side==='design',ink=isDesign?COL.design:COL.personality,panelY=257;
    var head=isDesign?'التصميم':'الشخصية',sub=isDesign?'قبل الميلاد بـ88° شمسيًا':'لحظة الميلاد';
    var out='<g data-hd-activations="'+side+'" role="group" aria-label="'+esc(head)+'">'+
      '<rect x="'+x+'" y="'+panelY+'" width="162" height="596" rx="16" fill="#ffffff" stroke="'+COL.border+'"/>'+
      '<rect x="'+(x+7)+'" y="'+(panelY+7)+'" width="148" height="66" rx="11" fill="'+(isDesign?'#f8e9e7':'#f0eae3')+'"/>'+
      t(x+81,panelY+34,head,20,800,ink,'direction="rtl"')+
      t(x+81,panelY+54,sub,10.9,500,COL.muted,'direction="rtl"');
    items.forEach(function(a,i){
      var y=panelY+87+i*38,txt=a.gate+'.'+a.line,name=BODY_NAMES[a.body]||a.body,glyph=BODY_GLYPHS[a.body]||'';
      out+='<g data-hd-activation="'+side+':'+a.body+'" data-value="'+txt+'"><title>'+esc(name+' '+txt)+'</title>'+
        '<rect x="'+(x+9)+'" y="'+y+'" width="44" height="24" rx="6" fill="'+(isDesign?'#faeeec':'#f2ede6')+'"/>'+
        t(x+31,y+17,txt,14,700,ink,'direction="ltr" font-family="Cairo, Arial, sans-serif"')+
        t(x+66,y+17,glyph,15,550,ink,'font-family="DejaVu Sans, Arial, sans-serif"')+
        '<text x="'+(x+151)+'" y="'+(y+17)+'" text-anchor="start" direction="rtl" font-size="'+(BODY_ABBR[a.body]?10.1:13.2)+'" font-weight="600" fill="'+COL.dark+'">'+esc(BODY_ABBR[a.body]||name)+'</text>'+
        (i===12?'':'<path d="M'+(x+12)+','+(y+32)+'H'+(x+150)+'" stroke="#e9ddc9" stroke-width=".7"/>')+'</g>';
    });
    return out+'</g>';
  }
  function facts(chart){
    var f=[['النوع',TYPES[chart.type]||chart.type],['السلطة',AUTHORITIES[chart.authority]||chart.authority],
      ['البروفايل',chart.profile],['التعريف',DEFINITIONS[chart.definition]||chart.definition]];
    var s='';
    f.forEach(function(x,i){
      var xx=25+i*242.5;
      s+='<rect x="'+xx+'" y="94" width="222.5" height="67" rx="12" fill="#ffffff" stroke="'+COL.border+'"/>'+
        t(xx+111.25,117,x[0],13,550,COL.muted,'direction="rtl"')+
        t(xx+111.25,145,x[1],x[1].length>16?17.5:21,750,COL.burgundy,'direction="rtl"');
    });
    return s;
  }
  function legend(prefix,chart){
    var cells=[['personality','الشخصية'],['design','التصميم'],['both','الجانبان'],['none','غير مفعّلة']];
    var s='<g data-hd-legend="true">';
    cells.forEach(function(x,i){
      var xx=207+i*147;
      s+='<rect x="'+xx+'" y="1062" width="23" height="10" rx="3" fill="'+color(x[0],prefix)+'" stroke="#b8a589" stroke-width=".7"/>'+
        t(xx+78,1072,x[1],14,600,COL.dark,'direction="rtl"');
    });
    s+=t(500,1099,'الاستراتيجية: '+(STRATEGIES[chart.strategy]||chart.strategy),16,700,COL.burgundy,'direction="rtl"')+
      t(500,1122,'المراكز المحدَّدة '+chart.definedCenters.length+' / 9 · القنوات المكتملة '+chart.definedChannels.length+' / 36 · البوابات المفعَّلة '+chart.activeGates.length+' / 64',12.5,500,COL.muted,'direction="rtl"')+
      t(500,1148,'AQEEQ ASTRO',13,650,COL.gold,'font-family="Arial, sans-serif" letter-spacing="3" direction="ltr"');
    return s+'</g>';
  }
  function render(chart,options){
    options=options||{};var prefix=String(options.idPrefix||'aqhd').replace(/[^a-zA-Z0-9_-]/g,'');
    if(!prefix)prefix='aqhd';
    if(options.graphOnly){
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="190 166 620 870" role="img" aria-label="مخطط مراكز التصميم البشري وقنواته" font-family="Cairo, Noto Sans Arabic, sans-serif">'+defs(prefix)+
        '<rect x="190" y="166" width="620" height="870" rx="18" fill="url(#'+prefix+'-paper)" stroke="'+COL.border+'"/><rect x="194" y="170" width="612" height="862" rx="16" fill="url(#'+prefix+'-grid)"/>'+
        graphMarkup(chart,prefix)+'</svg>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1163" width="1000" height="1163" role="img" aria-label="خريطة التصميم البشري" font-family="Cairo, Noto Sans Arabic, sans-serif">'+defs(prefix)+
      '<rect x="5" y="5" width="990" height="1153" rx="25" fill="url(#'+prefix+'-paper)" stroke="'+COL.border+'" stroke-width="1.35"/>'+
      '<rect x="16" y="16" width="968" height="1131" rx="19" fill="none" stroke="#e6d9c3" stroke-width=".8"/><rect x="190" y="169" width="620" height="870" rx="18" fill="url(#'+prefix+'-grid)"/>'+
      t(500,51,'خريطة التصميم البشري',34,800,COL.burgundy,'direction="rtl"')+
      t(500,77,options.demo?'HUMAN DESIGN · معاينة بحساب تجريبي':'HUMAN DESIGN',13,550,COL.gold,'letter-spacing="1.5"')+
      facts(chart)+panel(chart,'design',24,prefix)+panel(chart,'personality',814,prefix)+graphMarkup(chart,prefix)+legend(prefix,chart)+'</svg>';
  }
  return Object.freeze({render:render,routes:routes,gatePoints:P,centerShapes:SHAPES});
});
