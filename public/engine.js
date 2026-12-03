// Per-serving prototype estimates: protein, carbohydrate, fat and fiber, in grams.
const proteins = [
  ['Chickpea', 'plant', [12,34,4,10]], ['Lentil','plant',[15,32,1,12]],
  ['Tofu','plant',[18,4,10,2]], ['Egg','vegetarian',[13,1,10,0]],
  ['Salmon','fish',[23,0,12,0]], ['Chicken','meat',[27,0,5,0]]
];
const bases = [
  ['breakfast','herby breakfast hash','herbal',[3,29,6,4],'potato, parsley, olive oil'],
  ['breakfast','masala breakfast wrap','spiced',[5,30,5,5],'whole-wheat tortilla, spinach, cumin'],
  ['breakfast','savory rice porridge','savory',[4,36,3,2],'rice, ginger, scallions'],
  ['lunch','lemon couscous bowl','herbal',[6,35,5,5],'couscous, cucumber, lemon, olive oil'],
  ['lunch','tikka rice bowl','spiced',[5,39,6,4],'rice, tomato, peas, garam masala'],
  ['lunch','ginger noodle salad','savory',[6,38,6,4],'rice noodles, carrot, ginger, sesame oil'],
  ['dinner','garden barley stew','herbal',[5,35,4,7],'barley, carrot, celery, thyme'],
  ['dinner','coconut curry','spiced',[4,34,12,5],'rice, coconut milk, tomato, turmeric'],
  ['dinner','garlic stir-fry','savory',[5,32,6,5],'rice, broccoli, garlic, sesame oil']
];
const meals = bases.flatMap(([slot,title,flavor,macro,ingredients],i) =>
  proteins.map(([protein,diet,addition],j) => ({
    id:i*proteins.length+j, slot, flavor, diet, name:protein+' '+title,
    ingredients:protein.toLowerCase()+', '+ingredients,
    macro:macro.map((n,k)=>n+addition[k])
  })));
const flavors = ['herbal','spiced','savory'];
const diets = {all:['plant','vegetarian','fish','meat'],vegetarian:['plant','vegetarian'],vegan:['plant'],pescatarian:['plant','vegetarian','fish']};
const targets = {balanced:[25,55,15,8],protein:[38,40,12,8],fiber:[22,55,10,17]};
const scale = a => a.map((n,i)=>n/[30,60,20,12][i]);
function cosine(a,b) {
  const dot=a.reduce((s,n,i)=>s+n*b[i],0);
  return dot/(Math.hypot(...a)*Math.hypot(...b));
}
function exactOrder(rows,target) {
  return rows.map((row,i)=>[i,cosine(row,target)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0]);
}
function history(){return Object.fromEntries(flavors.map(f=>[f,[0,0]]));}
function seedRandom(seed) {
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+0.5)/4294967296;};
}
// Marsaglia–Tsang gamma sampler. Beta parameters are integer counts plus one.
function gamma(k,rng) {
  const d=k-1/3,c=1/Math.sqrt(9*d);
  while(true) {
    const x=Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng());
    const v=(1+c*x)**3;
    if(v<=0)continue;
    const u=rng();
    if(u<1-.0331*x**4||Math.log(u)<.5*x*x+d*(1-v+Math.log(v)))return d*v;
  }
}
function choose(options,stats,policy,rng) {
  if(policy==='epsilon' && rng()<.15)return options[Math.floor(rng()*options.length)];
  const scores=options.map(f=>{
    const [yes,no]=stats[f];
    if(policy==='epsilon')return (yes+1)/(yes+no+2);
    const a=gamma(yes+1,rng), b=gamma(no+1,rng);
    return a/(a+b);
  });
  const best=Math.max(...scores),ties=options.filter((_,i)=>scores[i]===best);
  return ties[Math.floor(rng()*ties.length)];
}
function buildWeek(ranked,stats,policy,rng=Math.random) {
  const counts=new Map(),week=[];
  for(let day=0;day<7;day++)for(const slot of ['breakfast','lunch','dinner']){
    const pool=ranked.filter(m=>m.slot===slot);
    if(!pool.length)throw Error('No eligible meals for '+slot);
    const min=Math.min(...pool.map(m=>counts.get(m.id)||0));
    const fresh=pool.filter(m=>(counts.get(m.id)||0)===min);
    const options=flavors.filter(f=>fresh.some(m=>m.flavor===f));
    const selected=choose(options,stats,policy,rng);
    const meal=fresh.find(m=>m.flavor===selected);
    counts.set(meal.id,min+1);week.push(meal);
  }
  return week;
}
function benchmark(){
  const odds={herbal:.35,spiced:.75,savory:.55};
  return ['thompson','epsilon'].map(policy=>{
    let reward=0,regret=0;
    for(let trial=1;trial<=100;trial++){
      const stats=history(),rng=seedRandom(trial),env=seedRandom(trial+2001);
      for(let round=0;round<100;round++){
        const f=choose(flavors,stats,policy,rng),outcome=env()<odds[f];
        stats[f][outcome?0:1]++;reward+=Number(outcome);regret+=.75-odds[f];
      }
    }
    return {policy,rate:reward/10000,regret:regret/100};
  });
}
if(typeof module!=='undefined')module.exports={meals,diets,targets,scale,exactOrder,history,seedRandom,buildWeek,benchmark};
