import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type RowProps = {
  icon: LucideIcon;
  label: string;
  value?: string;
  accessory?: ReactNode;
  chevron?: boolean;
  last?: boolean;
};

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.groupTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export function Row({ icon: Icon, label, value, accessory, chevron, last }: RowProps) {
  return (
    <View style={styles.row} accessible={!accessory} accessibilityLabel={value ? `${label}, ${value}` : label}>
      <View style={styles.icon}>
        <Icon color={colors.white} size={17} strokeWidth={2} />
      </View>
      <View style={[styles.body, !last && styles.separator]}>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
        {value ? <Text style={styles.value} numberOfLines={1}>{value}</Text> : null}
        {accessory}
        {chevron ? <ChevronRight color={colors.muted} size={18} strokeWidth={2} style={styles.chevron} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  groupTitle: { fontSize: 13, color: colors.muted, paddingHorizontal: 16, letterSpacing: -0.1 },
  card: { backgroundColor: colors.white, borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, minHeight: 52 },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 14,
    paddingRight: 14,
    paddingVertical: 10,
  },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  label: { flex: 1, fontSize: 17, color: colors.navy, letterSpacing: -0.3 },
  value: { fontSize: 16, color: colors.muted, flexShrink: 1 },
  chevron: { marginLeft: -2 },
});
