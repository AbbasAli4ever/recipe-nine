import React, { useLayoutEffect } from 'react';
import { FlatList, Text, View, Image, TouchableHighlight, ListRenderItem } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import styles from './styles';
import { getIngredientUrl, getRecipesByIngredient, getCategoryName } from '../../data/MockDataAPI';
import { Recipe, RootStackParamList } from '../../types';

type IngredientNavigationProp = StackNavigationProp<RootStackParamList, 'Ingredient'>;
type IngredientRouteProp = RouteProp<RootStackParamList, 'Ingredient'>;

interface Props {
  navigation: IngredientNavigationProp;
  route: IngredientRouteProp;
}

export default function IngredientScreen({ navigation, route }: Props) {
  const ingredientId = route.params?.ingredient;
  const ingredientUrl = getIngredientUrl(ingredientId);
  const ingredientName = route.params?.name;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: route.params?.name,
    });
  }, []);

  const onPressRecipe = (item: Recipe) => {
    navigation.navigate('Recipe', { item });
  };

  const renderRecipes: ListRenderItem<Recipe> = ({ item }) => (
    <TouchableHighlight underlayColor="rgba(73,182,77,0.9)" onPress={() => onPressRecipe(item)}>
      <View style={styles.container}>
        <Image style={styles.photo} source={{ uri: item.photo_url }} />
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.category}>{getCategoryName(item.categoryId)}</Text>
      </View>
    </TouchableHighlight>
  );

  const ListHeader = () => (
    <>
      <View style={{ borderBottomWidth: 0.4, marginBottom: 10, borderBottomColor: 'grey' }}>
        <Image style={styles.photoIngredient} source={{ uri: ingredientUrl }} />
      </View>
      <Text style={styles.ingredientInfo}>Recipes with {ingredientName}:</Text>
    </>
  );

  return (
    <View style={styles.mainContainer}>
      <FlatList
        ListHeaderComponent={ListHeader}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        data={getRecipesByIngredient(ingredientId)}
        renderItem={renderRecipes}
        keyExtractor={(item) => `${item.recipeId}_${item.title}`}
      />
    </View>
  );
}
