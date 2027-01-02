import Astro from "./astro-engine.js";
const YRS=[7,20,6,10,7,18,16,19,17], DAY=365.25*864e5;
function ayanamsa(jde){
    return Astro.lahiriAyanamsa(jde);
  }
function lunarUnits(x){var u=((x%360)+360)%360*3/10;return Math.min(108-1e-12,Math.abs(u-Math.round(u))<1e-12?Math.round(u):u)}
function dashas(moonLon, birthMs, through) {
    if (!Number.isFinite(moonLon) || !Number.isFinite(birthMs)) throw new RangeError("Invalid birth data");
    moonLon=((moonLon%360)+360)%360;
    var unit = lunarUnits(moonLon)/4, n = Math.floor(unit), frac = 1 - (unit - n), i = n % 9;
    var list = [], t = birthMs - YRS[i] * (1 - frac) * DAY;
    // The first maha starts before birth. Include the next cycle if the requested date needs it.
    var count = Number.isFinite(through) ? 9 * Math.max(1, Math.floor((through-t)/(120*DAY))+1) : 9;
    if (count > 9000) throw new RangeError("Invalid date");
    for (var k = 0; k < count; k++) { var j = (i + k) % 9, len = YRS[j] * DAY; list.push({ lord: j, s: t, e: t + len }); t += len; }
    return list;
  }
function antars(m) {
    var out = [], t = m.s, total = m.e - m.s;
    for (var k = 0; k < 9; k++) { var j = (m.lord + k) % 9, len = total * YRS[j] / 120, e=k===8?m.e:t+len; out.push({ lord: j, s: t, e: e }); t=e; }
    return out;
  }
export {ayanamsa,dashas,antars};
