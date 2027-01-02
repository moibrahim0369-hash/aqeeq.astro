/* Aqeeq Astro: مستقل عن الخريطة الفردية. No storage or network. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(require('./aqeeq-identity-engine.js'));
  else root.AqeeqPlaceBusiness=factory(root.AqeeqIdentityEngine);
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  if(!E)throw Error('AqeeqIdentityEngine required.');
  const MAX_LABEL=120;
  const digits=s=>String(s??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0));
  const sum=s=>Array.from(String(s),Number).reduce((a,b)=>a+b,0);
  function numberPart(raw,label,optional=false){
    const s=digits(raw);
    if(!s&&optional)return null;
    if(!/^\d{1,16}$/.test(s))throw RangeError(label+': أدخل من رقم إلى 16 رقمًا.');
    return {digits:s,total:sum(s)};
  }
  function reduceAddress(n){
    const steps=[n];while(n>9){n=sum(n);steps.push(n)}
    return {rawTotal:steps[0],value:n,root:n,isMaster:false,steps,compoundTotals:steps.filter(x=>x>9)};
  }
  function latin(raw,label,optional=false){
    const s=String(raw??'').trim();
    if(!s&&optional)return null;
    if(!s||s.length>MAX_LABEL)throw RangeError(label+': اكتب تهجئة لاتينية لا تتجاوز 120 حرفًا.');
    try{return E.latinProfile(s)}catch(e){throw RangeError(label+': '+e.message)}
  }
  function dateNumber(raw,label){
    const s=String(raw??'').trim();
    if(!s)return null;
    const today=new Date(), limit=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    if(s<'1900-01-01'||s>limit)throw RangeError(label+': اختر تاريخًا من 1900 حتى اليوم.');
    try{return {date:s,number:E.birthProfile(s).lifePath}}catch(e){throw RangeError(label+': '+e.message)}
  }
  function comparison(a,b){return a&&b?{left:a.value,right:b.value,leftRoot:a.root,rightRoot:b.root,rootDifference:Math.abs(a.root-b.root),sameRoot:a.root===b.root}:null}
  function place(opts={}){
    const house=numberPart(opts.house,'رقم العقار'),unit=numberPart(opts.unit,'رقم الوحدة',true),street=latin(opts.street,'اسم الشارع',true);
    const sumTotal=house.total+(unit?.total||0);if(!sumTotal)throw RangeError('مجموع أرقام العقار والوحدة يجب أن يكون أكبر من صفر.');
    const address=reduceAddress(sumTotal),occupant=dateNumber(opts.occupantDate,'تاريخ ميلاد الساكن');
    return {house,unit,street,address,occupant,comparison:comparison(address,occupant?.number)};
  }
  function business(opts={}){
    const brand=latin(opts.brand,'الاسم التجاري'),founding=dateNumber(opts.foundingDate,'تاريخ التأسيس'),founder=dateNumber(opts.founderDate,'تاريخ ميلاد المؤسس');
    return {brand,number:brand.expression,founding,founder,companyDateComparison:comparison(brand.expression,founding?.number),founderComparison:comparison(brand.expression,founder?.number),founderDateComparison:comparison(founding?.number,founder?.number)};
  }
  return Object.freeze({place,business,comparison});
});

