#!/usr/bin/env python3
"""Load the unchanged opt-in consent mechanism early on native Sky pages.
The consent box is mounted once a body exists; privacy settings and consented
analytics initialization wait for normal DOM readiness. No analytics before
accept, no consent inferred, no change to preference key or route scope.
"""
from pathlib import Path
import sys
from native_sky_performance import apply_sky_early_consent
ROOT=Path(__file__).resolve().parents[1]
CHECK='--check' in sys.argv
PAGES=['live-sky/index.html','live-sky/moon-today/index.html','live-sky/transits/index.html','live-sky/retrogrades/index.html','live-sky/planets/jupiter/index.html']
source=ROOT/'assets/analytics/consent.js';s=source.read_text()
def replace_once(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
replace_once("note.textContent = 'هل توافق على استخدام Google Analytics لقياس الزيارات؟ يمكنك تغيير اختيارك من سياسة الخصوصية.';", "note.textContent = 'نستخدم ملفات الكوكيز الاختيارية لفهم استخدامك للموقع وتحسينه. يمكنك الموافقة أو الرفض.';")
start=s.index('    if (!addPrivacySettings()) {');end=s.index('    const style = document.createElement',start)
old=s[start:end];new='    function installPrivacySettings() {\n'+''.join('  '+line+'\n' for line in old.splitlines())+'    }\n'
s=s[:start]+new+s[end:]
replace_once("    if (choice === 'yes') start();\n    window.addEventListener('storage'", "    const ready = () => { installPrivacySettings(); if (choice === 'yes') start(); };\n    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once:true});\n    else ready();\n    window.addEventListener('storage'")
replace_once("  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});\n  else init();", "  if (document.body) init();\n  else {\n    const observer = new MutationObserver(() => { if (document.body) { observer.disconnect(); init(); } });\n    observer.observe(document.documentElement, {childList:true});\n  }")
body=s.encode();dest=source.with_name('consent-early.js')
if CHECK:assert dest.read_bytes()==body,'Sky consent asset stale'
else:dest.write_bytes(body)
for p in PAGES:
 path=ROOT/p;old=path.read_text();assert 'data-aq-native-performance' in old
 new=apply_sky_early_consent(old)
 if CHECK:assert new==old,p+' consent loader stale'
 else:path.write_text(new)
