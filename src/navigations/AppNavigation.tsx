import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator, DrawerContentComponentProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../types';

// Screens
import HomeScreen from '../screens/Home/HomeScreen';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import RecipeScreen from '../screens/Recipe/RecipeScreen';
import RecipesListScreen from '../screens/RecipesList/RecipesListScreen';
import DrawerContainer from '../screens/DrawerContainer/DrawerContainer';
import IngredientScreen from '../screens/Ingredient/IngredientScreen';
import SearchScreen from '../screens/Search/SearchScreen';
import IngredientsDetailsScreen from '../screens/IngredientsDetails/IngredientsDetailsScreen';
import GroceryListScreen from '../screens/GroceryList/GroceryListScreen';
import PantryScreen from '../screens/Pantry/PantryScreen';
import MealPlannerScreen from '../screens/MealPlanner/MealPlannerScreen';
import MenusScreen from '../screens/Menus/MenusScreen';

// Using untyped navigators to avoid React Navigation v7 id-prop TypeScript quirks
// Screen param types are still enforced via navigate() calls
const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

function MainNavigator() {
  return (
    <Stack.Navigator
      id={undefined}
      screenOptions={{
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerTitleAlign: 'center',
      }}
    >
      {/* ── Existing screens ──────────────────────────── */}
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Recipes' }} />
      <Stack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categories' }} />
      <Stack.Screen name="Recipe" component={RecipeScreen} options={{ title: '' }} />
      <Stack.Screen name="RecipesList" component={RecipesListScreen} />
      <Stack.Screen name="Ingredient" component={IngredientScreen} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
      <Stack.Screen name="IngredientsDetails" component={IngredientsDetailsScreen} />

      {/* ── New screens ───────────────────────────────── */}
      <Stack.Screen name="GroceryList" component={GroceryListScreen} options={{ title: 'Grocery Lists' }} />
      <Stack.Screen name="Pantry" component={PantryScreen} options={{ title: 'Pantry' }} />
      <Stack.Screen name="MealPlanner" component={MealPlannerScreen} options={{ title: 'Meal Planner' }} />
      <Stack.Screen name="Menus" component={MenusScreen} options={{ title: 'Menus' }} />
    </Stack.Navigator>
  );
}

function DrawerStack() {
  return (
    <Drawer.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: 270,
        },
      }}
      drawerContent={(props: DrawerContentComponentProps) => <DrawerContainer navigation={props.navigation as any} />}
    >
      <Drawer.Screen name="Main" component={MainNavigator} />
    </Drawer.Navigator>
  );
}

export default function AppContainer() {
  return (
    <NavigationContainer>
      <DrawerStack />
    </NavigationContainer>
  );
}
