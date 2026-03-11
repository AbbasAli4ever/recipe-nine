import { AddMealModal } from "@/src/components/planner/AddMealModal";
import { useRecipeStore } from "@/src/store/useRecipeStore";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HERO_HEIGHT = 260;
const CARD_OVERLAP = 28;

// Generic food placeholder — shown because the recipe API doesn't return images
// const HERO_IMAGE =
//   "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&h=600&fit=crop";

type Tab = "Ingredients" | "Recipe" | "Nutrition";
const TABS: Tab[] = ["Ingredients", "Recipe", "Nutrition"];

/** Converts "1 lb chicken breast" → "1 Lb Chicken Breast" */
function toTitleCase(str: string) {
  return str.toLowerCase().replace(/(?:^|\s)\S/g, (c) => c.toUpperCase());
}

// ── Cooking Mode helpers ────────────────────────────────────────────────────

/** Splits "Title: Description" or returns empty title with full text as description. */
function parseStepContent(step: string): {
  title: string;
  description: string;
} {
  const colonIdx = step.indexOf(":");
  if (colonIdx > 0 && colonIdx < 50) {
    return {
      title: step.slice(0, colonIdx).trim(),
      description: step.slice(colonIdx + 1).trim(),
    };
  }
  return { title: "", description: step };
}

