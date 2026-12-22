(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.AqStudioGems=api;
})(globalThis,function(){
"use strict";
const planets=["sun","moon","mars","mercury","jupiter","venus","saturn"], extra=["node","ketu"];
// Traditional stone pairings: GIA Navaratna exhibition. Metals: Rao Table 77.
const stones={
 sun:["ياقوت أحمر","أحمر","#9b244d","ذهب"],
 moon:["لؤلؤ أبيض","أبيض لؤلؤي","#f1ead7","ذهب"],
 mars:["مرجان أحمر","أحمر مرجاني","#ba4e49","نحاس"],
 mercury:["زمرد","أخضر","#267050","فضة أو بلاتين"],
 jupiter:["سافير أصفر","أصفر ذهبي","#deb449","ذهب"],
 venus:["ألماس","عديم اللون","#e9edf0","فضة أو بلاتين"],
 saturn:["سافير أزرق","أزرق","#38548f","حديد أو فضة"],
 node:["هيسونيت (نوع من الغارنيت)","عسلي مائل للبني","#ab693d","فضة"],
 ketu:["كريزوبيريل عين القط","أخضر زيتوني إلى عسلي","#9c934b","فضة"]
};
// Aqeeq's optional jewelry palettes, not classical remedies or health claims.
const elements=[
 {name:"النار",stone:"كارنيليان (عقيق أحمر)",color:"أحمر دافئ",swatch:"#9b4633"},
 {name:"الأرض",stone:"عقيق بني",color:"بني",swatch:"#82593f"},
 {name:"الهواء",stone:"كوارتز شفاف",color:"شفاف",swatch:"#e8edf0"},
 {name:"الماء",stone:"أكوامارين",color:"أزرق مائل للأخضر",swatch:"#69a9b1"}
];
function compare(facts,strength){
 const rowsBy=new Map((strength?.rows||[]).map(row=>[row.key,row]));
 const buckets=elements.map(e=>({...e,count:0}));
 const chartHasLagna=Number.isInteger(facts?.map?.lagna)&&facts.map.lagna>=0&&facts.map.lagna<12;
 const screen=planets.map(key=>{
  const placement=facts?.planet?.(key)??null;
  if(Number.isInteger(placement?.sign)&&placement.sign>=0&&placement.sign<12)buckets[placement.sign%4].count++;
  const houses=chartHasLagna?Array.from({length:12},(_,i)=>i+1).filter(h=>facts.houseLord(h)===key):[];
  const supports=houses.filter(h=>[1,5,9].includes(h)),mixed=houses.some(h=>[2,6,7,8,12].includes(h));
  const yoga=houses.some(h=>[4,7,10].includes(h))&&houses.some(h=>[5,9].includes(h));
  const v=rowsBy.get(key)?.ratio;
  const ratio=Number.isFinite(v)&&v>=0?v:null;
  return {key,placement,houses,supports,mixed,yoga,ratio,eligible:chartHasLagna&&supports.length>0&&!mixed&&ratio!==null};
 });
 const totals=buckets.map(x=>x.count),known=totals.reduce((sum,x)=>sum+x,0)===planets.length, level=known&&new Set(totals).size===1;
 const select=(which)=>screen.filter(x=>x.eligible&&(which==="strong"?x.ratio>=1:x.ratio<1)).sort((a,b)=>
  Number(b.yoga)-Number(a.yoga)||(which==="strong"?b.ratio-a.ratio:a.ratio-b.ratio)||planets.indexOf(a.key)-planets.indexOf(b.key));
 return {screen,strong:select("strong"),weak:select("weak"),elements:buckets,highest:known&&!level?buckets.filter(x=>x.count===Math.max(...totals)):[],lowest:known&&!level?buckets.filter(x=>x.count===Math.min(...totals)):[],known,level};
}
const sources=[
 ["الأحجار التسعة في الحلي الهندية","https://www.gia.edu/jewels-of-india"],
 ["مقابلات الأحجار والمعادن، جدول ٧٧ في كتاب ناراسيمها راو","https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=464"],
 ["مثال على طريقة مختلفة للاختيار، فيستي لارسن","https://srigaruda.com/ratna-gemstones/"]
];
return {planets,extra,stones,elements,compare,sources};
});
