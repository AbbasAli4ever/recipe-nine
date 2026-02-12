import React, { useLayoutEffect } from 'react';
import { FlatList, Text, View, TouchableHighlight, Image, ListRenderItem } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import styles from './styles';
import { getRecipes, getCategoryName } from '../../data/MockDataAPI';
import { Recipe, RootStackParamList } from '../../types';

type RecipesListNavigationProp = StackNavigationProp<RootStackParamList, 'RecipesList'>;
type RecipesListRouteProp = RouteProp<RootStackParamList, 'RecipesList'>;

interface Props {
  navigation: RecipesListNavigationProp;
  route: RecipesListRouteProp;
}

export default function RecipesListScreen({ navigation, route }: Props) {
  const category = route.params?.category;
  const recipesArray = getRecipes(category.id);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: route.params?.title,
      headerRight: () => <View />,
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

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        showsVerticalScrollIndicator={false}
        numColumns={2}
        data={recipesArray}
        renderItem={renderRecipes}
        keyExtractor={(item) => `${item.recipeId}_${item.title}`}
      />
    </View>
  );
}
