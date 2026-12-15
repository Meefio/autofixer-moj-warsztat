import { Lightbulb, X } from 'lucide-react-native';
import { useState } from 'react';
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
import CarImage from '../ui/CarImage';
import CostChart from '../ui/CostChart';
import { drawTip } from './advice';
import { useDrawer } from './useDrawer';

type TipsProps = {
  visible: boolean;
  onClose: () => void;
};

export default function Tips({ visible, onClose }: TipsProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const drawer = useDrawer(visible, height, onClose);
  const [tip, setTip] = useState<ReturnType<typeof drawTip>>();
  const compact = height < 750;
  const carWidth = Math.min(width, height * 0.44, 500);

  function show() {
    setTip(drawTip());
    drawer.open();
  }

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={drawer.close}
      onShow={show}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: drawer.dimming }]}>
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={drawer.close}
          />
        </Animated.View>
        <Animated.View
          {...drawer.panHandlers}
          accessibilityViewIsModal
          onAccessibilityEscape={drawer.close}
          onLayout={drawer.onLayout}
          style={[
            styles.sheet,
            {
              maxHeight: height - insets.top - 24,
              transform: [{ translateY: drawer.offset }],
            },
          ]}>
          <View style={styles.springInset} />
          <View {...drawer.handleHandlers} style={styles.handle}>
            <View style={styles.grabber} />
            <View style={styles.header}>
              <Lightbulb size={21} color={colors.orange} />
              <Text style={styles.label}>Porada dla kierowcy</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Zamknij poradę"
                onPress={drawer.close}
                style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
                <View style={styles.closeCircle}>
                  <X size={19} color={colors.navy} />
                </View>
              </Pressable>
            </View>
          </View>
          <ScrollView
            bounces={false}
            overScrollMode="never"
            scrollEventThrottle={16}
            onScroll={drawer.onScroll}
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}>
            <CarImage style={{ alignSelf: 'center', width: carWidth, height: carWidth / 2 }} />
            <View style={styles.copy}>
              <Text accessibilityRole="header" style={[styles.title, compact && styles.smallTitle]}>
                {tip?.title}
              </Text>
              <Text style={styles.body}>{tip?.body}</Text>
            </View>
            <View style={[styles.chart, compact && styles.smallChart]}>
              <Text accessibilityRole="header" style={styles.chartTitle}>Koszty miesięczne (zł)</Text>
              <CostChart height={compact ? 92 : 120} />
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.navy },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handle: { paddingTop: 10 },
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
    gap: 8,
  },
  label: { flex: 1, color: colors.navy, fontFamily: fonts.semiBold, fontSize: 16 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.95 }] },
  copy: { marginHorizontal: 20, marginTop: 8, gap: 10 },
  title: {
    color: colors.navy,
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.5,
  },
  smallTitle: { fontSize: 23, lineHeight: 28 },
  body: { color: colors.muted, fontSize: 17, lineHeight: 25, letterSpacing: -0.18 },
  chart: {
    marginHorizontal: 20,
    marginTop: 24,
    padding: 16,
    gap: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  smallChart: { marginTop: 16, gap: 12 },
  chartTitle: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 17 },
});
