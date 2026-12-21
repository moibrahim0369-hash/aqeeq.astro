import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const files = ['astronomy.min.js', 'assets/js/astro-engine.js', 'assets/js/sign-live-texts.js', 'assets/js/sign-question.js', 'assets/js/sign-daily.js'];
const cairo = new Intl.DateTimeFormat('ar-EG', {timeZone:'Africa/Cairo', dateStyle:'long', timeStyle:'short'});
const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
export function buildForecastSnapshots(root, utcMs = Date.now()) {
  const weekday = new Intl.DateTimeFormat('en-US', {timeZone:'Africa/Cairo', weekday:'short'});
  class SnapshotDate extends Date {
    constructor(...args) { super(...(args.length ? args : [utcMs])); }
    static now() { return utcMs; }
    getDay() { return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(weekday.format(this)); }
  }
  const sandbox = {Date:SnapshotDate, console, document:{getElementById:()=>null,querySelector:()=>null,addEventListener(){},dispatchEvent(){}},location:{hostname:'localhost'},setTimeout:()=>0,setInterval:()=>0,clearInterval(){},clearTimeout(){},addEventListener(){},CustomEvent:class{}};
  sandbox.window = sandbox; sandbox.top = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
  const stamp = new Date(utcMs);
  return Array.from({length:12}, (_, i) => {
    const c = ctx.AqSignDaily.compose(i);
    if (!c?.lead || !c.paras?.length) throw new Error('Missing public daily forecast for sign '+i);
    return '<!-- aq-forecast-snapshot:start -->'
      + '<p class="np-text" data-aq-forecast-snapshot><small>قراءة محفوظة في <time datetime="'+stamp.toISOString()+'">'+esc(cairo.format(stamp))+'</time> بتوقيت القاهرة. تُحدّث القراءة عند فتح الصفحة.</small></p>'
      + '<p class="np-text"><b>'+esc(c.lead)+'</b></p>'
      + c.paras.map(t=>'<p class="np-text">'+esc(t)+'</p>').join('')
      + (c.q ? '<p class="np-text"><b>سؤال اليوم:</b> '+esc(c.q)+'</p>' : '')
      + '<!-- aq-forecast-snapshot:end -->';
  });
}
