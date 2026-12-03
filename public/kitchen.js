// Quantities are for one serving. Meat, fish, eggs, grains and legumes are cooked.
const additionalBases = [
 ['breakfast','tomato breakfast toast','herbal',[6,29,5,5],'whole-grain bread, tomato, basil, olive oil'],
 ['breakfast','cumin sweet potato bowl','spiced',[4,32,5,6],'sweet potato, spinach, cumin, olive oil'],
 ['breakfast','scallion quinoa skillet','savory',[6,31,5,4],'quinoa, scallions, ginger, olive oil'],
 ['lunch','tabbouleh plate','herbal',[6,32,6,7],'bulgur, cucumber, parsley, lemon, olive oil'],
 ['lunch','smoky corn tacos','spiced',[5,30,5,5],'corn tortilla, cabbage, paprika, lime'],
 ['lunch','sesame slaw bowl','savory',[5,35,6,5],'rice, cabbage, carrot, sesame oil'],
 ['dinner','lemon orzo skillet','herbal',[7,38,6,4],'orzo, peas, lemon, olive oil'],
 ['dinner','ginger masala dal','spiced',[10,35,4,8],'red lentils, tomato, ginger, cumin'],
 ['dinner','mushroom polenta','savory',[5,32,6,4],'polenta, mushroom, thyme, olive oil']
];
const extraMeals = additionalBases.flatMap(([slot,title,flavor,macro,ingredients],i)=>
 proteins.map(([protein,diet,addition],j)=>({
 id:meals.length+i*proteins.length+j,slot,flavor,diet,name:protein+' '+title,
 ingredients:protein.toLowerCase()+', '+ingredients,macro:macro.map((n,k)=>n+addition[k])
 })));
const catalog=[...meals,...extraMeals];
// Grams per base portion, in the same ingredient order as the base recipe.
const amounts=[[150,4,5],[50,40,1],[100,4,10],[110,50,12,5],[100,60,35,2],[115,50,4,5],[110,45,30,1],[100,45,60,1],[100,80,5,5],
 [55,70,3,5],[150,40,1,5],[120,10,4,5],[120,50,5,12,5],[50,50,1,12],[100,50,35,5],[110,45,12,5],[100,70,4,1],[160,75,1,5]];
const proteinGrams=[140,160,145,100,105,90];
const methods=[
 'Dice the cooked potato. Crisp it in olive oil in a skillet, then fold in the protein and parsley.',
 'Warm the tortilla. Wilt the spinach with cumin and a splash of water, then add the protein and roll.',
 'Simmer cooked rice with ginger and water until creamy. Fold in the protein and finish with scallions.',
 'Fluff the cooked couscous. Dice the cucumber, then toss with the protein, lemon juice and olive oil.',
 'Soften chopped tomato with garam masala and peas. Stir in the protein and serve over rice.',
 'Toss cooked noodles with grated carrot, ginger and sesame oil. Top with the protein.',
 'Simmer diced carrot and celery in water with thyme until tender. Add cooked barley and the protein.',
 'Simmer tomato, turmeric and coconut milk until thickened. Add the protein and spoon over rice.',
 'Stir-fry broccoli and garlic in sesame oil. Fold in the protein and serve over cooked rice.',
 'Toast the bread. Chop tomato and basil, toss with olive oil and spoon over the toast with the protein.',
 'Cube the cooked sweet potato and crisp in olive oil with cumin. Wilt in the spinach and add the protein.',
 'Warm ginger and scallions in olive oil. Stir in cooked quinoa and the protein.',
 'Toss cooked bulgur, diced cucumber and parsley with lemon juice and olive oil. Add the protein.',
 'Warm the tortillas. Season the protein with paprika, add sliced cabbage and finish with lime.',
 'Shred cabbage and carrot. Toss with sesame oil and serve over rice with the protein.',
 'Warm cooked orzo and peas with olive oil and a splash of water. Fold in the protein and squeeze lemon over it.',
 'Simmer cooked red lentils, chopped tomato, ginger and cumin with water until thick. Stir in the protein.',
 'Brown sliced mushrooms in olive oil with thyme. Serve with the protein over warm cooked polenta.'
];
function parts(m){
 const base=Math.floor(m.id/proteins.length),p=m.id%proteins.length;
 return m.ingredients.split(', ').map((name,i)=>({name,grams:i?amounts[base][i-1]:proteinGrams[p]}));
}
function groceries(menu){
 const totals=new Map();
 for(const meal of menu)for(const {name,grams} of parts(meal))totals.set(name,(totals.get(name)||0)+grams);
 return Array.from(totals).sort(([a],[b])=>a.localeCompare(b));
}
function replacement(ranked,menu,index,why){
 const old=menu[index],protein=m=>m.id%proteins.length;
 const options=ranked.filter(m=>m.slot===old.slot && m.id!==old.id &&
   (why!=='protein'||protein(m)!==protein(old)) && (why!=='flavor'||m.flavor!==old.flavor));
 const seen=new Set(menu.map(m=>m.id));
 const priority=m=>(seen.has(m.id)?4:0)+(why==='protein'&&old.flavor!==m.flavor?1:0)+(why==='flavor'&&protein(old)!==protein(m)?1:0);
 return options.sort((a,b)=>priority(a)-priority(b))[0];
}
function dailyNutrition(menu){
 const [protein,carbs,fat,fiber]=menu.reduce((a,m)=>a.map((v,i)=>v+m.macro[i]),[0,0,0,0]);
 return {protein,carbs,fat,fiber,kcal:4*(protein+carbs)+9*fat};
}
