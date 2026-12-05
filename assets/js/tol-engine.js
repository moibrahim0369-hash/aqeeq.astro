/* AQEEQ ASTRO · Tree of Life engine v1.0 — calculation only. Planet -> sephirah (Hermetic/Golden Dawn for the seven,
 * Uranus=Chokmah, Neptune=Kether, Pluto=Da'at as in modern Kabbalistic astrology; Malkuth = Ascendant). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AqeeqTree = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var MAP = [
    ['kether','Neptune','balance'],['chokmah','Uranus','mercy'],['binah','Saturn','severity'],['daat','Pluto','balance'],
    ['chesed','Jupiter','mercy'],['geburah','Mars','severity'],['tiphareth','Sun','balance'],['netzach','Venus','mercy'],
    ['hod','Mercury','severity'],['yesod','Moon','balance'],['malkuth','Asc','balance']
  ];
  // sign indexes: 0 Aries ... 11 Pisces
  var HOME = { Sun:[4], Moon:[3], Mercury:[2,5], Venus:[1,6], Mars:[0,7], Jupiter:[8,11], Saturn:[9,10], Uranus:[10], Neptune:[11], Pluto:[7] };
  var EXALT = { Sun:0, Moon:1, Mercury:5, Venus:11, Mars:9, Jupiter:3, Saturn:6 };
  var DETR = { Sun:10, Moon:9, Mercury:[8,11], Venus:[0,7], Mars:[1,6], Jupiter:[2,5], Saturn:[3,4] };
  var FALL = { Sun:6, Moon:7, Mercury:11, Venus:5, Mars:3, Jupiter:9, Saturn:0 };
  function has(v, s) { return Array.isArray(v) ? v.indexOf(s) >= 0 : v === s; }
  function dignity(pl, s) {
    if (pl === 'Asc') return 'mid';
    if (has(HOME[pl], s) || has(EXALT[pl], s)) return 'strong';
    if (has(DETR[pl], s) || has(FALL[pl], s)) return 'weak';
    return 'mid';
  }
  function compute(lons, asc) {
    var out = { seph: {}, order: [], pillars: { mercy: 0, severity: 0, balance: 0 } };
    MAP.forEach(function (m) {
      var lon = m[1] === 'Asc' ? asc : lons[m[1]];
      if (lon == null) return;
      lon = ((lon % 360) + 360) % 360;
      var s = Math.floor(lon / 30), d = dignity(m[1], s);
      out.seph[m[0]] = { key: m[0], body: m[1], lon: lon, sign: s, deg: lon - s * 30, dig: d, pillar: m[2] };
      out.order.push(m[0]);
      out.pillars[m[2]] += d === 'strong' ? 2 : d === 'weak' ? 0.5 : 1;
    });
    var ps = Object.keys(out.pillars).sort(function (a, b) { return out.pillars[b] - out.pillars[a]; });
    out.dominantPillar = ps[0]; out.lightestPillar = ps[2];
    return out;
  }
  // Ascendant (tropical) from UTC ms, lat, lon (deg east)
  function ascendant(ms, lat, lon, A) {
    var t = A.MakeTime(new Date(ms)), gast = A.SiderealTime(t) * 15, ramc = ((gast + lon) % 360 + 360) % 360, R = Math.PI / 180;
    var T = (ms - Date.UTC(2000, 0, 1, 12)) / 86400000 / 36525, eps = (23.439291 - 0.0130042 * T) * R, r = ramc * R, la = lat * R;
    var asc = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(la) * Math.sin(eps))) / R;
    var mc = Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(eps)) / R;
    asc = ((asc % 360) + 360) % 360; mc = ((mc % 360) + 360) % 360;
    if ((((asc - mc) % 360) + 360) % 360 > 180) asc = (asc + 180) % 360;
    return asc;
  }
  // chart-element weights (for the name step): Sun, Moon, Asc x3; others x1
  function elementScore(lons, asc) {
    var w = { Sun:3, Moon:3, Asc:3, Mercury:1, Venus:1, Mars:1, Jupiter:1, Saturn:1 }, EL = ['fire','earth','air','water'], sc = { fire:0, earth:0, air:0, water:0 };
    Object.keys(w).forEach(function (k) { var l = k === 'Asc' ? asc : lons[k]; if (l == null) return; sc[EL[Math.floor(((l % 360) + 360) % 360 / 30) % 4]] += w[k]; });
    return sc;
  }
  return { compute: compute, ascendant: ascendant, elementScore: elementScore, MAP: MAP };
});
