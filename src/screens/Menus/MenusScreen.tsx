import React, { useLayoutEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, Modal, ScrollView, SafeAreaView, ListRenderItem,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import MenuImage from '../../components/MenuImage/MenuImage';
import { getMenus } from '../../data/MockDataAPI';
import { Menu, DayMeals, MealSlot, RootStackParamList } from '../../types';
import { Colors } from '../../AppStyles';
import { recipes } from '../../data/dataArrays';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'Menus'> & { openDrawer: () => void } };

export default function MenusScreen({ navigation }: Props) {
  const menus = getMenus();
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Menus',
      headerLeft: () => <MenuImage onPress={() => navigation.openDrawer()} />,
      headerRight: () => <View />,
    });
  }, []);

  const navigateToRecipe = (slot: MealSlot) => {
    const recipe = recipes.find(r => r.recipeId === slot.recipeId);
    if (recipe) {
      setSelectedMenu(null);
      setTimeout(() => navigation.navigate('Recipe', { item: recipe }), 300);
    }
  };

  const renderMenuCard: ListRenderItem<Menu> = ({ item }) => (
    <TouchableOpacity style={styles.menuCard} onPress={() => setSelectedMenu(item)}>
      <Image source={{ uri: item.photo_url }} style={styles.menuPhoto} />
      <View style={styles.menuOverlay} />
      <View style={styles.menuInfo}>
        <Text style={styles.menuName}>{item.name}</Text>
        <Text style={styles.menuDesc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.menuMeta}>
          <Text style={styles.menuMetaText}>{item.mealPlan.length} days</Text>
          <View style={styles.menuBadge}>
            <Text style={styles.menuBadgeText}>View Menu →</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMenuDetail = (menu: Menu) => (
    <Modal visible={!!selectedMenu} animationType="slide" statusBarTranslucent>
      <SafeAreaView style={styles.modal}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setSelectedMenu(null)}>
            <Text style={styles.modalBack}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{menu.name}</Text>
          <View style={{ width: 60 }} />
        </View>

        <Image source={{ uri: menu.photo_url }} style={styles.modalHeroImage} />

        <ScrollView style={{ flex: 1 }}>
          <View style={styles.modalBody}>
            <Text style={styles.modalDesc}>{menu.description}</Text>

            <Text style={styles.modalSectionTitle}>Meal Schedule</Text>

            {menu.mealPlan.map((day) => (
              <View key={day.date} style={styles.dayRow}>
                <Text style={styles.dayName}>{day.dayName}</Text>
                {(['breakfast', 'lunch', 'dinner'] as const).map(mealKey => {
                  const slot = day[mealKey];
                  if (!slot) return null;
                  return (
                    <TouchableOpacity
                      key={mealKey}
                      style={styles.dayMealCard}
                      onPress={() => navigateToRecipe(slot)}
                    >
                      <Image source={{ uri: slot.recipePhoto }} style={styles.dayMealPhoto} />
                      <View style={styles.dayMealInfo}>
                        <Text style={styles.dayMealType}>{mealKey.charAt(0).toUpperCase() + mealKey.slice(1)}</Text>
                        <Text style={styles.dayMealName}>{slot.recipeName}</Text>
                      </View>
                      <Text style={styles.dayMealArrow}>›</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={menus}
        renderItem={renderMenuCard}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderTitle}>Saved Menus</Text>
            <Text style={styles.listHeaderSub}>Reusable meal plan templates</Text>
          </View>
        }
      />
      {selectedMenu && renderMenuDetail(selectedMenu)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  listHeader: {
    paddingVertical: 16,
  },
  listHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  listHeaderSub: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  menuCard: {
    height: 200,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  menuPhoto: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  menuInfo: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  menuName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  menuDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 10,
  },
  menuMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuMetaText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  menuBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  menuBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  // Modal
  modal: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalBack: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
    width: 60,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  modalHeroImage: {
    width: '100%',
    height: 180,
  },
  modalBody: {
    padding: 16,
  },
  modalDesc: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 6,
  },
  dayRow: {
    marginBottom: 16,
  },
  dayName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  dayMealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    gap: 10,
  },
  dayMealPhoto: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  dayMealInfo: {
    flex: 1,
  },
  dayMealType: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dayMealName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  dayMealArrow: {
    fontSize: 20,
    color: '#bbb',
  },
});
