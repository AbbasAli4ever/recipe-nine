import { useRecipeStore } from "@/src/store/useRecipeStore";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StatusBar, Text, View } from "react-native";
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

export default function RecipeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { recipe, metadata } = useRecipeStore();
  const [activeTab, setActiveTab] = useState<Tab>("Ingredients");
  const [saved, setSaved] = useState(false);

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
            height: insets.top + 70,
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

        {/* Save button */}
        <Pressable
          onPress={() => setSaved((v) => !v)}
          style={{
            position: "absolute",
            top: insets.top + 12,
            right: 16,
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: saved ? "#009F0B" : "rgba(255,255,255,0.88)",
          }}
        >
          <Text
            style={{
              color: saved ? "#fff" : "#1A1A1A",
              fontWeight: "600",
              fontSize: 14,
            }}
          >
            Save
          </Text>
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
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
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

            {/* ── Tab switcher ──────────────────────────────────────────────── */}
            <View
              style={{
                flexDirection: "row",
                backgroundColor: "#F2F2F2",
                borderRadius: 14,
                padding: 4,
                marginBottom: 24,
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

            {/* ── Ingredients tab ───────────────────────────────────────────── */}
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
          </View>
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
    </View>
  );
}
