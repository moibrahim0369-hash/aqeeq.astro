'use strict';
const assert=require('node:assert/strict'),p=require('./studio-place.js');
const a=p.atlas(require('../../assets/data/live-sky-places.v1.json'));
assert.equal(a.length,252);assert.equal(a.filter(c=>c.cities.length).length,244);assert.equal(a.reduce((n,c)=>n+c.cities.length,0),34298);
const codes=q=>p.findCountries(a,q).map(c=>c.code);
for(const [q,code] of [['مِصر','EG'],['+٢٠','EG'],['France','FR'],['فرنسا','FR'],['Germany','DE'],['المانيا','DE'],['0049','DE']])assert.ok(codes(q).includes(code),q);
assert.ok(['CA','US','PR','DO'].every(x=>codes('+1').includes(x)));
assert.deepEqual(codes('+1 787'),['PR']);assert.deepEqual(codes('+1-939'),['PR']);
assert.deepEqual(codes('not-a-country-xxx'),[]);
const find=(code,q)=>p.findCities(a.find(c=>c.code===code),q)[0];
for(const q of ['الفيوم','فیوم','Fayoum','Al Fayyum','Faiyum']){
 const place=find('EG',q);assert.equal(place.id,361320);assert.equal(place.tz,'Africa/Cairo');
 assert.equal(place.lat,29.30995);assert.equal(place.lon,30.8418);
}
assert.equal(find('FR','Paris').tz,'Europe/Paris');assert.equal(find('DE','Berlin').tz,'Europe/Berlin');
for(const tz of new Set(a.flatMap(c=>c.cities.map(x=>x.tz))))new Intl.DateTimeFormat('ar-EG',{timeZone:tz});
console.log('PASS: 252 regions, 244 with cities, 34,298 cities, Egyptian and European search, shared E.164 prefixes and IANA zones.');
