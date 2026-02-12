import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Colors } from '../../AppStyles';

interface Props {
  navigation: DrawerNavigationProp<any>;
}

interface MenuItem {
  title: string;
  icon: any;
  screen: string;
}

const menuItems: MenuItem[] = [
  { title: 'HOME', icon: require('../../../assets/icons/home.png'), screen: 'Home' },
  { title: 'CATEGORIES', icon: require('../../../assets/icons/category.png'), screen: 'Categories' },
  { title: 'SEARCH', icon: require('../../../assets/icons/search.png'), screen: 'Search' },
  { title: 'GROCERY LIST', icon: require('../../../assets/icons/list.png'), screen: 'GroceryList' },
  { title: 'PANTRY', icon: require('../../../assets/icons/ingredients.png'), screen: 'Pantry' },
  { title: 'MEAL PLANNER', icon: require('../../../assets/icons/time.png'), screen: 'MealPlanner' },
  { title: 'MENUS', icon: require('../../../assets/icons/category.png'), screen: 'Menus' },
];

export default function DrawerContainer({ navigation }: Props) {
  const navigateTo = (screen: string) => {
    navigation.navigate('Main', { screen });
    navigation.closeDrawer();
  };

  return (
    <View style={styles.container}>
      {/* Branding header */}
      <View style={styles.brandingSection}>
        <Image source={require('../../../assets/icons/cookie100.png')} style={styles.brandingIcon} />
        <Text style={styles.brandingTitle}>Yum Recipes</Text>
        <Text style={styles.brandingSubtitle}>Organize. Cook. Enjoy.</Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Menu items */}
      <View style={styles.menuList}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.menuItem}
            onPress={() => navigateTo(item.screen)}
            activeOpacity={0.7}
          >
            <View style={styles.iconWrapper}>
              <Image source={item.icon} style={styles.menuIcon} />
            </View>
            <Text style={styles.menuTitle}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  brandingSection: {
    backgroundColor: Colors.primary,
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: 'flex-start',
  },
  brandingIcon: {
    width: 48,
    height: 48,
    marginBottom: 10,
    tintColor: '#fff',
  },
  brandingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  brandingSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  menuList: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginVertical: 2,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f0fdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuIcon: {
    width: 20,
    height: 20,
    tintColor: Colors.primary,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    letterSpacing: 0.5,
  },
});
