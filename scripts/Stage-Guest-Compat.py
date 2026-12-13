from pathlib import Path
import re, subprocess
out = Path('.')
def source(path):
    return subprocess.check_output(['git','show','HEAD:'+path]).decode()
def save(path, text):
    p=out/path
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(text)
gatepath='assets/js/gate-v1.js'
old=source(gatepath)
new=re.sub(r"^/\*.*?\*/\n", "/* أدوات الحساب متاحة للزائر. هذا الملف للتعبئة الاختيارية من الحساب فقط. */\n", old,count=1,flags=re.S)
new=re.sub(r"  /\* البوابة شغالة.*?  function p2\(", r"""  function user() { return (window.AqSession && window.AqSession.user) || null; }
  function isComparison() {
    return /^#(compat|synastry|composite|relationships|matrix-compat|lifepath-compat)(\?|\/|$)/i.test(location.hash || '');
  }
  function p2(""",new,count=1,flags=re.S)
new=re.sub(r"    build\(\);.*?    var uu", "    var uu",new,count=1,flags=re.S)
new=new.replace("k === 'cmp' && mq.matches && !!user()", "isComparison() && !!uu")
new=new.replace("  if (mq.addEventListener) mq.addEventListener('change', update);\n","")
new=new.replace("/* وضع المراجعة: مفيش بوابة دخول على أي صفحة */","/* احفظ سلوك التعبئة الحالي في وضع المراجعة. */")
assert "isComparison()" in new and "aqg';" not in new and "cmpIn(isComparison() && !!uu);" in new
save(gatepath,new)
for p in ['assets/js/aq-bundle-10-e3d3d5254c.js','assets/js/aq-bundle-10-a568bf5f1e.js']:
    s=source(p)
    assert s.count(old.rstrip())==1
    save(p,s.replace(old.rstrip(),new.rstrip(),1))
paths=subprocess.check_output(['git','grep','-l','نصوص طبقة البيوت محفوظة على السيرفر وتظهر بعد تسجيل الدخول','HEAD','--','*.js']).decode().splitlines()
for row in paths:
    p=row.split(':',1)[1]
    s=source(p)
    a=s.index('      if (res && res.locked) {')
    b=s.index('      var byId = {};', a)
    assert 'نصوص طبقة البيوت محفوظة على السيرفر وتظهر بعد تسجيل الدخول' in s[a:b]
    s=s[:a]+'''      var list = Array.isArray(res) ? res : null;
      if (!list || !list.some(function (x) { return x && x.status === 'approved'; })) {
        box.innerHTML = section('طبقة بيوت التوافق', '<p class="axt-quiet">تعذّر تحميل نصوص طبقة البيوت الآن. يمكنك متابعة نتيجة التوافق، أو تحديث الصفحة والمحاولة مرة أخرى.</p>');
        return;
      }
'''+s[b:]
    save(p,s)
patched=set(paths[i].split(':',1)[1].split('/')[-1] for i in range(len(paths)))
patched.update(['aq-bundle-10-e3d3d5254c.js','aq-bundle-10-a568bf5f1e.js','gate-v1.js'])
patt=re.compile(r'('+'|'.join(re.escape(p) for p in sorted(patched))+r')(?:\?v=[\w.-]+)?(?=["\x27])')
pages=subprocess.check_output(['git','grep','-l','-E','|'.join(re.escape(p) for p in sorted(patched)),'HEAD','--','*.html']).decode().splitlines()
changed=0
for row in pages:
    p=Path(row.split(':',1)[1])
    a=p.read_text()
    b=patt.sub(r'\1?v=20261213-guest-compat',a)
    if a!=b:
        p.write_text(b)
        changed+=1
assert changed >= 55,changed
print('Updated cached JS URLs in',changed,'pages')
