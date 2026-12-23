/* Native Matrix submit feedback. The calculation and first-paint adapter
   remain the sole source of the result. No artificial delay or resubmission. */
(() => {
  'use strict';
  const specs = {
    mform:{section:'matrix',out:'mresult',error:'merr',dates:['m-date']},
    'mxc-form':{section:'matrix-compat',out:'mxc-result',error:'mxc-error',dates:['mxc-d1','mxc-d2']},
    'mxk-form':{section:'matrix-child',out:'mxk-result',error:'mxk-error',dates:['mxk-d']}
  };
  const nativePaths = new Set(['/destiny-matrix/','/destiny-matrix-compatibility/','/destiny-matrix-child/']);
  if(!nativePaths.has(location.pathname))return;
  const jobs = new Map(), by = id => document.getElementById(id);
  const label = 'جارٍ حساب المصفوفة…';
  const style = document.createElement('style');
  style.id = 'aq-matrix-native-loading';
  style.textContent = `
    @layer aq-calculator-opening {
      html body section[data-matrix-flow][data-aq-matrix-calculating] button[data-aq-matrix-calc-submit]{
        position:relative!important;cursor:wait!important;opacity:1!important;
      }
      html body section[data-matrix-flow][data-aq-matrix-calculating] button[data-aq-matrix-calc-submit] > :not(.aq-matrix-calc-label){
        visibility:hidden!important;
      }
      html body section[data-matrix-flow][data-aq-matrix-calculating] button[data-aq-matrix-calc-submit] > .aq-matrix-calc-label{
        position:absolute!important;inset:0!important;visibility:visible!important;display:flex!important;
        align-items:center!important;justify-content:center!important;gap:8px!important;
        pointer-events:none!important;font:inherit!important;color:inherit!important;
      }
      .aq-matrix-calc-dot{
        box-sizing:border-box;display:inline-block;inline-size:1em;block-size:1em;flex:0 0 1em;
        border:2px solid currentColor;border-inline-start-color:transparent;border-radius:50%;
        animation:aq-matrix-calc-spin .8s linear infinite;
      }
      @keyframes aq-matrix-calc-spin{to{transform:rotate(360deg)}}
      @media (prefers-reduced-motion:reduce){.aq-matrix-calc-dot{animation:none!important}}
      html body section[data-matrix-flow][data-aq-matrix-calculating] :is(#mresult,#mxc-result,#mxk-result)[data-aq-num-pending]:not([hidden])::before{
        content:"جارٍ حساب المصفوفة…"!important;
      }
      .aq-matrix-calc-sr{
        position:absolute!important;inline-size:1px!important;block-size:1px!important;padding:0!important;
        margin:-1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important;
      }
    }
  `;
  document.head.append(style);
  function active(spec){return location.hash==='#'+spec.section}
  function valid(form,spec){
    const values=spec.dates.map(id=>by(id)?.value||'');
    // Mirror the existing calculator's actual preflight only. Its own
    // handler still validates, calculates and presents errors.
    if(form.id==='mform'){
      if(!values[0])return false;
      const [y,m,d]=values[0].split('-').map(Number);
      return y>=1900&&y<=2100&&new Date(y,m-1,d)<=new Date();
    }
    return values.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
  }
  const restore=(node,name,value)=>{if(value===null)node.removeAttribute(name);else node.setAttribute(name,value)};
  function nativeError(spec,out){
    const err=by(spec.error);
    const resultError=out.querySelector(':scope > .aqm-state-error,:scope > .ferr');
    return (!!err&&!err.hidden&&!!err.textContent.trim())||
      (!out.hidden&&!!resultError&&!resultError.hidden&&!!resultError.textContent.trim());
  }
  function clearFailedGate(out,section){
    // Existing capture starts its paint gate before the native date check.
    // On a real error only, make the original error visible immediately.
    if(out.hasAttribute('data-aq-num-pending')){
      out.removeAttribute('data-aq-num-pending');
      section.removeAttribute('data-aq-num-preparing');
    }
  }
  function finish(form,failed=false){
    const job=jobs.get(form);
    if(!job)return;
    jobs.delete(form);job.observer.disconnect();
    if(failed)clearFailedGate(job.out,job.section);
    job.section.removeAttribute('data-aq-matrix-calculating');
    restore(form,'aria-busy',job.formBusy);
    if(job.button){
      job.button.disabled=job.disabled;
      restore(job.button,'aria-busy',job.buttonBusy);
      job.button.removeAttribute('data-aq-matrix-calc-submit');
      job.visual?.remove();
    }
    job.status.textContent='';
  }
  function begin(form,spec,e){
    const section=by(spec.section),out=by(spec.out);
    if(!section||!out)return;
    const button=e.submitter&&e.submitter.form===form?e.submitter:form.querySelector('button[type="submit"]');
    const status=section.querySelector('.aq-matrix-calc-sr')||document.createElement('span');
    if(!status.isConnected){
      status.className='aq-matrix-calc-sr';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
      section.append(status);
    }
    const job={section,out,button,status,formBusy:form.getAttribute('aria-busy'),
      disabled:button?.disabled,buttonBusy:button?.getAttribute('aria-busy')??null,oldSvg:out.querySelector('svg.aqm-svg')};
    const check=()=>{
      if(jobs.get(form)!==job)return;
      if(nativeError(spec,out)){finish(form,true);return}
      const svg=out.querySelector('svg.aqm-svg');
      if(!out.hidden&&svg&&svg!==job.oldSvg&&!out.hasAttribute('data-aq-num-pending')){
        // The existing rendering gate handles font and UI readiness. When
        // absent (legacy fall back), the new actual SVG is sufficient.
        finish(form);
      }
    };
    job.observer=new MutationObserver(check);
    jobs.set(form,job);
    section.setAttribute('data-aq-matrix-calculating','');
    form.setAttribute('aria-busy','true');
    if(button){
      button.disabled=true;button.setAttribute('aria-busy','true');button.setAttribute('data-aq-matrix-calc-submit','');
      const visual=document.createElement('span'),dot=document.createElement('span');
      visual.className='aq-matrix-calc-label';dot.className='aq-matrix-calc-dot';dot.setAttribute('aria-hidden','true');
      visual.append(dot,document.createTextNode(label));button.append(visual);job.visual=visual;
    }
    status.textContent=label;
    job.observer.observe(section,{subtree:true,childList:true,attributes:true,
      attributeFilter:['hidden','aria-hidden','data-aq-num-pending','data-aq-num-ready']});
    queueMicrotask(()=>{
      if(jobs.get(form)!==job)return;
      check();
      // The three native submit handlers render the SVG synchronously.
      // If they rejected or were not ready, never leave an inert button.
      if(jobs.get(form)===job&&(out.hidden||out.querySelector('svg.aqm-svg')===job.oldSvg)){
        finish(form,nativeError(spec,out));
      }
    });
  }
  document.addEventListener('submit',e=>{
    const form=e.target,spec=specs[form?.id];
    if(!spec||!active(spec))return;
    if(jobs.has(form)){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.defaultPrevented)return;
    if(!valid(form,spec)){
      // Let the original validation run and retain its precise message.
      queueMicrotask(()=>{
        const section=by(spec.section),out=by(spec.out);
        if(section&&out&&nativeError(spec,out))clearFailedGate(out,section);
      });
      return;
    }
    begin(form,spec,e);
  },true);
  window.addEventListener('hashchange',()=>{for(const form of jobs.keys())if(!active(specs[form.id]))finish(form)});
  window.addEventListener('pagehide',()=>{for(const form of jobs.keys())finish(form)});
})();
