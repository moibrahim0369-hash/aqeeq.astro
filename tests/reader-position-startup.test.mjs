import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/reader-position.js',import.meta.url),'utf8');

function fixture(){
 const initial={url:'/daily-horoscope/#signs',x:0,y:0,panels:[{id:'signs',x:0,y:900}],rails:[]};
 const events={},timers=new Map();let id=0,writes=0,frames=0;
 const panel={id:'signs',clientHeight:800,scrollHeight:3000,scrollTop:0,scrollLeft:0,getClientRects:()=>[{}]};
 const history={state:{aqReaderPositionV7:initial},replaceState(s){writes++;history.state=s;}};
 const doc={readyState:'loading',querySelectorAll:()=>[panel],querySelector:()=>null,addEventListener(){},documentElement:{setAttribute(){},removeAttribute(){}},createElement:()=>({remove(){}}),head:{appendChild(){}}};
 const context={window:null,history,document:doc,location:{href:'https://aqeeqastro.com/daily-horoscope/#signs',origin:'https://aqeeqastro.com',pathname:'/daily-horoscope/',search:'',hash:'#signs'},URL,URLSearchParams,performance:{getEntriesByType:()=>[{type:'back_forward'}],now:()=>0},sessionStorage:{getItem:()=>null},scrollX:0,scrollY:0,getComputedStyle:()=>({overflowY:'auto'}),setTimeout(fn){timers.set(++id,fn);return id;},clearTimeout(i){timers.delete(i);},requestAnimationFrame(){frames++;},addEventListener(type,fn){events[type]=fn;},removeEventListener(){},console};context.window=context;vm.runInContext(source,vm.createContext(context));
 return {history,fire(name,arg={}){events[name]?.(arg)},flush(){const f=[...timers.values()];timers.clear();f.forEach(x=>x())},writes:()=>writes,frames:()=>frames};
}
test('parser-time zero scroll cannot erase the stored history position before pageshow',()=>{
 const f=fixture();f.fire('scroll');f.flush();assert.equal(f.writes(),0);assert.equal(f.history.state.aqReaderPositionV7.panels[0].y,900);
 f.fire('pageshow',{persisted:false});assert.equal(f.frames(),1);assert.equal(f.history.state.aqReaderPositionV7.panels[0].y,900);
});
