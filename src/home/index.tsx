import { ArrowUp, Fuel, Gauge, Lightbulb, Plus } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import car from '../data/car.json';
import { type Expense, useExpenses } from '../expenses/store';
import { colors, fonts } from '../theme';
import CarImage from '../ui/CarImage';
import Logo from '../ui/Logo';
import Costs from './Costs';
import { type Mileage, useMileage } from './mileage';
import Service from './Service';

type HomeProps = {
  onTips: () => void;
  onChat: () => void;
  onAddExpense: () => void;
  onMileage: () => void;
  onFuel: () => void;
};

const name = `${car.brand} ${car.model}`;
const specs = [car.year, car.engine, `${car.power} KM`].join('  ·  ');

// Measured on assets/car-avatar.png (2:1): the roof starts 22% below the top edge.
const ROOF = 0.22;
// Montserrat Bold: average glyph width and where the car starts covering the letters.
const GLYPH_WIDTH = 0.6;
const COVERED_FROM = 0.735;
const LINE_HEIGHT = 1.1;

function Vehicle({ onTips }: Pick<HomeProps, 'onTips'>) {
  const { width, height } = useWindowDimensions();
  // The cutout is 2:1, with transparent space above the roof and below the wheels.
  const imageWidth = Math.min(width, height * 0.45, 490);
  const imageHeight = imageWidth / 2;
  // The name is sized to the screen, not to the font scale, so the car always overlaps
  // the same part of the letters; adjustsFontSizeToFit is only a guard for long names.
  const titleSize = Math.round(
    Math.min(88, Math.max(40, (width - 32) / (name.length * GLYPH_WIDTH))),
  );
  const lineHeight = Math.round(titleSize * LINE_HEIGHT);
  const overlap = lineHeight - titleSize * COVERED_FROM + imageHeight * ROOF;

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
      <Text
        accessibilityRole="header"
        allowFontScaling={false}
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.model,
          { fontSize: titleSize, lineHeight, letterSpacing: -titleSize * 0.035 },
        ]}>
        {name}
      </Text>
      <CarImage style={{ width: imageWidth, height: imageHeight, marginTop: -overlap }} />
    </View>
  );
}

/** Spalanie z ostatniego tankowania i dystansu między dwiema aktualizacjami przebiegu. */
function consumption(expenses: Expense[], mileage: Mileage) {
  const lastFuel = expenses.find((expense) => expense.kind === 'fuel' && expense.liters);
  const liters = lastFuel?.liters ?? null;
  const distance = mileage.previous === null ? 0 : mileage.km - mileage.previous;
  const value = liters !== null && distance > 0 ? liters / distance * 100 : car.consumption;
  return { value, liters, measured: liters !== null && distance > 0 };
}

function Metrics({
  expenses,
  onMileage,
  onFuel,
}: { expenses: Expense[] } & Pick<HomeProps, 'onMileage' | 'onFuel'>) {
  const { width } = useWindowDimensions();
  const narrow = width < 375;
  const mileage = useMileage();
  const fuel = consumption(expenses, mileage);
  const fuelCaption = fuel.liters === null
    ? 'średnia'
    : `ostatnie tankowanie ${fuel.liters.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} l`;
  return (
    <View style={styles.metrics}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Otwiera aktualizację przebiegu"
        onPress={onMileage}
        style={({ pressed }) => [styles.card, styles.metric, pressed && styles.pressed]}>
        <View style={styles.labelRow}>
          <Gauge size={17} color={colors.muted} />
          <Text style={styles.label}>Przebieg</Text>
        </View>
        <Text style={[styles.value, narrow && styles.smallValue]}>
          {mileage.km.toLocaleString('pl-PL')} <Text style={styles.unit}>km</Text>
        </Text>
        <Text numberOfLines={1} style={styles.metricCaption}>
          {mileage.updatedAt ? `zaktualizowano ${mileage.updatedAt}` : 'dotknij, aby zaktualizować'}
        </Text>
      </Pressable>
      <View style={[styles.card, styles.metric]}>
        <View style={styles.labelRow}>
          <Fuel size={16} color={colors.muted} />
          <Text style={[styles.label, styles.grow]}>Spalanie</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dodaj tankowanie"
            onPress={onFuel}
            hitSlop={10}
            style={({ pressed }) => [styles.fuelAdd, pressed && styles.pressed]}>
            <Plus size={16} color={colors.navy} strokeWidth={2.4} />
          </Pressable>
        </View>
        <Text style={[styles.value, narrow && styles.smallValue]}>
          {fuel.value.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{' '}
          <Text style={styles.unit}>l/100 km</Text>
        </Text>
        <Text numberOfLines={1} style={styles.metricCaption}>{fuelCaption}</Text>
      </View>
    </View>
  );
}

export default function Home({ onChat, onTips, onAddExpense, onMileage, onFuel }: HomeProps) {
  const { height } = useWindowDimensions();
  const compact = height < 860;
  const expenses = useExpenses();

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}>
        <Vehicle onTips={onTips} />
        <Text style={styles.specs}>{specs}</Text>
        <Text selectable style={styles.vin}>VIN  {car.vin}</Text>
        <View style={[styles.dashboard, compact && styles.compact]}>
          <Metrics expenses={expenses} onMileage={onMileage} onFuel={onFuel} />
          <Costs expenses={expenses} onAddExpense={onAddExpense} />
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
          <Service expenses={expenses} />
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
    alignSelf: 'stretch',
    color: colors.white,
    fontFamily: fonts.bold,
    textAlign: 'center',
    includeFontPadding: false,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  specs: {
    color: colors.navy,
    fontFamily: fonts.semiBold,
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
  grow: { flex: 1 },
  fuelAdd: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricCaption: { color: colors.muted, fontSize: 12, lineHeight: 16 },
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
});
