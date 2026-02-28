import { generateRecipe, SkillLevel } from "@/src/services/recipeService";
import { useRecipeStore } from "@/src/store/useRecipeStore";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  FlatList as GHFlatList,
} from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

const SUGGESTIONS = [
  {
    id: "1",
    text: "You have chicken and rice in your pantry. Try making ",
    bold: "Chicken Biryani",
  },
  {
    id: "2",
    text: "You have pasta and tomatoes. Try making ",
    bold: "Pasta Arrabbiata",
  },
  {
    id: "3",
    text: "You have eggs and bread. Try making ",
    bold: "French Toast",
  },
];

const POPULAR_RECIPES = [
  {
    id: "1",
    title: "Chicken Tikka Masala",
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    title: "Pad Thai",
    image:
      "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=300&fit=crop",
  },
  {
    id: "3",
    title: "Butter Chicken",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop",
  },
];

function SparkleIcon() {
  return (
    <View className="bg-[#009F0B] w-[56px] h-[56px] rounded-full items-center justify-center">
      <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 2L13.09 8.26L18 6L14.74 10.91L21 12L14.74 13.09L18 18L13.09 15.74L12 22L10.91 15.74L6 18L9.26 13.09L3 12L9.26 10.91L6 6L10.91 8.26L12 2Z"
          fill="white"
        />
      </Svg>
    </View>
  );
}

const CUISINES = [
  "Italian",
  "Indian",
  "Chinese",
  "Mexican",
  "Thai",
  "Japanese",
  "American",
  "Mediterranean",
  "Korean",
  "French",
];

