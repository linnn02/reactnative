import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Meal, Item } from '../types';

export const categories: Record<string, string> = {
  Chicken:'Курица', Pasta:'Паста', Seafood:'Морепродукты', Vegetarian:'Вегетарианские блюда',
  Dessert:'Десерты', Beef:'Говядина', Breakfast:'Завтраки', Lamb:'Баранина', Pork:'Свинина',
  Side:'Гарниры', Starter:'Закуски', Vegan:'Веганские блюда', Goat:'Козлятина', Miscellaneous:'Другое'
};
const common: Record<string,string> = {
  'fettucine alfredo':'фетучини «Альфредо»', 'fettuccine':'фетучини', 'penne rigate':'пенне ригате',
  'chilli prawn linguine':'лингвини с креветками и чили', 'grilled mac and cheese sandwich':'горячий сэндвич с макаронами и сыром',
  'italian broccoli & salmon bake':'запеканка с брокколи и лососем по-итальянски',
  'lasagna sandwiches':'сэндвичи с лазаньей', 'mediterranean pasta salad':'средиземноморский салат с пастой',
  'pilchard puttanesca':'паста путтанеска с сардинами', 'salmon pasta broccoli bake':'паста с лососем и брокколи в духовке',
  'seafood fideuà':'фидеуа с морепродуктами', 'tuna and egg briks':'брики с тунцом и яйцом',
  'venetian duck ragu':'утиное рагу по-венециански', 'spaghetti alla carbonara':'спагетти карбонара',
  'spicy arrabiata penne':'острая паста пенне арабьята', 'crushed tomatoes':'измельчённые помидоры',
  'red chile flakes':'хлопья перца чили', 'pecorino romano':'сыр пекорино романо',
  'chopped tomatoes':'нарезанные помидоры', 'garlic clove':'зубчик чеснока', 'garlic cloves':'зубчики чеснока',
  'double cream':'жирные сливки', 'heavy cream':'жирные сливки', 'chicken stock':'куриный бульон',
  garlic:'чеснок', onion:'лук', potato:'картофель', carrot:'морковь', tomato:'помидор',
  cucumber:'огурец', chicken:'курица', 'chicken breast':'куриная грудка', 'chicken thighs':'куриные бёдра',
  egg:'яйцо', eggs:'яйца', salt:'соль', sugar:'сахар', butter:'сливочное масло',
  'olive oil':'оливковое масло', 'vegetable oil':'растительное масло', oil:'масло',
  rice:'рис', pasta:'паста', spaghetti:'спагетти', macaroni:'макароны', cheese:'сыр',
  flour:'мука', milk:'молоко', water:'вода', cream:'сливки', lemon:'лимон', lime:'лайм',
  apple:'яблоко', banana:'банан', chocolate:'шоколад', honey:'мёд', basil:'базилик',
  parsley:'петрушка', pepper:'перец', 'black pepper':'чёрный перец', 'red pepper':'красный перец',
  'tomato puree':'томатное пюре', 'red onion':'красный лук', parmesan:'пармезан',
  'parmesan cheese':'сыр пармезан', mushrooms:'грибы', spinach:'шпинат', broccoli:'брокколи',
  beef:'говядина', pork:'свинина', lamb:'баранина', fish:'рыба', salmon:'лосось',
  tuna:'тунец', prawns:'креветки', bacon:'бекон', bread:'хлеб', salad:'салат',
  soup:'суп', pizza:'пицца', pie:'пирог', cake:'торт', pancakes:'блины', lasagne:'лазанья',
  carbonara:'карбонара', 'spaghetti carbonara':'спагетти карбонара', 'spaghetti bolognese':'спагетти болоньезе',
  'penne all’arrabbiata':'пенне арабьята', 'lasagne al forno':'лазанья в духовке',
  'chicken alfredo primavera':'паста «Альфредо» с курицей и овощами', 'fettuccine alfredo':'фетучини «Альфредо»',
  tomatoes:'помидоры', potatoes:'картошка', onions:'репчатый лук', carrots:'морковка',
  'to taste':'по вкусу', 'as required':'по необходимости', 'for garnish':'для украшения',
  'salt and pepper':'соль и перец', 'a pinch':'щепотка', pinch:'щепотка'
};
const normalize = (s:string) => s.trim().toLowerCase().replace(/ё/g,'е');
const reverse = new Map(Object.entries(common).map(([en,ru])=>[normalize(ru),en]));
const aliases:Record<string,string> = {
  томат:'tomato', томаты:'tomato', картошка:'potato', помидоры:'tomato', яйца:'egg',
  грибы:'mushrooms', куриное:'chicken', куриный:'chicken', макароны:'pasta', блины:'pancakes',
  'куриная грудка':'chicken breast', 'куриный суп':'chicken soup', 'суп с курицей':'chicken soup',
  лазанья:'lasagne', 'томатная паста':'tomato puree', креветки:'prawns'
};
const units:Record<string,string> = {
  kg:'кг', g:'г', gram:'г', grams:'г', gr:'г', mg:'мг', ml:'мл', l:'л', litre:'л', litres:'л',
  tsp:'ч. л.', teaspoon:'ч. л.', teaspoons:'ч. л.', tbsp:'ст. л.', tbs:'ст. л.',
  tablespoon:'ст. л.', tablespoons:'ст. л.', tblsp:'ст. л.', oz:'унц.', lb:'фунт', lbs:'фунт.',
  cups:'стак.', cup:'стак.', cloves:'зубч.', clove:'зубч.', slices:'ломт.', slice:'ломт.',
  pinch:'щепотка', handful:'горсть', bunch:'пучок', can:'банка', cans:'банки', sprigs:'веточки'
};
export function measure(s:string){
  const out=s.replace(/[a-z]+/gi, word=>units[word.toLowerCase()]??word);
  return /[a-z]/i.test(out)?s:out.replace(/(\d)([а-я])/gi,'$1 $2');
}
const cacheKey='mealplanner:translations:ru2';
const cache=new Map<string,string>();
let ready:Promise<void>|undefined;
let writes=Promise.resolve();
async function restore(){
  try{
    const stored=await AsyncStorage.getItem(cacheKey);
    if(stored) for(const [key,value] of JSON.parse(stored)){
      if(typeof key==='string'&&typeof value==='string') cache.set(key,value);
    }
  }catch{ /* The cache is optional. */ }
}
function persist(){
  while(cache.size>1500)cache.delete(cache.keys().next().value!);
  writes=writes.then(()=>AsyncStorage.setItem(cacheKey,JSON.stringify([...cache]))).catch(()=>undefined);
}
async function translate(text:string, target:'en'|'ru'){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8500);
  try{
    const from=target==='ru'?'en':'ru';
    const url='https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl='+from+'&tl='+target+'&q=';
    const response=await fetch(url+encodeURIComponent(text),{signal:controller.signal});
    if(!response.ok)throw Error('Перевод временно недоступен');
    const json:unknown=await response.json();
    if(!Array.isArray(json)||!Array.isArray(json[0]))throw Error('Не удалось прочитать перевод');
    const result=json[0].map((row:unknown)=>Array.isArray(row)&&typeof row[0]==='string'?row[0]:'').join('').trim();
    if(!result)throw Error('Пустой перевод');
    return result;
  }finally{clearTimeout(timer)}
}
export async function english(input:string,ingredient:boolean){
  if(!/[а-яё]/i.test(input))return input;
  const q=normalize(input);
  const local=(ingredient?aliases[q]:undefined)??reverse.get(q)??aliases[q];
  if(local)return local;
  const result=await translate(input.slice(0,100),'en');
  if(!/[a-z]/i.test(result))throw Error('Не удалось перевести поиск');
  return result;
}
function known(s:string){
  if(!/[a-z]/i.test(s))return s;
  const key=normalize(s);
  return Object.prototype.hasOwnProperty.call(common,key)?common[key]:cache.get(s);
}
// Batch individual lines. Never assign a translation to the wrong ingredient.
async function prepare(lines:string[]){
  await (ready??=restore());
  const pending=[...new Set(lines.filter(x=>known(x)===undefined))];
  const groups:string[][]=[];
  for(const text of pending){
    const last=groups[groups.length-1];
    if(!last||last.join('\n').length+text.length>1050)groups.push([text]);
    else last.push(text);
  }
  async function batch(items:string[],depth=0):Promise<void>{
    const result=(await translate(items.join('\n'),'ru')).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(result.length!==items.length&&items.length>1){
      if(depth>=3)return;
      const mid=Math.ceil(items.length/2);
      await batch(items.slice(0,mid),depth+1);
      await batch(items.slice(mid),depth+1);
      return;
    }
    items.forEach((text,i)=>{
      const ru=items.length===1?result.join(' '):result[i];
      if(ru&&/[а-яё]/i.test(ru))cache.set(text,ru);
    });
  }
  if(!pending.length)return;
  async function worker(){
    while(groups.length){
      const group=groups.shift();
      if(group)try{await batch(group)}catch{return}
    }
  }
  await Promise.all([worker(),worker()]);
  persist();
}
const ru=(s:string)=>known(s)??s;
const label=(s:string)=>{const t=ru(s);return t.charAt(0).toUpperCase()+t.slice(1)};
export async function names<T extends {name:string}>(cards:T[]):Promise<T[]>{
  await prepare(cards.map(x=>x.name));
  return cards.map(x=>({...x,name:label(x.name)}));
}
export async function localMeal(meal:Meal):Promise<Meal>{
  const steps=meal.instructions.split(/\r?\n+/).flatMap(line=>
    line.trim().match(/.{1,900}(?:\s+|$)|\S{1,900}/g)??[]).map(s=>s.trim()).filter(Boolean);
  const parts=meal.ingredients.map(x=>({...x,measure:measure(x.measure)}));
  await prepare([meal.name,...parts.flatMap(x=>[x.name,x.measure]),...steps]);
  return {...meal,name:label(meal.name),category:categories[meal.category]??meal.category,
    instructions:steps.map(ru).join('\n\n'),
    ingredients:parts.map(x=>({name:label(x.name),measure:ru(x.measure)}))};
}
export async function localCart(rows:Item[]){
  await prepare(rows.flatMap(x=>[x.name,measure(x.measure),x.source]));
  return rows.map(x=>({...x,name:label(x.name),measure:ru(measure(x.measure)),source:label(x.source)}));
}
export const quickLabel = (value:string) => label(value);
