const assert=require('node:assert/strict'),test=require('node:test'),E=require('../assets/js/aqeeq-place-business.js'),I=require('../assets/js/aqeeq-identity-engine.js');
test('numeric address supports Western, Arabic and Persian digits; unit 0; name separate',()=>{
 const p=E.place({house:'١٢٣',unit:'۲۴',street:'MAIN STREET',occupantDate:'1996-06-14'});
 assert.equal(p.house.digits,'123');assert.equal(p.unit.digits,'24');
 assert.deepEqual(p.address.steps,[12,3]);assert.equal(p.street.expression.value,7);assert.equal(p.address.value,3);
 assert.equal(p.occupant.number.value,9);assert.equal(p.comparison.rootDifference,6);
 assert.equal(E.place({house:'123'}).address.value,6);
 assert.equal(E.place({house:'123',unit:'0'}).address.value,6);
 for(const n of [1,2,3,4,5,6,7,8,9])assert.equal(E.place({house:String(n)}).address.value,n);
 assert.deepEqual(E.place({house:'29'}).address.steps,[11,2]);assert.equal(E.place({house:'29'}).address.isMaster,false);
 assert.equal(E.place({house:'010'}).address.value,1);
 assert.equal(E.place({house:'0',unit:'123'}).address.value,6);
});
test('strict validation and independent optional input',()=>{
 for(const invalid of ['', '0','000','A1','1 2','1.2','-12','12/5','1'.repeat(17)]) assert.throws(()=>E.place({house:invalid}));
 assert.throws(()=>E.place({house:'12',unit:'5G'}));
 assert.throws(()=>E.place({house:'12',street:'شارع'}));
 assert.throws(()=>E.place({house:'12',occupantDate:'1999-02-29'}));
 assert.throws(()=>E.business({brand:'عقيق'}));
 assert.throws(()=>E.business({brand:'NOVA 123'}));
 assert.throws(()=>E.business({brand:'&'}));
 assert.throws(()=>E.business({brand:'X'.repeat(121)}));
 assert.throws(()=>E.business({brand:'NOVA',foundingDate:'2100-01-01'}));
 assert.equal(E.place({house:'1'}).occupant,null);
 assert.equal(E.business({brand:'NOVA'}).founding,null);
});
test('business uses actual Latin name profile and unchanged date logic; no fake success score',()=>{
 const b=E.business({brand:'NOVA',foundingDate:'2020-01-01',founderDate:'1996-06-14'});
 assert.equal(b.number.value,7);assert.deepEqual(b.number.steps,[16,7]);assert.equal(b.founding.number.value,6);assert.equal(b.founder.number.value,9);
 assert.equal(b.companyDateComparison.rootDifference,1);assert.equal(b.founderComparison.rootDifference,2);assert.equal(b.founderDateComparison.rootDifference,3);
 assert.deepEqual(E.business({brand:'NÓVA'}).number,I.latinProfile('NÓVA').expression);
 assert.deepEqual(E.business({brand:'KG'}).number.steps,[9]); // actual K=2 G=7
 for(const [str,n] of [['AI',1],['KAI',3],['KKG',11],['IIGG',5],['IIGGG',3]])if(n===11){let x=E.business({brand:str});assert.equal(x.number.value,n);assert.equal(x.number.root,2);assert.equal(x.number.isMaster,true)}
 for(const n of [11,22,33]){const x=E.business({brand:'A'.repeat(n)});assert.equal(x.number.value,n);assert.equal(x.number.isMaster,true);assert.equal(x.number.root,n===11?2:n===22?4:6)}
 const x=E.business({brand:'A'.repeat(44)});assert.equal(x.number.value,8);assert.deepEqual(x.number.steps,[44,8]);
 assert.equal(Object.hasOwn(b.founderComparison,'score'),false);
});

