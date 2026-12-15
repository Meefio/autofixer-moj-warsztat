import { ArrowUp, Fuel, Gauge, Lightbulb } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import car from '../data/car.json';
import { colors, fonts } from '../theme';
import CarImage from '../ui/CarImage';
import CostChart from '../ui/CostChart';
import Logo from '../ui/Logo';
import Service from './Service';

type HomeProps = {
  onTips: () => void;
  onChat: () => void;
};

const totalCost = car.costs.reduce((sum, item) => sum + item.value, 0);

function Vehicle({ onTips }: Pick<HomeProps, 'onTips'>) {
  const { width, height } = useWindowDimensions();
  // The cutout is 2:1, with transparent space above the roof and below the wheels.
  const imageWidth = Math.min(width, height * 0.45, 490);
  const imageHeight = imageWidth / 2;

  return (
    <View style={styles.hero}>
      <View style={[styles.floor, { height: imageHeight * 0.32 }]} />
      <View style={styles.toolbar}>
        <Logo dark width={122} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Porada dla kierowcy"
          onPress={onTips}
          style={({ pressed }) => [styles.tip, pressed && styles.pressed]}>
          <Lightbulb size={18} color={colors.white} />
          <Text style={styles.tipLabel}>Porada</Text>
        </Pressable>
      </View>
      <Text accessibilityRole="header" style={styles.model}>
        {car.brand} {car.model}
      </Text>
      <Text style={styles.specs}>{car.year}  ·  {car.engine}</Text>
      <CarImage style={{ width: imageWidth, height: imageHeight, marginTop: -imageHeight * 0.17 }} />
    </View>
  );
}

function Metrics() {
  const { width } = useWindowDimensions();
  const narrow = width < 375;
  return (
    <View style={styles.metrics}>
      <View style={[styles.card, styles.metric]}>
        <View style={styles.labelRow}>
          <Gauge size={17} color={colors.muted} />
          <Text style={styles.label}>Przebieg</Text>
        </View>
        <Text style={[styles.value, narrow && styles.smallValue]}>
          {car.mileage.toLocaleString('pl-PL')} <Text style={styles.unit}>km</Text>
        </Text>
      </View>
      <View style={[styles.card, styles.metric]}>
        <View style={styles.labelRow}>
          <Fuel size={16} color={colors.muted} />
          <Text style={styles.label}>Spalanie</Text>
        </View>
        <Text style={[styles.value, narrow && styles.smallValue]}>
          {car.consumption.toLocaleString('pl-PL', { minimumFractionDigits: 1 })}{' '}
          <Text style={styles.unit}>l/100 km</Text>
        </Text>
      </View>
    </View>
  );
}

export default function Home({ onChat, onTips }: HomeProps) {
  const { height } = useWindowDimensions();
  const compact = height < 860;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}>
        <Vehicle onTips={onTips} />
        <Text selectable style={styles.vin}>VIN  {car.vin}</Text>
        <View style={[styles.dashboard, compact && styles.compact]}>
          <Metrics />
          <Pressable
            accessibilityRole="button"
            onPress={onChat}
            style={({ pressed }) => [styles.chat, pressed && styles.pressed]}>
            <View style={styles.prompt}>
              <Text style={styles.chatTitle}>Mechanik AI</Text>
              <Text style={styles.question}>Problemy z autem? Opisz, co się dzieje</Text>
            </View>
            <View style={styles.send}>
              <ArrowUp color={colors.white} size={23} strokeWidth={2.3} />
            </View>
          </Pressable>
          <Service />
          <View style={[styles.card, styles.costs]}>
            <View style={styles.costHeading}>
              <Text accessibilityRole="header" style={styles.costTitle}>Koszty serwisu</Text>
              <Text style={styles.total}>{totalCost.toLocaleString('pl-PL')} zł</Text>
            </View>
            <CostChart height={compact ? 92 : 102} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.background },
  content: { flexGrow: 1 },
  hero: { alignItems: 'center', backgroundColor: colors.navy, paddingTop: 6 },
  floor: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: colors.background,
  },
  toolbar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  tip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.orange,
    borderRadius: 30,
    gap: 6,
  },
  tipLabel: { color: colors.white, fontSize: 15, fontWeight: '600' },
  pressed: { transform: [{ scale: 0.97 }] },
  model: {
    color: colors.white,
    fontSize: 31,
    fontFamily: fonts.bold,
    letterSpacing: -1,
    textAlign: 'center',
    paddingHorizontal: 16,
    marginTop: 10,
  },
  specs: {
    color: colors.white,
    opacity: 0.8,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
  },
  vin: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  dashboard: {
    flexGrow: 1,
    marginHorizontal: 20,
    paddingVertical: 10,
    gap: 10,
    justifyContent: 'space-between',
  },
  compact: { gap: 8, paddingVertical: 8 },
  metrics: { flexDirection: 'row', gap: 12 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
  },
  metric: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 4,
  },
  labelRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  label: { color: colors.muted, fontSize: 14, lineHeight: 18 },
  value: { fontFamily: fonts.bold, fontSize: 24, letterSpacing: -0.8, color: colors.navy },
  smallValue: { fontSize: 20 },
  unit: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: -0.2 },
  chat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  prompt: { flex: 1, gap: 3 },
  chatTitle: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.white },
  question: { color: colors.white, opacity: 0.86, fontSize: 14, lineHeight: 20 },
  send: {
    width: 40,
    height: 40,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  costs: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  costHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  costTitle: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.navy },
  total: { fontSize: 18, fontFamily: fonts.bold, color: colors.navy },
});
