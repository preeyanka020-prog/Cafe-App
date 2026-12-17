import React from 'react';
import { View, Text, Image, Pressable, Animated, StyleSheet } from 'react-native';
import { color, type } from '../theme/tokens';
import usePressFx from '../hooks/usePressFx';

// Best Offers card: 300 x 115, copy on the left, combo photo on the right.
export default function OfferCard({ line1, line2, body, strike, cta, art, artStyle, bg, btnBg, btnText, onPress }) {
  const fx = usePressFx({ shrink: 0.96, size: 320, peak: 0.22, tint: color.action.primary });
  return (
    <Pressable {...fx.handlers} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${line1} ${line2}. ${cta}`}>
      <Animated.View style={[s.card, { backgroundColor: bg, transform: [{ scale: fx.scale }] }]}>
        <Text style={[s.title, { color: color.text.brand }]}>{line1}</Text>
        <Text style={s.title}>{line2}</Text>
        <Text style={s.body}>{body}{strike ? <Text style={s.strike}> {strike}</Text> : null}</Text>
        <View style={[s.btn, { backgroundColor: btnBg }]}><Text style={[type.offerCardBtn, { color: btnText }]}>{cta}</Text></View>
        {art ? <Animated.Image source={art} resizeMode="contain" style={[s.art, artStyle, { transform: [{ scale: fx.press.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }, { rotate: fx.press.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-4deg'] }) }] }]} /> : null}
        {/* press: soft dim + orange ripple from the touch point */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.text.default, opacity: fx.dim }]} />
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
      </Animated.View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: { width: 300, height: 124, borderRadius: 16, overflow: 'hidden', paddingLeft: 16, paddingTop: 12 },
  title: { ...type.offerCardTitle, color: color.text.default },
  body: { ...type.offerCardBody, color: color.text.secondary },
  strike: { textDecorationLine: 'line-through' },
  btn: { alignSelf: 'flex-start', height: 32, borderRadius: 999, paddingHorizontal: 12, justifyContent: 'center', marginTop: 8 },
  art: { position: 'absolute', width: 102, height: 51, right: 7, top: 30 },
});
