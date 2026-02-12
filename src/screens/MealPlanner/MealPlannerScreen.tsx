import React, { useLayoutEffect, useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Modal,
  Image, StyleSheet, SafeAreaView, FlatList, TextInput,
  Alert, ListRenderItem, Pressable,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import MenuImage from '../../components/MenuImage/MenuImage';
import { getCurrentMealPlan } from '../../data/MockDataAPI';
import { DayMeals, MealSlot, MealPlan, RootStackParamList, Recipe } from '../../types';
import { Colors } from '../../AppStyles';
import { recipes, categories } from '../../data/dataArrays';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'MealPlanner'> & { openDrawer: () => void } };

const MEAL_TYPES: { key: 'breakfast' | 'lunch' | 'dinner'; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', label: 'Lunch', emoji: '☀️' },
  { key: 'dinner', label: 'Dinner', emoji: '🌙' },
];

// What slot is being targeted
interface SlotTarget {
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner';
  existing?: MealSlot;
}

export default function MealPlannerScreen({ navigation }: Props) {
  // Editable local copy of the plan
  const [plan, setPlan] = useState<MealPlan>(getCurrentMealPlan());

  // Recipe picker modal state
  const [pickerTarget, setPickerTarget] = useState<SlotTarget | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategoryFilter, setPickerCategoryFilter] = useState<number | null>(null);

  // Slot action modal state (edit/delete)
  const [actionTarget, setActionTarget] = useState<SlotTarget | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Meal Planner',
      headerLeft: () => <MenuImage onPress={() => navigation.openDrawer()} />,
      headerRight: () => <View />,
    });
  }, []);

  // ─── Helpers ───────────────────────────────────────────────────────────────

  const updateSlot = (date: string, mealType: 'breakfast' | 'lunch' | 'dinner', slot: MealSlot | undefined) => {
    setPlan(prev => ({
      ...prev,
      days: prev.days.map(day => {
        if (day.date !== date) return day;
        const updated = { ...day };
        if (slot === undefined) {
          delete updated[mealType];
        } else {
          updated[mealType] = slot;
        }
        return updated;
      }),
    }));
  };

  const clearDay = (date: string) => {
    Alert.alert('Clear Day', 'Remove all meals for this day?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear', style: 'destructive',
        onPress: () => {
          setPlan(prev => ({
            ...prev,
            days: prev.days.map(day => {
              if (day.date !== date) return day;
              return { date: day.date, dayName: day.dayName };
            }),
          }));
        },
      },
    ]);
  };

  const resetPlan = () => {
    Alert.alert('Reset Week', 'This will remove all planned meals for the week. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset', style: 'destructive',
        onPress: () => {
          setPlan(prev => ({
            ...prev,
            days: prev.days.map(d => ({ date: d.date, dayName: d.dayName })),
          }));
        },
      },
    ]);
  };

  const assignRecipe = (recipe: Recipe) => {
    if (!pickerTarget) return;
    const slot: MealSlot = {
      recipeId: recipe.recipeId,
      recipeName: recipe.title,
      recipePhoto: recipe.photo_url,
    };
    updateSlot(pickerTarget.date, pickerTarget.mealType, slot);
    setPickerTarget(null);
    setPickerSearch('');
    setPickerCategoryFilter(null);
  };

  const handleSlotTap = (day: DayMeals, mealType: 'breakfast' | 'lunch' | 'dinner') => {
    const existing = day[mealType];
    if (existing) {
      // Show action sheet (edit/delete/view)
      setActionTarget({ date: day.date, mealType, existing });
    } else {
      // Open picker directly
      setPickerTarget({ date: day.date, mealType });
    }
  };

  // ─── Filtered recipes for picker ──────────────────────────────────────────

  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => {
      const matchSearch = pickerSearch === '' || r.title.toLowerCase().includes(pickerSearch.toLowerCase());
      const matchCategory = pickerCategoryFilter === null || r.categoryId === pickerCategoryFilter;
      return matchSearch && matchCategory;
    });
  }, [pickerSearch, pickerCategoryFilter]);

  // ─── Navigate to recipe ───────────────────────────────────────────────────

  const navigateToRecipe = (slot: MealSlot) => {
    const recipe = recipes.find(r => r.recipeId === slot.recipeId);
    if (recipe) navigation.navigate('Recipe', { item: recipe });
  };

  // ─── Stats ────────────────────────────────────────────────────────────────

  const totalMeals = plan.days.reduce((acc, d) => {
    return acc + (d.breakfast ? 1 : 0) + (d.lunch ? 1 : 0) + (d.dinner ? 1 : 0);
  }, 0);

  // ─── Render slot ──────────────────────────────────────────────────────────

  const renderMealSlot = (day: DayMeals, mealType: 'breakfast' | 'lunch' | 'dinner') => {
    const slot = day[mealType];
    const { label, emoji } = MEAL_TYPES.find(m => m.key === mealType)!;

    return (
      <View key={mealType} style={styles.slotContainer}>
        <Text style={styles.mealTypeLabel}>{emoji} {label}</Text>

        {slot ? (
          <TouchableOpacity
            style={styles.mealCard}
            onPress={() => handleSlotTap(day, mealType)}
            onLongPress={() => navigateToRecipe(slot)}
          >
            <Image source={{ uri: slot.recipePhoto }} style={styles.mealPhoto} />
            <Text style={styles.mealName} numberOfLines={2}>{slot.recipeName}</Text>
            <View style={styles.mealActions}>
              {/* Edit badge */}
              <View style={styles.editBadge}>
                <Text style={styles.editBadgeText}>✎</Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.emptySlot}
            onPress={() => handleSlotTap(day, mealType)}
          >
            <Text style={styles.emptySlotPlus}>+</Text>
            <Text style={styles.emptySlotText}>Add meal</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // ─── Render recipe picker item ────────────────────────────────────────────

  const renderPickerItem: ListRenderItem<Recipe> = ({ item }) => (
    <TouchableOpacity style={styles.pickerItem} onPress={() => assignRecipe(item)}>
      <Image source={{ uri: item.photo_url }} style={styles.pickerItemPhoto} />
      <View style={styles.pickerItemInfo}>
        <Text style={styles.pickerItemName}>{item.title}</Text>
        <Text style={styles.pickerItemMeta}>
          {categories.find(c => c.id === item.categoryId)?.name} · {item.time} min
        </Text>
      </View>
    </TouchableOpacity>
  );

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Week banner */}
        <View style={styles.weekBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.weekLabel}>{plan.weekLabel}</Text>
            <Text style={styles.weekSub}>{totalMeals} meal{totalMeals !== 1 ? 's' : ''} planned</Text>
          </View>
          <TouchableOpacity style={styles.resetBtn} onPress={resetPlan}>
            <Text style={styles.resetBtnText}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {MEAL_TYPES.map(({ key, label, emoji }) => {
            const count = plan.days.filter(d => d[key]).length;
            return (
              <View key={key} style={styles.statCard}>
                <Text style={styles.statEmoji}>{emoji}</Text>
                <Text style={styles.statNum}>{count}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            );
          })}
        </View>

        {/* Days */}
        {plan.days.map((day) => {
          const hasMeals = day.breakfast || day.lunch || day.dinner;
          return (
            <View key={day.date} style={styles.dayCard}>
              {/* Day header */}
              <View style={[styles.dayHeader, !hasMeals && styles.dayHeaderEmpty]}>
                <View>
                  <Text style={styles.dayName}>{day.dayName}</Text>
                  <Text style={styles.dayDate}>{day.date}</Text>
                </View>
                {hasMeals && (
                  <TouchableOpacity style={styles.clearDayBtn} onPress={() => clearDay(day.date)}>
                    <Text style={styles.clearDayBtnText}>Clear day</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Meal slots */}
              <View style={styles.dayBody}>
                {MEAL_TYPES.map(({ key }) => renderMealSlot(day, key))}
              </View>
            </View>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ─── Slot Action Modal (tap filled slot) ─────────────────────────── */}
      <Modal
        visible={!!actionTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setActionTarget(null)}
      >
        <Pressable style={styles.actionOverlay} onPress={() => setActionTarget(null)}>
          <View style={styles.actionSheet}>
            <Text style={styles.actionTitle}>
              {actionTarget?.existing?.recipeName}
            </Text>
            <Text style={styles.actionSubtitle}>
              {actionTarget?.mealType?.charAt(0).toUpperCase()}{actionTarget?.mealType?.slice(1)}{' '}
              · {actionTarget?.date}
            </Text>

            {/* View Recipe */}
            <TouchableOpacity
              style={[styles.actionBtn, { borderTopWidth: 1, borderTopColor: '#eee' }]}
              onPress={() => {
                if (actionTarget?.existing) {
                  setActionTarget(null);
                  navigateToRecipe(actionTarget.existing);
                }
              }}
            >
              <Text style={styles.actionBtnText}>View Recipe</Text>
            </TouchableOpacity>

            {/* Change Recipe */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (actionTarget) {
                  setPickerTarget(actionTarget);
                  setActionTarget(null);
                }
              }}
            >
              <Text style={styles.actionBtnText}>Change Recipe</Text>
            </TouchableOpacity>

            {/* Remove */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (actionTarget) {
                  updateSlot(actionTarget.date, actionTarget.mealType, undefined);
                  setActionTarget(null);
                }
              }}
            >
              <Text style={[styles.actionBtnText, { color: '#e74c3c' }]}>Remove Meal</Text>
            </TouchableOpacity>

            {/* Cancel */}
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnCancel]}
              onPress={() => setActionTarget(null)}
            >
              <Text style={[styles.actionBtnText, { fontWeight: '700' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* ─── Recipe Picker Modal ─────────────────────────────────────────── */}
      <Modal
        visible={!!pickerTarget}
        animationType="slide"
        onRequestClose={() => { setPickerTarget(null); setPickerSearch(''); setPickerCategoryFilter(null); }}
      >
        <SafeAreaView style={styles.pickerModal}>
          {/* Picker header */}
          <View style={styles.pickerHeader}>
            <TouchableOpacity
              onPress={() => { setPickerTarget(null); setPickerSearch(''); setPickerCategoryFilter(null); }}
            >
              <Text style={styles.pickerCancel}>Cancel</Text>
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.pickerTitle}>Pick a Recipe</Text>
              {pickerTarget && (
                <Text style={styles.pickerSubtitle}>
                  {pickerTarget.mealType.charAt(0).toUpperCase()}{pickerTarget.mealType.slice(1)} · {pickerTarget.date}
                </Text>
              )}
            </View>
            <View style={{ width: 60 }} />
          </View>

          {/* Search bar */}
          <View style={styles.pickerSearchBar}>
            <Image source={require('../../../assets/icons/search.png')} style={styles.pickerSearchIcon} />
            <TextInput
              style={styles.pickerSearchInput}
              placeholder="Search recipes..."
              placeholderTextColor="#999"
              value={pickerSearch}
              onChangeText={setPickerSearch}
            />
            {pickerSearch !== '' && (
              <TouchableOpacity onPress={() => setPickerSearch('')}>
                <Image source={require('../../../assets/icons/close.png')} style={styles.pickerSearchIcon} />
              </TouchableOpacity>
            )}
          </View>

          {/* Category chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryChipsRow}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
          >
            <TouchableOpacity
              style={[styles.categoryChip, pickerCategoryFilter === null && styles.categoryChipActive]}
              onPress={() => setPickerCategoryFilter(null)}
            >
              <Text style={[styles.categoryChipText, pickerCategoryFilter === null && styles.categoryChipTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, pickerCategoryFilter === cat.id && styles.categoryChipActive]}
                onPress={() => setPickerCategoryFilter(pickerCategoryFilter === cat.id ? null : cat.id)}
              >
                <Text style={[styles.categoryChipText, pickerCategoryFilter === cat.id && styles.categoryChipTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Recipe list */}
          <FlatList
            data={filteredRecipes}
            renderItem={renderPickerItem}
            keyExtractor={item => `${item.recipeId}_${item.title}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pickerList}
            ListEmptyComponent={
              <View style={styles.pickerEmpty}>
                <Text style={styles.pickerEmptyText}>No recipes found</Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },

  // Week banner
  weekBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: 16,
    gap: 10,
  },
  weekLabel: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  weekSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  resetBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  resetBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },

  // Stats
  statsRow: { flexDirection: 'row', padding: 12, gap: 10 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12,
    alignItems: 'center', elevation: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 2,
  },
  statEmoji: { fontSize: 18 },
  statNum: { fontSize: 22, fontWeight: 'bold', color: Colors.primary, marginTop: 2 },
  statLabel: { fontSize: 11, color: '#888', marginTop: 1 },

  // Day card
  dayCard: {
    backgroundColor: '#fff', marginHorizontal: 14, marginBottom: 12,
    borderRadius: 16, overflow: 'hidden', elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 3,
  },
  dayHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 10,
  },
  dayHeaderEmpty: { backgroundColor: '#bbb' },
  dayName: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  dayDate: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  clearDayBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
  },
  clearDayBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  dayBody: { padding: 12 },

  // Slot
  slotContainer: { marginBottom: 10 },
  mealTypeLabel: {
    fontSize: 11, fontWeight: '700', color: '#999',
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 5,
  },
  mealCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f4f9f6',
    borderRadius: 10, padding: 8, gap: 10, borderWidth: 1, borderColor: '#e0f0e8',
  },
  mealPhoto: { width: 52, height: 52, borderRadius: 8 },
  mealName: { flex: 1, fontSize: 14, fontWeight: '600', color: '#333' },
  mealActions: { alignItems: 'center', justifyContent: 'center' },
  editBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  editBadgeText: { color: '#fff', fontSize: 13 },

  emptySlot: {
    borderRadius: 10, paddingVertical: 12,
    borderStyle: 'dashed', borderWidth: 1.5, borderColor: '#c8e6d5',
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6,
    backgroundColor: '#f4fdf8',
  },
  emptySlotPlus: { fontSize: 18, color: Colors.primary, fontWeight: 'bold' },
  emptySlotText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

  // Action sheet
  actionOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  actionSheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingTop: 16, paddingBottom: 34,
  },
  actionTitle: {
    fontSize: 16, fontWeight: 'bold', color: '#333',
    textAlign: 'center', paddingHorizontal: 20, marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13, color: '#888', textAlign: 'center',
    paddingHorizontal: 20, marginBottom: 12, textTransform: 'capitalize',
  },
  actionBtn: {
    paddingVertical: 16, paddingHorizontal: 20,
    borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  actionBtnCancel: {
    borderBottomWidth: 0, marginTop: 4,
  },
  actionBtnText: { fontSize: 16, color: '#333', textAlign: 'center' },

  // Picker modal
  pickerModal: { flex: 1, backgroundColor: '#fff' },
  pickerHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  pickerCancel: { fontSize: 16, color: Colors.primary, fontWeight: '600', width: 60 },
  pickerTitle: { fontSize: 17, fontWeight: 'bold', color: '#333' },
  pickerSubtitle: { fontSize: 12, color: '#888', marginTop: 2, textTransform: 'capitalize' },

  pickerSearchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f0f0f0', borderRadius: 12,
    margin: 12, paddingHorizontal: 12, gap: 8,
  },
  pickerSearchIcon: { width: 18, height: 18, tintColor: '#888' },
  pickerSearchInput: { flex: 1, fontSize: 15, color: '#333', height: 44 },

  categoryChipsRow: { maxHeight: 42, marginBottom: 4 },
  categoryChip: {
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: '#eee', height: 32,
  },
  categoryChipActive: { backgroundColor: Colors.primary },
  categoryChipText: { fontSize: 13, color: '#555', fontWeight: '600' },
  categoryChipTextActive: { color: '#fff' },

  pickerList: { paddingHorizontal: 12, paddingBottom: 24 },
  pickerItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0', gap: 12,
  },
  pickerItemPhoto: { width: 60, height: 60, borderRadius: 10 },
  pickerItemInfo: { flex: 1 },
  pickerItemName: { fontSize: 15, fontWeight: '600', color: '#333' },
  pickerItemMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  pickerEmpty: { paddingTop: 40, alignItems: 'center' },
  pickerEmptyText: { fontSize: 15, color: '#aaa' },
});
