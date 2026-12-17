import React from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import usePressFx from '../hooks/usePressFx';
import { color, space, radius, font } from '../theme/tokens';

// Category card in the left rail of the menu (design: Menu screen · Categories).
// Selected = 1px border-focus (brown). Artwork row is 40px high, then title + two-line tagline.
export default function RailCategory({ cat, active, onPress }) {
  const c = color.category[cat.theme];
  const fx = usePressFx({ shrink: 0.95, size: 160, peak: 0.3 });
  const artY = fx.press.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });
  const tilt = fx.press.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-8deg'] });
  const artScale = fx.press.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  return (
    <Pressable {...fx.handlers} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={cat.title}>
      <Animated.View style={[s.card, { backgroundColor: c.homeBg ?? c.railBg ?? c.bg, borderColor: active ? color.border.focus : color.border.subtle, transform: [{ scale: fx.scale }] }]}>
        <View style={s.artRow}>
          <Animated.Image source={cat.railIcon || cat.art} resizeMode="contain" style={[cat.railArt, { transform: [{ translateY: artY }, { scale: artScale }, { rotate: tilt }] }]} />
        </View>
        <View>
          <Text style={[s.title, { color: c.homeTitle ?? c.title }]}>{cat.title}</Text>
          <Text style={[s.tag, { color: c.homeTagline ?? c.tagline }]}>{cat.tagline}</Text>
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.text.default, opacity: fx.dim }]} />
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
      </Animated.View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, padding: space[8], gap: space[4], overflow: 'hidden' },
  artRow: { height: 40, justifyContent: 'center', overflow: 'hidden' },
  title: { fontFamily: font.anekBold, fontSize: 18, lineHeight: 24 },
  tag: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16 },
});
