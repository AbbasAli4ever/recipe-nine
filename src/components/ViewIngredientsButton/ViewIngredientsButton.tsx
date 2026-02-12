import React from 'react';
import { TouchableHighlight, Text, View } from 'react-native';
import styles from './styles';

interface ViewIngredientsButtonProps {
  onPress: () => void;
}

export default function ViewIngredientsButton({ onPress }: ViewIngredientsButtonProps) {
  return (
    <TouchableHighlight underlayColor="rgba(73,182,77,0.9)" onPress={onPress}>
      <View style={styles.container}>
        <Text style={styles.text}>View Ingredients</Text>
      </View>
    </TouchableHighlight>
  );
}
