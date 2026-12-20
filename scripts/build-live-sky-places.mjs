// Source: GeoNames cities15000.txt and countryInfo.txt (CC BY 4.0).
// Usage: node scripts/build-live-sky-places.mjs cities15000.txt countryInfo.txt
import fs from 'node:fs';
import path from 'node:path';

const [citiesFile, countriesFile] = process.argv.slice(2);
if (!citiesFile || !countriesFile) throw Error('Pass cities15000.txt and countryInfo.txt');
const dest = 'assets/data/live-sky-places.v1.json';
const regions = new Intl.DisplayNames(['ar'], {type:'region', fallback:'none'});
const countries = {};
for (const line of fs.readFileSync(countriesFile, 'utf8').split(/\r?\n/)) {
  if (!line || line.startsWith('#')) continue;
  const [code,,,,english,capital,,,,,,,phone] = line.split('\t');
  if (!/^[A-Z]{2}$/.test(code || '')) continue;
  countries[code] = [regions.of(code) || english, english, capital || '', (phone || '').replace(/^\+/, '')];
}
const zones = [];
const zoneIndices = new Map();
const cities = [];
const commonArabic = {
  London:'لندن', Paris:'باريس', Berlin:'برلين', Madrid:'مدريد', 'New York City':'نيويورك',
  'Los Angeles':'لوس أنجلوس', Jerusalem:'القدس', 'City of London':'مدينة لندن',
  'Washington':'واشنطن', 'Riyadh':'الرياض', 'Abu Dhabi':'أبوظبي', 'Cairo':'القاهرة',
  Alexandria:'الإسكندرية', 'Casablanca':'الدار البيضاء', Istanbul:'إسطنبول', 'Amman':'عمّان',
  Rome:'روما', Tokyo:'طوكيو', Sydney:'سيدني', Dubai:'دبي', 'Buenos Aires':'بوينس آيرس',
};
function safeName(s) {
  return (s || '').replace(/[<>&\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim();
}
for (const line of fs.readFileSync(citiesFile,'utf8').split(/\r?\n/)) {
  const [id, n, ascii, alts, lat, lon, kind, code, cc, , a1, , , , pop, , , tz] = line.split('\t');
  if (!countries[cc] || !tz || kind !== 'P' || !n || !Number.isFinite(+lat) || !Number.isFinite(+lon) || Math.abs(+lat) > 89 || Math.abs(+lon) > 180) continue;
  if (!zoneIndices.has(tz)) {
    try { new Intl.DateTimeFormat('en', {timeZone:tz}); } catch { continue; }
    zoneIndices.set(tz, zones.length); zones.push(tz);
  }
  const en = safeName(ascii || n);
  const ar = safeName(commonArabic[n] || (alts || '').split(',').find(x=>/[\u0621-\u064a]/.test(x) && !/[a-z0-9]/i.test(x)) || '');
  const native = safeName(n);
  const capital = code === 'PPLC' ? 1 : 0;
  cities.push([+id,en,ar,native===en?'':native,cc,+Number(lat).toFixed(5),+Number(lon).toFixed(5),zoneIndices.get(tz),+pop||0,capital,a1||'']);
}
cities.sort((a,b)=>b[8]-a[8]||a[0]-b[0]);
fs.mkdirSync(path.dirname(dest),{recursive:true});
fs.writeFileSync(dest,JSON.stringify({attribution:'GeoNames (https://www.geonames.org/), CC BY 4.0. Compact selected fields; Arabic display names where available.',countries,zones,cities})+'\n');
console.log(cities.length,'places in',new Set(cities.map(x=>x[4])).size,'countries and territories');
