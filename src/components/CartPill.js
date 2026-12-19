import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Pressable, Animated, Easing, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icons';
import useReduceMotion from '../hooks/useReduceMotion';
import usePressFx from '../hooks/usePressFx';
import { useCafe } from '../state/CafeContext';
import { color, font } from '../theme/tokens';

// Floating "View cart · N items ›" pill on the menu (Figma cart 127:807). Two overlapping photos of the latest items,
// orange chevron button -> checkout (Cart). Slides up when the first item is added.
export default function CartPill({ onPress, bottomOffset = 0, variant = 'view' }) {
  const { lines, count } = useCafe();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(count > 0 ? 0 : 1)).current;
  const reduce = useReduceMotion();
  const fx = usePressFx({ shrink: 0.97, size: 240, peak: 0.25 });
  useEffect(() => {
    Animated.timing(y, { toValue: count > 0 ? 0 : 1, duration: reduce ? 0 : 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [count, y, reduce]);
  if (count === 0) return null;
  const last = lines.slice(-2).reverse(); // latest two lines
  const label = `${count} ${count === 1 ? 'item' : 'items'}`;
  return (
    <Animated.View pointerEvents="box-none" style={[s.wrap, { bottom: bottomOffset ? bottomOffset + 4 : Math.max(insets.bottom, 12) + 24, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 140] }) }, { scale: fx.scale }] }]}>
      <Pressable {...fx.handlers} onPress={onPress} accessibilityRole="button" accessibilityLabel={`View cart, ${label}`}>
        <View style={[s.pill, variant === 'added' && { backgroundColor: '#FF7C34' }]}>
          <View style={s.thumbs}>
            {last.map((l, i) => (
              <View key={l.id} style={[s.thumb, i > 0 && { marginLeft: -17 }, { zIndex: 2 - i }]}>
                {l.item.image
                  ? <Image source={l.item.image} style={s.img} resizeMode="cover" />
                  : <View style={[s.img, { backgroundColor: color.category[l.item.theme].homeBg ?? color.category[l.item.theme].bg, alignItems: 'center', justifyContent: 'center' }]}><Image source={l.item.art} style={{ width: 22, height: 26 }} resizeMode="contain" /></View>}
              </View>
            ))}
          </View>
          {variant === 'added' ? <Text style={s.text}>{label} added</Text> : <View><Text style={s.text}>View cart</Text><Text style={s.sub}>{label}</Text></View>}
          <View style={s.arrow}><Icon name="chevronRight" size={30} color={color.text.default} /></View>
          <Animated.View pointerEvents="none" style={fx.rippleStyle} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 50, backgroundColor: '#F36A2B', overflow: 'hidden' },
  thumbs: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 39, height: 39, borderRadius: 20, overflow: 'hidden', },
  img: { width: '100%', height: '100%' },
  text: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.inverse },
  sub: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.inverse },
  arrow: { width: 37, height: 37, borderRadius: 19, backgroundColor: color.surface.pageTint, alignItems: 'center', justifyContent: 'center' },
});
