import {categories, english, localCart, localMeal, measure, names} from '../src/services/russian';
import {createStore,localizeCart,toggle} from '../src/store';
import {search} from '../src/services/api';
const original=globalThis.fetch;
afterEach(()=>{globalThis.fetch=original});
test('category labels and Russian queries',async()=>{
  expect(Object.values(categories).every(x=>/[а-яё]/i.test(x))).toBe(true);
  expect(await english('Чеснок',true)).toBe('garlic');
  expect(await english('СУП',false)).toBe('soup');
  expect(await english('куриная грудка',true)).toBe('chicken breast');
});
test('quantity stays intact',()=>{
  expect(measure('250g')).toBe('250 г');
  expect(measure('1/2 tbsp')).toBe('1/2 ст. л.');
  expect(measure('3 cloves')).toBe('3 зубч.');
});
test('search converts both input and result',async()=>{
  globalThis.fetch=async url=>{
    expect(String(url)).toContain('filter.php?i=chicken_breast');
    return {ok:true,json:async()=>({meals:[{idMeal:'1',strMeal:'Soup'}]})} as Response;
  };
  expect((await search('ingredient','Куриная грудка'))[0].name).toBe('Суп');
});
test('instructions, ingredients and translated result cache',async()=>{
  const mock=jest.fn(async()=>({ok:true,json:async()=>[[['Добавьте соль.']]]} as Response));
  globalThis.fetch=mock;
  const source={id:'1',name:'Soup',category:'Side',instructions:'Add salt.',image:'',ingredients:[{name:'Salt',measure:'1 tsp'}]};
  const result=await localMeal(source);
  expect(result.instructions).toBe('Добавьте соль.');
  expect(result.ingredients).toEqual([{name:'Соль',measure:'1 ч. л.'}]);
  await localMeal(source);
  expect(mock).toHaveBeenCalledTimes(1);
});
test('late translation preserves checkbox and custom review',async()=>{
  const shopping=[{name:'Garlic',source:'Soup',measure:'2 cloves',key:'1:0',bought:false}];
  const library={favorites:[],reviews:{'1':{text:'Great!',photo:'abc.jpg'}}};
  const store=createStore({shopping,library});
  const rows=await localCart(shopping);
  store.dispatch(toggle('1:0'));
  store.dispatch(localizeCart(rows));
  expect(store.getState().shopping[0]).toMatchObject({bought:true,name:'Чеснок',source:'Суп'});
  expect(store.getState().library).toEqual(library);
});
test('failed translation keeps recipe available',async()=>{
  globalThis.fetch=async()=>{throw Error('offline')};
  expect(await names([{name:'Sample dish'}])).toEqual([{name:'Sample dish'}]);
});
