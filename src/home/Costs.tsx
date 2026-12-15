import * as Haptics from 'expo-haptics';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Expense } from '../expenses/store';
import { colors, fonts } from '../theme';
import { buildMonths, currentMonthTotal, formatZl, type Month } from './months';

const CHART_HEIGHT = 132;
const LABELS_HEIGHT = 44;

function animate() {
  LayoutAnimation.configureNext(LayoutAnimation.create(240, 'easeInEaseOut', 'opacity'));
}

function Chart({
  months,
  selected,
  onSelect,
}: {
  months: Month[];
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  const peak = Math.max(1, ...months.map((month) => month.value));
  const barSpace = CHART_HEIGHT - LABELS_HEIGHT;

  return (
    <View style={[styles.chart, { height: CHART_HEIGHT }]}>
      {months.map((month) => {
        const active = month.key === selected;
        const dimmed = selected !== null && !active;
        const color = active ? colors.orange : month.value ? colors.navy : colors.line;
        return (
          <Pressable
            key={month.key}
            accessibilityRole="button"
            accessibilityLabel={`${month.name}, ${formatZl(month.value)}`}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(month.key)}
            style={styles.column}>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={[styles.barValue, active && styles.activeText, dimmed && styles.dimmed]}>
              {Math.round(month.value).toLocaleString('pl-PL')}
            </Text>
            <View
              style={[
                styles.bar,
                {
                  height: Math.max(3, barSpace * month.value / peak),
                  backgroundColor: color,
                  opacity: dimmed && month.value ? 0.22 : 1,
                },
              ]}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.barLabel, active && styles.activeText]}>
              {month.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function MonthDetails({ month }: { month: Month }) {
  return (
    <View style={styles.details}>
      <View style={styles.detailsHeading}>
        <Text style={styles.monthName}>{month.name}</Text>
        <Text style={styles.monthTotal}>{formatZl(month.value)}</Text>
      </View>
      {month.entries.length === 0 ? (
        <Text style={styles.caption}>Brak wydatków w tym miesiącu.</Text>
      ) : (
        month.entries.map((entry) => (
          <View key={entry.key} style={styles.entry}>
            <View style={styles.copy}>
              <Text style={styles.entryTitle}>{entry.title}</Text>
              {entry.caption ? <Text style={styles.caption}>{entry.caption}</Text> : null}
            </View>
            <Text style={styles.entryAmount}>{formatZl(entry.amount)}</Text>
          </View>
        ))
      )}
    </View>
  );
}

export default function Costs({
  expenses,
  onAddExpense,
}: {
  expenses: Expense[];
  onAddExpense: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const months = useMemo(() => buildMonths(expenses), [expenses]);
  const total = currentMonthTotal(months, expenses);
  const month = months.find((item) => item.key === selected);
  const Chevron = open ? ChevronUp : ChevronDown;

  function toggle() {
    void Haptics.selectionAsync();
    animate();
    setOpen((current) => !current);
    setSelected(null);
  }

  function select(key: string) {
    void Haptics.selectionAsync();
    animate();
    setSelected((current) => current === key ? null : key);
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Wydatki w tym miesiącu, ${formatZl(total)}`}
          accessibilityHint={open ? 'Zwija wykres miesięcy' : 'Pokazuje wykres miesięcy'}
          accessibilityState={{ expanded: open }}
          onPress={toggle}
          style={({ pressed }) => [styles.summary, pressed && styles.pressed]}>
          <View style={styles.copy}>
            <Text style={styles.title}>Wydatki w tym miesiącu</Text>
            <Text style={styles.total}>{formatZl(total)}</Text>
          </View>
          <Chevron color={colors.muted} size={19} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onAddExpense}
          hitSlop={4}
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Plus color={colors.navy} size={17} strokeWidth={2.4} />
          <Text style={styles.addLabel}>Dodaj wydatek</Text>
        </Pressable>
      </View>
      {open && (
        <View style={styles.body}>
          <Chart months={months} selected={selected} onSelect={select} />
          {month ? (
            <MonthDetails key={month.key} month={month} />
          ) : (
            <Text style={[styles.caption, styles.hint]}>
              Dotknij słupka, aby zobaczyć wydatki z miesiąca.
            </Text>
          )}
        </View>
      )}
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64 },
  summary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  pressed: { opacity: 0.6 },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.muted, fontSize: 14, lineHeight: 18 },
  total: { color: colors.navy, fontFamily: fonts.bold, fontSize: 22, letterSpacing: -0.6 },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    flexShrink: 1,
  },
  addLabel: { color: colors.navy, fontSize: 14, fontWeight: '600' },
  body: { gap: 14, paddingBottom: 16, paddingTop: 2 },
  chart: { flexDirection: 'row', alignItems: 'flex-end' },
  column: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  bar: { width: '52%', maxWidth: 36, borderRadius: 5 },
  barValue: { color: colors.navy, fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  barLabel: { color: colors.muted, fontSize: 12 },
  activeText: { color: colors.orange },
  dimmed: { opacity: 0.45 },
  hint: { textAlign: 'center' },
  details: { gap: 12 },
  detailsHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  monthName: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 16 },
  monthTotal: { color: colors.navy, fontFamily: fonts.bold, fontSize: 16 },
  entry: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  entryTitle: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  entryAmount: { color: colors.navy, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  caption: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
