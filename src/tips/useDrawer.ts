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
  type PanResponderGestureState,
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
  const dragging = useRef(false);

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
      dragging.current = false;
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
  // Uchwyt i nagłówek mają własny responder: przejmują dotyk od razu (Pressable
  // zamykania jako głębszy widok nadal dostaje stuknięcie) i nie zależą od
  // współrzędnych ekranu ani pozycji przewinięcia treści.
  const pans = useMemo(() => {
    const move = (_: unknown, { dy }: PanResponderGestureState) => {
      if (!closing.current) offset.setValue(Math.max(0, dy));
    };
    const release = (_: unknown, { dy, vy }: PanResponderGestureState) => {
      dragging.current = false;
      if (dy > sheetHeight.current * 0.22 || (dy > 16 && vy > 0.85)) close();
      else settle();
    };
    const terminate = () => {
      dragging.current = false;
      settle();
    };
    const grant = () => { dragging.current = true; };
    const pulledDown = ({ dy, dx }: PanResponderGestureState) =>
      !closing.current && dy > 6 && dy > Math.abs(dx);

    return {
      // eslint-disable-next-line react-hooks/refs
      handle: PanResponder.create({
        onStartShouldSetPanResponder: () => !closing.current,
        onMoveShouldSetPanResponderCapture: (_, state) => pulledDown(state),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: grant,
        onPanResponderMove: move,
        onPanResponderRelease: release,
        onPanResponderTerminate: terminate,
      }),
      // eslint-disable-next-line react-hooks/refs
      sheet: PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, state) =>
          !dragging.current && scrollY.current <= 1 && pulledDown(state),
        onPanResponderGrant: grant,
        onPanResponderMove: move,
        onPanResponderRelease: release,
        onPanResponderTerminate: terminate,
      }),
    };
  }, [close, offset, settle]);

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

  return {
    open,
    close,
    offset,
    dimming,
    panHandlers: pans.sheet.panHandlers,
    handleHandlers: pans.handle.panHandlers,
    onScroll,
    onLayout,
  };
}