/** Extracts a duration in seconds from text like "5 minutes", "30 seconds", "3-4 minutes". */
function extractTimerSeconds(text: string): number | null {
  const rangeMin = text.match(/(\d+)\s*[-–]\s*(\d+)\s*minutes?/i);
  if (rangeMin) return parseInt(rangeMin[1]) * 60;
  const mins = text.match(/(\d+(?:\.\d+)?)\s*minutes?/i);
  if (mins) return Math.round(parseFloat(mins[1]) * 60);
  const secs = text.match(/(\d+)\s*seconds?/i);
  if (secs) return parseInt(secs[1]);
  return null;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m} : ${s.toString().padStart(2, "0")}`;
}

// ── Cooking Mode Screen ─────────────────────────────────────────────────────

interface CookingModeProps {
  steps: string[];
  recipeTitle: string;
  onClose: () => void;
  onGoToHome: () => void;
}

function CookingModeScreen({
  steps,
  recipeTitle,
  onClose,
  onGoToHome,
}: CookingModeProps) {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showCompletion, setShowCompletion] = useState(false);

  // Timer
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSteps = steps.length;
  const stepText = steps[currentStep] ?? "";
  const { title: stepTitle, description: stepDescription } =
    parseStepContent(stepText);
  const stepTimerDuration = extractTimerSeconds(stepText);
  const isCompleted = completedSteps.has(currentStep);
  const progress = (currentStep + 1) / totalSteps;

  // Reset timer whenever the step changes
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerRunning(false);
    setTimerStarted(false);
    setTimerSeconds(extractTimerSeconds(steps[currentStep] ?? "") ?? 0);
  }, [currentStep, steps]);

  // Tick
  useEffect(() => {
    if (timerRunning) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
            setTimerRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerRunning]);

  function handleStartTimer() {
    if (stepTimerDuration) setTimerSeconds(stepTimerDuration);
    setTimerStarted(true);
    setTimerRunning(true);
  }

  function handlePauseResume() {
    setTimerRunning((r) => !r);
  }

  function handleResetTimer() {
    setTimerRunning(false);
    setTimerStarted(false);
    if (stepTimerDuration) setTimerSeconds(stepTimerDuration);
  }

  function handlePrevious() {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  }

  function handleMarkComplete() {
    setCompletedSteps((prev) => new Set(prev).add(currentStep));
    if (currentStep < totalSteps - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setShowCompletion(true);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#ECECEC" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#ECECEC" />

      {/* ── Header: close button + title + step text ─────────────────────── */}
      <View
        style={{
          paddingTop: insets.top,
          paddingHorizontal: 20,
          paddingBottom: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Close button */}
        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            left: 16,
            top: insets.top,
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons name="close" size={18} color="#1A1A1A" />
        </Pressable>

        <Text
          className="max-w-[200px] text-center font-inter mx-auto "
          style={{ fontSize: 18, fontWeight: "500", color: "#3A3A3A" }}
        >
          {recipeTitle}
        </Text>
        <Text style={{ fontSize: 13, color: "#6A6A6A", marginTop: 2 }}>
          Step {currentStep + 1} of {totalSteps}
        </Text>
      </View>

      {/* ── Progress bar — directly below the header text ────────────────── */}

      <View className="px-3">
        <View
          className="rounded-xl"
          style={{
            height: 6,
            backgroundColor: "#D4D4D4",
            marginHorizontal: 0,
          }}
        >
          <View
            className="rounded-xl"
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: "#009F0B",
            }}
          />
        </View>
      </View>

      {/* ── Step card — pinned at 30 % from the top of the screen ────────── */}
      <View
        style={{
          position: "absolute",
          top: "30%",
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >
        {/* Step number circle */}
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: "#2D4A3E",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: -22,
            zIndex: 1,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>
            {currentStep + 1}
          </Text>
        </View>

        {/* Card */}
        <View
          style={{
            width: "100%",
            backgroundColor: "#fff",
            borderRadius: 20,
            padding: 24,
            paddingTop: 38,
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          {stepTitle ? (
            <Text
              style={{
                fontSize: 17,
                fontWeight: "700",
                color: "#1A1A1A",
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              {stepTitle}
            </Text>
          ) : null}
          <Text
            style={{
              fontSize: 15,
              color: "#1A1A1A",
              textAlign: "center",
              lineHeight: 24,
            }}
          >
            {stepDescription || stepText}
          </Text>
        </View>
      </View>

      {/* ── Timer — pinned at 65 % from top (= 35 % from bottom) ─────────── */}
      {stepTimerDuration !== null && (
        <View
          style={{
            position: "absolute",
            top: "55%",
            left: 20,
            right: 20,
          }}
        >
          {!timerStarted ? (
            <Pressable
              onPress={handleStartTimer}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                backgroundColor: "#009F0B",
                borderRadius: 14,
                paddingVertical: 16,
              }}
            >
              <Ionicons name="timer-outline" size={20} color="#fff" />
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
                Start Timer
              </Text>
            </Pressable>
          ) : (
            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 20,
                padding: 24,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  marginBottom: 8,
                }}
              >
                <Ionicons name="timer-outline" size={16} color="#6A6A6A" />
                <Text style={{ fontSize: 14, color: "#6A6A6A" }}>
                  Timer Running
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 52,
                  fontWeight: "700",
                  color: "#1A1A1A",
                  letterSpacing: 2,
                }}
              >
                {formatTime(timerSeconds)}
              </Text>
              <View style={{ flexDirection: "row", gap: 20, marginTop: 14 }}>
                <Pressable
                  onPress={handlePauseResume}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: "#F0F0F0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name={timerRunning ? "pause" : "play"}
                    size={18}
                    color="#1A1A1A"
                  />
                </Pressable>
                <Pressable
                  onPress={handleResetTimer}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: "#F0F0F0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="refresh" size={18} color="#1A1A1A" />
                </Pressable>
              </View>
            </View>
          )}
        </View>
      )}

      {/* ── Dot indicators ────────────────────────────────────────────────── */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
          position: "absolute",
          bottom: (insets.bottom > 0 ? insets.bottom : 16) + 76,
          left: 0,
          right: 0,
        }}
      >
        {steps.map((_, idx) => (
          <View
            key={idx}
            style={{
              width: idx === currentStep ? 20 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: idx === currentStep ? "#1A1A1A" : "#C4C4C4",
            }}
          />
        ))}
      </View>

      {/* Recipe Completion Overlay */}
      {showCompletion && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            zIndex: 999,
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 24,
              paddingHorizontal: 24,
              paddingTop: 36,
              paddingBottom: 28,
              width: "100%",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: "#009F0B",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <Ionicons name="checkmark" size={40} color="#fff" />
            </View>

            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: "#1A1A1A",
                marginBottom: 8,
              }}
            >
              Recipe completed!
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: "#6B6B6B",
                marginBottom: 28,
              }}
            >
              Great job! Enjoy your meal!
            </Text>

            <Pressable
              onPress={onClose}
              style={{
                width: "100%",
                backgroundColor: "#009F0B",
                borderRadius: 14,
                paddingVertical: 16,
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}>
                Recipe Screen
              </Text>
            </Pressable>

            <Pressable
              onPress={onGoToHome}
              style={{
                width: "100%",
                borderWidth: 1.5,
                borderColor: "#009F0B",
                borderRadius: 14,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text
                style={{ color: "#009F0B", fontWeight: "600", fontSize: 16 }}
              >
                Back to Home
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* ── Bottom navigation buttons ─────────────────────────────────────── */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
          gap: 12,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
          backgroundColor: "#ECECEC",
          borderTopWidth: 1,
          borderTopColor: "#DCDCDC",
        }}
      >
        <Pressable
          onPress={handlePrevious}
          disabled={currentStep === 0}
          style={{
            flex: 1,
            borderWidth: 1.5,
            borderColor: currentStep === 0 ? "#CCCCCC" : "#009F0B",
            borderRadius: 14,
            paddingVertical: 14,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 4,
          }}
        >
          <Ionicons
            name="chevron-back"
            size={16}
            color={currentStep === 0 ? "#CCCCCC" : "#009F0B"}
          />
          <Text
            style={{
              color: currentStep === 0 ? "#CCCCCC" : "#009F0B",
              fontWeight: "600",
              fontSize: 15,
            }}
          >
            Previous
          </Text>
        </Pressable>

        <Pressable
          onPress={handleMarkComplete}
          style={{
            flex: 1,
            borderWidth: 1.5,
            borderColor: "#009F0B",
            borderRadius: 14,
            paddingVertical: 14,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 4,
            backgroundColor: isCompleted ? "#009F0B" : "transparent",
          }}
        >
          {isCompleted && <Ionicons name="checkmark" size={16} color="#fff" />}
          <Text
            style={{
              color: isCompleted ? "#fff" : "#009F0B",
              fontWeight: "600",
              fontSize: 15,
            }}
          >
            {isCompleted ? "Completed" : "Mark Complete"}
          </Text>
          {!isCompleted && (
            <Ionicons name="chevron-forward" size={16} color="#009F0B" />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export default function RecipeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { recipe, metadata } = useRecipeStore();
  const [activeTab, setActiveTab] = useState<Tab>("Ingredients");
  const [cookingMode, setCookingMode] = useState(false);
  const [mealPlanModalOpen, setMealPlanModalOpen] = useState(false);

  if (!recipe) {
    router.back();
    return null;
  }

  const maxMacro = Math.max(
    recipe.nutrition.protein,
    recipe.nutrition.carbs,
    recipe.nutrition.fats,
    recipe.nutrition.fiber,
    1,
  );

  const HERO_IMAGE = recipe.imageUrl;

  const macros = [
    { label: "Protein", value: recipe.nutrition.protein, color: "#4285F4" },
    { label: "Carbs", value: recipe.nutrition.carbs, color: "#F4B400" },
    { label: "Fat", value: recipe.nutrition.fats, color: "#EA4335" },
    { label: "Fiber", value: recipe.nutrition.fiber, color: "#34A853" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      {/* ── Hero Image ─────────────────────────────────────────────────────── */}
      <View style={{ height: HERO_HEIGHT }}>
        <Image
          source={{ uri: HERO_IMAGE }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />

        {/* Semi-transparent scrim at the top so buttons are readable */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: insets.top,
            backgroundColor: "rgba(0,0,0,0.15)",
          }}
        />

        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={{
            position: "absolute",
            top: insets.top + 12,
            left: 16,
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: "rgba(255,255,255,0.88)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="chevron-back" size={20} color="#1A1A1A" />
        </Pressable>
      </View>

      {/* ── Content card (overlaps hero) ───────────────────────────────────── */}
      <View
        style={{
          flex: 1,
          backgroundColor: "#fff",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          marginTop: -CARD_OVERLAP,
        }}
      >
        {/* ── Fixed header: title, tags, stats, tab switcher ─────────────── */}
        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          {/* Title */}
          <Text
            style={{
              fontSize: 24,
              fontWeight: "700",
              color: "#1A1A1A",
              marginBottom: 10,
              fontFamily: "Inter",
            }}
          >
            {recipe.title}
          </Text>

          {/* Cuisine + skill tags */}
          <View
            style={{
              flexDirection: "row",
              gap: 8,
              marginBottom: 14,
              flexWrap: "wrap",
            }}
          >
            {metadata?.cuisine ? (
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 20,
                  backgroundColor: "#F0F0F0",
                }}
              >
                <Text style={{ fontSize: 13, color: "#1A1A1A" }}>
                  {metadata.cuisine}
                </Text>
              </View>
            ) : null}
            {metadata?.skillLevel ? (
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 20,
                  backgroundColor: "#F0F0F0",
                }}
              >
                <Text style={{ fontSize: 13, color: "#1A1A1A" }}>
                  {metadata.skillLevel}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Stats row: time | servings | calories */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <Ionicons name="time-outline" size={16} color="#1A1A1A" />
              <Text style={{ fontSize: 13, color: "#1A1A1A" }}>
                {recipe.cookingTime}
              </Text>
            </View>

            <Text
              style={{
                marginHorizontal: 10,
                color: "#CCCCCC",
                fontSize: 18,
                lineHeight: 20,
              }}
            >
              |
            </Text>

            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <Ionicons name="people-outline" size={16} color="#1A1A1A" />
              <Text style={{ fontSize: 13, color: "#1A1A1A" }}>
                {metadata?.persons ?? 1}{" "}
                {(metadata?.persons ?? 1) === 1 ? "serving" : "servings"}
              </Text>
            </View>

            <Text
              style={{
                marginHorizontal: 10,
                color: "#CCCCCC",
                fontSize: 18,
                lineHeight: 20,
              }}
            >
              |
            </Text>

            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <Ionicons name="flame-outline" size={16} color="#1A1A1A" />
              <Text style={{ fontSize: 13, color: "#1A1A1A" }}>
                {recipe.nutrition.calories} cal
              </Text>
            </View>
          </View>

          {/* ── Tab switcher (fixed) ────────────────────────────────────────── */}
          <View
            style={{
              flexDirection: "row",
              backgroundColor: "#F2F2F2",
              borderRadius: 14,
              padding: 4,
              marginBottom: 18,
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={{
                    flex: 1,
                    paddingVertical: 9,
                    borderRadius: 11,
                    alignItems: "center",
                    backgroundColor: active ? "#fff" : "transparent",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: active ? 0.07 : 0,
                    shadowRadius: 3,
                    elevation: active ? 2 : 0,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: active ? "600" : "400",
                      color: active ? "#1A1A1A" : "#8A8A8A",
                    }}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Scrollable tab content only ─────────────────────────────────── */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        >
          {activeTab === "Ingredients" && (
            <View>
              {recipe.ingredients.map((item, idx) => (
                <View key={idx} style={{ marginBottom: 18 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "600",
                      color: "#1A1A1A",
                      lineHeight: 21,
                    }}
                  >
                    {toTitleCase(item)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Recipe (steps) tab ────────────────────────────────────────── */}
          {activeTab === "Recipe" && (
            <View>
              {recipe.steps.map((step, idx) => (
                <React.Fragment key={idx}>
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 14,
                      paddingVertical: 16,
                    }}
                  >
                    {/* Numbered badge */}
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        backgroundColor: "#2D2D2D",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontSize: 13,
                          fontWeight: "700",
                        }}
                      >
                        {idx + 1}
                      </Text>
                    </View>

                    <Text
                      style={{
                        flex: 1,
                        fontSize: 14,
                        color: "#1A1A1A",
                        lineHeight: 22,
                      }}
                    >
                      {step}
                    </Text>
                  </View>

                  {/* Divider between steps */}
                  {idx < recipe.steps.length - 1 && (
                    <View
                      style={{
                        height: 1,
                        backgroundColor: "#F0F0F0",
                      }}
                    />
                  )}
                </React.Fragment>
              ))}
            </View>
          )}

          {/* ── Nutrition tab ─────────────────────────────────────────────── */}
          {activeTab === "Nutrition" && (
            <View>
              {/* Big calorie number */}
              <View style={{ alignItems: "center", marginBottom: 28 }}>
                <Text
                  style={{
                    fontSize: 64,
                    fontWeight: "800",
                    color: "#1A1A1A",
                    lineHeight: 72,
                  }}
                >
                  {recipe.nutrition.calories}
                </Text>
                <Text style={{ fontSize: 14, color: "#8A8A8A" }}>
                  Calories Per Serving
                </Text>
              </View>

              {/* Macro bars */}
              <View style={{ gap: 18 }}>
                {macros.map((m) => (
                  <View key={m.label}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        marginBottom: 7,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: "#1A1A1A",
                        }}
                      >
                        {m.label}
                      </Text>
                      <Text style={{ fontSize: 14, color: "#1A1A1A" }}>
                        {m.value}g
                      </Text>
                    </View>

                    {/* Track */}
                    <View
                      style={{
                        height: 8,
                        backgroundColor: "#EBEBEB",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      {/* Fill */}
                      <View
                        style={{
                          width: `${Math.min(
                            100,
                            (m.value / maxMacro) * 100,
                          )}%`,
                          height: "100%",
                          backgroundColor: m.color,
                          borderRadius: 4,
                        }}
                      />
                    </View>
                  </View>
                ))}
              </View>

              <Text
                style={{
                  fontSize: 12,
                  color: "#9E9E9E",
                  marginTop: 22,
                  textAlign: "center",
                }}
              >
                Nutritional values are approximate and per serving
              </Text>
            </View>
          )}
        </ScrollView>

        {/* ── Bottom CTA bar ────────────────────────────────────────────────── */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
            borderTopWidth: 1,
            borderTopColor: "#F0F0F0",
            flexDirection: "row",
            gap: 12,
          }}
        >
          {/* Add to Meal Plan — always visible */}
          <Pressable
            onPress={() => setMealPlanModalOpen(true)}
            style={{
              flex: 1,
              borderWidth: 1.5,
              borderColor: "#009F0B",
              borderRadius: 14,
              paddingVertical: 14,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#009F0B", fontWeight: "600", fontSize: 15 }}>
              Add to Meal Plan
            </Text>
          </Pressable>

          {/* Start Cooking — only on Recipe tab */}
          {activeTab === "Recipe" && (
            <Pressable
              onPress={() => setCookingMode(true)}
              style={{
                flex: 1,
                backgroundColor: "#009F0B",
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              }}
            >
              <Ionicons name="restaurant-outline" size={16} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: 15 }}>
                Start Cooking
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* ── Cooking Mode Modal ────────────────────────────────────────────── */}
      <Modal
        visible={cookingMode}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setCookingMode(false)}
      >
        <CookingModeScreen
          steps={recipe.steps}
          recipeTitle={recipe.title}
          onClose={() => setCookingMode(false)}
          onGoToHome={() => {
            setCookingMode(false);
            router.push("/(tabs)");
          }}
        />
      </Modal>

      {/* ── Add to Meal Plan Modal ─────────────────────────────────────────── */}
      <AddMealModal
        fixedRecipe={{ id: String(recipe.id ?? ""), title: recipe.title }}
        visible={mealPlanModalOpen}
        onClose={() => setMealPlanModalOpen(false)}
      />
    </View>
  );
}
