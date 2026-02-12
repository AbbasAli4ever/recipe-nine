import React from 'react';
import { TouchableHighlight, Image } from 'react-native';
import styles from './styles';

interface BackButtonProps {
  onPress: () => void;
}

export default function BackButton({ onPress }: BackButtonProps) {
  return (
    <TouchableHighlight onPress={onPress} style={styles.btnContainer} underlayColor="rgba(0,0,0,0.05)">
      <Image source={require('../../../assets/icons/backArrow.png')} style={styles.btnIcon} />
    </TouchableHighlight>
  );
}
