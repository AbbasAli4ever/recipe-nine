import React from 'react';
import { TouchableOpacity, Image } from 'react-native';
import styles from './styles';

interface MenuImageProps {
  onPress: () => void;
}

export default function MenuImage({ onPress }: MenuImageProps) {
  return (
    <TouchableOpacity style={styles.headerButtonContainer} onPress={onPress}>
      <Image style={styles.headerButtonImage} source={require('../../../assets/icons/menu.png')} />
    </TouchableOpacity>
  );
}
