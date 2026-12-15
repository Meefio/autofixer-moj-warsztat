import { StyleSheet, Text, View } from 'react-native';

import { costs } from '../data/car.json';
import { colors } from '../theme';

const peak = Math.max(1, ...costs.map(({ value }) => value));
const summary = costs.map(({ month, value }) => `${month} ${value} zł`).join(', ');

export default function CostChart({ height = 120 }: { height?: number }) {
  return (
    <View style={[styles.chart, { height }]} accessible accessibilityLabel={summary}>
      {costs.map(({ month, value }, i) => (
        <View key={month} style={styles.column}>
          <Text style={styles.value} maxFontSizeMultiplier={1.2}>{value}</Text>
          <View
            style={[
              styles.bar,
              {
                height: Math.max(2, (height - 46) * value / peak),
                backgroundColor: i === costs.length - 1 ? colors.orange : value ? colors.navy : colors.line,
              },
            ]}
          />
          <Text style={styles.label} maxFontSizeMultiplier={1.2}>{month}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center', gap: 5 },
  bar: { width: '52%', maxWidth: 36, borderRadius: 5 },
  value: { color: colors.navy, fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  label: { color: colors.muted, fontSize: 12 },
});
