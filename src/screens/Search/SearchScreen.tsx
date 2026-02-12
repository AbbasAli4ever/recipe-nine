import React, { useLayoutEffect, useState } from 'react';
import { FlatList, Text, View, Image, TouchableHighlight, Pressable, ListRenderItem } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import { StackNavigationProp } from '@react-navigation/stack';
import styles from './styles';
import MenuImage from '../../components/MenuImage/MenuImage';
import {
  getCategoryName,
  getRecipesByRecipeName,
  getRecipesByCategoryName,
  getRecipesByIngredientName,
} from '../../data/MockDataAPI';
import { Recipe, RootStackParamList } from '../../types';

type SearchScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Search'> & { openDrawer: () => void };

interface Props {
  navigation: SearchScreenNavigationProp;
}

export default function SearchScreen({ navigation }: Props) {
  const [value, setValue] = useState('');
  const [data, setData] = useState<Recipe[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <MenuImage onPress={() => navigation.openDrawer()} />
      ),
      headerTitle: () => (
        <View style={styles.searchContainer}>
          <Image style={styles.searchIcon} source={require('../../../assets/icons/search.png')} />
          <TextInput
            style={styles.searchInput}
            onChangeText={handleSearch}
            value={value}
            placeholder="Search recipes..."
            placeholderTextColor="#999"
          />
          <Pressable onPress={() => handleSearch('')}>
            <Image style={styles.searchIcon} source={require('../../../assets/icons/close.png')} />
          </Pressable>
        </View>
      ),
      headerRight: () => <View />,
    });
  }, [value]);

  const handleSearch = (text: string) => {
    setValue(text);
    if (text === '') {
      setData([]);
      return;
    }
    const recipeArray1 = getRecipesByRecipeName(text);
    const recipeArray2 = getRecipesByCategoryName(text);
    const recipeArray3 = getRecipesByIngredientName(text);
    const combined = [...new Set([...recipeArray1, ...recipeArray2, ...recipeArray3])];
    setData(combined);
  };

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
        data={data}
        renderItem={renderRecipes}
        keyExtractor={(item) => `${item.recipeId}_${item.title}`}
      />
    </View>
  );
}
