import * as Haptics from 'expo-haptics';
import { Plus, Search, Trash2, X } from 'lucide-react-native';
import { type ReactNode, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '../theme';
import { cleanPriceInput, parseDate, parsePrice, priceLabel, todayLabel } from './format';
import { addExpense, type Expense } from './store';
import { useKeyboardHeight, useSheet } from './useSheet';

type Props = {
  visible: boolean;
  onClose: () => void;
  onFindPart: (name: string) => void;
};

type Kind = Exclude<Expense['kind'], 'fuel'>;
type Row = { key: number; name: string; price: string };

let rowKey = 0;
function emptyRow(): Row {
  rowKey += 1;
  return { key: rowKey, name: '', price: '' };
}

const kinds: { kind: Kind; label: string }[] = [
  { kind: 'service', label: 'Wizyta w serwisie' },
  { kind: 'part', label: 'Pojedyncza część' },
];

export default function AddExpenseSheet({ visible, onClose, onFindPart }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const sheet = useSheet(visible, height, onClose);

  const [kind, setKind] = useState<Kind>('service');
  const [dateText, setDateText] = useState(todayLabel);
  const [service, setService] = useState('');
  const [rows, setRows] = useState<Row[]>(() => [emptyRow()]);
  const [labor, setLabor] = useState('');
  const [laborNote, setLaborNote] = useState('');
  const [partName, setPartName] = useState('');
  const [partPrice, setPartPrice] = useState('');

  const date = parseDate(dateText);
  const dateError = dateText.trim() !== '' && !date;

  // Wiersz liczy się, gdy ma nazwę i cenę. Pusty wiersz jest pomijany, niepełny blokuje zapis.
  const parsedRows = rows.map((row) => {
    const name = row.name.trim();
    const price = parsePrice(row.price);
    const blank = name === '' && row.price.trim() === '';
    return { row, name, price, blank, valid: name !== '' && price !== null };
  });
  const filledRows = parsedRows.filter((row) => !row.blank);
  const laborValue = labor.trim() === '' ? 0 : parsePrice(labor);
  const partValue = parsePrice(partPrice);

  const serviceTotal = filledRows.reduce((sum, row) => sum + (row.price ?? 0), laborValue ?? 0);
  const total = kind === 'service' ? serviceTotal : partValue ?? 0;

  const serviceReady = service.trim() !== ''
    && laborValue !== null
    && filledRows.every((row) => row.valid)
    && serviceTotal > 0;
  const partReady = partName.trim() !== '' && partValue !== null && partValue > 0;
  const canSave = date !== null && (kind === 'service' ? serviceReady : partReady);

  function reset() {
    setKind('service');
    setDateText(todayLabel());
    setService('');
    setRows([emptyRow()]);
    setLabor('');
    setLaborNote('');
    setPartName('');
    setPartPrice('');
  }

  function choose(next: Kind) {
    if (next === kind) return;
    setKind(next);
    void Haptics.selectionAsync().catch(() => undefined);
  }

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function removeRow(key: number) {
    setRows((current) => {
      const next = current.filter((row) => row.key !== key);
      return next.length ? next : [emptyRow()];
    });
    void Haptics.selectionAsync().catch(() => undefined);
  }

  function save() {
    if (!canSave || date === null) return;
    if (kind === 'service') {
      addExpense({
        kind,
        title: service,
        date,
        items: filledRows.map((row) => ({ name: row.name, price: row.price ?? 0 })),
        labor: laborValue ?? 0,
        laborNote,
      });
    } else {
      addExpense({
        kind,
        title: partName,
        date,
        items: [{ name: partName.trim(), price: partValue ?? 0 }],
        labor: 0,
      });
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    sheet.close({ silent: true, then: reset });
  }

  function findPart() {
    const name = partName.trim();
    if (!name) return;
    sheet.close({ then: () => onFindPart(name) });
  }

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={sheet.dismiss}
      onShow={sheet.open}>
      <View style={[styles.overlay, { paddingBottom: keyboard }]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: sheet.dimming }]}>
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={sheet.dismiss}
          />
        </Animated.View>
        <Animated.View
          {...sheet.panHandlers}
          accessibilityViewIsModal
          onAccessibilityEscape={sheet.dismiss}
          onLayout={sheet.onLayout}
          style={[
            styles.sheet,
            {
              maxHeight: height - keyboard - insets.top - 24,
              transform: [{ translateY: sheet.offset }],
            },
          ]}>
          <View style={styles.springInset} />
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Dodaj wydatek</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zamknij"
              onPress={sheet.dismiss}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <View style={styles.closeCircle}>
                <X size={19} color={colors.navy} />
              </View>
            </Pressable>
          </View>

          <View accessibilityRole="tablist" style={styles.segments}>
            {kinds.map((item) => {
              const selected = item.kind === kind;
              return (
                <Pressable
                  key={item.kind}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => choose(item.kind)}
                  style={[styles.segment, selected && styles.segmentSelected]}>
                  <Text style={[styles.segmentLabel, selected && styles.segmentLabelSelected]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            style={styles.scroll}
            bounces={false}
            overScrollMode="never"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            scrollEventThrottle={16}
            onScroll={sheet.onScroll}
            contentContainerStyle={styles.content}>
            {kind === 'service' ? (
              <>
                <Field label="Nazwa serwisu">
                  <Input
                    value={service}
                    onChangeText={setService}
                    placeholder="np. Serwis przy Polnej"
                    autoCapitalize="sentences"
                    returnKeyType="next"
                  />
                </Field>
                <DateField value={dateText} onChange={setDateText} error={dateError} />

                <View style={styles.group}>
                  <Text style={styles.label}>Części</Text>
                  <View style={styles.card}>
                    {parsedRows.map(({ row }, index) => (
                      <View key={row.key} style={[styles.partRow, index > 0 && styles.partRowLine]}>
                        <TextInput
                          value={row.name}
                          onChangeText={(name) => updateRow(row.key, { name })}
                          placeholder="Nazwa części"
                          placeholderTextColor={colors.muted}
                          accessibilityLabel={`Nazwa części ${index + 1}`}
                          style={[styles.rowInput, styles.rowName]}
                        />
                        <TextInput
                          value={row.price}
                          onChangeText={(price) => updateRow(row.key, { price: cleanPriceInput(price) })}
                          placeholder="0,00"
                          placeholderTextColor={colors.muted}
                          keyboardType="decimal-pad"
                          accessibilityLabel={`Cena części ${index + 1} w złotych`}
                          style={[
                            styles.rowInput,
                            styles.rowPrice,
                            row.price !== '' && parsePrice(row.price) === null && styles.priceError,
                          ]}
                        />
                        <Text style={styles.currency}>zł</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Usuń część ${index + 1}`}
                          onPress={() => removeRow(row.key)}
                          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
                          <Trash2 size={19} color={colors.muted} />
                        </Pressable>
                      </View>
                    ))}
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setRows((current) => [...current, emptyRow()]);
                        void Haptics.selectionAsync().catch(() => undefined);
                      }}
                      style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}>
                      <Plus size={18} color={colors.orange} />
                      <Text style={styles.addRowLabel}>Dodaj część</Text>
                    </Pressable>
                  </View>
                  {filledRows.some((row) => !row.valid) && (
                    <Text style={styles.hint}>Uzupełnij nazwę i cenę każdej części albo usuń pusty wiersz.</Text>
                  )}
                </View>

                <Field label="Robocizna">
                  <PriceInput
                    value={labor}
                    onChange={setLabor}
                    error={laborValue === null}
                    accessibilityLabel="Koszt robocizny w złotych"
                  />
                  <Input
                    value={laborNote}
                    onChangeText={setLaborNote}
                    placeholder="Wymiana klocków, 1,5 h"
                    autoCapitalize="sentences"
                    accessibilityLabel="Opis robocizny"
                    maxLength={80}
                  />
                </Field>
              </>
            ) : (
              <>
                <Field label="Nazwa części">
                  <Input
                    value={partName}
                    onChangeText={setPartName}
                    placeholder="np. Klocki hamulcowe przód"
                    autoCapitalize="sentences"
                  />
                </Field>
                <Field label="Cena">
                  <PriceInput
                    value={partPrice}
                    onChange={setPartPrice}
                    error={partPrice !== '' && partValue === null}
                    accessibilityLabel="Cena części w złotych"
                  />
                </Field>
                <DateField value={dateText} onChange={setDateText} error={dateError} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: partName.trim() === '' }}
                  accessibilityHint="Mechanik dobierze część do Twojego auta"
                  disabled={partName.trim() === ''}
                  onPress={findPart}
                  style={({ pressed }) => [
                    styles.secondary,
                    partName.trim() === '' && styles.disabled,
                    pressed && styles.pressed,
                  ]}>
                  <Search size={18} color={colors.navy} />
                  <Text style={styles.secondaryLabel}>Znajdź w sklepie</Text>
                </Pressable>
              </>
            )}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: keyboard ? 12 : Math.max(insets.bottom, 16) }]}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Razem</Text>
              <Text accessibilityLiveRegion="polite" style={styles.total}>{priceLabel(total)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              disabled={!canSave}
              onPress={save}
              style={({ pressed }) => [styles.save, !canSave && styles.saveDisabled, pressed && styles.pressed]}>
              <Text style={[styles.saveLabel, !canSave && styles.saveLabelDisabled]}>Zapisz wydatek</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function Input({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...props}
      style={[styles.input, style]}
    />
  );
}

function PriceInput({ value, onChange, error, accessibilityLabel }: {
  value: string;
  onChange: (value: string) => void;
  error: boolean;
  accessibilityLabel: string;
}) {
  return (
    <View style={[styles.input, styles.priceBox, error && styles.inputError]}>
      <TextInput
        value={value}
        onChangeText={(text) => onChange(cleanPriceInput(text))}
        placeholder="0,00"
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
        accessibilityLabel={accessibilityLabel}
        style={styles.priceInput}
      />
      <Text style={styles.currency}>zł</Text>
    </View>
  );
}

function DateField({ value, onChange, error }: {
  value: string;
  onChange: (value: string) => void;
  error: boolean;
}) {
  return (
    <Field label="Data">
      <Input
        value={value}
        onChangeText={(text) => onChange(text.replace(/[^\d.]/g, '').slice(0, 10))}
        placeholder="DD.MM.RRRR"
        keyboardType="numbers-and-punctuation"
        accessibilityLabel="Data, w formacie dzień, miesiąc, rok"
        maxLength={10}
        style={error && styles.inputError}
      />
      {error && <Text style={styles.hint}>Wpisz istniejącą datę w formacie DD.MM.RRRR.</Text>}
    </Field>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: colors.navy },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
  },
  springInset: {
    position: 'absolute',
    bottom: -24,
    height: 24,
    width: '100%',
    backgroundColor: colors.background,
  },
  grabber: {
    width: 38,
    height: 5,
    alignSelf: 'center',
    borderRadius: 3,
    backgroundColor: colors.muted,
    opacity: 0.32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingLeft: 20,
    paddingRight: 14,
  },
  title: {
    flex: 1,
    color: colors.navy,
    fontFamily: fonts.bold,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
  segments: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 8,
    padding: 3,
    borderRadius: 12,
    backgroundColor: colors.line,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segmentSelected: { backgroundColor: colors.white },
  segmentLabel: { color: colors.muted, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  segmentLabelSelected: { color: colors.navy },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8, gap: 18 },
  group: { gap: 8 },
  label: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 15 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    color: colors.navy,
    fontSize: 17,
  },
  inputError: { borderColor: colors.red },
  hint: { color: colors.red, fontSize: 13, lineHeight: 18 },
  priceBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  priceInput: { flex: 1, minHeight: 46, color: colors.navy, fontSize: 17, paddingVertical: 0 },
  currency: { color: colors.muted, fontSize: 16 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    paddingLeft: 14,
    paddingRight: 4,
  },
  partRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52 },
  partRowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  rowInput: {
    minHeight: 44,
    color: colors.navy,
    fontSize: 16,
    paddingVertical: 0,
  },
  rowName: { flex: 1 },
  rowPrice: {
    width: 84,
    textAlign: 'right',
  },
  priceError: { color: colors.red },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  addRowLabel: { color: colors.orange, fontSize: 16, fontWeight: '600' },
  secondary: {
    minHeight: 48,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryLabel: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.45 },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  totalRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  totalLabel: { color: colors.muted, fontSize: 15 },
  total: { color: colors.navy, fontFamily: fonts.bold, fontSize: 22, letterSpacing: -0.5 },
  save: {
    minHeight: 52,
    borderRadius: 30,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  saveDisabled: { backgroundColor: colors.line },
  saveLabel: { color: colors.white, fontSize: 17, fontWeight: '700' },
  saveLabelDisabled: { color: colors.muted },
});
