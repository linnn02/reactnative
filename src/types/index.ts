export type Card = { id: string; name: string; image: string; };
export type Ingredient = { name: string; measure: string; };
export type Meal = Card & { category: string; instructions: string; ingredients: Ingredient[]; };
export type Item = Ingredient & { key: string; source: string; bought: boolean; };
export type Review = { text: string; photo: string; };
export type Library = { favorites: Meal[]; reviews: Record<string, Review>; };
export type Snapshot = { shopping: Item[]; library: Library; };
export type Stack = { Home: undefined; Details: { id: string; title: string; }; };
export type Tabs = { Search: undefined; Shopping: undefined; Favorites: undefined; };
export type Mode = 'category' | 'ingredient' | 'title'

