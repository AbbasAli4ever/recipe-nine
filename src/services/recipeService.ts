import api from "@/src/api/client";

// ── Request / Response Types ──────────────────────────────────────────────────

export type SkillLevel = "Easy" | "Medium" | "Expert";

export interface GenerateRecipeRequest {
  cuisineType: string;
  recipeName: string;
  persons: number;
  skillLvl: SkillLevel;
  dietaryRestrictions?: string;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
}

export interface Recipe {
  id?: number;
  title: string;
  cookingTime: string;
  ingredients: string[];
  steps: string[];
  nutrition: Nutrition;
  imageUrl: string;
}

export interface GenerateRecipeResponse {
  success: boolean;
  data: Recipe;
}

// ── Service ───────────────────────────────────────────────────────────────────

/**
 * Calls POST /recipe/generateRecipe and returns the generated recipe.
 * Requires a valid JWT — the axios interceptor in client.ts attaches the
 * Bearer token automatically. The backend saves the recipe to the DB under
 * the authenticated user's account and caches identical requests for 1 hour.
 */
export async function generateRecipe(
  payload: GenerateRecipeRequest,
): Promise<Recipe> {
  // Normalize all string fields to lowercase so the backend cache key is
  // case-insensitive — "Chicken Karahi" and "chicken karahi" hit the same entry.
  const normalizedPayload: GenerateRecipeRequest = {
    ...payload,
    cuisineType: payload.cuisineType.trim().toLowerCase(),
    recipeName: payload.recipeName.trim().toLowerCase(),
    skillLvl: payload.skillLvl,
    dietaryRestrictions: payload.dietaryRestrictions?.trim().toLowerCase(),
  };

  try {
    const response = await api.post<GenerateRecipeResponse>(
      "/recipe/generateRecipe",
      normalizedPayload,
      { timeout: 35_000 }, // slightly above the backend's 30 s OpenAI timeout
    );

    if (!response.data.success) {
      throw new Error("Recipe generation failed");
    }

    // The backend saves the recipe to the DB and returns the full object.
    // Depending on the response shape, the id may live at different levels.
    const raw: any = response.data.data ?? response.data;
    const recipe: Recipe = {
      id: raw.id ?? raw._id ?? raw.recipeId,
      title: raw.title,
      cookingTime: raw.cookingTime,
      ingredients: raw.ingredients ?? [],
      steps: raw.steps ?? [],
      nutrition: raw.nutrition ?? {
        calories: 0,
        protein: 0,
        carbs: 0,
        fiber: 0,
        fats: 0,
      },
      imageUrl: raw.imageUrl ?? "",
    };

    // If the generate response didn't include an id, fetch the user's
    // recipes and locate the one we just created so we have a real DB id.
    if (!recipe.id) {
      try {
        const listRes = await api.get("/recipe/getRecipes");
        const list: any[] = listRes.data?.data ?? [];
        const match = list.find(
          (r: any) => r.title?.toLowerCase() === recipe.title?.toLowerCase(),
        );
        if (match) {
          recipe.id = match.id ?? match._id;
        }
      } catch {
        // non-critical — the recipe still works, just can't add to meal plan
      }
    }

    return recipe;
  } catch (error: any) {
    // 403 — credits exhausted (interceptor already shows upgrade modal)
    if (error?.response?.status === 403) {
      throw new Error(
        error.response.data?.message ??
          "You've used all your recipe credits. Please upgrade your plan.",
      );
    }

    // 401 — not authenticated (token expired and refresh also failed)
    if (error?.response?.status === 401) {
      throw new Error("Please log in to generate recipes.");
    }

    // 400 — DTO validation errors (message is an array from class-validator)
    if (error?.response?.status === 400) {
      const msg = error.response.data?.message;
      const detail = Array.isArray(msg)
        ? msg.join(", ")
        : String(msg ?? "Validation error");
      throw new Error(detail);
    }

    // 500 — OpenAI failure
    if (error?.response?.status === 500) {
      throw new Error("Recipe generation failed. Please try again.");
    }

    // Network / timeout
    if (error?.code === "ECONNABORTED" || error?.message?.includes("timeout")) {
      throw new Error(
        "Request timed out. The AI is taking too long — please try again.",
      );
    }

    throw new Error(error?.message ?? "An unexpected error occurred.");
  }
}

export async function getRecipe() {
  try {
    const recipes = await api.get("/recipe/getRecipes");
    return recipes.data;
  } catch (error) {
    return error;
  }
}

export async function favoriteRecipe(recipeId: string) {
  try {
    const favRecipe = await api.post("/recipe/favRecipe", { recipeId });
    return favRecipe;
  } catch (error) {
    return error;
  }
}

export async function unfavoriteRecipe(recipeId: string) {
  try {
    const res = await api.delete("/recipe/unfavRecipe", { data: { recipeId } });
    return res;
  } catch (error) {
    return error;
  }
}
