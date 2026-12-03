const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const context=vm.createContext({});
for(const name of ['engine','kitchen'])vm.runInContext(readFileSync(__dirname+'/public/'+name+'.js','utf8'),context);
const run=source=>vm.runInContext(source,context);
test('all 108 recipes have unique IDs, methods and weighed ingredients',()=>{
 assert.equal(run('catalog.length'),108);
 assert.ok(run('catalog.every((m,i)=>m.id===i && methods[Math.floor(i/6)] && parts(m).every(p=>p.name && p.grams>0))'));
});
test('week swaps honor diet, omitted ingredients, reason and the meal slot',()=>{
 assert.ok(run(`(()=>{const pool=catalog.filter(m=>m.diet==="plant"&&!parts(m).some(p=>p.name==="tofu"));const w=buildWeek(pool,history(),"epsilon",seedRandom(2));return w.every((m,i)=>["protein","flavor","any"].every(why=>{const n=replacement(pool,w,i,why);return n&&n.slot===m.slot&&n.id!==m.id&&pool.includes(n)&&(why!=="flavor"||n.flavor!==m.flavor)&&(why!=="protein"||n.id%6!==m.id%6)}))})()`));
});
test('impossible swaps are explicit',()=>assert.equal(run('replacement([catalog[0]],[catalog[0]],0,"protein")'),undefined));
test('daily estimates and grocery totals are additive',()=>{
 assert.ok(run(`(()=>{const m=catalog[0];return dailyNutrition([m,m]).kcal===2*dailyNutrition([m]).kcal&&groceries([m,m]).every(([name,g])=>g===2*parts(m).find(p=>p.name===name).grams)})()`));
});
