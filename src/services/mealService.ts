import api from "@/src/api/client";

// ── Types ─────────────────────────────────────────────────────────────────────

/** Backend expects uppercase meal types */
export type BackendMealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export interface CreateMealPayload {
  date: string; // ISO 8601 e.g. "2026-03-05T12:00:00.000Z"
  type: BackendMealType;
  recipeId: number;
}

export interface BackendMeal {
  id: number;
  mealPlanId: number;
  date: string;
  type: BackendMealType;
  recipeId: number;
  recipe?: {
    id: number;
    title: string;
    cookingTime?: string;
    imageUrl?: string;
    [key: string]: any;
  };
}

// ── API calls ─────────────────────────────────────────────────────────────────

/**
 * Creates a meal entry for the authenticated user.
 * The backend auto-creates a MealPlan for the week if none exists.
 */
export async function createMeal(
  payload: CreateMealPayload,
): Promise<BackendMeal> {
  const { data } = await api.post<BackendMeal>("/meal/create", payload);
  return data;
}

/**
 * Returns all meals for the week containing the given date,
 * including full recipe details.
 */
export async function getWeekMeals(weekStart: string): Promise<BackendMeal[]> {
  const { data } = await api.get<{ success: boolean; data: BackendMeal[] }>(
    "/meal/meal-plan",
    { params: { weekStart } },
  );
  return data.data;
}

/**
 * Deletes a meal entry by its ID.
 */
export async function deleteMeal(mealId: number): Promise<void> {
  await api.delete(`/meal/${mealId}`);
}
