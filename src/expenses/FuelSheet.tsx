import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { colors } from '../theme';
import { cleanPriceInput, parseDate, parsePrice, todayLabel } from './format';
import SmallSheet, { fieldStyles, useSmallSheet } from './SmallSheet';
import { addExpense } from './store';

type Key = 'liters' | 'total' | 'perLiter';
type Values = Record<Key, string>;

const empty: Values = { liters: '', total: '', perLiter: '' };

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

/** 2 miejsca po przecinku, bez spacji tysięcy, żeby pole dało się dalej edytować. */
function toInput(value: number) {
  return value.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  });
}

function positive(text: string) {
  const value = parsePrice(text);
  return value !== null && value > 0 ? value : null;
}

/** Trzecie pole z dwóch ostatnio wpisanych. */
function derive(values: Values, missing: Key): string {
  const liters = positive(values.liters);
  const total = positive(values.total);
  const perLiter = positive(values.perLiter);
  if (missing === 'liters' && total && perLiter) return toInput(round2(total / perLiter));
  if (missing === 'total' && liters && perLiter) return toInput(round2(liters * perLiter));
  if (missing === 'perLiter' && liters && total) return toInput(round2(total / liters));
  return '';
}

const fields: { key: Key; label: string; unit: string; a11y: string }[] = [
  { key: 'liters', label: 'Litry', unit: 'l', a11y: 'Zatankowane litry' },
  { key: 'total', label: 'Cena całkowita', unit: 'zł', a11y: 'Cena całkowita w złotych' },
  { key: 'perLiter', label: 'Cena za litr', unit: 'zł/l', a11y: 'Cena za litr w złotych' },
];

export default function FuelSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const sheet = useSmallSheet(visible, onClose);
  const [values, setValues] = useState<Values>(empty);
  const [edited, setEdited] = useState<Key[]>([]);

  const missing = edited.length === 2
    ? fields.map((field) => field.key).find((key) => !edited.includes(key)) ?? null
    : null;

  function change(key: Key, text: string) {
    const nextEdited = [key, ...edited.filter((item) => item !== key)].slice(0, 2);
    const next = { ...values, [key]: cleanPriceInput(text) };
    if (nextEdited.length === 2) {
      const third = fields.map((field) => field.key).find((item) => !nextEdited.includes(item));
      if (third) next[third] = derive(next, third);
    }
    setEdited(nextEdited);
    setValues(next);
  }

  const liters = positive(values.liters);
  const total = positive(values.total);
  const date = parseDate(todayLabel());
  const canSave = liters !== null && total !== null && date !== null;

  function save() {
    if (liters === null || total === null || date === null) return;
    const roundedLiters = round2(liters);
    addExpense({
      kind: 'fuel',
      title: `Tankowanie · ${toInput(roundedLiters)} l`,
      date,
      items: [{ name: 'Paliwo', price: round2(total) }],
      labor: 0,
      liters: roundedLiters,
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    sheet.close({
      silent: true,
      then: () => {
        setValues(empty);
        setEdited([]);
      },
    });
  }

  return (
    <SmallSheet
      visible={visible}
      sheet={sheet}
      title="Dodaj tankowanie"
      saveLabel="Zapisz tankowanie"
      canSave={canSave}
      onSave={save}>
      <Text style={fieldStyles.note}>Wpisz dowolne dwie wartości, trzecia policzy się sama.</Text>
      {fields.map((field) => {
        const invalid = values[field.key] !== '' && positive(values[field.key]) === null;
        return (
          <View key={field.key} style={fieldStyles.group}>
            <Text style={fieldStyles.label}>
              {field.label}
              {missing === field.key && values[field.key] !== '' ? (
                <Text style={fieldStyles.note}>  wyliczone</Text>
              ) : null}
            </Text>
            <View style={[fieldStyles.box, invalid && fieldStyles.error]}>
              <TextInput
                value={values[field.key]}
                onChangeText={(text) => change(field.key, text)}
                placeholder="0,00"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                accessibilityLabel={field.a11y}
                style={fieldStyles.input}
              />
              <Text style={fieldStyles.unit}>{field.unit}</Text>
            </View>
          </View>
        );
      })}
    </SmallSheet>
  );
}
