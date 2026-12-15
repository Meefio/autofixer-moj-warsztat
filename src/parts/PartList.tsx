import * as Haptics from 'expo-haptics';
import { Check, ShoppingCart, Truck } from 'lucide-react-native';
import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';
import { priceLabel, type Part } from './catalog';
import PartIcon from './PartIcon';

type Props = {
  parts: Part[];
  items: string[];
  onAdd: (id: string) => void;
};

const iconSize = 40;

export default function PartList({ parts, items, onAdd }: Props) {
  if (parts.length === 0) return null;
  const missing = parts.filter((part) => !items.includes(part.id));
  const showAll = parts.length >= 2 && missing.length > 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        {parts.map((part, index) => {
          const added = items.includes(part.id);
          return (
            <Fragment key={part.id}>
              {index > 0 && <View style={styles.separator} />}
              <View style={styles.row}>
                <View style={styles.icon}>
                  <View style={styles.iconScale}>
                    <PartIcon id={part.id} />
                  </View>
                </View>
                <View style={styles.details}>
                  <Text style={styles.name}>{part.name}</Text>
                  <Text style={styles.price}>{priceLabel(part.price)}</Text>
                  <View style={styles.delivery}>
                    <Truck size={14} color={colors.green} />
                    <Text style={styles.caption}>Dostawa jutro</Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: added }}
                  accessibilityLabel={`${added ? 'W koszyku' : 'Dodaj do koszyka'}, ${part.name}`}
                  disabled={added}
                  hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  onPress={() => {
                    onAdd(part.id);
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }}
                  style={({ pressed }) => [styles.add, added && styles.added, pressed && styles.pressed]}>
                  {added
                    ? <Check size={15} color={colors.green} strokeWidth={2.6} />
                    : <ShoppingCart size={14} color={colors.white} />}
                  <Text
                    accessibilityLiveRegion="polite"
                    numberOfLines={1}
                    style={[styles.addLabel, added && styles.addedLabel]}>
                    {added ? 'W koszyku' : 'Do koszyka'}
                  </Text>
                </Pressable>
              </View>
            </Fragment>
          );
        })}
      </View>
      {showAll && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Dodaj wszystkie do koszyka: ${missing.map((part) => part.name).join(', ')}`}
          onPress={() => {
            missing.forEach((part) => onAdd(part.id));
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }}
          style={({ pressed }) => [styles.all, pressed && styles.pressed]}>
          <ShoppingCart size={17} color={colors.white} />
          <Text style={styles.allLabel}>Dodaj wszystkie</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
  },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: iconSize + 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: {
    width: iconSize,
    height: iconSize,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconScale: { transform: [{ scale: iconSize / 56 }] },
  details: { flex: 1, minWidth: 0, gap: 2 },
  name: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 18, letterSpacing: -0.2 },
  price: { color: colors.navy, fontFamily: fonts.bold, fontSize: 15, letterSpacing: -0.3 },
  delivery: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  caption: { color: colors.muted, fontSize: 12, flexShrink: 1 },
  add: {
    flexShrink: 0,
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: colors.orange,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  added: { backgroundColor: colors.background },
  addLabel: { color: colors.white, fontSize: 13, fontWeight: '700' },
  addedLabel: { color: colors.navy },
  all: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 23,
    backgroundColor: colors.orange,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  allLabel: { color: colors.white, fontSize: 15, fontWeight: '700' },
  pressed: { transform: [{ scale: 0.96 }] },
});
