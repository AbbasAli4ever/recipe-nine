import React, { useLayoutEffect, useRef, useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  Text,
  View,
  Image,
  Dimensions,
  TouchableHighlight,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useSharedValue } from 'react-native-reanimated';
import Carousel, { Pagination } from 'react-native-reanimated-carousel';
import styles from './styles';
import { getIngredientName, getCategoryName, getCategoryById, getAllIngredients } from '../../data/MockDataAPI';
import BackButton from '../../components/BackButton/BackButton';
import ViewIngredientsButton from '../../components/ViewIngredientsButton/ViewIngredientsButton';
import { RootStackParamList, TimerChip } from '../../types';

const { width: viewportWidth } = Dimensions.get('window');
const PRIMARY = '#2cd18a';

type RecipeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Recipe'>;
type RecipeScreenRouteProp = RouteProp<RootStackParamList, 'Recipe'>;

interface Props {
  navigation: RecipeScreenNavigationProp;
  route: RecipeScreenRouteProp;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function detectTimers(text: string): TimerChip[] {
  const chips: TimerChip[] = [];
  const regex = /(\d+(?:\.\d+)?)\s*(?:to\s*\d+\s*)?(?:minutes?|mins?|hours?|hrs?)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const label = match[0];
    const num = parseFloat(match[1]);
    const isHour = /hours?|hrs?/i.test(label);
    const seconds = isHour ? num * 3600 : num * 60;
    if (seconds > 0) {
      chips.push({ label, seconds, stepIndex: -1 });
    }
  }
  return chips;
}

