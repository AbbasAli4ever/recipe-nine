import RecipeCard from "@/src/components/recipe/RecipeCard";
import { ScalePressable } from "@/src/components/ScalePressable";
import {
  favoriteRecipe,
  getRecipe,
  unfavoriteRecipe,
} from "@/src/services/recipeService";
import { useRecipeStore } from "@/src/store/useRecipeStore";
import { useSubscriptionStore } from "@/src/store/useSubscriptionStore";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RecipeScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"All Recipes" | "Favorites">(
    "All Recipes",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [recipes, setRecipes] = useState<any[]>([]);
  const { openGenerateModal, setRecipe } = useRecipeStore();
  const router = useRouter();

  const creditsRemaining = useSubscriptionStore((s) => s.creditsRemaining);
  const creditsLimit = useSubscriptionStore((s) => s.creditsLimit);
  const plan = useSubscriptionStore((s) => s.plan);
  const fetchStatus = useSubscriptionStore((s) => s.fetchStatus);

  // Build credit label
  const creditLabel =
    plan === "FREE"
      ? `${creditsRemaining} / ${creditsLimit ?? 0} free credits`
      : `${creditsRemaining} / ${creditsLimit ?? 0} credits left`;

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      fetchStatus();
      (async () => {
        try {
          const res = await getRecipe();
          const list = res?.data ?? res ?? [];
          if (!cancelled && Array.isArray(list)) {
            setRecipes(list);
          }
        } catch (e) {
          console.log("fetchRecipes error:", e);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [fetchStatus]),
  );

  async function fetchRecipes() {
    try {
      const res = await getRecipe();
      const list = res?.data ?? res ?? [];
      if (Array.isArray(list)) {
        setRecipes(list);
      }
    } catch (e) {
      console.log("fetchRecipes error:", e);
    }
  }

  const filteredRecipes = recipes.filter((item: any) => {
    const matchesSearch = item.title
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "All Recipes" || item.favorite;
    return matchesSearch && matchesTab;
  });

  async function togglefavorite(id: string, isFavorite: boolean) {
    if (isFavorite) {
      await unfavoriteRecipe(id);
    } else {
      await favoriteRecipe(id);
    }
    await fetchRecipes();
  }
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View
        className="flex-1 p-3 bg-[#F5F4F5] gap-4 px-5"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View className="flex flex-row items-center justify-between">
          <View className="flex-col">
            <Text className="text-2xl font-medium font-inter leading-9">
              My Recipes
            </Text>
            <Text className="text-black text-sm font-normal font-inter w-[150px] leading-4">
              Let&apos;s cook something amazing today
            </Text>
          </View>
          <View>
            <ScalePressable
              onPress={openGenerateModal}
              className="bg-[#009F0B] p-[14px] rounded-lg"
            >
              <Text className="text-white text-base font-medium font-inter leading-4">
                {" "}
                + Create New
              </Text>
            </ScalePressable>
          </View>
        </View>

        {/* Credit counter pill */}
        <View
          className="self-start bg-white rounded-full px-3 py-1.5 flex-row items-center"
          style={{ elevation: 1 }}
        >
          <Ionicons name="sparkles" size={14} color="#FF6B35" />
          <Text className="ml-1.5 text-xs font-semibold text-neutral-700">
            {creditLabel}
          </Text>
        </View>
        <View className="flex-row justify-between items-center">
          <View className="w-[85%]">
            <View className="flex-row items-center h-10 bg-white rounded-xl px-3">
              <Ionicons name="search" size={18} color="#737373" />
              <TextInput
                className="ml-2 flex-1 text-sm text-neutral-800"
                placeholder="What are you craving?"
                placeholderTextColor="#A3A3A3"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <ScalePressable onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={16} color="#A3A3A3" />
                </ScalePressable>
              )}
            </View>
          </View>
          <View className="bg-white/50 rounded-lg p-2">
            <Ionicons name="filter" size={18} color="#737373" />
          </View>
        </View>

        {/* ── All Recipes / Favorites tabs ─────────────────────────────────── */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#EBEBEB",
            borderRadius: 30,
            padding: 4,
          }}
        >
          {(["All Recipes", "Favorites"] as const).map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 30,
                  alignItems: "center",
                  backgroundColor: active ? "#fff" : "transparent",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: active ? 0.08 : 0,
                  shadowRadius: 4,
                  elevation: active ? 2 : 0,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: active ? "600" : "400",
                    color: active ? "#1A1A1A" : "#8A8A8A",
                    fontFamily: "Inter",
                  }}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="gap-4">
          {filteredRecipes.length > 0 ? (
            filteredRecipes.map((item: any, index: number) => (
              <View key={index} className="mb-4">
                <RecipeCard
                  title={item.title}
                  imageUrl={item.imageUrl}
                  cookingTime={item.cookingTime}
                  calories={item.nutrition?.calories}
                  servings={item.persons}
                  cuisine={item.cuisine ?? item.cuisineType}
                  skillLevel={item.skillLevel ?? item.skillLvl}
                  saved={item.favorite ?? false}
                  onPress={() => {
                    setRecipe(
                      {
                        id: item.id,
                        title: item.title,
                        cookingTime: item.cookingTime ?? "",
                        ingredients: item.ingredients ?? [],
                        steps: item.steps ?? [],
                        nutrition: item.nutrition ?? {
                          calories: 0,
                          protein: 0,
                          carbs: 0,
                          fiber: 0,
                          fats: 0,
                        },
                        imageUrl: item.imageUrl ?? "",
                      },
                      {
                        cuisine: item.cuisine ?? item.cuisineType ?? "",
                        skillLevel: item.skillLevel ?? item.skillLvl ?? "Easy",
                        persons: item.persons ?? 1,
                      },
                    );
                    router.push("/recipe-detail");
                  }}
                  onSavePress={() => togglefavorite(item.id, item.favorite)}
                />
              </View>
            ))
          ) : (
            <View className="flex-1 items-center justify-center mt-10">
              <Image
                source={require("../../assets/images/emptyList.svg")}
                style={{ width: 345, height: 284 }}
                contentFit="contain"
              />
            </View>
          )}
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}
