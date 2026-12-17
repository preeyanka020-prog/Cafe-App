import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { color, space, radius, font } from '../theme/tokens';

const DRINK = require('../../assets/menu/latte.jpg');
const CAKE = require('../../assets/cake.png');

// "☕ + 🍰": the two things a combo is made of, so it reads as one set at a glance.
export function ComboThumbs({ size = 48, overlap }) {
  if (overlap) {
    return (
      <View style={s.thumbs} accessible={false}>
        <View style={[s.thumb, { width: size, height: size, borderRadius: size / 2 }]}><Image source={DRINK} style={s.fill} /></View>
        <View style={[s.thumb, s.cakeBg, { width: size, height: size, borderRadius: size / 2, marginLeft: -size * 0.35 }]}><Image source={CAKE} resizeMode="contain" style={{ width: size * 0.55, height: size * 0.7 }} /></View>
      </View>
    );
  }
  return (
    <View style={s.thumbs} accessible={false}>
      <View style={[s.thumb, { width: size, height: size, borderRadius: size / 2 }]}><Image source={DRINK} style={s.fill} /></View>
      <Text style={s.plus}>+</Text>
      <View style={[s.thumb, s.cakeBg, { width: size, height: size, borderRadius: size / 2 }]}><Image source={CAKE} resizeMode="contain" style={{ width: size * 0.55, height: size * 0.7 }} /></View>
    </View>
  );
}

// small "COMBO" tag for a card corner
export function ComboTag({ style }) {
  return <View style={[s.tag, style]}><Text style={s.tagText}>COMBO</Text></View>;
}

// ₹299 big, normal price struck through, and the saving
export function ComboPrice({ price, value, big = 24 }) {
  const save = value > price ? value - price : 0;
  return (
    <View style={s.priceRow}>
      <Text style={[s.price, { fontSize: big, lineHeight: big + 6 }]} accessibilityLabel={`₹${price}`}>₹{price}</Text>
      {!!save && <Text style={s.was} accessibilityLabel={`worth ₹${value}`}>₹{value}</Text>}
      {!!save && <View style={s.save}><Text style={s.saveText}>Save ₹{save}</Text></View>}
    </View>
  );
}

const s = StyleSheet.create({
  thumbs: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  thumb: { overflow: 'hidden', borderWidth: 2, borderColor: color.surface.default, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface.muted },
  cakeBg: { backgroundColor: color.category.cake.bg },
  fill: { width: '100%', height: '100%' },
  plus: { fontFamily: font.jakartaBold, fontSize: 18, lineHeight: 20, color: color.text.secondary },
  tag: { backgroundColor: color.surface.inverse, borderRadius: radius.full, paddingHorizontal: space[8], paddingVertical: 2 },
  tagText: { fontFamily: font.jakartaBold, fontSize: 10, lineHeight: 14, letterSpacing: 0.8, color: color.text.inverse },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: space[8] },
  price: { fontFamily: font.anekBold, color: color.text.default },
  was: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textDecorationLine: 'line-through' },
  save: { backgroundColor: color.status.successBg, borderRadius: radius.full, paddingHorizontal: space[8], paddingVertical: 1, alignSelf: 'center' },
  saveText: { fontFamily: font.jakartaBold, fontSize: 11, lineHeight: 16, color: color.status.successText },
});
