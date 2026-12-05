/* AQEEQ ASTRO · Gene Keys engine v1.0 — calculation only, no texts.
 * Needs: global Astronomy (astronomy.min.js). CommonJS + browser global AqeeqGeneKeys.
 * Input: UTC milliseconds of birth. Output: 11 spheres, each {gate, line, lon}. */
(function (root, factory) {
  var api = factory(typeof Astronomy !== 'undefined' ? Astronomy : (typeof require === 'function' ? require('../../astronomy.min.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AqeeqGeneKeys = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (A) {
  'use strict';
  // Rave wheel order: gate 41 starts at 2°00' Aquarius (302°), 64 gates of 5.625°, 6 lines of 0.9375°.
  var WHEEL = [41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60];
  var START = 302, GATE_W = 5.625, LINE_W = GATE_W / 6, DESIGN_ARC = 88;
  function norm(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function d180(x) { x = norm(x); return x > 180 ? x - 360 : x; }
  function lonOf(body, ms) {
    var t = A.MakeTime(new Date(ms));
    if (body === 'Sun') return norm(A.SunPosition(t).elon);
    var v = A.GeoVector(body, t, true);
    var e = A.RotateVector(A.Rotation_EQJ_ECT(t), v);
    return norm(A.SphereFromVector(e).lon);
  }
  function gateLine(lon) {
    var off = norm(lon - START);
    var idx = Math.floor(off / GATE_W);
    var line = Math.floor((off - idx * GATE_W) / LINE_W) + 1;
    return { gate: WHEEL[idx], line: Math.min(6, line), lon: lon, pos: idx };
  }
  // Moment when the Sun stood DESIGN_ARC degrees of arc before its birth position.
  function designMs(birthMs) {
    var target = norm(lonOf('Sun', birthMs) - DESIGN_ARC);
    var lo = birthMs - 96 * 86400000, hi = birthMs - 84 * 86400000;
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (d180(lonOf('Sun', mid) - target) > 0) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  var SPHERES = [
    // key, Arabic label key, chart (P=birth, D=design), body, sequence
    ['lifework',  'P', 'Sun',     'activation'],
    ['evolution', 'P', 'Earth',   'activation'],
    ['radiance',  'D', 'Sun',     'activation'],
    ['purpose',   'D', 'Earth',   'activation'],
    ['attraction','D', 'Moon',    'venus'],
    ['iq',        'P', 'Venus',   'venus'],
    ['eq',        'P', 'Mars',    'venus'],
    ['sq',        'D', 'Venus',   'venus'],
    ['core',      'D', 'Mars',    'pearl'],
    ['culture',   'D', 'Jupiter', 'pearl'],
    ['pearl',     'P', 'Jupiter', 'pearl']
  ];
  function compute(birthMs) {
    var dMs = designMs(birthMs), out = { birthMs: birthMs, designMs: dMs, spheres: {}, order: [] };
    SPHERES.forEach(function (s) {
      var ms = s[1] === 'P' ? birthMs : dMs, lon;
      if (s[2] === 'Earth') lon = norm(lonOf('Sun', ms) + 180); else lon = lonOf(s[2], ms);
      var r = gateLine(lon); r.key = s[0]; r.chart = s[1]; r.body = s[2]; r.sequence = s[3];
      out.spheres[s[0]] = r; out.order.push(s[0]);
    });
    return out;
  }
  return { compute: compute, designMs: designMs, gateLine: gateLine, lonOf: lonOf, WHEEL: WHEEL, SPHERES: SPHERES.map(function (s) { return s[0]; }) };
});
