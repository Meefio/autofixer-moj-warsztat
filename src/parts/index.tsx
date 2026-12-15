import { ArrowRight, ShoppingCart, Truck } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';
import { findPart, priceLabel } from './catalog';
import PartCard from './PartCard';
import VehicleHeader from './VehicleHeader';

type BasketProps = {
  items: string[];
  onRemove: (id: string) => void;
  onChat: () => void;
};

export default function Basket({ items, onRemove, onChat }: BasketProps) {
  const parts = items.map(findPart).filter((part) => part !== undefined);
  const total = parts.reduce((sum, part) => sum + part.price, 0);

  return (
    <View style={styles.screen}>
      <VehicleHeader title="Koszyk" />
      <ScrollView contentContainerStyle={styles.content}>
        {parts.length === 0 ? (
          <View style={styles.empty}>
            <ShoppingCart size={42} strokeWidth={1.6} color={colors.navy} />
            <Text accessibilityRole="header" style={styles.title}>Koszyk jest pusty</Text>
            <Text style={styles.caption}>
              Opisz problem mechanikowi AI. Dobierze części do Twojego auta po VIN.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onChat}
              style={({ pressed }) => [styles.chat, pressed && styles.pressed]}>
              <Text style={styles.chatLabel}>Zapytaj mechanika</Text>
              <ArrowRight size={20} color={colors.white} />
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.delivery}>
              <Truck size={20} color={colors.green} />
              <Text style={styles.deliveryText}>Dostawa jutro</Text>
            </View>
            {parts.map((part) => <PartCard key={part.id} part={part} onRemove={onRemove} />)}
            <View style={styles.total} accessibilityLiveRegion="polite">
              <Text style={styles.label}>Razem</Text>
              <Text style={styles.title}>{priceLabel(total)}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 20, gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 24, letterSpacing: -0.6, color: colors.navy, textAlign: 'center' },
  caption: { color: colors.muted, fontSize: 17, lineHeight: 25, maxWidth: 320, textAlign: 'center' },
  chat: {
    marginTop: 12,
    minHeight: 52,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 32,
    backgroundColor: colors.orange,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatLabel: { fontSize: 17, fontWeight: '700', color: colors.white, flexShrink: 1, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.96 }] },
  delivery: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 4 },
  deliveryText: { fontSize: 16, color: colors.navy, fontWeight: '600' },
  total: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.navy },
});
