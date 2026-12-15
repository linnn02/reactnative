import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Snapshot } from '../types';
import { createStore, localizeCart, localizeSaved } from '../store';
import { localCart, localMeal } from './russian';

export async function translateSaved(store:ReturnType<typeof createStore>){
  const {shopping,library}=store.getState();
  if(shopping.some(x=>/[a-z]/i.test(x.name+x.measure+x.source))){
    store.dispatch(localizeCart(await localCart(shopping)));
  }
  for(const meal of library.favorites){
    if(/[a-z]/i.test(meal.category+meal.name+meal.instructions)){
      store.dispatch(localizeSaved(await localMeal(meal)));
    }
  }
}
const key = 'mealplanner:v1';
export async function restore() {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return createStore();
  const data: Snapshot = JSON.parse(raw);
  if (!Array.isArray(data?.shopping) || !Array.isArray(data.library?.favorites) || !data.library.reviews) throw Error('Invalid storage');
  return createStore(data);
}
export function persist(store: ReturnType<typeof createStore>, report: (error: boolean) => void) {
  let queue = Promise.resolve();
  function save() {
    const json = JSON.stringify(store.getState());
    queue = queue.then(() => AsyncStorage.setItem(key, json)).then(() => report(false)).catch(() => report(true));
  }
  return { retry: save, unsubscribe: store.subscribe(save) };
}
