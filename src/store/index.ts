import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useSelector, useDispatch } from 'react-redux';
import type { Item, Meal, Library, Review, Snapshot } from '../types';
import { addRecipe, toggleItem, clearBought } from './cart';

export const shoppingListSlice = createSlice({
  name: 'shoppingList', initialState: [] as Item[],
  reducers: {
    localizeCart(state, {payload}: PayloadAction<Item[]>) {
      for(const row of state){
        const translated=payload.find(x=>x.key===row.key);
        if(translated)Object.assign(row,translated,{bought:row.bought});
      }
    },
    add: (state, a: PayloadAction<Meal>) => addRecipe(state, a.payload),
    toggle: (state, a: PayloadAction<string>) => toggleItem(state, a.payload),
    removeBought: state => clearBought(state),
    remove: (state, a: PayloadAction<string>) => state.filter(x => x.key !== a.payload)
  }
});
const librarySlice = createSlice({
  name: 'library', initialState: { favorites: [], reviews: {} } as Library,
  reducers: {
    localizeSaved(state,{payload}:PayloadAction<Meal>){
      const index=state.favorites.findIndex(x=>x.id===payload.id);
      if(index>=0)state.favorites[index]=payload;
    },
    favorite(state, { payload }: PayloadAction<Meal>) {
      const i = state.favorites.findIndex(x => x.id === payload.id);
      if (i < 0) state.favorites.unshift(payload);
      else state.favorites.splice(i, 1);
    },
    review(state, { payload }: PayloadAction<{ id: string; value: Review; }>) {
      state.reviews[payload.id] = payload.value;
    }
  }
});
export const { localizeCart, add, toggle, removeBought, remove } = shoppingListSlice.actions;
export const { localizeSaved, favorite, review } = librarySlice.actions;
export const createStore = (preloadedState?: Snapshot) => configureStore({
  reducer: { shopping: shoppingListSlice.reducer, library: librarySlice.reducer }, preloadedState
});
export const useAppSelector = useSelector.withTypes<Snapshot>();
export const useAppDispatch = useDispatch.withTypes<ReturnType<typeof createStore>['dispatch']>();
export const remaining = (s: Snapshot) => s.shopping.filter(x => !x.bought).length;
