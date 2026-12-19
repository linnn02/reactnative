import { addRecipe, toggleItem, clearBought } from '../src/store/cart';
import { parseMeal } from '../src/services/api';
const meal = parseMeal({ idMeal: '1', strMeal: 'Soup', strIngredient1: ' Salt ', strMeasure1: '1 tsp', strIngredient2: ' ', strIngredient3: 'Water' });
const rows = addRecipe([], meal);
test('parser skips empty fields and preserves measures', () => {
  expect(meal.ingredients).toEqual([{ name: 'Salt', measure: '1 tsp' }, { name: 'Water', measure: '' }]);
});
test('adds all ingredients', () => expect(rows.map(x => x.name)).toEqual(['Salt', 'Water']));
test('repeated add keeps the checked state', () => {
  const checked = toggleItem(rows, '1:0');
  expect(addRecipe(checked, meal)).toEqual(checked);
});
test('toggle does not mutate the previous state', () => {
  expect(toggleItem(rows, '1:0').map(x => x.bought)).toEqual([true, false]);
  expect(rows[0].bought).toBe(false);
});
test('only purchased items disappear', () => expect(clearBought(toggleItem(rows, '1:0'))).toEqual([rows[1]]));
test('different recipes keep separate portions', () => expect(addRecipe(rows, { ...meal, id: '2' })).toHaveLength(4));
