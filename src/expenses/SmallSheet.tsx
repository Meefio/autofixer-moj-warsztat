import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '../theme';
import { useKeyboardHeight, useSheet } from './useSheet';

type Sheet = ReturnType<typeof useSheet>;

/** Mały arkusz od dołu z jednym przyciskiem zapisu; ten sam ruch co „Dodaj wydatek”. */
export function useSmallSheet(visible: boolean, onClose: () => void) {
  const { height } = useWindowDimensions();
  return useSheet(visible, height, onClose);
}

export default function SmallSheet({
  visible,
  sheet,
  title,
  saveLabel,
  canSave,
  onSave,
  footer,
  children,
}: {
  visible: boolean;
  sheet: Sheet;
  title: string;
  saveLabel: string;
  canSave: boolean;
  onSave: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();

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
          <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={sheet.dismiss} />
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
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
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
          <ScrollView
            style={styles.scroll}
            bounces={false}
            overScrollMode="never"
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={sheet.onScroll}
            contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: keyboard ? 12 : Math.max(insets.bottom, 16) }]}>
            {footer}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              disabled={!canSave}
              onPress={onSave}
              style={({ pressed }) => [styles.save, !canSave && styles.saveDisabled, pressed && styles.pressed]}>
              <Text style={[styles.saveLabel, !canSave && styles.saveLabelDisabled]}>{saveLabel}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

export const fieldStyles = StyleSheet.create({
  group: { gap: 8 },
  label: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 15 },
  box: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  input: { flex: 1, minHeight: 46, color: colors.navy, fontSize: 17, paddingVertical: 0 },
  unit: { color: colors.muted, fontSize: 16 },
  error: { borderColor: colors.red },
  hint: { color: colors.red, fontSize: 13, lineHeight: 18 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 18 },
});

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
  title: { flex: 1, color: colors.navy, fontFamily: fonts.bold, fontSize: 24, letterSpacing: -0.5 },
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
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 18 },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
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
