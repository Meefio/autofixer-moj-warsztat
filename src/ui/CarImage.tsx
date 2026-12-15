import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import car from '../data/car.json';

export default function CarImage({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style} pointerEvents="none">
      <Image
        source={require('../../assets/car-avatar.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
        accessibilityLabel={`Srebrny ${car.brand} ${car.model}`}
        fadeDuration={0}
      />
    </View>
  );
}
