// كل ستايلات الصفحة الرئيسية لازم تكون في الـhead عشان مفيش وميض للشكل القديم
const t = require('fs').readFileSync('index.html', 'utf8');
const body = t.slice(t.indexOf('</head>'));
const n = (body.match(/<link rel="stylesheet"/g) || []).length;
if (n) { console.error('FAIL: ' + n + ' stylesheet links in body'); process.exit(1); }
console.log('no body stylesheets OK');