export default function HomeScreen() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [dishName, setDishName] = useState("");
  const [peopleCount, setPeopleCount] = useState("4");
  const [showCuisineDropdown, setShowCuisineDropdown] = useState(false);
  const [selectedSkillLevel, setSelectedSkillLevel] = useState("");
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [dietaryRestrictions, setDietaryRestrictions] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const router = useRouter();
  const { setRecipe } = useRecipeStore();

  const SKILL_LEVELS = [
    "Easy - Beginner",
    "Medium - Some skills required",
    "Expert - Professional skills required",
  ];

  const handleModalOpen = () => {
    setIsRecipeModalOpen(true);
    setModalStep(1);
  };

  const handleModalClose = () => {
    setIsRecipeModalOpen(false);
    setShowCuisineDropdown(false);
    setShowSkillDropdown(false);
    setModalStep(1);
    setGenerateError(null);
  };

  const handleGenerate = async () => {
    if (generating) return;
    // Map display label → API skill level
    const skillMap: Record<string, SkillLevel> = {
      "Easy - Beginner": "Easy",
      "Medium - Some skills required": "Medium",
      "Expert - Professional skills required": "Expert",
    };
    const skillLvl: SkillLevel = skillMap[selectedSkillLevel] ?? "Easy";
    const personsNum = parseInt(peopleCount, 10) || 1;

    setGenerating(true);
    setGenerateError(null);
    try {
      const recipe = await generateRecipe({
        recipeName: dishName.trim() || selectedCuisine,
        cuisineType: selectedCuisine || "Any",
        persons: personsNum,
        skillLvl,
        dietaryRestrictions: dietaryRestrictions.trim() || undefined,
      });
      setRecipe(recipe, {
        cuisine: selectedCuisine || "Any",
        skillLevel: skillMap[selectedSkillLevel] ?? "Easy",
        persons: personsNum,
      });
      handleModalClose();
      router.push("/recipe-detail");
    } catch (e: any) {
      setGenerateError(e.message ?? "Something went wrong.");
    } finally {
      setGenerating(false);
    }
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
    setActiveSlide(index);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#F5F5F5]"
      showsVerticalScrollIndicator={false}
    >
      <Modal
        visible={isRecipeModalOpen}
        transparent
        animationType="slide"
        onRequestClose={handleModalClose}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Pressable
            onPress={handleModalClose}
            className="flex-1 bg-black/30 px-4 justify-center"
            pointerEvents="box-none"
          >
            <Pressable
              onPress={() => {
                setShowCuisineDropdown(false);
                setShowSkillDropdown(false);
              }}
              className="bg-white rounded-3xl px-6 pt-8 pb-10"
            >
              {modalStep === 1 ? (
                <>
                  {/* Title */}
                  <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mb-6">
                    What would you like to cook?
                  </Text>

                  {/* Cuisine Preference */}
                  <View className="mb-5 z-50">
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Cuisine Preference
                    </Text>
                    <Pressable
                      onPress={() =>
                        setShowCuisineDropdown(!showCuisineDropdown)
                      }
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg flex-row items-center justify-between"
                    >
                      <Text
                        className={`text-[15px] font-inter ${
                          selectedCuisine ? "text-[#1A1A1A]" : "text-[#9E9E9E]"
                        }`}
                      >
                        {selectedCuisine || "Select cuisine.."}
                      </Text>
                      <Ionicons
                        name={
                          showCuisineDropdown ? "chevron-up" : "chevron-down"
                        }
                        size={18}
                        color="#9E9E9E"
                      />
                    </Pressable>
                    {showCuisineDropdown ? (
                      <View className="absolute top-[72px] left-0 right-0 bg-white border border-gray-200 rounded-lg max-h-[180px] overflow-hidden z-50 shadow-lg">
                        <GHFlatList
                          data={CUISINES}
                          keyExtractor={(item) => item}
                          nestedScrollEnabled
                          keyboardShouldPersistTaps="handled"
                          renderItem={({ item: cuisine }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedCuisine(cuisine);
                                setShowCuisineDropdown(false);
                              }}
                              className={`px-4 py-3 border-b border-gray-100 ${
                                selectedCuisine === cuisine
                                  ? "bg-[#E8F5E9]"
                                  : ""
                              }`}
                            >
                              <Text className="text-[14px] font-inter text-[#1A1A1A]">
                                {cuisine}
                              </Text>
                            </Pressable>
                          )}
                        />
                      </View>
                    ) : null}
                  </View>

                  {/* Dish Name */}
                  <View className="mb-5">
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Dish Name
                    </Text>
                    <TextInput
                      value={dishName}
                      onChangeText={setDishName}
                      placeholder="e.g., Chicken Alfredo, Thai Green Curry..."
                      placeholderTextColor="#9E9E9E"
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg text-[15px] font-inter text-[#1A1A1A]"
                    />
                  </View>

                  {/* How many people */}
                  <View className="mb-6">
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      How many people?
                    </Text>
                    <TextInput
                      value={peopleCount}
                      onChangeText={setPeopleCount}
                      keyboardType="number-pad"
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg text-[15px] font-inter text-[#1A1A1A]"
                    />
                  </View>

                  {/* Continue Button */}
                  <Pressable
                    onPress={() => setModalStep(2)}
                    className="bg-[#009F0B] items-center py-4 rounded-xl flex-row justify-center gap-2"
                  >
                    <Text className="text-white font-semibold font-inter text-[16px]">
                      Continue
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color="white" />
                  </Pressable>
                </>
              ) : (
                <>
                  {/* Title */}
                  <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mb-6">
                    Customize your recipe
                  </Text>

                  {/* Skill Level */}
                  <View className="mb-5 z-50">
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Skill Level
                    </Text>
                    <Pressable
                      onPress={() => setShowSkillDropdown(!showSkillDropdown)}
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg flex-row items-center justify-between"
                    >
                      <Text
                        className={`text-[15px] font-inter ${
                          selectedSkillLevel
                            ? "text-[#1A1A1A]"
                            : "text-[#9E9E9E]"
                        }`}
                      >
                        {selectedSkillLevel || "Select skill level.."}
                      </Text>
                      <Ionicons
                        name={showSkillDropdown ? "chevron-up" : "chevron-down"}
                        size={18}
                        color="#9E9E9E"
                      />
                    </Pressable>
                    {showSkillDropdown ? (
                      <View className="absolute top-[72px] left-0 right-0 bg-white border border-gray-200 rounded-lg overflow-hidden z-50 shadow-lg">
                        <GHFlatList
                          data={SKILL_LEVELS}
                          keyExtractor={(item) => item}
                          nestedScrollEnabled
                          keyboardShouldPersistTaps="handled"
                          renderItem={({ item: level }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedSkillLevel(level);
                                setShowSkillDropdown(false);
                              }}
                              className={`px-4 py-3 border-b border-gray-100 ${
                                selectedSkillLevel === level
                                  ? "bg-[#E8F5E9]"
                                  : ""
                              }`}
                            >
                              <Text className="text-[14px] font-inter text-[#1A1A1A]">
                                {level}
                              </Text>
                            </Pressable>
                          )}
                        />
                      </View>
                    ) : null}
                  </View>

                  {/* Dietary Restrictions */}
                  <View className="mb-6">
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Dietary Restrictions{" "}
                      <Text className="text-[#9E9E9E] font-normal">
                        (optional)
                      </Text>
                    </Text>
                    <TextInput
                      value={dietaryRestrictions}
                      onChangeText={setDietaryRestrictions}
                      placeholder="e.g., Gluten-free, Vegan, Nut allergy..."
                      placeholderTextColor="#9E9E9E"
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg text-[15px] font-inter text-[#1A1A1A]"
                    />
                  </View>

                  {/* Error */}
                  {generateError && (
                    <View
                      className="mb-4 rounded-xl px-4 py-3"
                      style={{
                        backgroundColor: "#fef2f2",
                        borderColor: "#fca5a5",
                        borderWidth: 1,
                      }}
                    >
                      <Text className="text-red-600 text-sm font-inter">
                        {generateError}
                      </Text>
                    </View>
                  )}

                  {/* Generate Recipe Button */}
                  <Pressable
                    onPress={handleGenerate}
                    disabled={generating || !selectedSkillLevel}
                    className="bg-[#009F0B] items-center py-4 rounded-xl flex-row justify-center gap-2"
                    style={{
                      opacity: generating || !selectedSkillLevel ? 0.6 : 1,
                    }}
                  >
                    {generating ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <>
                        <Ionicons name="sparkles" size={18} color="white" />
                        <Text className="text-white font-semibold font-inter text-[16px]">
                          Generate Recipe
                        </Text>
                      </>
                    )}
                  </Pressable>
                  {generating && (
                    <Text className="text-center text-xs text-[#9E9E9E] mt-2 font-inter">
                      AI is cooking… up to 30 seconds
                    </Text>
                  )}
                </>
              )}
            </Pressable>
          </Pressable>
        </GestureHandlerRootView>
      </Modal>

      {/* Header */}
      <View className="px-5 pt-14 pb-4 flex-row items-center gap-3">
        <Pressable className="w-[44px] h-[44px] rounded-full bg-white items-center justify-center border border-gray-200">
          <Ionicons name="menu-outline" size={22} color="#1A1A1A" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-[20px] font-bold font-inter text-[#1A1A1A]">
            Welcome back! 👋
          </Text>
          <Text className="text-[14px] font-inter text-[#6B6B6B]">
            Let&apos;s cook something amazing today
          </Text>
        </View>
      </View>

      {/* AI Recipe Generator Card */}
      <View className="mx-5 mt-2 bg-[#E8F5E9] rounded-2xl items-center py-6 px-5">
        <SparkleIcon />
        <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mt-3">
          AI Recipe Generator
        </Text>
        <Text className="text-[14px] font-inter text-[#6B6B6B] mt-1">
          Tell us what you want to cook
        </Text>
        <Pressable
          onPress={handleModalOpen}
          className="bg-[#009F0B] flex-row items-center gap-2 mt-4 px-6 py-3 rounded-full"
        >
          <Ionicons name="add" size={18} color="white" />
          <Text className="text-white font-medium font-inter text-[15px]">
            Generate Recipe
          </Text>
        </Pressable>
      </View>

      {/* Expiring Soon Card */}
      <View className="mx-5 mt-4 bg-white rounded-2xl px-5 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-[16px] font-semibold font-inter text-[#1A1A1A]">
            Chicken Breast
          </Text>
          <View className="flex-row items-center gap-1.5 mt-1">
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={16}
              color="#E53935"
            />
            <Text className="text-[#E53935] text-[13px] font-medium font-inter">
              Expiring Soon
            </Text>
          </View>
        </View>
        <Text className="text-[14px] font-inter text-[#6B6B6B]">3 days</Text>
      </View>

      {/* Smart Suggestions Carousel */}
      <View className="mt-4">
        <FlatList
          ref={flatListRef}
          data={SUGGESTIONS}
          horizontal
          pagingEnabled={false}
          snapToInterval={CARD_WIDTH + 12}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View
              style={{ width: CARD_WIDTH, marginRight: 12 }}
              className="bg-[#2D2D2D] rounded-2xl px-5 py-5"
            >
              <View className="flex-row items-center gap-2 mb-3">
                <MaterialCommunityIcons
                  name="lightbulb-on-outline"
                  size={22}
                  color="white"
                />
                <Text className="text-white text-[18px] font-bold font-inter">
                  Smart Suggestions
                </Text>
              </View>
              <View className="bg-[#3D3D3D] rounded-xl px-4 py-3">
                <Text className="text-[#D4D4D4] text-[14px] font-inter leading-[22px]">
                  {item.text}
                  <Text className="text-white font-bold">{item.bold}</Text>!
                </Text>
              </View>
              <Pressable className="bg-[#4D4D4D] self-start mt-3 px-4 py-2.5 rounded-lg">
                <Text className="text-white text-[14px] font-inter font-medium">
                  Generate Recipe →
                </Text>
              </Pressable>
            </View>
          )}
        />
        {/* Dots */}
        <View className="flex-row items-center justify-center gap-1.5 mt-3">
          {SUGGESTIONS.map((_, i) => (
            <View
              key={i}
              className={`h-[6px] rounded-full ${
                i === activeSlide
                  ? "bg-[#2D2D2D] w-[18px]"
                  : "bg-[#C4C4C4] w-[6px]"
              }`}
            />
          ))}
        </View>
      </View>

      {/* Popular Recipes */}
      <View className="mt-5 px-5 pb-8">
        <Text className="text-[20px] font-bold font-inter text-[#1A1A1A] mb-3">
          Popular Recipes
        </Text>
        <FlatList
          data={POPULAR_RECIPES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              style={{ width: (SCREEN_WIDTH - 52) / 2, marginRight: 12 }}
              className="rounded-2xl overflow-hidden bg-white"
            >
              <Image
                source={{ uri: item.image }}
                style={{ width: "100%", height: 140 }}
                contentFit="cover"
              />
              <View className="px-3 py-2.5">
                <Text
                  className="text-[14px] font-bold font-inter text-[#1A1A1A]"
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
              </View>
            </Pressable>
          )}
        />
      </View>
    </ScrollView>
  );
}
