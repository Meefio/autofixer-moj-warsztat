import * as Haptics from 'expo-haptics';
import { ArrowRight, CarFront, ChevronDown, ChevronRight, CircleCheck, X } from 'lucide-react-native';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import car from '../data/car.json';
import { colors, fonts } from '../theme';
import CarImage from '../ui/CarImage';
import Logo from '../ui/Logo';

const vinLength = 17;

function VehicleCard() {
  const reveal = useAnimatedValue(0);

  useEffect(() => {
    let active = true;
    const animation = Animated.spring(reveal, {
      toValue: 1,
      stiffness: 220,
      damping: 24,
      useNativeDriver: true,
    });
    AccessibilityInfo.isReduceMotionEnabled().catch(() => true).then((reduced) => {
      if (!active) return;
      if (reduced) reveal.setValue(1);
      else animation.start();
    });
    return () => {
      active = false;
      animation.stop();
    };
  }, [reveal]);

  return (
    <Animated.View
      accessible
      accessibilityLiveRegion="polite"
      style={[
        styles.card,
        {
          opacity: reveal,
          transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        },
      ]}>
      <View style={styles.flex}>
        <Text style={styles.model}>{car.brand} {car.model}</Text>
        <Text style={styles.specs}>{car.year}  ·  {car.engine}</Text>
      </View>
      <CircleCheck size={26} color={colors.green} />
    </Animated.View>
  );
}

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [vin, setVin] = useState('');
  const [focused, setFocused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [choosingBrand, setChoosingBrand] = useState(false);
  const found = vin === car.vin;
  const unknown = !found && vin.length === vinLength;
  const wrongLength = vin.length > vinLength || (submitted && vin.length < vinLength);
  const compact = height < 740;
  const gutter = Math.max(20, insets.left, insets.right);
  const carWidth = Math.min(width - gutter, 460);

  function changeVin(value: string) {
    const next = value.toUpperCase().replace(/[\s-]/g, '');
    setVin(next);
    setSubmitted(false);
    setChoosingBrand(false);
    if (next === car.vin && !found) {
      Keyboard.dismiss();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function toggleBrands() {
    Keyboard.dismiss();
    setChoosingBrand(!choosingBrand);
  }

  return (
    <ScrollView
      ref={scroll}
      style={styles.screen}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      onContentSizeChange={() => {
        if (choosingBrand) scroll.current?.scrollToEnd();
      }}>
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <Logo dark width={136} />
        <View style={{ marginTop: compact ? 20 : 36, minHeight: compact ? 68 : 78, justifyContent: 'center' }}>
          <Text
            accessibilityRole="header"
            style={[styles.heading, { fontSize: width < 360 ? 26 : 31 }]}>
            {found ? 'Czy to Twoje auto?' : 'Wpisz numer VIN\nalbo wybierz markę'}
          </Text>
        </View>
        <View style={[styles.image, { marginTop: compact ? 4 : 16 }]}>
          <View style={styles.ground} />
          <CarImage style={{ width: carWidth, height: carWidth * (compact ? 0.43 : 0.55) }} />
        </View>
      </View>

      <View style={[styles.form, { paddingHorizontal: gutter }]}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Numer VIN</Text>
          <Text style={styles.counter}>{vin.length} / {vinLength}</Text>
        </View>
        <View style={[styles.field, focused && styles.focused, (unknown || wrongLength) && styles.invalid]}>
          <TextInput
            ref={input}
            style={styles.input}
            accessibilityLabel="Numer VIN"
            autoCapitalize="characters"
            autoCorrect={false}
            spellCheck={false}
            maxLength={vinLength * 2}
            placeholder="17 liter i cyfr"
            placeholderTextColor={colors.muted}
            selectionColor={colors.orange}
            returnKeyType="done"
            value={vin}
            onFocus={() => {
              setFocused(true);
              setChoosingBrand(false);
            }}
            onBlur={() => setFocused(false)}
            onChangeText={changeVin}
            onSubmitEditing={() => setSubmitted(true)}
          />
          {vin.length > 0 && (
            <Pressable
              style={styles.clear}
              accessibilityRole="button"
              accessibilityLabel="Wyczyść numer VIN"
              onPress={() => {
                changeVin('');
                input.current?.focus();
              }}>
              <X size={19} color={colors.muted} />
            </Pressable>
          )}
        </View>
        {found ? (
          <VehicleCard />
        ) : (
          <Text accessibilityLiveRegion="polite" style={styles.help}>
            {unknown
              ? 'W tej wersji działa tylko przykładowy numer VIN.'
              : wrongLength
                ? 'Numer VIN musi mieć dokładnie 17 znaków.'
                : 'Znajdziesz go w polu E dowodu rejestracyjnego.'}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          onPress={found ? onComplete : () => changeVin(car.vin)}>
          <Text style={styles.primaryText}>{found ? 'Przejdź do warsztatu' : 'Wpisz przykładowy numer VIN'}</Text>
          {found && <ArrowRight size={20} color={colors.white} />}
        </Pressable>
        {!found && (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: choosingBrand }}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              onPress={toggleBrands}>
              <Text style={styles.label}>Wybierz markę</Text>
              <ChevronDown size={18} color={colors.navy} style={choosingBrand && styles.flip} />
            </Pressable>
            {choosingBrand && (
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                onPress={() => changeVin(car.vin)}>
                <CarFront size={24} color={colors.navy} />
                <View style={styles.flex}>
                  <Text style={styles.label}>{car.brand}</Text>
                  <Text style={styles.specs}>{car.model} · {car.year}</Text>
                </View>
                <ChevronRight size={20} color={colors.muted} />
              </Pressable>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  hero: { alignItems: 'center', backgroundColor: colors.navy },
  heading: {
    color: colors.white,
    fontFamily: fonts.bold,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  image: { alignSelf: 'stretch', alignItems: 'center' },
  ground: { position: 'absolute', bottom: 0, width: '100%', height: '27%', backgroundColor: colors.background },
  form: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingTop: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  label: { fontSize: 17, fontWeight: '600', letterSpacing: -0.3, color: colors.navy },
  counter: { fontSize: 14, fontVariant: ['tabular-nums'], color: colors.muted },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingRight: 4,
  },
  focused: { borderColor: colors.orange },
  invalid: { borderColor: colors.red },
  input: { flex: 1, minHeight: 56, paddingLeft: 16, fontSize: 17, color: colors.navy },
  clear: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  help: { fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: 10 },
  primary: {
    minHeight: 56,
    marginTop: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.orange,
  },
  primaryText: { flexShrink: 1, textAlign: 'center', color: colors.white, fontSize: 17, fontWeight: '700' },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 12,
    gap: 6,
  },
  pressed: { transform: [{ scale: 0.96 }] },
  flip: { transform: [{ rotate: '180deg' }] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 18,
    gap: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
  },
  model: { fontSize: 21, fontFamily: fonts.semiBold, letterSpacing: -0.4, color: colors.navy },
  specs: { fontSize: 16, lineHeight: 23, color: colors.muted, marginTop: 4 },
});
