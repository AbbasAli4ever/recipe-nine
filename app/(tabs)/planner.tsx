import { AddMealModal } from "@/src/components/planner/AddMealModal";
import { MealType, useMealPlannerStore } from "@/src/store/useMealPlannerStore";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Format "YYYY-MM-DD" -> "Feb 15" */
function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Format week range "Feb 15 - Feb 21, 2026" */
function formatWeekRange(startStr: string): string {
  const start = new Date(startStr + "T12:00:00");
  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  const startMonth = start.toLocaleDateString("en-US", { month: "short" });
  const endMonth = end.toLocaleDateString("en-US", { month: "short" });
  const year = end.getFullYear();

  return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${year}`;
}

/** Get ISO date string for today */
function getTodayStr(): string {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

export default function PlannerScreen() {
  const insets = useSafeAreaInsets();
  const {
    weekStart,
    meals,
    loading,
    goToPreviousWeek,
    goToNextWeek,
    openAddModal,
    removeMeal,
    fetchWeekMeals,
  } = useMealPlannerStore();

  useEffect(() => {
    fetchWeekMeals();
  }, [fetchWeekMeals]);

  const todayStr = getTodayStr();

  // Generate 7 days of the week
  const weekDays = useMemo(() => {
    const days: { date: string; dayName: string; shortDate: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart + "T12:00:00");
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split("T")[0];
      days.push({
        date: dateStr,
        dayName: DAY_NAMES[d.getDay()],
        shortDate: formatShortDate(dateStr),
      });
    }
    return days;
  }, [weekStart]);

  // Index meals by date+mealType for fast lookup
  const mealIndex = useMemo(() => {
    const idx: Record<string, typeof meals> = {};
    for (const m of meals) {
      const key = `${m.date}_${m.mealType}`;
      if (!idx[key]) idx[key] = [];
      idx[key].push(m);
    }
    return idx;
  }, [meals]);

  return (
    <View className="flex-1 bg-[#F5F5F5]">
      {/* ── Green Header ──────────────────────────────────────────────── */}
      <View
        style={{
          backgroundColor: "#009F0B",
          paddingTop: insets.top + 12,
          paddingBottom: 20,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
        }}
      >
        <View className="flex-row items-center gap-3">
          <Ionicons name="calendar" size={28} color="#fff" />
          <View>
            <Text className="text-white text-2xl font-bold">Meal Planner</Text>
            <Text className="text-white/80 text-sm">Plan your week ahead</Text>
          </View>
        </View>
      </View>

      {/* ── Week Navigation ───────────────────────────────────────────── */}
      <View
        className="flex-row items-center justify-between px-5 py-3"
        style={{
          backgroundColor: "#fff",
          borderBottomWidth: 1,
          borderBottomColor: "#EFEFEF",
        }}
      >
        <Pressable className="flex-row items-center" onPress={goToPreviousWeek}>
          <Ionicons name="chevron-back" size={18} color="#333" />
          <Text className="text-sm font-medium text-neutral-700 ml-1">
            Previous
          </Text>
        </Pressable>

        <Text className="text-sm font-semibold text-neutral-800">
          {formatWeekRange(weekStart)}
        </Text>

        <Pressable className="flex-row items-center" onPress={goToNextWeek}>
          <Text className="text-sm font-medium text-neutral-700 mr-1">
            Next
          </Text>
          <Ionicons name="chevron-forward" size={18} color="#333" />
        </Pressable>
      </View>

      {/* ── Day Cards ─────────────────────────────────────────────────── */}
      {loading ? (
        <View className="flex-1 items-center justify-center py-20">
          <ActivityIndicator size="large" color="#009F0B" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-3"
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {weekDays.map((day) => {
            const isToday = day.date === todayStr;

            return (
              <View
                key={day.date}
                className="bg-white rounded-2xl mb-3 p-5"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                {/* Day header */}
                <View className="flex-row items-center justify-between mb-3">
                  <View>
                    <Text className="text-lg font-bold text-neutral-900">
                      {day.dayName}
                    </Text>
                    <Text className="text-sm text-neutral-400">
                      {day.shortDate}
                    </Text>
                  </View>
                  {isToday && (
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{ backgroundColor: "#009F0B" }}
                    >
                      <Text className="text-white text-xs font-semibold">
                        Today
                      </Text>
                    </View>
                  )}
                </View>

                {/* Meal categories */}
                {MEAL_TYPES.map((mealType) => {
                  const key = `${day.date}_${mealType}`;
                  const dayMeals = mealIndex[key] || [];

                  return (
                    <View key={mealType} className="mb-3 flex-row">
                      {/* Full-height vertical bar */}
                      <View
                        style={{
                          width: 3,
                          backgroundColor: "#BDBDBD",
                          borderRadius: 2,
                          marginRight: 8,
                          alignSelf: "stretch",
                        }}
                      />

                      {/* Content column */}
                      <View className="flex-1">
                        {/* Category label */}
                        <Text className="text-sm font-semibold text-neutral-600">
                          {mealType}
                        </Text>

                        {/* Planned meals */}
                        {dayMeals.map((meal) => (
                          <View
                            key={meal.id}
                            className="flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mt-2"
                          >
                            <Text
                              className="text-sm font-medium text-neutral-800 flex-1 mr-2"
                              numberOfLines={1}
                            >
                              {meal.recipeTitle}
                            </Text>
                            <Pressable
                              onPress={() => removeMeal(meal.id)}
                              hitSlop={8}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={20}
                                color="#EF4444"
                              />
                            </Pressable>
                          </View>
                        ))}

                        {/* Add meal button */}
                        <Pressable
                          className="flex-row items-center mt-2"
                          onPress={() => openAddModal(day.date, mealType)}
                        >
                          <Ionicons name="add" size={18} color="#BDBDBD" />
                          <Text className="text-sm text-neutral-400 ml-1">
                            Add meal
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* ── Add Meal Modal ────────────────────────────────────────────── */}
      <AddMealModal />
    </View>
  );
}
