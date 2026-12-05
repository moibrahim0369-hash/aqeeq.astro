// الصفحة الرئيسية لازم تاخد data-aqr فورًا من سكربت inline في الـhead (قبل أي ستايل/JS متأخر)
const fs = require('fs');
let bad = 0;
for (const f of ['index.html', 'index.src.html']) {
  const t = fs.readFileSync(f, 'utf8');
  const i = t.indexOf('id="aq-route-early"');
  const firstCss = t.indexOf('<link rel="stylesheet"');
  if (i < 0 || (firstCss > -1 && i > firstCss) || !t.includes('setAttribute("data-aqr"')) { console.error('FAIL', f); bad++; }
}
if (bad) process.exit(1);
console.log('early route attr OK');
