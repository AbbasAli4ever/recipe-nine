// ─── Core Data Types ──────────────────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  photo_url: string;
}

export interface Ingredient {
  ingredientId: number;
  name: string;
  photo_url: string;
}

export interface Recipe {
  recipeId: number;
  categoryId: number;
  title: string;
  photo_url: string;
  photosArray: string[];
  time: string | number;
  ingredients: [number, string][];
  description: string;
  servings?: number;
}

// ─── Grocery List Types ───────────────────────────────────────────────────────

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  aisle: string;
  checked: boolean;
  ingredientId?: number;
}

export interface GroceryList {
  id: string;
  name: string;
  items: GroceryItem[];
  createdAt: string;
}

// ─── Pantry Types ─────────────────────────────────────────────────────────────

export interface PantryItem {
  id: string;
  ingredientId: number;
  name: string;
  quantity: string;
  expiryDate: string;
  inStock: boolean;
}

// ─── Meal Planner Types ───────────────────────────────────────────────────────

export interface MealSlot {
  recipeId: number;
  recipeName: string;
  recipePhoto: string;
}

export interface DayMeals {
  date: string;
  dayName: string;
  breakfast?: MealSlot;
  lunch?: MealSlot;
  dinner?: MealSlot;
}

export interface MealPlan {
  weekLabel: string;
  days: DayMeals[];
}

// ─── Menus Types ──────────────────────────────────────────────────────────────

export interface Menu {
  id: string;
  name: string;
  description: string;
  photo_url: string;
  mealPlan: DayMeals[];
}

// ─── Navigation Types ─────────────────────────────────────────────────────────

export type RootStackParamList = {
  Home: undefined;
  Categories: undefined;
  Recipe: { item: Recipe };
  RecipesList: { category: Category; title: string };
  Ingredient: { ingredient: number; name: string };
  Search: undefined;
  IngredientsDetails: { ingredients: [number, string][]; title: string };
  GroceryList: undefined;
  Pantry: undefined;
  MealPlanner: undefined;
  Menus: undefined;
};

// ─── Timer Types ──────────────────────────────────────────────────────────────

export interface TimerChip {
  label: string;
  seconds: number;
  stepIndex: number;
}
