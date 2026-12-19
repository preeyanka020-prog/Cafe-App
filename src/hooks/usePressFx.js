import { useRef, useState } from 'react';
import { Animated, Easing, Platform, Vibration } from 'react-native';
import { color } from '../theme/tokens';
import useReduceMotion from './useReduceMotion';

// Click / tap feedback: spring-shrink + ripple from the exact touch point.
// shrink = scale while pressed; size = ripple diameter in px; tick = Android vibration (ms, 0 = off).
export default function usePressFx({ shrink = 0.96, size = 240, tick = 0, peak = 0.25, tint = color.surface.default } = {}) {
  const press = useRef(new Animated.Value(0)).current;
  const ripple = useRef(new Animated.Value(0)).current;
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const reduce = useReduceMotion();

  const onPressIn = (e) => {
    if (reduce) { if (tick && Platform.OS === 'android') Vibration.vibrate(tick); return; }
    setOrigin({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
    ripple.setValue(0);
    // started separately on purpose: Animated.parallel stops every child when one is interrupted,
    // and the release spring interrupts the press spring, which would freeze the ripple mid-way on a quick tap
    Animated.spring(press, { toValue: 1, speed: 40, bounciness: 0, useNativeDriver: true }).start();
    Animated.timing(ripple, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    if (tick && Platform.OS === 'android') Vibration.vibrate(tick);
  };
  const onPressOut = () => reduce ? undefined : Animated.spring(press, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }).start();

  const scale = press.interpolate({ inputRange: [0, 1], outputRange: [1, shrink] });
  const rippleStyle = {
    position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: tint,
    left: origin.x - size / 2, top: origin.y - size / 2,
    opacity: ripple.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, peak, 0] }),
    transform: [{ scale: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1.6] }) }],
  };
  const dim = press.interpolate({ inputRange: [0, 1], outputRange: [0, 0.08] });
  return { press, scale, rippleStyle, dim, handlers: { onPressIn, onPressOut } };
}
