import { generateRecipe, SkillLevel } from "@/src/services/recipeService";
import { useRecipeStore } from "@/src/store/useRecipeStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  FlatList as GHFlatList,
} from "react-native-gesture-handler";
import { ScalePressable } from "./ScalePressable";

const CUISINES = [
  "Afghan",
  "African",
  "Albanian",
  "Algerian",
  "American",
  "Argentinian",
  "Armenian",
  "Australian",
  "Austrian",
  "Azerbaijani",
  "Bangladeshi",
  "Basque",
  "Belgian",
  "Bolivian",
  "Bosnian",
  "Brazilian",
  "British",
  "Bulgarian",
  "Burmese",
  "Cajun",
  "Cambodian",
  "Canadian",
  "Caribbean",
  "Chilean",
  "Chinese",
  "Colombian",
  "Costa Rican",
  "Croatian",
  "Cuban",
  "Czech",
  "Danish",
  "Dominican",
  "Dutch",
  "Ecuadorian",
  "Egyptian",
  "English",
  "Estonian",
  "Ethiopian",
  "Filipino",
  "Finnish",
  "French",
  "Georgian",
  "German",
  "Ghanaian",
  "Greek",
  "Guatemalan",
  "Haitian",
  "Hawaiian",
  "Hungarian",
  "Icelandic",
  "Indian",
  "Indonesian",
  "Iranian",
  "Iraqi",
  "Irish",
  "Israeli",
  "Italian",
  "Jamaican",
  "Japanese",
  "Jordanian",
  "Kazakh",
  "Kenyan",
  "Korean",
  "Kurdish",
  "Laotian",
  "Latvian",
  "Lebanese",
  "Libyan",
  "Lithuanian",
  "Malaysian",
  "Maltese",
  "Mediterranean",
  "Mexican",
  "Mongolian",
  "Moroccan",
  "Mozambican",
  "Nepalese",
  "Nigerian",
  "Norwegian",
  "Pakistani",
  "Palestinian",
  "Panamanian",
  "Paraguayan",
  "Peruvian",
  "Polish",
  "Portuguese",
  "Puerto Rican",
  "Romanian",
  "Russian",
  "Salvadoran",
  "Saudi",
  "Scottish",
  "Senegalese",
  "Serbian",
  "Singaporean",
  "Slovak",
  "Slovenian",
  "Somali",
  "South African",
  "Spanish",
  "Sri Lankan",
  "Sudanese",
  "Swedish",
  "Swiss",
  "Syrian",
  "Taiwanese",
  "Tanzanian",
  "Thai",
  "Tibetan",
  "Trinidadian",
  "Tunisian",
  "Turkish",
  "Ugandan",
  "Ukrainian",
  "Uruguayan",
  "Uzbek",
  "Venezuelan",
  "Vietnamese",
  "Welsh",
  "Yemeni",
  "Zimbabwean",
];

const SKILL_LEVELS = [
  "Easy - Beginner",
  "Medium - Some skills required",
  "Expert - Professional skills required",
];

const skillMap: Record<string, SkillLevel> = {
  "Easy - Beginner": "Easy",
  "Medium - Some skills required": "Medium",
  "Expert - Professional skills required": "Expert",
};

