import React from 'react';
import { TouchableHighlight, Image, Text, View, ImageSourcePropType } from 'react-native';
import styles from './styles';

interface MenuButtonProps {
  title: string;
  onPress: () => void;
  source: ImageSourcePropType;
}

export default function MenuButton({ title, onPress, source }: MenuButtonProps) {
  return (
    <TouchableHighlight onPress={onPress} style={styles.btnClickContain} underlayColor="rgba(128, 128, 128, 0.1)">
      <View style={styles.btnContainer}>
        <Image source={source} style={styles.btnIcon} />
        <Text style={styles.btnText}>{title}</Text>
      </View>
    </TouchableHighlight>
  );
}
