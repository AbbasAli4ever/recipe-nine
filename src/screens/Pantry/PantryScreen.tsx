import React, { useLayoutEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, ListRenderItem,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import MenuImage from '../../components/MenuImage/MenuImage';
import { getPantryItems } from '../../data/MockDataAPI';
import { PantryItem, RootStackParamList } from '../../types';
import { Colors } from '../../AppStyles';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'Pantry'> & { openDrawer: () => void } };

function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getExpiryStatus(days: number): 'expired' | 'soon' | 'ok' {
  if (days < 0) return 'expired';
  if (days <= 7) return 'soon';
  return 'ok';
}

export default function PantryScreen({ navigation }: Props) {
  const [items, setItems] = useState<PantryItem[]>(getPantryItems());
  const [filter, setFilter] = useState<'all' | 'expiring' | 'out'>('all');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Pantry',
      headerLeft: () => <MenuImage onPress={() => navigation.openDrawer()} />,
      headerRight: () => <View />,
    });
  }, []);

  const toggleStock = (id: string) => {
    setItems(prev =>
      prev.map(item => item.id === id ? { ...item, inStock: !item.inStock } : item)
    );
  };

  const filtered = items.filter(item => {
    if (filter === 'expiring') {
      const days = getDaysUntilExpiry(item.expiryDate);
      return getExpiryStatus(days) !== 'ok';
    }
    if (filter === 'out') return !item.inStock;
    return true;
  });

  const renderItem: ListRenderItem<PantryItem> = ({ item }) => {
    const days = getDaysUntilExpiry(item.expiryDate);
    const status = getExpiryStatus(days);

    const expiryColor = status === 'expired' ? '#e74c3c' : status === 'soon' ? '#f39c12' : '#2ecc71';
    const expiryBg = status === 'expired' ? '#fdecea' : status === 'soon' ? '#fff8e7' : '#eafaf1';
    const expiryLabel =
      status === 'expired' ? `Expired ${Math.abs(days)}d ago` :
      status === 'soon' ? `Expires in ${days}d` :
      `${days}d left`;

    return (
      <View style={[styles.itemCard, !item.inStock && styles.itemCardOut]}>
        <View style={styles.itemTop}>
          <Text style={styles.itemName}>{item.name}</Text>
          <TouchableOpacity
            style={[styles.stockBadge, item.inStock ? styles.stockIn : styles.stockOut]}
            onPress={() => toggleStock(item.id)}
          >
            <Text style={styles.stockBadgeText}>{item.inStock ? 'In Stock' : 'Out'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.itemQty}>{item.quantity}</Text>
        <View style={[styles.expiryBadge, { backgroundColor: expiryBg }]}>
          <Text style={[styles.expiryText, { color: expiryColor }]}>{expiryLabel}</Text>
        </View>
      </View>
    );
  };

  const expiringSoonCount = items.filter(i => {
    const d = getDaysUntilExpiry(i.expiryDate);
    return getExpiryStatus(d) !== 'ok';
  }).length;

  const outOfStockCount = items.filter(i => !i.inStock).length;

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNum}>{items.length}</Text>
          <Text style={styles.summaryLabel}>Items</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#fff8e7' }]}>
          <Text style={[styles.summaryNum, { color: '#f39c12' }]}>{expiringSoonCount}</Text>
          <Text style={styles.summaryLabel}>Expiring Soon</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#fdecea' }]}>
          <Text style={[styles.summaryNum, { color: '#e74c3c' }]}>{outOfStockCount}</Text>
          <Text style={styles.summaryLabel}>Out of Stock</Text>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'expiring', 'out'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
              {f === 'all' ? 'All' : f === 'expiring' ? 'Expiring' : 'Out of Stock'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  summaryRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#eafaf1',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  summaryNum: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    textAlign: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#e8e8e8',
    borderRadius: 10,
    padding: 3,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#fff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  filterTabText: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: Colors.primary,
  },
  grid: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  itemCard: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 6,
    borderRadius: 14,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  itemCardOut: {
    opacity: 0.6,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 6,
  },
  itemQty: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
  },
  expiryBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  expiryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  stockBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  stockIn: {
    backgroundColor: '#eafaf1',
  },
  stockOut: {
    backgroundColor: '#fdecea',
  },
  stockBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#555',
  },
});
