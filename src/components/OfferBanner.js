import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Easing, StyleSheet } from 'react-native';
import OfferIllustration from './OfferIllustration';
import { color, type } from '../theme/tokens';

// "Friday Offer" row: heading + hanging price tag on the left, animated girl illustration on the right.
// pivot = where the string hangs from the heading (top-left of tag.png)
const PIVOT = { x: 3, y: 17 };
function HangingTag() {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    // pendulum: slow swing around the string end + a tiny float, native driver only
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [t]);
  const rot = t.interpolate({ inputRange: [0, 1], outputRange: ['-7deg', '7deg'] });
  const bob = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1.5, 0] });
  return (
    <Animated.View style={[s.tag, { transform: [{ translateY: bob }, { translateX: -PIVOT.x }, { translateY: -PIVOT.y }, { rotate: rot }, { translateX: PIVOT.x }, { translateY: PIVOT.y }] }]} pointerEvents="none">
      <Image source={require('../../assets/tag.png')} style={s.tagImg} />
      <Text style={s.tagText}>₹299{'\n'}combo</Text>
    </Animated.View>
  );
}

export default function OfferBanner() {
  return (
    <View style={s.row}>
      <View style={s.left}>
        <Text style={s.title}>Friday Offer</Text>
        <Text style={s.sub}>Build your own combo</Text>
        <HangingTag />
      </View>
      <OfferIllustration width={177} height={67} />
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', height: 67 },
  left: { width: 215, paddingLeft: 2 },
  title: { ...type.homeOffer, color: color.text.brand, marginTop: 9 },
  sub: { ...type.homeOfferSub, color: color.text.default, marginTop: 0 },
  tag: { position: 'absolute', left: 109, top: 8, width: 65, height: 47 },
  tagImg: { width: 65, height: 47 },
  tagText: { position: 'absolute', left: 25.7, top: 12.6, width: 30, color: color.surface.page, fontFamily: 'PlusJakartaSans-ExtraBold', fontSize: 10, lineHeight: 10, textAlign: 'center' },
});
