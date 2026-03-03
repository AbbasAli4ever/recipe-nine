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
  isGenerateModalOpen: boolean;
  setRecipe: (recipe: Recipe, metadata: RecipeMetadata) => void;
  clearRecipe: () => void;
  openGenerateModal: () => void;
  closeGenerateModal: () => void;
}

export const useRecipeStore = create<RecipeStore>((set) => ({
  recipe: null,
  metadata: null,
  isGenerateModalOpen: false,
  setRecipe: (recipe, metadata) => set({ recipe, metadata }),
  clearRecipe: () => set({ recipe: null, metadata: null }),
  openGenerateModal: () => set({ isGenerateModalOpen: true }),
  closeGenerateModal: () => set({ isGenerateModalOpen: false }),
}));
