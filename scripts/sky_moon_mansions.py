"""Apply the native Sky-only lunar mansion expansion to the approved moon popup."""
from pathlib import Path
import hashlib
ROOT=Path(__file__).resolve().parents[1]
def patch_moon(part):
 def replace(a,b):
  nonlocal part
  assert part.count(a)==1,(a[:80],part.count(a))
  part=part.replace(a,b)
 anchor="  function moonDate(c) {"
 data=(ROOT/'assets/js/sky-moon-mansions-data.js').read_text()
 ui=(ROOT/'assets/js/sky-moon-mansions-ui.js').read_text()
 replace(anchor,data+'\n'+ui+'\n'+anchor)
 # Current snapshot uses the same existing chart calculation and time zone.
 replace("base=moment&&!moment.live ? moment.utcMs : Date.now(); off = 0; pick = null; tab = t || 'moon';", "base=moment&&Number.isFinite(moment.utcMs) ? moment.utcMs : Date.now(); off = 0; resetMnmPick(); lastMoonTab=null; tab = t || 'moon'; if(skyMoon)mnmStyles(); clearInterval(moonRefreshTimer); if(skyMoon)moonRefreshTimer=setInterval(function(){if(sheet&&!sheet.hidden&&moonFollowNow&&off===0){var old=calc(base);base=Date.now();var next=calc(base);if(old.ph!==next.ph||mnmState(old).index!==mnmState(next).index){resetMnmPick();render();}else softUpdate();}},60000);")
 replace("function close() { if (!sheet", "function close() { clearInterval(moonRefreshTimer); if (!sheet")
 replace("off = 0; return render(); }\n      var p", "off = 0; resetMnmPick(); return render(); }\n      var p")
 # Keep large photographic moon; art is drawn behind it on the same stage.
 replace("<div id=\"mn-moon\" class=\"mn-moon\" tabindex=\"0\" aria-label=\"اسحب أفقيًا أو استخدم مفاتيح الأسهم لتغيير اليوم\">", "' + mnmArt(mnmState(c).index,true) + '<div id=\"mn-moon\" class=\"mn-moon\" tabindex=\"0\" aria-label=\"اسحب أفقيًا أو استخدم مفاتيح الأسهم لتغيير اليوم\">")
 # Preserve original general reading, motion, exact events; add details after it.
 h='<div class="mn-date mnx-date"><button type="button" data-mn-step="-1" aria-label="اليوم السابق">السابق</button><span aria-live="polite">\' + moonDate(c) + \'</span><button type="button" data-mn-step="1" aria-label="اليوم التالي">التالي</button></div>'
 r='<input class="mn-range" id="mn-range" type="range" min="-45" max="45" step="1" value="\' + off + \'" aria-label="اختيار يوم رصد القمر"><p class="mnx-hint">اسحب القمر أفقيًا للتنقّل بين الأيام</p><button type="button" class="mn-now" data-mn-now\' + (off===0 && moonFollowNow ? \' hidden\' : \'\') + \'>العودة إلى الآن</button></div>'
 replace("'"+h+"' +\n      '"+r+"'", "mnmStatus(c) + moonNav(c) + '</div>'")
 replace('<details class="mn-acc" open><summary>قراءة القمر في هذا اليوم</summary>', '<details class="mn-acc" data-mnm-acc="general" open><summary>قراءة القمر في هذا اليوم</summary>')
 replace("phBody(p,{label:'ماذا يعني هذا الطور لك'}) + '</details>' +", "phBody(p,{label:'ماذا يعني هذا الطور لك'}) + '</details>' + mnmExplorer(c) + mnmPhases(c,pick) +")
 # Real phase names on ring, and current date's actual phase/selected mansion in center.
 replace("+ PH[i][1] + '</text>';", "+ (skyMoon?'<tspan x=\"'+x.toFixed(1)+'\" class=\"mnm-circle-name\">'+PH[i][0].split(' ')[0]+'</tspan>'+ (PH[i][0].includes(' ')?'<tspan x=\"'+x.toFixed(1)+'\" dy=\"10\" class=\"mnm-circle-name\">'+PH[i][0].split(' ').slice(1).join(' ')+'</tspan>':''):PH[i][1]) + '</text>';")
 replace("var mid = '<g transform=", "var mid = (skyMoon?'<g transform=\"translate(116 116) scale(1.08)\" aria-hidden=\"true\">'+mnmArt(mnmState(c).index,false)+'</g>':'') + '<g transform=")
 replace("style=\"font-size:11px\">اليوم ' + num(Math.max(1, Math.round(c.age))) + ' من 30</text>';", "style=\"font-size:10px\">' + (skyMoon?'<tspan x=\"'+C+'\" dy=\"-12\" class=\"mnm-circle-mid\">'+PH[cur][0]+'</tspan><tspan x=\"'+C+'\" dy=\"11\" class=\"mnm-circle-mid\">'+MNM_DATA[mnmState(c).index][0]+'</tspan>':'اليوم '+num(Math.max(1,Math.round(c.age)))+' من 30') + '</text>';")
 # The original moon phase center remains current even when selecting another reading.
 replace("(i === cur ? '<em>الآن</em>' : '')","(i === cur ? '<em>'+(skyMoon?'وقت الرصد':'الآن')+'</em>' : '')")
 replace("phBody(p, { label: (sel === cur ? 'الطور الحالي' : 'طور القمر'), title: p[0] }) + (sel !== cur ? '<button type=\"button\" class=\"mn-go\" data-mn-go=\"' + sel + '\">اعرض أقرب موعد لهذا الطور</button>' : '') + list;", "(skyMoon?'<div class=\"mnx-glass mnm-compass-nav\">'+mnmStatus(c)+moonNav(c)+'</div>'+mnmExplorer(c)+mnmPhases(c,sel):phBody(p,{label:(sel===cur?'الطور الحالي':'طور القمر'),title:p[0]})+(sel!==cur?'<button type=\"button\" class=\"mn-go\" data-mn-go=\"'+sel+'\">اعرض أقرب موعد لهذا الطور</button>':'')+list);")
 # Preserve open state by stable section key, not by ordinal across different tabs.
 replace("var states = skyMoon ? Array.from(b.querySelectorAll('.mn-acc'), function(d){return d.open;}) : [];", "var states = skyMoon && lastMoonTab===tab ? Array.from(b.querySelectorAll('.mn-acc'),function(d,i){return [d.getAttribute('data-mnm-acc')||('original-'+i),d.open];}) : []; var stateMap=new Map(states), rail=$('.mnm-rail',b), railOffset=rail?rail.scrollLeft:null; lastMoonTab=tab;")
 replace("Array.from(b.querySelectorAll('.mn-acc')).forEach(function(d,i){if(i<states.length)d.open=states[i];});", "Array.from(b.querySelectorAll('.mn-acc')).forEach(function(d,i){var key=d.getAttribute('data-mnm-acc')||('original-'+i);if(stateMap.has(key)&&!(mnmDateChanged&&(key==='mansion'||key.indexOf('phase-')===0)))d.open=stateMap.get(key);if(key==='phase-'+pick||key==='mansion'&&mansionPick!=null)d.open=true;});")
 replace("b.scrollTop = st;\n    var c", "b.scrollTop = st;\n    if(skyMoon){mnmFocusRail(s,mnmDateChanged?null:railOffset);mnmDateChanged=false;}\n    var c")
 replace("PH[c.ph][0] + ' · ' + Math.round(c.il * 100) + '%';", "PH[c.ph][0] + ' · ' + Math.round(c.il * 100) + '%'+(skyMoon?' · '+MNM_DATA[mnmState(c).index][0]:'');")
 replace("if (tab === 'compass') { pick = ((pick == null ? c.ph : pick) + 1) % 8; return render(); }","if (skyMoon) {var state=mnmState(c);if(state.nextP){base=state.nextP.getTime()+120000;off=0;moonFollowNow=false;resetMnmPick();render();}return;}\n    if (tab === 'compass') { pick = ((pick == null ? c.ph : pick) + 1) % 8; return render(); }")
 replace("off = v; render(); }", "off = v; if(skyMoon)resetMnmPick(); render(); if(skyMoon)mnmFocusRail(sheet,null); }")
 replace("off=+r.value;if(!moonInputFrame)", "off=+r.value;if(skyMoon)resetMnmPick();if(!moonInputFrame)")
 replace("moonInputFrame=0;}render();});", "moonInputFrame=0;}render();if(skyMoon)mnmFocusRail(sheet,null);});")
 replace("var c = calc(base + off * 864e5), m = $('#mn-moon'); if (!m) return;", """var c = calc(base + off * 864e5), m = $('#mn-moon');
    if(skyMoon && tab==='compass'){var temp=document.createElement('div');temp.innerHTML=compassView();var wheel=$('.mn-wheel',temp),oldWheel=$('.mn-wheel',sheet);if(wheel&&oldWheel)oldWheel.replaceWith(wheel);mnmUpdatePartial(c);return;}
    if (!m) return;""")
 replace("var sg = $('#mn-sign'); if (sg) sg.outerHTML = signHTML(c); var tl = $('.mn-tel'); if (tl) tl.innerHTML = telHTML(c);","var sg = $('#mn-sign'); if (sg) sg.outerHTML = signHTML(c); var tl = $('.mn-tel'); if (tl) tl.innerHTML = telHTML(c); if(skyMoon)mnmUpdatePartial(c);")
 replace("var p = e.target.closest('[data-mn-ph]'); if (p) { pick = +p.getAttribute('data-mn-ph'); return render(); }", """var mn=e.target.closest('[data-mnm-pick]');if(mn&&skyMoon){mansionPick=+mn.getAttribute('data-mnm-pick');render();mnmFocusRail(sheet,null);return;}
      var p = e.target.closest('[data-mn-ph]'); if (p) { pick = +p.getAttribute('data-mn-ph'); render(); if(skyMoon){var acc=$('[data-mnm-acc="phase-'+pick+'"]',sheet);if(acc)acc.open=true;} return; }""")
 replace("var i = +g.getAttribute('data-mn-go'); try { var d = A().SearchMoonPhase(i * 45, new Date(base), 40).date;", "var i = +g.getAttribute('data-mn-go'); if(skyMoon){try{var found=A().SearchMoonPhase(i*45,new Date(base+off*864e5),40);if(found){base=found.date.getTime();off=0;moonFollowNow=false;resetMnmPick();tab='moon';render();mnmFocusRail(sheet,null);}}catch(ex){}return;} try { var d = A().SearchMoonPhase(i * 45, new Date(base), 40).date;")
 replace("s.hidden = false; root.classList.add('aqm-sheet-open');", "s.hidden = false; root.classList.add('aqm-sheet-open'); if(skyMoon)mnmFocusRail(s,null);")
 replace("role=\"button\" tabindex=\"0\" aria-label=\"' + PH[i][0] + '\"", "role=\"button\" tabindex=\"0\" aria-pressed=\"'+(act?'true':'false')+'\" aria-label=\"' + PH[i][0] + '\"")
 return part

