import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

const APressable = Animated.createAnimatedComponent(Pressable);

// Pressable with press feedback: scales down while the finger is down and settles back with no bounce.
// Use it for buttons that carry weight (pay, submit, steppers, rows) where the bouncy card spring would feel off.
export default function PressScale({ shrink = 0.97, style, onPressIn, onPressOut, children, ...rest }) {
  const v = useRef(new Animated.Value(0)).current;   // 0 rest -> 1 pressed
  const reduce = useReduceMotion();                  // Reduce motion: no movement on press
  const to = (n, cfg) => reduce ? undefined : Animated.spring(v, { toValue: n, useNativeDriver: true, ...cfg }).start();
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, shrink] });
  return (
    <APressable
      {...rest}
      onPressIn={(e) => { to(1, { speed: 50, bounciness: 0 }); onPressIn?.(e); }}
      onPressOut={(e) => { to(0, { speed: 30, bounciness: 0 }); onPressOut?.(e); }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </APressable>
  );
}
