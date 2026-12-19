import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);   // strong ease-out for entrances

// Entrance once on mount: fades up 12px, 280ms ease-out; siblings stagger 50ms (first 6 only).
// Reduce motion: opacity only, no movement.
export default function Reveal({ index = 0, y = 12, style, children }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce === null) return undefined;
    const a = Animated.timing(v, { toValue: 1, duration: reduce ? 160 : 280, delay: reduce ? 0 : Math.min(index, 6) * 50, easing: EASE_OUT, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduce, index, v]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: reduce ? 0 : v.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}
