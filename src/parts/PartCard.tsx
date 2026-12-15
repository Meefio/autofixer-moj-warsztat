import * as Haptics from 'expo-haptics';
import { Check, ShoppingCart, Trash2, Truck } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';
import { priceLabel, type Part } from './catalog';
import PartIcon from './PartIcon';

type Props = { part: Part } & (
  | { onRemove: (id: string) => void }
  | { added: boolean; onAdd: (id: string) => void }
);

export default function PartCard(props: Props) {
  const { part } = props;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <PartIcon id={part.id} />
        <View style={styles.details}>
          <Text style={styles.title}>{part.name}</Text>
          <Text style={styles.price}>{priceLabel(part.price)}</Text>
        </View>
        {'onRemove' in props && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Usuń z koszyka, ${part.name}`}
            onPress={() => {
              props.onRemove(part.id);
              void Haptics.selectionAsync();
            }}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
            <Trash2 size={21} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {'onAdd' in props && (
        <>
          <View style={styles.delivery}>
            <Truck size={18} color={colors.green} />
            <Text style={styles.caption}>Dostawa jutro</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: props.added }}
            accessibilityLabel={`${props.added ? 'W koszyku' : 'Dodaj do koszyka'}, ${part.name}`}
            disabled={props.added}
            style={({ pressed }) => [styles.add, props.added && styles.added, pressed && styles.pressed]}
            onPress={() => {
              props.onAdd(part.id);
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }}>
            {props.added
              ? <Check size={20} color={colors.green} strokeWidth={2.5} />
              : <ShoppingCart size={19} color={colors.white} />}
            <Text accessibilityLiveRegion="polite" style={[styles.label, props.added && styles.addedLabel]}>
              {props.added ? 'W koszyku' : 'Dodaj do koszyka'}
            </Text>
          </Pressable>
        </>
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
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, gap: 5 },
  title: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 16, letterSpacing: -0.3 },
  price: { color: colors.navy, fontFamily: fonts.bold, fontSize: 21, letterSpacing: -0.6 },
  delivery: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  caption: { color: colors.muted, fontSize: 15 },
  add: {
    minHeight: 48,
    padding: 10,
    backgroundColor: colors.orange,
    borderRadius: 30,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  added: { backgroundColor: colors.background },
  label: { fontWeight: '700', fontSize: 17, color: colors.white, flexShrink: 1, textAlign: 'center' },
  addedLabel: { color: colors.navy },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  pressed: { transform: [{ scale: 0.96 }] },
});
