import type { Item, Meal } from '../types';

// Keep each recipe's quantities separate, even when the ingredient is shared.
export function addRecipe(items: Item[], meal: Meal): Item[] {
  const next = items.slice();
  meal.ingredients.forEach(({ name, measure }, i) => {
    const key = meal.id + ':' + i;
    if (!next.some(row => row.key === key)) next.push({ name, measure, key, source: meal.name, bought: false });
  });
  return next;
}
export function toggleItem(items: Item[], key: string) {
  return items.map(row => row.key === key ? { ...row, bought: !row.bought } : row);
}
export function clearBought(items: Item[]) { return items.filter(row => !row.bought); }

