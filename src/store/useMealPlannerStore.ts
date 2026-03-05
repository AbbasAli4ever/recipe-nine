import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

// ── Types ─────────────────────────────────────────────────────────────────────

export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface PlannedMeal {
  id: string; // unique id for each planned meal entry
  recipeId: string;
  recipeTitle: string;
  mealType: MealType;
  date: string; // ISO date string "YYYY-MM-DD"
}

interface MealPlannerState {
  /** All planned meals keyed by date -> mealType -> PlannedMeal[] */
  meals: PlannedMeal[];
  /** Currently viewed week start (Sunday) as ISO string */
  weekStart: string;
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
  addMeal: (meal: Omit<PlannedMeal, "id">) => void;
  removeMeal: (id: string) => void;
  openAddModal: (date: string, mealType: MealType) => void;
  closeAddModal: () => void;
  getMealsForDate: (date: string, mealType: MealType) => PlannedMeal[];
  hydrate: () => Promise<void>;
}

const STORAGE_KEY = "meal_planner_meals";

/** Get the Sunday of the week containing the given date */
function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() - day);
  return d.toISOString().split("T")[0];
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const useMealPlannerStore = create<MealPlannerState>((set, get) => ({
  meals: [],
  weekStart: getWeekStart(new Date()),
  isAddModalOpen: false,
  modalDate: new Date().toISOString().split("T")[0],
  modalMealType: "Breakfast",

  setWeekStart: (date) => set({ weekStart: date }),

  goToPreviousWeek: () => {
    const current = new Date(get().weekStart);
    current.setDate(current.getDate() - 7);
    set({ weekStart: current.toISOString().split("T")[0] });
  },

  goToNextWeek: () => {
    const current = new Date(get().weekStart);
    current.setDate(current.getDate() + 7);
    set({ weekStart: current.toISOString().split("T")[0] });
  },

  addMeal: (meal) => {
    const newMeal: PlannedMeal = { ...meal, id: generateId() };
    const updated = [...get().meals, newMeal];
    set({ meals: updated });
    // Persist
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
  },

  removeMeal: (id) => {
    const updated = get().meals.filter((m) => m.id !== id);
    set({ meals: updated });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
  },

  openAddModal: (date, mealType) =>
    set({ isAddModalOpen: true, modalDate: date, modalMealType: mealType }),

  closeAddModal: () => set({ isAddModalOpen: false }),

  getMealsForDate: (date, mealType) =>
    get().meals.filter((m) => m.date === date && m.mealType === mealType),

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        set({ meals: JSON.parse(raw) });
      }
    } catch {
      // ignore
    }
  },
}));
