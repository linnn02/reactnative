import type { Mode, Meal, Card } from '../types';
import { names, localMeal, english } from './russian';
type Row = Record<string, unknown>;
const field = (x: unknown) => typeof x === 'string' ? x.trim() : '';
function card(r: Row): Card {
  const id = field(r.idMeal), name = field(r.strMeal);
  if (!id || !name) throw Error('Invalid recipe');
  return { id, name, image: field(r.strMealThumb) };
}
export function parseMeal(r: Row): Meal {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = field(r['strIngredient' + i]);
    if (name) ingredients.push({ name, measure: field(r['strMeasure' + i]) });
  }
  return { ...card(r), ingredients, category: field(r.strCategory), instructions: field(r.strInstructions) };
}
async function request(path: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/' + path, { signal: controller.signal });
    if (!response.ok) throw Error(String(response.status));
    const json: unknown = await response.json();
    if (!json || typeof json !== 'object' || !('meals' in json)) throw Error('Invalid response');
    if (json.meals === null || json.meals === 'no data found') return [];
    if (!Array.isArray(json.meals)) throw Error('Invalid list');
    return json.meals as Row[];
  } finally { clearTimeout(timeout); }
}
export async function search(mode: Mode, q: string) {
  if (mode !== 'category') q = await english(q, mode === 'ingredient');
  const path = { category: 'filter.php?c=', ingredient: 'filter.php?i=', title: 'search.php?s=' }[mode];
  return names((await request(path + encodeURIComponent(mode === 'ingredient' ? q.replace(/ +/g, '_') : q))).map(card));
}
export async function lookup(id: string) {
  const [row] = await request('lookup.php?i=' + encodeURIComponent(id));
  if (!row) throw Error('Missing meal');
  return localMeal(parseMeal(row));
}

export type Entry = Card & { category:string; foods:string[] };
export async function byLetter(letter:string):Promise<Entry[]> {
  return (await request('search.php?f='+encodeURIComponent(letter))).map(row=>{
    const dish=parseMeal(row);
    return {id:dish.id,name:dish.name,image:dish.image,category:dish.category,
      foods:dish.ingredients.map(i=>i.name)};
  });
}
