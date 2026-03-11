import { getRecipe } from "@/src/services/recipeService";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Cooking-mode helpers (same as recipe-detail.tsx) ───────────────────────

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
  onGoToRecipe: () => void;
  onGoToHome: () => void;
}

function CookingModeScreen({
  steps,
  recipeTitle,
  onClose,
  onGoToRecipe,
  onGoToHome,
}: CookingModeProps) {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showCompletion, setShowCompletion] = useState(false);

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

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerRunning(false);
    setTimerStarted(false);
    setTimerSeconds(extractTimerSeconds(steps[currentStep] ?? "") ?? 0);
  }, [currentStep, steps]);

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

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top,
          paddingHorizontal: 20,
          paddingBottom: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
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
          style={{
            maxWidth: 200,
            textAlign: "center",
            fontSize: 18,
            fontWeight: "500",
            color: "#3A3A3A",
          }}
        >
          {recipeTitle}
        </Text>
        <Text style={{ fontSize: 13, color: "#6A6A6A", marginTop: 2 }}>
          Step {currentStep + 1} of {totalSteps}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={{ paddingHorizontal: 12 }}>
        <View
          style={{ height: 6, backgroundColor: "#D4D4D4", borderRadius: 6 }}
        >
          <View
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: "#009F0B",
              borderRadius: 6,
            }}
          />
        </View>
      </View>

      {/* Step card */}
      <View
        style={{
          position: "absolute",
          top: "30%",
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >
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

      {/* Timer */}
      {stepTimerDuration !== null && (
        <View style={{ position: "absolute", top: "55%", left: 20, right: 20 }}>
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

      {/* Dot indicators */}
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
            {/* Checkmark icon */}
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

            {/* Recipe Screen button */}
            <Pressable
              onPress={onGoToRecipe}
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

            {/* Back to Home button */}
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

      {/* Bottom nav */}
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

// ── Cook Mode Selection Screen ──────────────────────────────────────────────

export default function CookModeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRecipe, setActiveRecipe] = useState<any | null>(null);

  useEffect(() => {
    async function fetchRecipes() {
      try {
        const res = await getRecipe();
        setRecipes(res.data ?? []);
      } catch {
        setRecipes([]);
      } finally {
        setLoading(false);
      }
    }
    fetchRecipes();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar barStyle="light-content" backgroundColor="#009F0B" />

      {/* ── Green Header ─────────────────────────────────────────────── */}
      <View
        style={{
          backgroundColor: "#009F0B",
          paddingTop: insets.top + 12,
          paddingBottom: 24,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
        }}
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: "rgba(255,255,255,0.2)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>

        <Text style={{ color: "#fff", fontSize: 26, fontWeight: "700" }}>
          Cook Mode
        </Text>
        <Text
          style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: 2 }}
        >
          Step-by-step cooking guide
        </Text>
      </View>

      {/* ── Body ─────────────────────────────────────────────────────── */}
      <View style={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: "#0A0A0A" }}>
          Ready to Cook?
        </Text>
        <Text style={{ fontSize: 14, color: "#737373", marginTop: 4 }}>
          Select a recipe to start cook mode
        </Text>
      </View>

      {loading ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color="#009F0B" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          {recipes.map((item: any, index: number) => {
            const cuisine = item.cuisine ?? item.cuisineType ?? "";
            const skillLevel = item.skillLevel ?? item.skillLvl ?? "";
            const calories = item.nutrition?.calories;
            const cookingTime = item.cookingTime ?? "";
            const servings = item.persons ?? item.servings ?? "";

            return (
              <View key={item.id ?? index} style={{ marginBottom: 28 }}>
                {/* Image with overlay badges */}
                <View
                  style={{
                    borderRadius: 16,
                    overflow: "hidden",
                    height: 200,
                    backgroundColor: "#F0F0F0",
                  }}
                >
                  {item.imageUrl ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  ) : null}

                  {/* Top-left: cuisine + skill level badges */}
                  <View
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      flexDirection: "row",
                      gap: 6,
                    }}
                  >
                    {cuisine ? (
                      <View
                        style={{
                          backgroundColor: "#fff",
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 8,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "500",
                            color: "#1A1A1A",
                          }}
                        >
                          {cuisine}
                        </Text>
                      </View>
                    ) : null}
                    {skillLevel ? (
                      <View
                        style={{
                          backgroundColor: "#fff",
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 8,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "500",
                            color: "#E8A020",
                          }}
                        >
                          {skillLevel}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Bottom-right: calories badge */}
                  {calories !== undefined && calories !== null ? (
                    <View
                      style={{
                        position: "absolute",
                        bottom: 12,
                        right: 12,
                        backgroundColor: "rgba(230,255,230,0.92)",
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 10,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "600",
                          color: "#009F0B",
                        }}
                      >
                        {calories} Kcal
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Title */}
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "700",
                    color: "#0A0A0A",
                    marginTop: 10,
                    marginBottom: 8,
                  }}
                >
                  {item.title}
                </Text>

                {/* Info row + Cook button */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    {cookingTime ? (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Ionicons name="time-outline" size={16} color="#555" />
                        <Text style={{ fontSize: 13, color: "#555" }}>
                          {cookingTime}
                        </Text>
                      </View>
                    ) : null}
                    {servings ? (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Ionicons
                          name="people-outline"
                          size={16}
                          color="#555"
                        />
                        <Text style={{ fontSize: 13, color: "#555" }}>
                          {servings} Servings
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => setActiveRecipe(item)}
                    style={{
                      backgroundColor: "#009F0B",
                      borderRadius: 12,
                      paddingHorizontal: 22,
                      paddingVertical: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Text
                      style={{ color: "#fff", fontWeight: "600", fontSize: 15 }}
                    >
                      Cook
                    </Text>
                    <Ionicons name="arrow-forward" size={15} color="#fff" />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* ── Cooking Mode Modal ───────────────────────────────────────── */}
      <Modal
        visible={activeRecipe !== null}
        animationType="slide"
        onRequestClose={() => setActiveRecipe(null)}
      >
        {activeRecipe && (
          <CookingModeScreen
            steps={activeRecipe.steps ?? []}
            recipeTitle={activeRecipe.title ?? ""}
            onClose={() => setActiveRecipe(null)}
            onGoToRecipe={() => {
              setActiveRecipe(null);
              router.push("/recipe-detail");
            }}
            onGoToHome={() => {
              setActiveRecipe(null);
              router.push("/(tabs)");
            }}
          />
        )}
      </Modal>
    </View>
  );
}
