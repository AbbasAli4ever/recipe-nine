import React, { useLayoutEffect } from 'react';
import { FlatList, Text, View, Image, TouchableHighlight, ListRenderItem } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import styles from './styles';
import { getIngredientName, getAllIngredients } from '../../data/MockDataAPI';
import { Ingredient, RootStackParamList } from '../../types';

type IngredientsDetailsNavigationProp = StackNavigationProp<RootStackParamList, 'IngredientsDetails'>;
type IngredientsDetailsRouteProp = RouteProp<RootStackParamList, 'IngredientsDetails'>;

interface Props {
  navigation: IngredientsDetailsNavigationProp;
  route: IngredientsDetailsRouteProp;
}

export default function IngredientsDetailsScreen({ navigation, route }: Props) {
  const item = route.params?.ingredients;
  const ingredientsArray = getAllIngredients(item);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: route.params?.title,
      headerTitleStyle: {
        fontSize: 16,
      },
    });
  }, []);

  const onPressIngredient = (ingredient: Ingredient) => {
    const name = getIngredientName(ingredient.ingredientId);
    navigation.navigate('Ingredient', { ingredient: ingredient.ingredientId, name });
  };

  const renderIngredient: ListRenderItem<[Ingredient, string]> = ({ item, index }) => (
    <TouchableHighlight
      underlayColor="rgba(73,182,77,0.9)"
      onPress={() => onPressIngredient(item[0])}
    >
      <View style={styles.container}>
        <Image style={styles.photo} source={{ uri: item[0].photo_url }} />
        <Text style={styles.title}>{item[0].name}</Text>
        <Text style={{ color: 'grey' }}>{item[1]}</Text>
      </View>
    </TouchableHighlight>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        showsVerticalScrollIndicator={false}
        numColumns={3}
        data={ingredientsArray}
        renderItem={renderIngredient}
        keyExtractor={(item, index) => `${item[0].ingredientId}_${index}`}
      />
    </View>
  );
}
