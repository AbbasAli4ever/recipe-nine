import { create } from "zustand";
import { Recipe } from "../services/recipeService";

export interface RecipeMetadata {
  cuisine: string;
  skillLevel: string;
  persons: number;
}

interface RecipeStore {
  recipe: Recipe | null;
  metadata: RecipeMetadata | null;
  setRecipe: (recipe: Recipe, metadata: RecipeMetadata) => void;
  clearRecipe: () => void;
}

export const useRecipeStore = create<RecipeStore>((set) => ({
  recipe: null,
  metadata: null,
  setRecipe: (recipe, metadata) => set({ recipe, metadata }),
  clearRecipe: () => set({ recipe: null, metadata: null }),
}));
