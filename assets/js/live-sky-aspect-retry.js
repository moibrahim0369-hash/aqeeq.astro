/* Retry one interrupted request while the same Live Sky angle sheet is open.
   Keep the existing content route, access decisions, and native reader intact. */
(function () {
  'use strict';
  var library=window.AqAspLib, load=window.AqLockFile;
  if (!library || typeof library.get!=='function' || typeof load!=='function') return;
  var get=library.get, version=0, reading='';
  var groupPath=function (pair) {
    var parts=String(pair||'').split('|');
    if (parts.length!==3 || !/^[a-z]+$/.test(parts[0])) return '';
    return 'sky-aspects/'+(parts[0]==='moon'||parts[1]==='moon'?'moon':parts[0])+'.json';
  };
  var active=function () {
    return !!document.querySelector('.axs-sheet:not([hidden]):not(.is-closing)');
  };
  library.get=function (pair,request,stages) {
    var path=groupPath(pair);
    if (request===true && stages===true && path && reading!==path) { reading=path; version++; }
    return get.apply(this,arguments);
  };
  window.AqLockFile=function (path) {
    if (!reading || path!==reading || !active()) return load.apply(this,arguments);
    var ctx=this, args=arguments, ticket=version;
    function retry() {
      return new Promise(function (resolve) { setTimeout(resolve,2500); }).then(function(){
        if (ticket!==version || reading!==path || !active()) return null;
        return load.apply(ctx,args);
      });
    }
    return Promise.resolve().then(function(){return load.apply(ctx,args);}).then(function(value){
      // A real data object (including a lock or a partial hook) is authoritative.
      return value==null ? retry() : value;
    },retry);
  };
})();
