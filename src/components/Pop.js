import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

// A small settle when `trigger` changes (state indication): scales from `from` to 1 with a light spring.
// onMount: plays once when it first appears (with a fade). Reduce motion: no movement.
export default function Pop({ trigger, onMount = false, fade = false, from = 0.85, style, children }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(onMount ? from : 1)).current;
  const prev = useRef(onMount ? undefined : trigger);
  useEffect(() => {
    if (reduce === null) return;
    if (reduce) { v.setValue(1); prev.current = trigger; return; }
    if (prev.current !== trigger) {
      prev.current = trigger;
      v.setValue(from);
      Animated.spring(v, { toValue: 1, speed: 22, bounciness: 6, useNativeDriver: true }).start();
    }
  }, [trigger, reduce, from, v]);
  const opacity = fade ? v.interpolate({ inputRange: [from, 1], outputRange: [0, 1], extrapolate: 'clamp' }) : 1;
  return <Animated.View style={[style, { opacity, transform: [{ scale: v }] }]}>{children}</Animated.View>;
}
