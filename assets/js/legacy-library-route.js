/* Old public article directories are aliases of the current native library.
   Preserve old deep links to signs and individual articles. */
(function(){
  'use strict';
  var pathname=location.pathname;
  if(pathname==='/signs.html'){
    var match=/^#signs\/(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)\/?$/.exec(location.hash||'');
    location.replace(match?'/signs/'+match[1]+'/':'/library/?topic=zodiac');return;
  }
  if(pathname==='/transits.html'||pathname==='/planets.html'){
    location.replace('/library/?topic=planets');return;
  }
  if(pathname==='/article.html'){
    var args=new URLSearchParams(location.search),slug=args.get('slug')||args.get('article')||'';
    location.replace(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)?'/articles/'+slug+'/':'/library/');
  }
})();
