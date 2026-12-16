import AsyncStorage from '@react-native-async-storage/async-storage';
import {byLetter,type Entry} from './api';
import {names,quickLabel} from './russian';
import type {Mode} from '../types';

export type Filters={mode:Mode|'search';input:string;category:string};
export const clean=(q:string)=>q.trim().toLowerCase().replace(/ё/g,'е').replace(/[\s_-]+/g,' ');
export const initial:Filters={mode:'category',input:'',category:''};
export function switchTo(mode:Filters['mode']):Filters{return {...initial,mode}}

const synonyms:Record<string,string>={
  chicken:'курица куриный куриная куриное курицы', potato:'картофель картошка', potatoes:'картофель картошка',
  tomato:'томат помидор',tomatoes:'томаты помидоры',pasta:'паста макароны',beef:'говядина говяжий',
  soup:'суп',garlic:'чеснок', cheese:'сыр',rice:'рис',egg:'яйцо яйца',eggs:'яйцо яйца',onion:'лук',
  fish:'рыба рыбный',carrots:'морковь',cake:'торт',mushrooms:'грибы шампиньоны',pork:'свинина'
};
function tokens(word:string,labels:Map<string,string>){
  const parts=clean(word).split(' ');
  return clean([word,labels.get(word)??quickLabel(word),...parts.map(x=>synonyms[x]??quickLabel(x))].join(' '));
}
export function makeIndex(rows:Entry[],labels:Map<string,string>){
  const foods=new Map<string,string>();
  return rows.map(row=>({
    id:row.id,image:row.image,name:labels.get(row.name)??quickLabel(row.name),category:row.category,
    title:tokens(row.name,labels),
    ingredient:row.foods.map(f=>{
      if(!foods.has(f))foods.set(f,tokens(f,labels));
      return foods.get(f)!;
    })
  }));
}
export function changeInput(filters:Filters,input:string):Filters{
  return clean(input) ? {...filters,input} : switchTo(filters.mode);
}

export function filterRows(rows:ReturnType<typeof makeIndex>,filters:Filters){
  const query=clean(filters.input);
  const available=filters.mode==='category' && filters.category
    ? rows.filter(r=>r.category===filters.category) : rows;
  if(query.length<2)return available;
  const words=query.split(' ');
  const matches=(text:string)=>words.every(w=>text.includes(w));
  return available.filter(row=>{
    if(filters.mode==='ingredient')return row.ingredient.some(matches);
    if(filters.mode==='title')return matches(row.title);
    return matches(row.title)||row.ingredient.some(matches);
  });
}

// Save each letter separately so that a failed request never erases other results.
const alphabet='abcdefghijklmnopqrstuvwxyz'.split('');
const key='mealplanner:catalog:v2:';
type Page={date:number;rows:Entry[]};
export type Report={rows:Entry[];labels:Map<string,string>;loading:boolean;translating:boolean;failed:number};
export async function loadIndex(refresh:boolean,active:()=>boolean,report:(value:Report)=>void){
  const pages=new Map<string,Page>();
  const labels=new Map<string,string>();
  let failed=0;
  function send(loading:boolean,translating:boolean){
    if(!active())return;
    const unique=new Map<string,Entry>();
    for(const letter of alphabet)for(const row of pages.get(letter)?.rows??[])unique.set(row.id,row);
    report({rows:[...unique.values()],labels:new Map(labels),loading,translating,failed});
  }
  try{
    const stored=await AsyncStorage.multiGet(alphabet.map(x=>key+x));
    for(const [k,value] of stored){
      if(!value)continue;
      try{
        const page:Page=JSON.parse(value);
        if(Array.isArray(page.rows)&&page.rows.every(r=>typeof r.name==='string'&&Array.isArray(r.foods)))
          pages.set(k.slice(key.length),page);
      }catch{ /* Refresh just the invalid page. */ }
    }
  }catch{ /* Storage may be unavailable. */ }
  await names([]);
  if(pages.size)send(true,false);
  const missing=alphabet.filter(c=>refresh||Date.now()-(pages.get(c)?.date??0)>86400000);
  async function worker(){
    while(active()&&missing.length){
      const letter=missing.shift()!;
      try{
        const rows=await byLetter(letter);
        if(!active())return;
        const page={date:Date.now(),rows};
        pages.set(letter,page);
        await AsyncStorage.setItem(key+letter,JSON.stringify(page)).catch(()=>undefined);
      }catch{
        failed++;
        if(!pages.size&&failed>=3)missing.length=0;
      }
      if(pages.size<4||missing.length%5===0)send(true,false);
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  if(!active())return;
  const all=[...pages.values()].flatMap(p=>p.rows);
  send(false,all.length>0);
  const words=[...new Set([...all.map(r=>r.name),...all.flatMap(r=>r.foods)])];
  for(let i=0;i<words.length&&active();i+=100){
    const batch=words.slice(i,i+100);
    const translated=await names(batch.map(name=>({name})));
    batch.forEach((word,j)=>labels.set(word,translated[j].name));
    send(false,i+100<words.length);
  }
}

