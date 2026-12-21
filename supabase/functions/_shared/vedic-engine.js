import Astro from "./astro-engine.js";
const YRS=[7,20,6,10,7,18,16,19,17], DAY=365.25*864e5;
function ayanamsa(jde){
    return Astro.lahiriAyanamsa(jde);
  }
function dashas(moonLon, birthMs) {
    if (!Number.isFinite(moonLon) || !Number.isFinite(birthMs)) throw new RangeError("Invalid birth data");
    moonLon=((moonLon%360)+360)%360;
    var seg = 360 / 27, n = Math.floor(moonLon / seg), frac = 1 - (moonLon % seg) / seg, i = n % 9;
    var list = [], t = birthMs - YRS[i] * (1 - frac) * DAY;
    for (var k = 0; k < 9; k++) { var j = (i + k) % 9, len = YRS[j] * DAY; list.push({ lord: j, s: t, e: t + len }); t += len; }
    return list;
  }
function antars(m) {
    var out = [], t = m.s, total = m.e - m.s;
    for (var k = 0; k < 9; k++) { var j = (m.lord + k) % 9, len = total * YRS[j] / 120, e=k===8?m.e:t+len; out.push({ lord: j, s: t, e: e }); t=e; }
    return out;
  }
export {ayanamsa,dashas,antars};
