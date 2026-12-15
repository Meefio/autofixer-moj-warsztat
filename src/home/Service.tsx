import * as Haptics from 'expo-haptics';
import { ChevronDown, ChevronUp, CircleAlert, History } from 'lucide-react-native';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import car from '../data/car.json';
import { formatExpenseDate, type Expense } from '../expenses/store';
import { colors, fonts } from '../theme';
import { formatZl } from './months';

type Section = 'recall' | 'history';

function animate() {
  LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
}

function Visit({ expense }: { expense: Expense }) {
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;

  function toggle() {
    void Haptics.selectionAsync();
    animate();
    setOpen((current) => !current);
  }

  return (
    <View style={styles.visit}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={({ pressed }) => [styles.repair, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <Text style={styles.repairTitle}>
            {expense.title}  ·  {formatExpenseDate(expense.date)}
          </Text>
          <Text style={styles.caption}>Wizyta w serwisie</Text>
        </View>
        <Text style={styles.price}>{formatZl(expense.total)}</Text>
        <Chevron color={colors.muted} size={17} style={styles.inlineChevron} />
      </Pressable>
      {open && (
        <View style={styles.items}>
          {expense.items.map((item, index) => (
            <View key={`${index}-${item.name}`} style={styles.item}>
              <Text style={[styles.caption, styles.copy]}>{item.name}</Text>
              <Text style={styles.itemPrice}>{formatZl(item.price)}</Text>
            </View>
          ))}
          <View style={styles.item}>
            <Text style={[styles.caption, styles.copy]}>
              {expense.laborNote ? `Robocizna · ${expense.laborNote}` : 'Robocizna'}
            </Text>
            <Text style={styles.itemPrice}>{formatZl(expense.labor)}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

function RepairHistory({ expenses }: { expenses: Expense[] }) {
  return (
    <View style={styles.repairs}>
      {expenses.map((expense) =>
        expense.kind === 'service' ? (
          <Visit key={expense.id} expense={expense} />
        ) : (
          <View key={expense.id} style={styles.repair}>
            <View style={styles.copy}>
              <Text style={styles.repairTitle}>{expense.title}</Text>
              <Text style={styles.caption}>{formatExpenseDate(expense.date)}</Text>
            </View>
            <Text style={styles.price}>{formatZl(expense.total)}</Text>
          </View>
        ),
      )}
      {car.repairs.map((repair) => (
        <View key={repair.date + repair.title} style={styles.repair}>
          <View style={styles.copy}>
            <Text style={styles.repairTitle}>{repair.title}</Text>
            <Text style={styles.caption}>
              {repair.date}  ·  {repair.mileage.toLocaleString('pl-PL')} km
            </Text>
          </View>
          <Text style={styles.price}>{formatZl(repair.cost)}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Service({ expenses }: { expenses: Expense[] }) {
  const [expanded, setExpanded] = useState<Section | null>(null);
  const recallOpen = expanded === 'recall';
  const historyOpen = expanded === 'history';
  const RecallChevron = recallOpen ? ChevronUp : ChevronDown;
  const HistoryChevron = historyOpen ? ChevronUp : ChevronDown;

  function toggle(section: Section) {
    void Haptics.selectionAsync();
    animate();
    setExpanded((current) => current === section ? null : section);
  }

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: recallOpen }}
        onPress={() => toggle('recall')}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <CircleAlert color={colors.red} size={22} />
        <View style={styles.copy}>
          <Text style={styles.title}>Akcja serwisowa</Text>
          <Text style={styles.caption}>{car.recall.title}</Text>
        </View>
        <RecallChevron color={colors.muted} size={19} />
      </Pressable>
      {recallOpen && (
        <View style={styles.details}>
          <Text style={styles.description}>{car.recall.description}</Text>
          <Text style={styles.caption}>Kod akcji  {car.recall.code}</Text>
        </View>
      )}
      <View style={styles.divider} />
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: historyOpen }}
        onPress={() => toggle('history')}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <History color={colors.navy} size={22} />
        <Text style={[styles.title, styles.copy]}>Historia napraw</Text>
        <Text style={styles.caption}>{car.repairs.length + expenses.length}</Text>
        <HistoryChevron color={colors.muted} size={19} />
      </Pressable>
      {historyOpen && <RepairHistory expenses={expenses} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    paddingVertical: 11,
  },
  pressed: { opacity: 0.6 },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 16, letterSpacing: -0.3 },
  caption: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 34, backgroundColor: colors.line },
  details: { gap: 6, paddingBottom: 14, marginLeft: 34 },
  description: { color: colors.navy, fontSize: 16, lineHeight: 24 },
  repairs: { gap: 14, paddingBottom: 16 },
  repair: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  repairTitle: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  price: { color: colors.navy, fontSize: 15, fontWeight: '600' },
  visit: { gap: 10 },
  inlineChevron: { alignSelf: 'center' },
  items: { gap: 6, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: colors.line },
  item: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  itemPrice: { color: colors.navy, fontSize: 14, fontVariant: ['tabular-nums'] },
});
