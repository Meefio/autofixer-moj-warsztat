import * as Haptics from 'expo-haptics';
import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import car from '../data/car.json';
import { colors } from '../theme';

const welcomeImage = require('../../assets/car-avatar.png'); // TODO: assets/welcome-car.png

const brands = ['Audi', 'BMW', car.brand, 'Volkswagen'].sort((a, b) => a.localeCompare(b, 'pl'));
const version = `${car.engine} (${car.power} KM, ${car.year})`;
const notInDemo = 'Brak w wersji demo';

type Step = 1 | 2 | 3;

function StepField({
  step,
  label,
  value,
  options,
  enabled,
  open,
  onToggle,
  onSelect,
}: {
  step: Step;
  label: string;
  value: string | null;
  options: string[] | null;
  enabled: boolean;
  open: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
}) {
  const empty = enabled && options !== null && options.length === 0;
  const active = enabled && !empty;

  return (
    <View style={[styles.step, !enabled && styles.disabled]}>
      <View style={styles.stepRow}>
        <View style={[styles.badge, value !== null && styles.badgeDone]}>
          <Text style={[styles.badgeText, value !== null && styles.badgeTextDone]}>{step}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}${value ? `: ${value}` : ''}`}
          accessibilityState={{ disabled: !active, expanded: open }}
          disabled={!active}
          style={({ pressed }) => [styles.field, open && styles.fieldOpen, pressed && styles.pressed]}
          onPress={onToggle}>
          <View style={styles.flex}>
            {value !== null && <Text style={styles.fieldLabel}>{label}</Text>}
            <Text style={[styles.fieldValue, value === null && styles.placeholder]} numberOfLines={1}>
              {empty ? notInDemo : (value ?? label)}
            </Text>
          </View>
          {active && <ChevronDown size={18} color={colors.muted} style={open && styles.flip} />}
        </Pressable>
      </View>
      {open && options && options.length > 0 && (
        <View style={styles.list}>
          {options.map((option, index) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: option === value }}
              style={({ pressed }) => [styles.option, index > 0 && styles.optionLine, pressed && styles.optionPressed]}
              onPress={() => onSelect(option)}>
              <Text style={[styles.optionText, option === value && styles.optionSelected]}>{option}</Text>
              {option === value && <Check size={18} color={colors.orange} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export default function BrandPicker({ onSearch }: { onSearch: () => void }) {
  const [brand, setBrand] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [engine, setEngine] = useState<string | null>(null);
  const [open, setOpen] = useState<Step | null>(1);

  const models = brand === null ? null : brand === car.brand ? [car.model] : [];
  const engines = model === null ? (brand !== null && brand !== car.brand ? [] : null) : [version];
  const ready = brand !== null && model !== null && engine !== null;

  function toggle(step: Step) {
    setOpen(open === step ? null : step);
  }

  function pick(step: Step, value: string) {
    void Haptics.selectionAsync();
    if (step === 1) {
      setBrand(value);
      setModel(null);
      setEngine(null);
      setOpen(value === car.brand ? 2 : null);
    } else if (step === 2) {
      setModel(value);
      setEngine(null);
      setOpen(3);
    } else {
      setEngine(value);
      setOpen(null);
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        <Image
          source={welcomeImage}
          style={styles.image}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          accessibilityLabel={`Srebrny ${car.brand} ${car.model}`}
          fadeDuration={0}
        />
      </View>
      <Text style={styles.title}>Zacznij od wyboru auta! Pokażemy Ci pasujące części</Text>

      <StepField
        step={1}
        label="Producent"
        value={brand}
        options={brands}
        enabled
        open={open === 1}
        onToggle={() => toggle(1)}
        onSelect={(value) => pick(1, value)}
      />
      <StepField
        step={2}
        label="Model"
        value={model}
        options={models}
        enabled={brand !== null}
        open={open === 2}
        onToggle={() => toggle(2)}
        onSelect={(value) => pick(2, value)}
      />
      <StepField
        step={3}
        label="Wersja silnikowa"
        value={engine}
        options={engines}
        enabled={model !== null || (brand !== null && brand !== car.brand)}
        open={open === 3}
        onToggle={() => toggle(3)}
        onSelect={(value) => pick(3, value)}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        style={({ pressed }) => [styles.search, !ready && styles.searchDisabled, pressed && styles.pressed]}
        onPress={onSearch}>
        <Text style={styles.searchText}>Szukaj</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    marginTop: 12,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
  },
  imageBox: { width: '100%', aspectRatio: 16 / 9, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  title: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    letterSpacing: -0.3,
    textAlign: 'center',
    color: colors.navy,
  },
  step: { marginTop: 12 },
  disabled: { opacity: 0.4 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  badgeDone: { backgroundColor: colors.navy },
  badgeText: { fontSize: 14, fontWeight: '700', color: colors.navy, fontVariant: ['tabular-nums'] },
  badgeTextDone: { color: colors.white },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 14,
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  fieldOpen: { borderColor: colors.orange },
  fieldLabel: { fontSize: 12, color: colors.muted },
  fieldValue: { fontSize: 16, color: colors.navy },
  placeholder: { color: colors.muted },
  flip: { transform: [{ rotate: '180deg' }] },
  list: {
    marginTop: 6,
    marginLeft: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 14,
  },
  optionLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  optionPressed: { backgroundColor: colors.background },
  optionText: { fontSize: 16, color: colors.navy },
  optionSelected: { fontWeight: '600' },
  search: {
    minHeight: 52,
    marginTop: 20,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
  },
  searchDisabled: { opacity: 0.4 },
  searchText: { color: colors.white, fontSize: 17, fontWeight: '700' },
  pressed: { transform: [{ scale: 0.98 }] },
});
