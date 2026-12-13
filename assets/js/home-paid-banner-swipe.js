/* One brief ornament accent after a swipe changes the leading report. No idle animation. */
(function(){
  'use strict';
  var rail=document.querySelector('#home.aqh #aqh-tools');
  if(!rail||!window.matchMedia)return;
  var mobile=matchMedia('(max-width:760px)');
  var motion=matchMedia('(prefers-reduced-motion: no-preference)');
  var cards=Array.from(rail.querySelectorAll(':scope > :is(#aqh-y27,#aqh-karmic)'));
  if(cards.length!==2)return;
  var active=0, timer=0, previous=null;
  function settle(){
    timer=0;
    if(!mobile.matches||!motion.matches||rail.scrollWidth<=rail.clientWidth+2)return;
    var view=rail.getBoundingClientRect();
    var visible=cards.map(function(card){var r=card.getBoundingClientRect();return Math.max(0,Math.min(r.right,view.right)-Math.max(r.left,view.left));});
    var next=visible[1]>visible[0]?1:0;
    if(next===active||!visible[next])return;
    active=next;
    var icon=cards[next].querySelector('.aq-paid-swipe-mark');
    if(!icon||!icon.animate)return;
    if(previous)previous.cancel();
    previous=icon.animate([
      {transform:'translateY(3px) rotate(-8deg) scale(.94)',opacity:.66},
      {transform:'translateY(-1px) rotate(3deg) scale(1.035)',opacity:1,offset:.66},
      {transform:'translateY(0) rotate(0) scale(1)',opacity:1}
    ],{duration:280,easing:'ease-out',iterations:1});
  }
  function queued(){
    if(timer)clearTimeout(timer);
    if(!mobile.matches||!motion.matches)return;
    timer=setTimeout(settle,100);
  }
  rail.addEventListener('scroll',queued,{passive:true});
  rail.addEventListener('scrollend',function(){if(timer)clearTimeout(timer);settle();},{passive:true});
  if(motion.addEventListener)motion.addEventListener('change',function(){if(previous)previous.cancel();});
})();
