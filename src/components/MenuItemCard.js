import React from 'react';
import { View, Text, Image, Pressable, Animated, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import AddButton from './AddButton';
import usePressFx from '../hooks/usePressFx';
import { hasOptions } from '../data/options';
import { color, space, font } from '../theme/tokens';

const STAR = 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';

function Photo({ item, press }) {
  const zoom = press.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  if (item.image) {
    return (
      <View style={s.photo}>
        <Animated.Image source={item.image} style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]} resizeMode="cover" />
      </View>
    );
  }
  // no photo yet: category illustration on the category colour
  const c = color.category[item.theme];
  return (
    <View style={[s.photo, s.tile, { backgroundColor: c.bg }]}>
      <Animated.Image source={item.art} style={[s.tileArt, { transform: [{ scale: zoom }] }]} resizeMode="contain" />
    </View>
  );
}

// Menu row (Figma 228:2476): rating, name, description and price on the left; photo with the Add button overlapping its
// bottom edge on the right; "Customizable" under drinks that open the options sheet.
export default function MenuItemCard({ item, qty, onAdd, onRemove, onPress, versions = 0, onAddVersion }) {
  const fx = usePressFx({ shrink: 0.985, size: 280, peak: 0.18, tint: color.action.primary });
  return (
    // accessible=false: the Add / stepper buttons inside stay individually reachable
    <Pressable {...fx.handlers} onPress={onPress} accessible={false} style={s.hit}>
      <Animated.View style={[s.row, { transform: [{ scale: fx.scale }] }]}>
        <View style={s.details}>
          <View style={s.rating}>
            <Svg width={18} height={18} viewBox="0 0 24 24"><Path d={STAR} fill={color.status.successText} /></Svg>
            <Text style={s.ratingText}>{item.rating} ({item.reviews})</Text>
          </View>
          <View style={{ gap: 3 }}>
            <Text style={s.name} numberOfLines={1}>{item.name}</Text>
            <Text style={s.desc} numberOfLines={3}>{item.desc}</Text>
          </View>
          <Text style={s.price}>{item.from ? 'From ' : ''}₹{item.price}</Text>
        </View>
        <View style={s.right}>
          <View style={s.photoWrap}>
            <Photo item={item} press={fx.press} />
            <View style={s.add}><AddButton large qty={qty} onAdd={onAdd} onRemove={onRemove} /></View>
          </View>
          {hasOptions(item) && qty > 0 ? (
            <Pressable onPress={onAddVersion} hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }} accessibilityRole="button" accessibilityLabel={`Add another version of ${item.name} with different choices`} style={s.verBtn}>
              <Text style={s.ver}>{versions > 1 ? `${versions} versions · add another` : 'Add another version'}</Text>
            </Pressable>
          ) : (
            <Text style={s.custom}>{hasOptions(item) ? 'Customizable' : ' '}</Text>
          )}
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.text.default, opacity: fx.dim }]} />
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
      </Animated.View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  hit: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', padding: space[8], paddingBottom: space[16], backgroundColor: color.surface.default, borderBottomWidth: 0.5, borderBottomColor: '#DDDDDD', overflow: 'hidden' },
  details: { flex: 1, paddingHorizontal: space[16], paddingTop: 4, gap: 16, justifyContent: 'flex-start' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: space[4], marginBottom: -9 },
  ratingText: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  name: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  desc: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  price: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  right: { width: 138, alignItems: 'center', gap: 3 },
  photoWrap: { width: 138, height: 120 + 23, alignItems: 'center' },
  photo: { width: 138, height: 120, borderRadius: 9, backgroundColor: '#EEE8E2', overflow: 'hidden' },
  tile: { alignItems: 'center', justifyContent: 'center' },
  tileArt: { width: 60, height: 80 },
  add: { position: 'absolute', bottom: 0 },
  verBtn: { minHeight: 24, justifyContent: 'center' },
  ver: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.default, textAlign: 'center', textDecorationLine: 'underline' },
  custom: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.disabled, textAlign: 'center' },
});
