import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  PanResponder,
  Platform,
  useAnimatedValue,
} from 'react-native';

function feedback(opening: boolean) {
  const effect = Platform.OS === 'android'
    ? Haptics.performAndroidHapticsAsync(
        opening ? Haptics.AndroidHaptics.Gesture_Start : Haptics.AndroidHaptics.Gesture_End,
      )
    : Haptics.impactAsync(
        opening ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft,
      );
  void effect.catch(() => undefined);
}

export function useDrawer(visible: boolean, height: number, onClose: () => void) {
  const offset = useAnimatedValue(height);
  const closing = useRef(false);
  const reducedMotion = useRef(false);
  const scrollY = useRef(0);
  const sheetHeight = useRef(height);

  useEffect(() => {
    const update = (enabled: boolean) => { reducedMotion.current = enabled; };
    void AccessibilityInfo.isReduceMotionEnabled().then(update);
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!visible) {
      closing.current = false;
      scrollY.current = 0;
      offset.setValue(height);
    }
  }, [height, offset, visible]);

  const settle = useCallback(() => {
    if (closing.current) return;
    if (reducedMotion.current) {
      offset.setValue(0);
      return;
    }
    Animated.spring(offset, {
      toValue: 0,
      stiffness: 360,
      damping: 32,
      mass: 1,
      useNativeDriver: true,
    }).start();
  }, [offset]);

  const open = () => {
    feedback(true);
    settle();
  };

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    feedback(false);
    Animated.timing(offset, {
      toValue: sheetHeight.current,
      duration: reducedMotion.current ? 0 : 210,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [offset, onClose]);

  // PanResponder zapisuje funkcje. Odczyty refów następują dopiero podczas gestu.
  // eslint-disable-next-line react-hooks/refs
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dy, dx, y0 }) => {
      const onHeader = y0 < height - sheetHeight.current + 72;
      return !closing.current && (onHeader || scrollY.current <= 0)
        && dy > 6 && dy > Math.abs(dx);
    },
    onPanResponderMove: (_, { dy }) => {
      if (!closing.current) offset.setValue(Math.max(0, dy));
    },
    onPanResponderRelease: (_, { dy, vy }) => {
      if (dy > sheetHeight.current * 0.22 || (dy > 16 && vy > 0.85)) close();
      else settle();
    },
    onPanResponderTerminate: settle,
  }), [close, height, offset, settle]);

  const dimming = offset.interpolate({
    inputRange: [0, height * 0.6],
    outputRange: [0.46, 0],
    extrapolate: 'clamp',
  });

  function onLayout(event: LayoutChangeEvent) {
    sheetHeight.current = event.nativeEvent.layout.height;
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = event.nativeEvent.contentOffset.y;
  }

  return { open, close, offset, dimming, panHandlers: pan.panHandlers, onScroll, onLayout };
}