export function GenerateRecipeModal() {
  const { isGenerateModalOpen, closeGenerateModal, setRecipe } =
    useRecipeStore();
  const router = useRouter();

  const [modalStep, setModalStep] = useState(1);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [cuisineSearch, setCuisineSearch] = useState("");
  const cuisineInputRef = useRef<TextInput>(null);
  const [dishName, setDishName] = useState("");
  const [peopleCount, setPeopleCount] = useState("4");
  const [showCuisineDropdown, setShowCuisineDropdown] = useState(false);
  const [selectedSkillLevel, setSelectedSkillLevel] = useState("");
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [dietaryRestrictions, setDietaryRestrictions] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(30);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = () => {
      Animated.timing(translateY, {
        toValue: -120,
        duration: Platform.OS === "ios" ? 250 : 200,
        useNativeDriver: true,
      }).start();
    };
    const onHide = () => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: Platform.OS === "ios" ? 250 : 200,
        useNativeDriver: true,
      }).start();
    };

    const sub1 = Keyboard.addListener(showEvent, onShow);
    const sub2 = Keyboard.addListener(hideEvent, onHide);
    return () => {
      sub1.remove();
      sub2.remove();
    };
  }, [translateY]);

  useEffect(() => {
    if (generating) {
      setCountdown(30);
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    }
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };
  }, [generating]);

  const handleClose = () => {
    closeGenerateModal();
    setShowCuisineDropdown(false);
    setShowSkillDropdown(false);
    setModalStep(1);
    setGenerateError(null);
    setSelectedCuisine(null);
    setCuisineSearch("");
    setDishName("");
    setPeopleCount("4");
    setSelectedSkillLevel("");
    setDietaryRestrictions("");
  };

  const handleGenerate = async () => {
    if (generating) return;
    const skillLvl: SkillLevel = skillMap[selectedSkillLevel] ?? "Easy";
    const personsNum = parseInt(peopleCount, 10) || 1;
    const cuisine = selectedCuisine ?? "Any";

    setGenerating(true);
    setGenerateError(null);
    try {
      const recipe = await generateRecipe({
        recipeName: dishName.trim() || cuisine,
        cuisineType: cuisine,
        persons: personsNum,
        skillLvl,
        dietaryRestrictions: dietaryRestrictions.trim() || undefined,
      });
      setRecipe(recipe, {
        cuisine: cuisine,
        skillLevel: skillMap[selectedSkillLevel] ?? "Easy",
        persons: personsNum,
      });
      handleClose();
      router.push("/recipe-detail");
    } catch (e: any) {
      setGenerateError(e.message ?? "Something went wrong.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Modal
      visible={isGenerateModalOpen}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Pressable
          onPress={handleClose}
          className="flex-1 bg-black/30 px-4 justify-center"
          pointerEvents="box-none"
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setShowCuisineDropdown(false);
                setShowSkillDropdown(false);
              }}
              className="bg-white rounded-3xl px-6 pt-6 pb-10"
            >
              {/* Close button */}
              <Pressable
                onPress={handleClose}
                style={{ alignSelf: "flex-end", padding: 4, marginBottom: 12 }}
              >
                <Ionicons name="close" size={24} color="#1A1A1A" />
              </Pressable>
              {modalStep === 1 ? (
                <>
                  <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mb-6">
                    What would you like to cook?
                  </Text>

                  {/* Cuisine Preference */}
                  <View
                    className="mb-5"
                    style={{ zIndex: showCuisineDropdown ? 100 : 10 }}
                  >
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Cuisine Preference
                    </Text>
                    {showCuisineDropdown ? (
                      <View className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg flex-row items-center">
                        <Ionicons
                          name="search"
                          size={18}
                          color="#9E9E9E"
                          style={{ marginRight: 8 }}
                        />
                        <TextInput
                          ref={cuisineInputRef}
                          value={cuisineSearch}
                          onChangeText={setCuisineSearch}
                          placeholder="Search cuisine..."
                          placeholderTextColor="#9E9E9E"
                          autoFocus
                          className="flex-1 text-[15px] font-inter text-[#1A1A1A]"
                          style={{ padding: 0 }}
                        />
                        <Pressable
                          onPress={() => {
                            setShowCuisineDropdown(false);
                            setCuisineSearch("");
                          }}
                          hitSlop={8}
                        >
                          <Ionicons
                            name="close-circle"
                            size={18}
                            color="#9E9E9E"
                          />
                        </Pressable>
                      </View>
                    ) : (
                      <ScalePressable
                        onPress={() => {
                          setShowCuisineDropdown(true);
                          setShowSkillDropdown(false);
                        }}
                        className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg flex-row items-center justify-between"
                      >
                        <Text
                          className={`text-[15px] font-inter ${
                            selectedCuisine
                              ? "text-[#1A1A1A]"
                              : "text-[#9E9E9E]"
                          }`}
                        >
                          {selectedCuisine || "Select cuisine.."}
                        </Text>
                        <Ionicons
                          name="chevron-down"
                          size={18}
                          color="#9E9E9E"
                        />
                      </ScalePressable>
                    )}
                    {showCuisineDropdown && (
                      <View
                        className="absolute left-0 right-0 bg-white border border-gray-200 rounded-lg max-h-[180px] overflow-hidden shadow-lg"
                        style={{ top: 78, zIndex: 100, elevation: 10 }}
                      >
                        <GHFlatList
                          data={CUISINES.filter((c) =>
                            c
                              .toLowerCase()
                              .includes(cuisineSearch.toLowerCase()),
                          )}
                          keyExtractor={(item) => item}
                          nestedScrollEnabled
                          keyboardShouldPersistTaps="handled"
                          renderItem={({ item: cuisine }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedCuisine(cuisine);
                                setShowCuisineDropdown(false);
                                setCuisineSearch("");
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
                          ListEmptyComponent={
                            <View className="px-4 py-3">
                              <Text className="text-[14px] font-inter text-[#9E9E9E]">
                                No cuisines found
                              </Text>
                            </View>
                          }
                        />
                      </View>
                    )}
                  </View>

                  {/* Dish Name */}
                  <View
                    className="mb-5"
                    pointerEvents={showCuisineDropdown ? "none" : "auto"}
                    style={{ zIndex: 1 }}
                  >
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Dish Name
                    </Text>
                    <TextInput
                      value={dishName}
                      onChangeText={setDishName}
                      placeholder="e.g., Chicken Alfredo, Thai Green Curry..."
                      placeholderTextColor="#9E9E9E"
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg text-[14px] font-inter text-[#1A1A1A]"
                    />
                  </View>

                  {/* How many people */}
                  <View
                    className="mb-6"
                    pointerEvents={showCuisineDropdown ? "none" : "auto"}
                    style={{ zIndex: 1 }}
                  >
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      How many people?
                    </Text>
                    <TextInput
                      value={peopleCount}
                      onChangeText={setPeopleCount}
                      keyboardType="numbers-and-punctuation"
                      returnKeyType="done"
                      className="bg-[#F5F5F5] h-[50px] px-4 rounded-lg text-[15px] font-inter text-[#1A1A1A]"
                    />
                  </View>

                  {/* Continue */}
                  <ScalePressable
                    onPress={() => setModalStep(2)}
                    disabled={
                      !selectedCuisine ||
                      !dishName.trim() ||
                      !peopleCount ||
                      parseInt(peopleCount, 10) < 1 ||
                      showCuisineDropdown
                    }
                    className="bg-[#009F0B] items-center py-4 rounded-xl flex-row justify-center gap-2"
                    style={{
                      opacity:
                        !selectedCuisine ||
                        !dishName.trim() ||
                        !peopleCount ||
                        parseInt(peopleCount, 10) < 1
                          ? 0.4
                          : 1,
                    }}
                  >
                    <Text className="text-white font-semibold font-inter text-[16px]">
                      Continue
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color="white" />
                  </ScalePressable>
                </>
              ) : (
                <>
                  <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mb-6">
                    Customize your recipe
                  </Text>

                  {/* Skill Level */}
                  <View
                    className="mb-5"
                    style={{ zIndex: showSkillDropdown ? 100 : 10 }}
                  >
                    <Text className="text-[14px] font-semibold font-inter text-[#1A1A1A] mb-2">
                      Skill Level
                    </Text>
                    <ScalePressable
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
                    </ScalePressable>
                    {showSkillDropdown ? (
                      <View
                        className="absolute left-0 right-0 bg-white border border-gray-200 rounded-lg overflow-hidden shadow-lg"
                        style={{ top: 72, zIndex: 100, elevation: 10 }}
                      >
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
                  <View
                    className="mb-6"
                    pointerEvents={showSkillDropdown ? "none" : "auto"}
                    style={{ zIndex: 1 }}
                  >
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

                  {/* Generate */}
                  <ScalePressable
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
                  </ScalePressable>
                  {generating && (
                    <Text className="text-center text-xs text-[#9E9E9E] mt-2 font-inter">
                      AI is cooking… {countdown}s remaining
                    </Text>
                  )}
                </>
              )}
            </Pressable>
          </Animated.View>
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  );
}
