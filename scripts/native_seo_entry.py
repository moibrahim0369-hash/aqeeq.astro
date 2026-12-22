"""First-paint and no-JS isolation for selected native indexable entries."""
import re
def isolate_indexable_entry(s,target,varga=False):
 # Preserve the runtime's shared nodes. The inactive home screen must not be visible without JS.
 tag=r'(<section\b[^>]*\bid="home"[^>]*)(>)'
 if 'id="aq-seo-entry-home"' not in s:
  s,n=re.subn(tag,r'\1 hidden="hidden"\2',s,count=1);assert n==1
  s=s.replace('</head>',f'<style id="aq-seo-entry-isolation">html:not([data-aqr="home"]) body section#home#home{{display:none!important}}html body section#home[hidden]{{display:none!important}}</style><script id="aq-seo-entry-home">(function(){{function sync(){{var h=document.getElementById("home");if(h)h.hidden=location.hash!=="#home"}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",sync,{{once:true}});else sync();addEventListener("hashchange",sync)}})();</script></head>',1)
 s=s.replace(f'html body main > section.sec:not(#{target})',f'html body main > section:not(#{target})')
 # Native standalone home links should go to the canonical Home (no legacy hash shell).
 s=re.sub(r'(<a\b[^>]*\bhref=)"#home"([^>]*\bid="top"[^>]*>)',r'\1"/"\2',s,count=1)
 if varga:
  if "assets/dist/aq-bundle-js2-bdeaca2ae4.js" in s and "assets/js/aq-bundle-7-7c0095ea3d.js" in s:
   s=s.replace("</head>",'<script id="aq-varga-existing-runtime">window.__aqVedicStandaloneRuntime=true;</script></head>',1)
  s,n=re.subn(r'(<section\b[^>]*\bid="astro-maps"[^>]*)(>)',r'\1 data-aq-d1-entry="1"\2',s,count=1);assert n==1
  # Promote the existing directory-specific guide title, not the shared calculator title.
  s,n=re.subn(r'<h2 id="aq-varga-guide-title">(.*?)</h2>',r'<h1 id="aq-varga-guide-title">\1</h1>',s,count=1,flags=re.S);assert n==1
  s=s.replace('.aq-editorial-guide h2{','.aq-editorial-guide :is(h2,#aq-varga-guide-title){',1)
 return s
