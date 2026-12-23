/* Pre-render the actual shared form, rather than flashing the guide while the
 * symbol readers' dependencies load. The existing engine owns every input. */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),p=x=>path.join(root,x),ctx={window:{},document:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(p('assets/js/mx-kit.js'),'utf8'),ctx);
for(const [id,slug] of [['gk','gene-keys'],['tol','tree-of-life']]){
 const file=p(slug+'/index.html'),old=fs.readFileSync(file,'utf8'),main=fs.readFileSync(p('assets/js/'+id+'-main.js'),'utf8');
 const call=main.match(new RegExp("AQMX\\.section\\('"+id+"', (\\{[^\\n]*?\\})\\)"))?.[1];if(!call)throw Error('Missing native section '+id);
 const options=vm.runInNewContext('('+call+')');
 let markup=ctx.window.AQMX.section(id,options).replace(/(<button\b[^>]*type="submit")/,'$1 disabled aria-busy="true"');
 // Route-only, fail-closed opening recipe. The runtime's original .mxp-head
 // remains intact; its parser-time editorial sibling is outside that host.
 const recipeFile=p('scripts/native-tool-unified/'+slug+'.json');
 if(fs.existsSync(recipeFile)){
  const recipe=JSON.parse(fs.readFileSync(recipeFile,'utf8'));
  if(recipe.slug!==slug||!Array.isArray(recipe.replacements))throw Error('Invalid native opening recipe '+slug);
  const hero=recipe.replacements.find(x=>x.before.startsWith('<div class="center mxp-head">'));
  if(!hero||markup.split(hero.before).length!==2)throw Error('Native symbol opening recipe no longer matches '+slug);
  markup=markup.replace(hero.before,hero.after);
 }
 const first='<section class="sec alt mxp" id="'+id+'"',opening=first+' data-'+id+'-mounted="1">';
 let s=old.replace(/<!-- aq-symbol-opening:start -->[\s\S]*?<!-- aq-symbol-opening:end -->/,'').replace(opening,first+'>');
 if(!s.includes(first+'>'))throw Error('Missing mount '+slug);
 s=s.replace(first+'>',opening+'<!-- aq-symbol-opening:start -->'+markup+'<!-- aq-symbol-opening:end -->');
 const links='<link rel="stylesheet" href="/assets/css/mx-clone.css"><link rel="stylesheet" href="/assets/css/'+id+'.css"><style>@media(max-width:600px){html body #'+id+'.sec{padding-top:109px!important}}</style>';
 s=s.replace(/<!-- aq-symbol-css:start -->[\s\S]*?<!-- aq-symbol-css:end -->/,'').replace('</head>','<!-- aq-symbol-css:start -->'+links+'<!-- aq-symbol-css:end --></head>');
 // The general native builder restores guides and leaves pre-render-only
 // markers to this stage. Preserve guide/style steps with exact idempotence.
 if(fs.existsSync(recipeFile)){
  const recipe=JSON.parse(fs.readFileSync(recipeFile,'utf8'));
  for(const step of recipe.replacements){
   if(step.before.startsWith('<div class="center mxp-head">'))continue; // applied to fresh markup above
   const count=(text,needle)=>text.split(needle).length-1;
   if(count(s,step.after)===1)continue;
   if(count(s,step.after)>1||count(s,step.before)!==1)throw Error('Symbol editorial overlay anchor changed '+slug);
   s=s.replace(step.before,step.after);
  }
 }
 if(process.argv.includes('--check')){if(s!==old)throw Error(slug+' not current');}else fs.writeFileSync(file,s);
 console.log(slug,'pre-rendered');
}
