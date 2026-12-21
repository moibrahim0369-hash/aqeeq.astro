/* Use the same illustrated Home sign badges on the forecast banner and rail. */
(() => {
  'use strict';
  const root = document.querySelector('#signs[data-aq-horoscope-page]');
  const identity = root?.querySelector('#sg-cur > .sg-bar > .sg-bar-id');
  if (!identity) return;
  const signs = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  // Keep the existing Home illustrations ready in this small page-only script.
  // Frame and figures are copied verbatim from assets/images/report-2027/zodiac/{1..12}.svg.
  const frame = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><circle cx=\"60\" cy=\"60\" r=\"52\" fill=\"#f3e5ce\" stroke=\"#a87547\"/><circle cx=\"60\" cy=\"60\" r=\"46\" fill=\"none\" stroke=\"#b48b5e\" stroke-dasharray=\"1 3\" opacity=\".8\"/><g stroke=\"#ad794e\" stroke-linecap=\"round\"><path d=\"M60 12v4\" transform=\"rotate(0 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(30 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(60 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(90 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(120 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(150 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(180 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(210 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(240 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(270 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(300 60 60)\"/><path d=\"M60 12v4\" transform=\"rotate(330 60 60)\"/></g><g transform=\"translate(9 9) scale(.85)\" fill=\"none\" stroke=\"#681f35\" stroke-width=\"2.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\">";
  const border = "</g><path fill=\"#97592f\" d=\"M60 5l4 4-4 4-4-4zm0 102l4 4-4 4-4-4z\"/></svg>";
  const figures = [
    "<path d=\"M38 90Q37 68 51 59Q60 51 69 60Q83 68 82 90L72 99H48Z M46 69C21 67 11 52 16 31C20 15 37 15 45 27C51 39 42 48 32 45C23 43 23 32 29 30 M74 69C99 67 109 52 104 31C100 15 83 15 75 27C69 39 78 48 88 45C97 43 97 32 91 30 M48 78L52 76M68 76L72 78M56 89L60 93L64 89\"/>",
    "<path d=\"M42 49C33 50 21 41 16 26C32 29 43 31 49 43 M78 49C87 50 99 41 104 26C88 29 77 31 71 43 M48 41Q60 36 72 41L85 55L80 78L71 88L72 96Q60 103 48 96L49 88L40 78L35 55Z M48 64L54 66M66 66L72 64 M50 89Q60 84 70 89M55 92H57M63 92H65\"/>",
    "<path d=\"M34 83V67L27 61L34 55V44Q34 28 48 28C57 28 60 39 57 47L61 51L55 54V64Q52 70 46 69V83 M65 83V67L58 61L65 55V44Q65 28 79 28C88 28 91 39 88 47L92 51L86 54V64Q83 70 77 69V83 M22 88Q60 77 98 88M28 94Q60 84 92 94\"/>",
    "<path d=\"M36 67Q41 52 60 53Q79 52 84 67L77 83Q60 90 43 83Z M39 61L29 51L23 43Q13 35 18 27L27 34L40 27Q50 34 43 45L33 48 M81 61L91 51L97 43Q107 35 102 27L93 34L80 27Q70 34 77 45L87 48 M39 73L25 78L20 89 M42 81L32 92L30 98 M81 73L95 78L100 89 M78 81L88 92L90 98 M49 64L52 61M68 61L71 64\"/>",
    "<path d=\"M35 82L25 68L29 52L24 36L40 33L50 20L60 27L70 20L80 33L96 36L91 52L95 68L85 82L77 84L70 98L60 92L50 98L43 84Z M40 53Q49 42 60 46Q71 42 80 53L77 73L69 81L60 88L51 81L43 73Z M47 59L53 58M67 58L73 59 M55 72L60 76L65 72M60 76V81\"/>",
    "<path d=\"M43 91Q45 74 53 67Q60 59 59 50L50 43Q49 31 60 26Q74 22 80 35L83 43L77 47L76 54Q73 61 66 57 M41 84Q53 75 63 77Q78 77 86 89 M66 60Q71 68 79 66L93 60 M30 94Q40 77 39 58Q35 45 27 44Q26 55 38 59 M40 73Q25 72 25 62Q35 60 39 69 M34 86Q22 88 19 77Q29 73 35 82 M40 65Q49 59 47 50Q39 50 38 61 M36 80Q47 75 46 67Q38 68 37 76\"/>",
    "<path d=\"M60 25V88M46 91H74M37 96H83 M28 42H92M60 31L55 42H65Z M29 43L17 68H43Z M91 43L77 68H105Z M17 68Q30 84 43 68 M77 68Q91 84 105 68 M56 21L60 17L64 21L60 25Z\"/>",
    "<path d=\"M49 61L43 50L34 45L23 46L20 35L28 37L35 31L42 36L37 44 M71 61L77 50L86 45L97 46L100 35L92 37L85 31L78 36L83 44 M49 61Q60 52 71 61L70 72Q60 82 50 72Z M53 76L47 85L37 87 M50 70L40 75L30 73 M67 76L73 85L83 87 M70 70L80 75L90 73 M60 80Q63 98 76 99Q90 100 93 86Q96 73 87 69L83 70L90 60\"/>",
    "<path d=\"M38 22Q77 32 90 67Q91 83 82 99 M38 22L82 99M33 87L83 37M66 37H83V54 M27 84L34 91M35 76L42 83 M46 87L38 95 M86 31L93 24 M92 39H101M79 28V18\"/>",
    "<path d=\"M36 57L31 43Q27 30 38 25Q49 18 55 30L55 39 M52 42L54 29Q58 20 68 24Q77 29 70 40 M36 57Q42 43 54 41L68 44L68 49L90 53L80 62L59 63L55 74Q64 81 78 78Q95 74 95 92Q94 101 82 101Q73 101 73 93 M55 74Q42 79 39 92L27 98 M44 54L50 52 M78 78Q88 85 77 92\"/>",
    "<path d=\"M42 35Q60 27 78 35L72 44Q78 49 85 59L75 79Q61 94 44 82L30 63Q35 50 48 44Z M44 42Q61 47 74 41 M42 54Q54 66 66 55 M37 62Q49 73 61 63 M80 63Q88 69 95 62 M77 74Q92 80 102 71 M69 84Q83 96 101 87 M60 93Q73 102 86 98\"/>",
    "<path d=\"M19 45Q39 23 71 36Q82 42 87 49L102 39L100 61L86 53Q70 71 44 66Q28 64 19 45Z M28 47H31 M54 37L60 26L70 33 M43 66L56 75L58 65 M101 75Q81 97 49 84Q38 78 33 71L18 81L20 59L34 67Q50 49 76 54Q92 56 101 75Z M89 73H92 M66 83L60 94L50 87\"/>"
  ];
  function illustration(index) {
    const template = document.createElement('template');
    template.innerHTML = frame + figures[index] + border;
    const art = template.content.firstElementChild;
    art.setAttribute('aria-hidden','true');
    art.setAttribute('focusable','false');
    art.classList.add('horo-sign-sketch');
    art.dataset.horoSign = String(index + 1);
    return art;
  }
  function update() {
    const title = identity.querySelector('.sg-bar-l1 b');
    const date = identity.querySelector('.aq-zodiac-facts > small');
    const badge = identity.querySelector(':scope > .sg-bd');
    if (!title || !date || !badge || title.hasAttribute('data-horo-illustrated')) return;
    const name = title.textContent.trim().replace(/^برج\s+/,'');
    const index = signs.indexOf(name);
    if (index < 0) return;

    const prefix = document.createElement('span');
    prefix.className = 'horo-sign-prefix';
    prefix.textContent = 'برج';
    const nameText = document.createElement('span');
    nameText.className = 'horo-sign-name';
    nameText.textContent = name;
    title.setAttribute('data-horo-illustrated','');
    title.replaceChildren(prefix,' ',nameText);

    const dates = date.textContent.trim().replace(/^المواليد:\s*/,'').split(/\s*[-–—−]\s*/);
    if (dates.length === 2 && dates.every(Boolean)) date.textContent = 'مواليد برج '+name+' من '+dates[0]+' إلى '+dates[1];
    badge.replaceChildren(illustration(index));
  }
  const picker = root.querySelector('#picker');
  let lastSelected = null;
  function updateRail(){
    const tiles = [...picker.querySelectorAll('.sg-pick')];
    if (tiles.length !== signs.length || root.dataset.mode === 'traits') return;
    tiles.forEach((tile,index)=>{
      const badge = tile.querySelector(':scope > .sg-bd');
      if (!badge || badge.querySelector('.horo-rail-sketch')) return;
      const art = illustration(index);
      art.classList.replace('horo-sign-sketch','horo-rail-sketch');
      badge.prepend(art);
    });
    const selected = tiles.find(tile=>tile.getAttribute('aria-pressed') === 'true');
    if (!selected || selected === lastSelected) return;
    lastSelected = selected;
    // Scroll just the horizontal rail: changing signs must not move the page.
    requestAnimationFrame(()=>{
      if (!selected.isConnected || selected !== lastSelected) return;
      const outer = picker.getBoundingClientRect(), inner = selected.getBoundingClientRect();
      if (inner.left < outer.left || inner.right > outer.right) {
        picker.scrollBy({left:(inner.left+inner.right-outer.left-outer.right)/2,behavior:'instant'});
      }
    });
  }
  if (picker) {
    new MutationObserver(updateRail).observe(picker,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
    updateRail();
  }
  new MutationObserver(update).observe(identity,{subtree:true,childList:true});
  update();
})();
