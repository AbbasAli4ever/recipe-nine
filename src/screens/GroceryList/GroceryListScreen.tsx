import React, { useLayoutEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, ScrollView, ListRenderItem,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import MenuImage from '../../components/MenuImage/MenuImage';
import { getGroceryLists } from '../../data/MockDataAPI';
import { GroceryList, GroceryItem, RootStackParamList } from '../../types';
import { Colors } from '../../AppStyles';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'GroceryList'> & { openDrawer: () => void } };

const AISLES_ORDER = [
  'Produce', 'Meat & Seafood', 'Dairy & Eggs',
  'Bread & Bakery', 'Pasta & Grains', 'Frozen Foods',
  'Oils & Condiments', 'Spices & Seasonings', 'Other',
];

export default function GroceryListScreen({ navigation }: Props) {
  const [lists, setLists] = useState<GroceryList[]>(getGroceryLists());
  const [expandedList, setExpandedList] = useState<string | null>(lists[0]?.id ?? null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Grocery Lists',
      headerLeft: () => <MenuImage onPress={() => navigation.openDrawer()} />,
      headerRight: () => <View />,
    });
  }, []);

  const toggleItem = (listId: string, itemId: string) => {
    setLists(prev =>
      prev.map(list => {
        if (list.id !== listId) return list;
        return {
          ...list,
          items: list.items.map(item =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          ),
        };
      })
    );
  };

  const getAisleGroups = (items: GroceryItem[]) => {
    const groups: Record<string, GroceryItem[]> = {};
    items.forEach(item => {
      const aisle = item.aisle || 'Other';
      if (!groups[aisle]) groups[aisle] = [];
      groups[aisle].push(item);
    });
    const ordered: { aisle: string; items: GroceryItem[] }[] = [];
    AISLES_ORDER.forEach(aisle => {
      if (groups[aisle]) ordered.push({ aisle, items: groups[aisle] });
    });
    Object.keys(groups).forEach(aisle => {
      if (!AISLES_ORDER.includes(aisle)) {
        ordered.push({ aisle, items: groups[aisle] });
      }
    });
    return ordered;
  };

  const renderList = (list: GroceryList) => {
    const isExpanded = expandedList === list.id;
    const checkedCount = list.items.filter(i => i.checked).length;
    const aisleGroups = getAisleGroups(list.items);

    return (
      <View key={list.id} style={styles.listCard}>
        {/* List Header */}
        <TouchableOpacity
          style={styles.listHeader}
          onPress={() => setExpandedList(isExpanded ? null : list.id)}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.listName}>{list.name}</Text>
            <Text style={styles.listMeta}>
              {checkedCount}/{list.items.length} items · {list.createdAt}
            </Text>
          </View>
          <View style={styles.progressPill}>
            <View style={[styles.progressFill, { width: `${(checkedCount / list.items.length) * 100}%` }]} />
            <Text style={styles.progressText}>{Math.round((checkedCount / list.items.length) * 100)}%</Text>
          </View>
          <Text style={styles.chevron}>{isExpanded ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {/* Items grouped by aisle */}
        {isExpanded && (
          <View style={styles.listBody}>
            {aisleGroups.map(({ aisle, items }) => (
              <View key={aisle}>
                <Text style={styles.aisleLabel}>{aisle}</Text>
                {items.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.itemRow}
                    onPress={() => toggleItem(list.id, item.id)}
                  >
                    <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
                      {item.checked && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, item.checked && styles.itemChecked]}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemQty}>{item.quantity}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Image source={require('../../../assets/icons/list.png')} style={styles.headerIcon} />
        <Text style={styles.headerTitle}>My Grocery Lists</Text>
      </View>
      {lists.map(renderList)}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
    gap: 10,
  },
  headerIcon: {
    width: 26,
    height: 26,
    tintColor: Colors.primary,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  listCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  listName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  listMeta: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  progressPill: {
    width: 60,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#eee',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#c8f5e4',
    borderRadius: 10,
  },
  progressText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1a7a50',
  },
  chevron: {
    fontSize: 12,
    color: '#aaa',
  },
  listBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  aisleLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f5f5f5',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  itemChecked: {
    textDecorationLine: 'line-through',
    color: '#aaa',
  },
  itemQty: {
    fontSize: 13,
    color: '#888',
    marginLeft: 8,
  },
});
