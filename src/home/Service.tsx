import * as Haptics from 'expo-haptics';
import { ChevronDown, ChevronUp, CircleAlert, History } from 'lucide-react-native';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import car from '../data/car.json';
import { colors, fonts } from '../theme';

type Section = 'recall' | 'history';

function RepairHistory() {
  return (
    <View style={styles.repairs}>
      {car.repairs.map((repair) => (
        <View key={repair.date + repair.title} style={styles.repair}>
          <View style={styles.copy}>
            <Text style={styles.repairTitle}>{repair.title}</Text>
            <Text style={styles.caption}>
              {repair.date}  ·  {repair.mileage.toLocaleString('pl-PL')} km
            </Text>
          </View>
          <Text style={styles.price}>{repair.cost.toLocaleString('pl-PL')} zł</Text>
        </View>
      ))}
    </View>
  );
}

export default function Service() {
  const [expanded, setExpanded] = useState<Section | null>(null);
  const recallOpen = expanded === 'recall';
  const historyOpen = expanded === 'history';
  const RecallChevron = recallOpen ? ChevronUp : ChevronDown;
  const HistoryChevron = historyOpen ? ChevronUp : ChevronDown;

  function toggle(section: Section) {
    void Haptics.selectionAsync();
    LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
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
        <Text style={styles.caption}>{car.repairs.length}</Text>
        <HistoryChevron color={colors.muted} size={19} />
      </Pressable>
      {historyOpen && <RepairHistory />}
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
});
