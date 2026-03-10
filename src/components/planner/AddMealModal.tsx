import { getRecipe } from "@/src/services/recipeService";
import { MealType, useMealPlannerStore } from "@/src/store/useMealPlannerStore";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

/** Format date string "YYYY-MM-DD" to "DayOfWeek, Month DD, YYYY" */
function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Generate next 14 days starting from today */
function getUpcomingDates(count = 14): { date: string; label: string }[] {
  const dates: { date: string; label: string }[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const label =
      i === 0
        ? `Today — ${formatFullDate(dateStr)}`
        : i === 1
          ? `Tomorrow — ${formatFullDate(dateStr)}`
          : formatFullDate(dateStr);
    dates.push({ date: dateStr, label });
  }
  return dates;
}

export interface AddMealModalProps {
  /** When provided, the recipe is fixed (non-changeable) and date becomes selectable */
  fixedRecipe?: { id: string; title: string };
  /** External visibility control (used from recipe-detail) */
  visible?: boolean;
  /** External close handler (used from recipe-detail) */
  onClose?: () => void;
}

export function AddMealModal({
  fixedRecipe,
  visible,
  onClose,
}: AddMealModalProps = {}) {
  const { isAddModalOpen, closeAddModal, modalDate, modalMealType, addMeal } =
    useMealPlannerStore();

  // When used from recipe-detail, visibility & close are controlled externally
  const isVisible = fixedRecipe ? (visible ?? false) : isAddModalOpen;
  const handleClose = fixedRecipe ? (onClose ?? (() => {})) : closeAddModal;

  const [selectedMealType, setSelectedMealType] =
    useState<MealType>(modalMealType);
  const [showMealTypeDropdown, setShowMealTypeDropdown] = useState(false);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [showRecipeDropdown, setShowRecipeDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Date selection (only used in fixedRecipe mode)
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const upcomingDates = getUpcomingDates(14);

  // Sync modal meal type when it opens
  useEffect(() => {
    if (isVisible) {
      setSelectedMealType(fixedRecipe ? "Breakfast" : modalMealType);
      setSelectedRecipe(
        fixedRecipe ? { id: fixedRecipe.id, title: fixedRecipe.title } : null,
      );
      setShowMealTypeDropdown(false);
      setShowRecipeDropdown(false);
      setShowDateDropdown(false);
      setSubmitError(null);
      if (fixedRecipe) {
        setSelectedDate(new Date().toISOString().split("T")[0]);
      }
    }
  }, [isVisible, modalMealType, fixedRecipe]);

  // Fetch recipes when modal opens (only in planner mode, not fixedRecipe)
  useEffect(() => {
    if (isVisible && !fixedRecipe) {
      setLoading(true);
      getRecipe()
        .then((res: any) => {
          setRecipes(res.data || []);
        })
        .catch(() => setRecipes([]))
        .finally(() => setLoading(false));
    }
  }, [isVisible, fixedRecipe]);

  const effectiveDate = fixedRecipe ? selectedDate : modalDate;

  const handleAddToPlan = async () => {
    if (!selectedRecipe || submitting) return;
    let recipeId = String(selectedRecipe.id ?? "");

    // If the recipe has no id (e.g. freshly generated), look it up by title
    if (!recipeId || recipeId === "undefined" || recipeId === "null") {
      setSubmitting(true);
      setSubmitError(null);
      try {
        const res = await getRecipe();
        const list: any[] = res?.data ?? [];
        const match = list.find(
          (r: any) =>
            r.title?.toLowerCase() === selectedRecipe.title?.toLowerCase(),
        );
        if (match) {
          recipeId = String(match.id ?? match._id ?? "");
        }
      } catch {
        // ignore — fall through to the error below
      }
      if (!recipeId || recipeId === "undefined" || recipeId === "null") {
        setSubmitting(false);
        setSubmitError(
          "Could not find this recipe in your saved recipes. Please try again.",
        );
        return;
      }
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await addMeal({
        recipeId,
        recipeTitle: selectedRecipe.title,
        mealType: selectedMealType,
        date: effectiveDate,
      });
      handleClose();
    } catch (e: any) {
      setSubmitError(e?.message ?? "Failed to add meal. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable
        className="flex-1 justify-center items-center"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        onPress={handleClose}
      >
        <Pressable
          className="bg-white rounded-2xl w-[90%] max-w-[400px] p-6"
          onPress={() => {
            setShowMealTypeDropdown(false);
            setShowRecipeDropdown(false);
            setShowDateDropdown(false);
          }}
        >
          {/* Header */}
          <View className="flex-row justify-between items-center mb-5">
            <Text className="text-xl font-bold text-neutral-900">
              Add Meal to Plan
            </Text>
            <Pressable onPress={handleClose}>
              <Ionicons name="close" size={24} color="#666" />
            </Pressable>
          </View>

          {/* ── Date ─────────────────────────────────────────────────────── */}
          <Text className="text-sm font-semibold text-neutral-800 mb-1">
            Date
          </Text>
          {fixedRecipe ? (
            /* Date dropdown — selectable in recipe-detail mode */
            <View className="mb-4" style={{ zIndex: 30 }}>
              <Pressable
                className="flex-row items-center justify-between bg-gray-100 rounded-lg px-4 py-3"
                onPress={() => {
                  setShowDateDropdown(!showDateDropdown);
                  setShowMealTypeDropdown(false);
                  setShowRecipeDropdown(false);
                }}
              >
                <Text
                  className="text-sm text-neutral-800 flex-1 mr-2"
                  numberOfLines={1}
                >
                  {formatFullDate(selectedDate)}
                </Text>
                <Ionicons
                  name={showDateDropdown ? "chevron-up" : "chevron-down"}
                  size={18}
                  color="#666"
                />
              </Pressable>
              {showDateDropdown && (
                <View
                  className="bg-white rounded-lg mt-1 border border-gray-200"
                  style={{
                    position: "absolute",
                    top: 48,
                    left: 0,
                    right: 0,
                    zIndex: 40,
                    elevation: 5,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    maxHeight: 200,
                  }}
                >
                  <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                    {upcomingDates.map((d) => (
                      <Pressable
                        key={d.date}
                        className="px-4 py-3 border-b border-gray-100"
                        onPress={() => {
                          setSelectedDate(d.date);
                          setShowDateDropdown(false);
                        }}
                      >
                        <Text
                          className="text-sm"
                          numberOfLines={1}
                          style={{
                            color: d.date === selectedDate ? "#009F0B" : "#333",
                            fontWeight: d.date === selectedDate ? "600" : "400",
                          }}
                        >
                          {d.label}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          ) : (
            /* Read-only date in planner mode */
            <Text className="text-sm text-neutral-500 mb-4">
              {formatFullDate(modalDate)}
            </Text>
          )}

          {/* ── Meal Type Dropdown ───────────────────────────────────────── */}
          <Text className="text-sm font-semibold text-neutral-800 mb-2">
            Meal Type
          </Text>
          <View className="mb-4" style={{ zIndex: 20 }}>
            <Pressable
              className="flex-row items-center justify-between bg-gray-100 rounded-lg px-4 py-3"
              onPress={() => {
                setShowMealTypeDropdown(!showMealTypeDropdown);
                setShowRecipeDropdown(false);
                setShowDateDropdown(false);
              }}
            >
              <Text className="text-sm text-neutral-800">
                {selectedMealType}
              </Text>
              <Ionicons
                name={showMealTypeDropdown ? "chevron-up" : "chevron-down"}
                size={18}
                color="#666"
              />
            </Pressable>
            {showMealTypeDropdown && (
              <View
                className="bg-white rounded-lg mt-1 border border-gray-200"
                style={{
                  position: "absolute",
                  top: 48,
                  left: 0,
                  right: 0,
                  zIndex: 30,
                  elevation: 5,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                }}
              >
                {MEAL_TYPES.map((type) => (
                  <Pressable
                    key={type}
                    className="px-4 py-3 border-b border-gray-100"
                    onPress={() => {
                      setSelectedMealType(type);
                      setShowMealTypeDropdown(false);
                    }}
                  >
                    <Text
                      className="text-sm"
                      style={{
                        color: type === selectedMealType ? "#009F0B" : "#333",
                        fontWeight: type === selectedMealType ? "600" : "400",
                      }}
                    >
                      {type}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* ── Recipe ───────────────────────────────────────────────────── */}
          <Text className="text-sm font-semibold text-neutral-800 mb-2">
            Recipe
          </Text>
          {fixedRecipe ? (
            /* Fixed recipe — not changeable */
            <View className="mb-6">
              <View className="bg-gray-100 rounded-lg px-4 py-3">
                <Text className="text-sm text-neutral-800" numberOfLines={1}>
                  {fixedRecipe.title}
                </Text>
              </View>
            </View>
          ) : (
            /* Recipe dropdown — selectable in planner mode */
            <View className="mb-6" style={{ zIndex: 10 }}>
              <Pressable
                className="flex-row items-center justify-between bg-gray-100 rounded-lg px-4 py-3"
                onPress={() => {
                  setShowRecipeDropdown(!showRecipeDropdown);
                  setShowMealTypeDropdown(false);
                  setShowDateDropdown(false);
                }}
              >
                <Text
                  className="text-sm flex-1 mr-2"
                  numberOfLines={1}
                  style={{ color: selectedRecipe ? "#333" : "#999" }}
                >
                  {selectedRecipe ? selectedRecipe.title : "Select a recipe"}
                </Text>
                <Ionicons
                  name={showRecipeDropdown ? "chevron-up" : "chevron-down"}
                  size={18}
                  color="#666"
                />
              </Pressable>
              {showRecipeDropdown && (
                <View
                  className="bg-white rounded-lg mt-1 border border-gray-200"
                  style={{
                    position: "absolute",
                    top: 48,
                    left: 0,
                    right: 0,
                    zIndex: 30,
                    elevation: 5,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    maxHeight: 200,
                  }}
                >
                  {loading ? (
                    <View className="py-4 items-center">
                      <ActivityIndicator size="small" color="#009F0B" />
                    </View>
                  ) : recipes.length === 0 ? (
                    <View className="py-4 items-center">
                      <Text className="text-sm text-neutral-400">
                        No recipes found
                      </Text>
                    </View>
                  ) : (
                    <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                      {recipes.map((recipe: any, index: number) => (
                        <Pressable
                          key={recipe._id || recipe.id || index}
                          className="px-4 py-3 border-b border-gray-100"
                          onPress={() => {
                            setSelectedRecipe(recipe);
                            setShowRecipeDropdown(false);
                          }}
                        >
                          <Text
                            className="text-sm"
                            numberOfLines={1}
                            style={{
                              color:
                                selectedRecipe?.title === recipe.title
                                  ? "#009F0B"
                                  : "#333",
                              fontWeight:
                                selectedRecipe?.title === recipe.title
                                  ? "600"
                                  : "400",
                            }}
                          >
                            {recipe.title}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}
            </View>
          )}

          {/* Error message */}
          {submitError ? (
            <View
              className="mb-3 rounded-xl px-4 py-3"
              style={{
                backgroundColor: "#fef2f2",
                borderColor: "#fca5a5",
                borderWidth: 1,
              }}
            >
              <Text className="text-red-600 text-sm">{submitError}</Text>
            </View>
          ) : null}

          {/* Add to Plan Button */}
          <Pressable
            className="rounded-xl py-4 items-center flex-row justify-center gap-2"
            style={{
              backgroundColor:
                selectedRecipe && !submitting ? "#009F0B" : "#B0B0B0",
            }}
            onPress={handleAddToPlan}
            disabled={!selectedRecipe || submitting}
          >
            {submitting ? (
              <ActivityIndicator color="white" size="small" />
            ) : null}
            <Text className="text-white text-base font-semibold">
              {submitting ? "Adding…" : "Add to Plan"}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
