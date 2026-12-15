import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import car from '../data/car.json';
import { colors, fonts } from '../theme';
import CarImage from '../ui/CarImage';

export default function VehicleHeader({ title }: { title: string }) {
  const { width, fontScale } = useWindowDimensions();
  const imageWidth = Math.min(164, width * 0.39 / Math.max(1, fontScale));

  return (
    <SafeAreaView edges={['top']} style={styles.header}>
      <View style={styles.text}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.vehicle}>{car.brand} {car.model} · {car.engine} · {car.year}</Text>
      </View>
      <CarImage style={{ width: imageWidth, height: imageWidth / 2 }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 12,
    paddingVertical: 10,
    backgroundColor: colors.navy,
  },
  text: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.bold, fontSize: 26, letterSpacing: -0.8, color: colors.white },
  vehicle: { fontSize: 15, lineHeight: 21, opacity: 0.8, color: colors.white },
});
