import { create } from "zustand";
import {
  createMeal as apiCreateMeal,
  deleteMeal as apiDeleteMeal,
  getWeekMeals,
  type BackendMeal,
  type BackendMealType,
} from "../services/mealService";

// ── Types ─────────────────────────────────────────────────────────────────────

export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface PlannedMeal {
  id: string; // stringified backend meal id
  recipeId: string;
  recipeTitle: string;
  mealType: MealType;
  date: string; // ISO date string "YYYY-MM-DD"
}

interface MealPlannerState {
  /** All planned meals for the current week */
  meals: PlannedMeal[];
  /** Currently viewed week start (Sunday) as ISO string */
  weekStart: string;
  /** Whether meals are being loaded from the backend */
  loading: boolean;
  /** Whether the add-meal modal is visible */
  isAddModalOpen: boolean;
  /** Pre-filled date for the add-meal modal */
  modalDate: string;
  /** Pre-filled meal type for the add-meal modal */
  modalMealType: MealType;

  // ── Actions ───────────────────────────────────────────────────────────

  setWeekStart: (date: string) => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  addMeal: (meal: Omit<PlannedMeal, "id">) => Promise<void>;
  removeMeal: (id: string) => Promise<void>;
  openAddModal: (date: string, mealType: MealType) => void;
  closeAddModal: () => void;
  getMealsForDate: (date: string, mealType: MealType) => PlannedMeal[];
  fetchWeekMeals: (weekStart?: string) => Promise<void>;
  /** Alias kept for backward compat — calls fetchWeekMeals */
  hydrate: () => Promise<void>;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Get the Sunday of the week containing the given date */
function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() - day);
  return d.toISOString().split("T")[0];
}

/** Map frontend MealType → backend uppercase type */
const MEAL_TYPE_TO_BACKEND: Record<MealType, BackendMealType> = {
  Breakfast: "BREAKFAST",
  Lunch: "LUNCH",
  Dinner: "DINNER",
  Snack: "SNACK",
};

/** Map backend uppercase type → frontend MealType */
const BACKEND_TO_MEAL_TYPE: Record<BackendMealType, MealType> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  SNACK: "Snack",
};

/** Convert a backend meal object to the local PlannedMeal shape */
function toPlannedMeal(m: BackendMeal): PlannedMeal {
  return {
    id: String(m.id),
    recipeId: String(m.recipeId),
    recipeTitle: m.recipe?.title ?? "Unknown Recipe",
    mealType: BACKEND_TO_MEAL_TYPE[m.type] ?? "Breakfast",
    date: m.date.split("T")[0], // "2026-03-05T12:00:00.000Z" → "2026-03-05"
  };
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useMealPlannerStore = create<MealPlannerState>((set, get) => ({
  meals: [],
  weekStart: getWeekStart(new Date()),
  loading: false,
  isAddModalOpen: false,
  modalDate: new Date().toISOString().split("T")[0],
  modalMealType: "Breakfast",

  setWeekStart: (date) => set({ weekStart: date }),

  goToPreviousWeek: () => {
    const current = new Date(get().weekStart);
    current.setDate(current.getDate() - 7);
    const ws = current.toISOString().split("T")[0];
    set({ weekStart: ws });
    get().fetchWeekMeals(ws);
  },

  goToNextWeek: () => {
    const current = new Date(get().weekStart);
    current.setDate(current.getDate() + 7);
    const ws = current.toISOString().split("T")[0];
    set({ weekStart: ws });
    get().fetchWeekMeals(ws);
  },

  addMeal: async (meal) => {
    const recipeIdNum = Number(meal.recipeId);
    if (!recipeIdNum || isNaN(recipeIdNum)) {
      console.warn("addMeal: invalid recipeId", meal.recipeId);
      return;
    }

    try {
      await apiCreateMeal({
        date: `${meal.date}T12:00:00.000Z`,
        type: MEAL_TYPE_TO_BACKEND[meal.mealType],
        recipeId: recipeIdNum,
      });
      // Refetch the current week so the UI updates with fresh data
      await get().fetchWeekMeals();
    } catch (error: any) {
      console.error("Failed to create meal:", error?.message ?? error);
    }
  },

  removeMeal: async (id) => {
    // Optimistic removal — update UI immediately, then call backend
    const previous = get().meals;
    set({ meals: previous.filter((m) => m.id !== id) });
    try {
      await apiDeleteMeal(Number(id));
    } catch (error: any) {
      console.error("Failed to delete meal:", error?.message ?? error);
      // Revert on failure
      set({ meals: previous });
    }
  },

  openAddModal: (date, mealType) =>
    set({ isAddModalOpen: true, modalDate: date, modalMealType: mealType }),

  closeAddModal: () => set({ isAddModalOpen: false }),

  getMealsForDate: (date, mealType) =>
    get().meals.filter((m) => m.date === date && m.mealType === mealType),

  fetchWeekMeals: async (weekStart?: string) => {
    const ws = weekStart ?? get().weekStart;
    set({ loading: true });
    try {
      const backendMeals = await getWeekMeals(ws);
      set({ meals: backendMeals.map(toPlannedMeal) });
    } catch (error: any) {
      console.error("Failed to fetch week meals:", error?.message ?? error);
      // Keep existing meals so the UI doesn't blank out on transient errors
    } finally {
      set({ loading: false });
    }
  },

  hydrate: async () => {
    await get().fetchWeekMeals();
  },
}));
