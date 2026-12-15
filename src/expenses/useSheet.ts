import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Keyboard,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  PanResponder,
  Platform,
  useAnimatedValue,
} from 'react-native';

type CloseOptions = { silent?: boolean; then?: () => void };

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

/** Wysokość klawiatury; Modal z przezroczystymi paskami nie zmienia rozmiaru okna sam. */
export function useKeyboardHeight() {
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      setKeyboard(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => {
      setKeyboard(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return keyboard;
}

/** Arkusz od dołu: ten sam ruch co szuflada porad (sprężyna w górę, szybkie zejście w dół). */
export function useSheet(visible: boolean, height: number, onClose: () => void) {
  const offset = useAnimatedValue(height);
  const closing = useRef(false);
  const reducedMotion = useRef(false);
  const scrollY = useRef(0);
  const sheetTop = useRef(0);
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

  const close = useCallback((options: CloseOptions = {}) => {
    if (closing.current) return;
    closing.current = true;
    Keyboard.dismiss();
    if (!options.silent) feedback(false);
    Animated.timing(offset, {
      toValue: sheetHeight.current + 40,
      duration: reducedMotion.current ? 0 : 210,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      onClose();
      options.then?.();
    });
  }, [offset, onClose]);

  const dismiss = useCallback(() => close(), [close]);

  // PanResponder zapisuje funkcje. Odczyty refów następują dopiero podczas gestu.
  // eslint-disable-next-line react-hooks/refs
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dy, dx, y0 }) => {
      const onHeader = y0 < sheetTop.current + 64;
      return !closing.current && (onHeader || scrollY.current <= 0)
        && dy > 8 && dy > Math.abs(dx) * 1.2;
    },
    onPanResponderMove: (_, { dy }) => {
      if (!closing.current) offset.setValue(Math.max(0, dy));
    },
    onPanResponderRelease: (_, { dy, vy }) => {
      if (dy > sheetHeight.current * 0.22 || (dy > 16 && vy > 0.85)) close();
      else settle();
    },
    onPanResponderTerminate: settle,
  }), [close, offset, settle]);

  const dimming = useMemo(() => offset.interpolate({
    inputRange: [0, height * 0.6],
    outputRange: [0.46, 0],
    extrapolate: 'clamp',
  }), [height, offset]);

  function onLayout(event: LayoutChangeEvent) {
    sheetTop.current = event.nativeEvent.layout.y;
    sheetHeight.current = event.nativeEvent.layout.height;
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = event.nativeEvent.contentOffset.y;
  }

  return { open, close, dismiss, offset, dimming, panHandlers: pan.panHandlers, onScroll, onLayout };
}
