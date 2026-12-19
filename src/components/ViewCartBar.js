import React, { useEffect, useRef } from 'react';
import { Text, Pressable, Animated, Easing, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icons';
import useReduceMotion from '../hooks/useReduceMotion';
import usePressFx from '../hooks/usePressFx';
import { useCafe } from '../state/CafeContext';
import { color, radius, shadow, font } from '../theme/tokens';

// "View cart · 1 item · ₹220" — slides up over the list once something is in the cart.
export default function ViewCartBar({ onPress }) {
  const { count, total } = useCafe();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(count > 0 ? 0 : 1)).current;
  const reduce = useReduceMotion();
  const fx = usePressFx({ shrink: 0.97, size: 240, peak: 0.4 });
  useEffect(() => {
    Animated.timing(y, { toValue: count > 0 ? 0 : 1, duration: reduce ? 0 : 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [count, y, reduce]);
  if (count === 0) return null;
  const label = `View cart · ${count} ${count === 1 ? 'item' : 'items'} · ₹${total}`;
  return (
    <Animated.View pointerEvents="box-none" style={[s.wrap, { bottom: Math.max(insets.bottom, 12), transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 120] }) }, { scale: fx.scale }] }]}>
      <Pressable {...fx.handlers} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
        <LinearGradient colors={[color.action.primary, color.action.primaryEnd]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[s.bar, shadow.md]}>
          <Animated.View pointerEvents="none" style={fx.rippleStyle} />
          <Text style={s.text}>{label}</Text>
          <Icon name="chevronRight" size={24} color={color.text.onAction} />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: { height: 52, borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, overflow: 'hidden' },
  text: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 22, color: color.text.onAction },
});