function scaleQuantity(quantity: string, ratio: number): string {
  return quantity.replace(/(\d+(?:\/\d+)?(?:\.\d+)?)/g, (match) => {
    let num: number;
    if (match.includes('/')) {
      const parts = match.split('/');
      num = parseInt(parts[0]) / parseInt(parts[1]);
    } else {
      num = parseFloat(match);
    }
    const scaled = num * ratio;
    if (scaled === Math.floor(scaled)) return scaled.toString();
    return scaled.toFixed(1);
  });
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RecipeScreen({ navigation, route }: Props) {
  const item = route.params?.item;
  const category = getCategoryById(item.categoryId);
  const categoryTitle = getCategoryName(category?.id ?? 0);

  const slider1Ref = useRef<any>(null);
  const progress = useSharedValue(0);

  const defaultServings = item.servings ?? 4;
  const [servings, setServings] = useState(defaultServings);

  // Cook Mode
  const [cookModeVisible, setCookModeVisible] = useState(false);
  const [cookStep, setCookStep] = useState(0);
  const [checkedIngredients, setCheckedIngredients] = useState<boolean[]>([]);

  // Timer
  const [activeTimer, setActiveTimer] = useState<{ label: string; remaining: number; running: boolean } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const steps = item.description
    .split('\n\n')
    .map((s: string) => s.replace(/^-- /, '').trim())
    .filter((s: string) => s.length > 0);

  const allTimers = item.description ? detectTimers(item.description) : [];
  const ingredientsArray = getAllIngredients(item.ingredients);
  const ratio = servings / defaultServings;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTransparent: true,
      headerLeft: () => (
        <BackButton onPress={() => navigation.goBack()} />
      ),
      headerRight: () => <View />,
    });
  }, []);

  // Timer logic
  useEffect(() => {
    if (activeTimer?.running) {
      timerRef.current = setInterval(() => {
        setActiveTimer(prev => {
          if (!prev) return null;
          if (prev.remaining <= 1) {
            clearInterval(timerRef.current!);
            Alert.alert('Timer Done!', `${prev.label} timer has finished.`);
            return null;
          }
          return { ...prev, remaining: prev.remaining - 1 };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeTimer?.running]);

  const startTimer = (chip: TimerChip) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveTimer({ label: chip.label, remaining: chip.seconds, running: true });
  };

  const toggleTimer = () => {
    setActiveTimer(prev => prev ? { ...prev, running: !prev.running } : null);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveTimer(null);
  };

  const renderImage = ({ item: imgUrl }: { item: string }) => (
    <TouchableHighlight>
      <View style={styles.imageContainer}>
        <Image style={styles.image} source={{ uri: imgUrl }} />
      </View>
    </TouchableHighlight>
  );

  const onPressIngredient = (ingredientId: number) => {
    const name = getIngredientName(ingredientId);
    navigation.navigate('Ingredient', { ingredient: ingredientId, name });
  };

  const onPressPagination = (index: number) => {
    slider1Ref.current?.scrollTo({
      count: index - progress.value,
      animated: true,
    });
  };

  const toggleIngredientCheck = (index: number) => {
    setCheckedIngredients(prev => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const openCookMode = () => {
    setCookStep(0);
    setCheckedIngredients(new Array(ingredientsArray.length).fill(false));
    setCookModeVisible(true);
  };

  return (
    <>
      <ScrollView style={styles.container}>
        {/* ─── Carousel ──────────────────────────────────────────── */}
        <View style={styles.carouselContainer}>
          <View style={styles.carousel}>
            <Carousel
              ref={(c) => { slider1Ref.current = c; }}
              loop={false}
              width={viewportWidth}
              height={viewportWidth * 0.65}
              autoPlay={false}
              data={item.photosArray}
              scrollAnimationDuration={1000}
              renderItem={renderImage}
              onProgressChange={progress}
            />
            <Pagination.Basic
              renderItem={() => (
                <View style={{ backgroundColor: 'rgba(255,255,255,1)', flex: 1 }} />
              )}
              progress={progress}
              data={item.photosArray}
              dotStyle={styles.paginationDot}
              containerStyle={styles.paginationContainer}
              onPress={onPressPagination}
            />
          </View>
        </View>

        <View style={styles.infoRecipeContainer}>
          {/* ─── Title & Category ───────────────────────────────── */}
          <Text style={styles.infoRecipeName}>{item.title}</Text>
          <View style={styles.infoContainer}>
            <TouchableHighlight
              onPress={() => category && navigation.navigate('RecipesList', { category, title: categoryTitle })}
            >
              <Text style={styles.category}>{categoryTitle.toUpperCase()}</Text>
            </TouchableHighlight>
          </View>

          {/* ─── Time ───────────────────────────────────────────── */}
          <View style={styles.infoContainer}>
            <Image style={styles.infoPhoto} source={require('../../../assets/icons/time.png')} />
            <Text style={styles.infoRecipe}>{item.time} minutes</Text>
          </View>

          {/* ─── Adjust Servings ────────────────────────────────── */}
          <View style={recipeStyles.servingsRow}>
            <Text style={recipeStyles.servingsLabel}>Servings:</Text>
            <TouchableOpacity
              style={recipeStyles.servingsBtn}
              onPress={() => setServings(s => Math.max(1, s - 1))}
            >
              <Text style={recipeStyles.servingsBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={recipeStyles.servingsCount}>{servings}</Text>
            <TouchableOpacity
              style={recipeStyles.servingsBtn}
              onPress={() => setServings(s => s + 1)}
            >
              <Text style={recipeStyles.servingsBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* ─── Timers Detected ────────────────────────────────── */}
          {allTimers.length > 0 && (
            <View style={recipeStyles.timersSection}>
              <Text style={recipeStyles.timersSectionTitle}>Detected Timers</Text>
              <View style={recipeStyles.timerChipsRow}>
                {allTimers.map((chip, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={recipeStyles.timerChip}
                    onPress={() => startTimer(chip)}
                  >
                    <Image
                      source={require('../../../assets/icons/time.png')}
                      style={recipeStyles.timerChipIcon}
                    />
                    <Text style={recipeStyles.timerChipText}>{chip.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* ─── Active Timer Bar ───────────────────────────────── */}
          {activeTimer && (
            <View style={recipeStyles.activeTimerBar}>
              <Text style={recipeStyles.activeTimerLabel}>{activeTimer.label}</Text>
              <Text style={recipeStyles.activeTimerCount}>{formatTime(activeTimer.remaining)}</Text>
              <TouchableOpacity onPress={toggleTimer} style={recipeStyles.activeTimerBtn}>
                <Text style={recipeStyles.activeTimerBtnText}>{activeTimer.running ? 'Pause' : 'Resume'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={stopTimer} style={[recipeStyles.activeTimerBtn, { marginLeft: 6 }]}>
                <Text style={recipeStyles.activeTimerBtnText}>Stop</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ─── Buttons ────────────────────────────────────────── */}
          <View style={[styles.infoContainer, { gap: 10, marginTop: 10 }]}>
            <ViewIngredientsButton
              onPress={() => {
                navigation.navigate('IngredientsDetails', {
                  ingredients: item.ingredients,
                  title: `Ingredients for ${item.title}`,
                });
              }}
            />
          </View>

          <TouchableOpacity style={recipeStyles.cookModeBtn} onPress={openCookMode}>
            <Text style={recipeStyles.cookModeBtnText}>Start Cook Mode</Text>
          </TouchableOpacity>

          {/* ─── Description ────────────────────────────────────── */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoDescriptionRecipe}>{item.description}</Text>
          </View>
        </View>
      </ScrollView>

      {/* ─── Cook Mode Modal ──────────────────────────────────────── */}
      <Modal visible={cookModeVisible} animationType="slide" statusBarTranslucent>
        <SafeAreaView style={recipeStyles.cookModal}>
          {/* Header */}
          <View style={recipeStyles.cookHeader}>
            <Text style={recipeStyles.cookTitle}>Cook Mode</Text>
            <TouchableOpacity onPress={() => setCookModeVisible(false)}>
              <Text style={recipeStyles.cookClose}>✕ Done</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1 }}>
            {/* Ingredients checklist */}
            <View style={recipeStyles.cookSection}>
              <Text style={recipeStyles.cookSectionTitle}>Ingredients</Text>
              {ingredientsArray.map(([ing, qty], idx) => (
                <TouchableOpacity
                  key={idx}
                  style={recipeStyles.cookIngredientRow}
                  onPress={() => toggleIngredientCheck(idx)}
                >
                  <View style={[
                    recipeStyles.checkbox,
                    checkedIngredients[idx] && recipeStyles.checkboxChecked,
                  ]}>
                    {checkedIngredients[idx] && <Text style={recipeStyles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[
                    recipeStyles.cookIngredientText,
                    checkedIngredients[idx] && recipeStyles.cookIngredientChecked,
                  ]}>
                    {scaleQuantity(qty, ratio)} {ing.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Steps */}
            <View style={recipeStyles.cookSection}>
              <Text style={recipeStyles.cookSectionTitle}>Steps ({cookStep + 1} / {steps.length})</Text>
              {steps.map((step, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    recipeStyles.cookStepCard,
                    idx === cookStep && recipeStyles.cookStepActive,
                    idx < cookStep && recipeStyles.cookStepDone,
                  ]}
                  onPress={() => setCookStep(idx)}
                >
                  <View style={recipeStyles.cookStepNum}>
                    <Text style={recipeStyles.cookStepNumText}>{idx + 1}</Text>
                  </View>
                  <Text style={[
                    recipeStyles.cookStepText,
                    idx === cookStep && recipeStyles.cookStepTextActive,
                    idx < cookStep && recipeStyles.cookStepTextDone,
                  ]}>
                    {step}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Prev / Next */}
          <View style={recipeStyles.cookFooter}>
            <TouchableOpacity
              style={[recipeStyles.cookNavBtn, cookStep === 0 && { opacity: 0.3 }]}
              onPress={() => setCookStep(s => Math.max(0, s - 1))}
              disabled={cookStep === 0}
            >
              <Text style={recipeStyles.cookNavBtnText}>← Prev</Text>
            </TouchableOpacity>
            <Text style={recipeStyles.cookStepIndicator}>Step {cookStep + 1} / {steps.length}</Text>
            <TouchableOpacity
              style={[recipeStyles.cookNavBtn, cookStep === steps.length - 1 && { opacity: 0.3 }]}
              onPress={() => setCookStep(s => Math.min(steps.length - 1, s + 1))}
              disabled={cookStep === steps.length - 1}
            >
              <Text style={recipeStyles.cookNavBtnText}>Next →</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

// ─── Extra Styles ─────────────────────────────────────────────────────────────

const recipeStyles = StyleSheet.create({
  // Servings
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  servingsLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#444',
    marginRight: 12,
  },
  servingsBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsBtnText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    lineHeight: 24,
  },
  servingsCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 14,
    minWidth: 24,
    textAlign: 'center',
  },

  // Timers section
  timersSection: {
    marginTop: 14,
    width: '100%',
  },
  timersSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  timerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8faf3',
    borderColor: PRIMARY,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  timerChipIcon: {
    width: 14,
    height: 14,
    tintColor: PRIMARY,
  },
  timerChipText: {
    fontSize: 13,
    color: PRIMARY,
    fontWeight: '600',
  },

  // Active timer bar
  activeTimerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff5e6',
    borderColor: '#f39c12',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    gap: 8,
    width: '100%',
  },
  activeTimerLabel: {
    flex: 1,
    fontSize: 13,
    color: '#7d5a00',
    fontWeight: '600',
  },
  activeTimerCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e67e22',
    minWidth: 55,
    textAlign: 'center',
  },
  activeTimerBtn: {
    backgroundColor: '#f39c12',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeTimerBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  // Cook mode button
  cookModeBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 25,
    paddingVertical: 13,
    paddingHorizontal: 30,
    marginTop: 16,
    marginBottom: 4,
    alignSelf: 'center',
    minWidth: 220,
    alignItems: 'center',
  },
  cookModeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Cook Mode Modal
  cookModal: {
    flex: 1,
    backgroundColor: '#f7fef9',
  },
  cookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  cookTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  cookClose: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  cookSection: {
    margin: 16,
    marginBottom: 8,
  },
  cookSectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 6,
  },
  cookIngredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
    gap: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: PRIMARY,
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cookIngredientText: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  cookIngredientChecked: {
    textDecorationLine: 'line-through',
    color: '#aaa',
  },
  cookStepCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    gap: 12,
    alignItems: 'flex-start',
  },
  cookStepActive: {
    borderColor: PRIMARY,
    backgroundColor: '#e8faf3',
  },
  cookStepDone: {
    opacity: 0.5,
  },
  cookStepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cookStepNumText: {
    fontWeight: 'bold',
    color: '#555',
    fontSize: 13,
  },
  cookStepText: {
    flex: 1,
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
  cookStepTextActive: {
    color: '#1a6644',
    fontWeight: '600',
  },
  cookStepTextDone: {
    textDecorationLine: 'line-through',
    color: '#aaa',
  },
  cookFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cookNavBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  cookNavBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cookStepIndicator: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
});
