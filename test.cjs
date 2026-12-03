const test=require('node:test'),assert=require('node:assert/strict');
const E=require('./public/engine.js');
test('rank matching vectors before orthogonal vectors',()=>assert.deepEqual(E.exactOrder([[1,0],[0,1]],[0,1]),[1,0]));
for(const [diet,allowed] of Object.entries(E.diets))for(const policy of ['epsilon','thompson']){
 test(diet+' / '+policy,()=>{
  const pool=E.meals.filter(m=>allowed.includes(m.diet));
  const ranked=E.exactOrder(pool.map(m=>E.scale(m.macro)),E.scale(E.targets.protein)).map(i=>pool[i]);
  const week=E.buildWeek(ranked,E.history(),policy,E.seedRandom(42));
  assert.equal(week.length,21);assert.equal(new Set(week.map(m=>m.id)).size,21);
  week.forEach((m,i)=>{assert.ok(allowed.includes(m.diet));assert.equal(m.slot,['breakfast','lunch','dinner'][i%3]);});
 });
}
test('simulation is reproducible with bounded outcomes',()=>{
 const first=E.benchmark();assert.deepEqual(first,E.benchmark());
 for(const result of first){assert.ok(result.rate>0&&result.rate<1);assert.ok(result.regret>=0);}
});
