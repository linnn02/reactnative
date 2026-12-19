import {changeInput,makeIndex,filterRows,switchTo,initial,loadIndex,type Report} from '../src/services/searchIndex';
import AsyncStorage from '@react-native-async-storage/async-storage';
const items=[
  {id:'1',name:'Chicken soup',category:'Chicken',image:'',foods:['Chicken breast','Garlic']},
  {id:'2',name:'Carbonara',category:'Pasta',image:'',foods:['Eggs','Parmesan cheese']},
  {id:'3',name:'Cake',category:'Dessert',image:'',foods:['Honey']}
];
const rows=makeIndex(items,new Map([['Chicken soup','Куриный суп']]));
const find=(input:string,mode:'title'|'ingredient'='title')=>filterRows(rows,{...switchTo(mode),input}).map(x=>x.id);
test('second letter and partial word inside a title',()=>{
  expect(find('с')).toHaveLength(3);
  expect(find(' СУ')).toEqual(['1']);
  expect(find('рбо')).toEqual(['2']);
});
test('ingredient prefixes including ё',()=>{
  expect(find('че','ingredient')).toEqual(['1']);
  expect(find('ме','ingredient')).toEqual(['2','3']); // пармезан и мёд
  expect(find('мед','ingredient')).toEqual(['3']);
  expect(find('сы','ingredient')).toEqual(['2']);
});
test('clearing failed search restores the full list',()=>{
  expect(find('ыыы')).toEqual([]);
  expect(find('')).toEqual(['1','2','3']);
  expect(find('   ','ingredient')).toHaveLength(3);
});
test('mode changes never inherit empty results',()=>{
  expect(find('ъъ','ingredient')).toHaveLength(0);
  for(const mode of ['search','title','category','ingredient'] as const)expect(filterRows(rows,switchTo(mode))).toHaveLength(3);
  expect(filterRows(rows,{...initial,category:'Pasta'}).map(r=>r.id)).toEqual(['2']);
  expect(filterRows(rows,initial)).toHaveLength(3);
});
test('page cache and deduplication, including empty letters',async()=>{
  await AsyncStorage.clear();
  const original=globalThis.fetch;
  const mock=jest.fn(async (url:RequestInfo|URL)=>({ok:true,json:async()=>({
    meals:/f=[ab]$/.test(String(url))?[{idMeal:'5',strMeal:'Soup',strIngredient1:'Garlic',strCategory:'Side'}]:null
  })} as Response));
  globalThis.fetch=mock;
  try{
    const reports:Report[]=[];
    for(let i=0;i<2;i++)await loadIndex(false,()=>true,r=>reports.push(r));
    expect(mock).toHaveBeenCalledTimes(26);
    const last=reports[reports.length-1];
    expect(last.rows).toHaveLength(1);
    expect(last.loading).toBe(false);
    expect(last.translating).toBe(false);
  }finally{globalThis.fetch=original}
});


test('visible default search matches both dishes and ingredients',()=>{
  expect(filterRows(rows,changeInput(switchTo('search'),'су')).map(r=>r.id)).toEqual(['1']);
  expect(filterRows(rows,changeInput(switchTo('search'),'че')).map(r=>r.id)).toEqual(['1']);
  expect(filterRows(rows,changeInput(switchTo('search'),'ч'))).toHaveLength(3);
});
test('deleting a failed query clears category too',()=>{
  const miss=changeInput({...initial,category:'Pasta'},'чеснок');
  expect(filterRows(rows,miss)).toHaveLength(0);
  expect(filterRows(rows,changeInput(miss,''))).toHaveLength(3);
  expect(filterRows(rows,changeInput(miss,'  '))).toHaveLength(3);
});
