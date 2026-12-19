import { shoppingListSlice, add, toggle, removeBought } from '../src/store';
const reduce = shoppingListSlice.reducer;
const meal = { id: '5', name: 'Rice', category: 'Side', image: '', instructions: '', ingredients: [{ name: 'rice', measure: '1 cup' }] };
const list = reduce(undefined, add(meal));
test('slice adds a recipe once', () => expect(reduce(list, add(meal))).toHaveLength(1));
test('slice toggles purchased flag', () => expect(reduce(list, toggle('5:0'))[0].bought).toBe(true));
test('slice removes checked items', () => expect(reduce(reduce(list, toggle('5:0')), removeBought())).toEqual([]));
