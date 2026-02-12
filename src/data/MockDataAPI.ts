import { recipes, categories, ingredients, groceryLists, pantryItems, currentMealPlan, menus } from './dataArrays';
import { Category, Recipe, Ingredient, GroceryList, PantryItem, MealPlan, Menu } from '../types';

// ─── Categories ───────────────────────────────────────────────────────────────

export function getCategoryById(categoryId: number): Category | undefined {
  return categories.find(data => data.id === categoryId);
}

export function getCategoryName(categoryId: number): string {
  return categories.find(data => data.id === categoryId)?.name ?? '';
}

// ─── Ingredients ──────────────────────────────────────────────────────────────

export function getIngredientName(ingredientID: number): string {
  return ingredients.find(data => data.ingredientId === ingredientID)?.name ?? '';
}

export function getIngredientUrl(ingredientID: number): string {
  return ingredients.find(data => data.ingredientId === ingredientID)?.photo_url ?? '';
}

// ─── Recipes ──────────────────────────────────────────────────────────────────

export function getRecipes(categoryId: number): Recipe[] {
  return recipes.filter(data => data.categoryId === categoryId);
}

export function getRecipesByIngredient(ingredientId: number): Recipe[] {
  return recipes.filter(data =>
    data.ingredients.some(index => index[0] === ingredientId)
  );
}

export function getNumberOfRecipes(categoryId: number): number {
  return recipes.filter(data => data.categoryId === categoryId).length;
}

export function getAllIngredients(idArray: [number, string][]): [Ingredient, string][] {
  const result: [Ingredient, string][] = [];
  idArray.forEach(index => {
    const found = ingredients.find(data => data.ingredientId === index[0]);
    if (found) {
      result.push([found, index[1]]);
    }
  });
  return result;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export function getRecipesByIngredientName(ingredientName: string): Recipe[] {
  const nameUpper = ingredientName.toUpperCase();
  const recipesArray: Recipe[] = [];
  ingredients.forEach(data => {
    if (data.name.toUpperCase().includes(nameUpper)) {
      const found = getRecipesByIngredient(data.ingredientId);
      const unique = [...new Set(found)];
      unique.forEach(item => recipesArray.push(item));
    }
  });
  return [...new Set(recipesArray)];
}

export function getRecipesByCategoryName(categoryName: string): Recipe[] {
  const nameUpper = categoryName.toUpperCase();
  const recipesArray: Recipe[] = [];
  categories.forEach(data => {
    if (data.name.toUpperCase().includes(nameUpper)) {
      const found = getRecipes(data.id);
      found.forEach(item => recipesArray.push(item));
    }
  });
  return recipesArray;
}

export function getRecipesByRecipeName(recipeName: string): Recipe[] {
  const nameUpper = recipeName.toUpperCase();
  return recipes.filter(data => data.title.toUpperCase().includes(nameUpper));
}

// ─── Grocery Lists ────────────────────────────────────────────────────────────

export function getGroceryLists(): GroceryList[] {
  return groceryLists;
}

export function getGroceryListById(id: string): GroceryList | undefined {
  return groceryLists.find(list => list.id === id);
}

// ─── Pantry ───────────────────────────────────────────────────────────────────

export function getPantryItems(): PantryItem[] {
  return pantryItems;
}

export function getExpiringSoonItems(daysThreshold: number = 7): PantryItem[] {
  const today = new Date();
  return pantryItems.filter(item => {
    const expiry = new Date(item.expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= daysThreshold;
  });
}

// ─── Meal Planner ─────────────────────────────────────────────────────────────

export function getCurrentMealPlan(): MealPlan {
  return currentMealPlan;
}

// ─── Menus ────────────────────────────────────────────────────────────────────

export function getMenus(): Menu[] {
  return menus;
}

export function getMenuById(id: string): Menu | undefined {
  return menus.find(menu => menu.id === id);
}
