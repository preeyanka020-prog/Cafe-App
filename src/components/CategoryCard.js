import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, Animated, Easing, Platform, Vibration, StyleSheet } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';
import { color, space, radius, type, shadow } from '../theme/tokens';

const RIPPLE = 260; // ripple diameter in px

// theme = key of color.category; art = require(...) image (placed top-right, text vertically centered on the left)
export default function CategoryCard({ theme, title, tagline, art, artStyle, h = 90, titleTop = 0, onPress }) {
  const c0 = color.category[theme];
  // Home cards use the Figma home palette (homeBg/…); falls back to the shared category colours
  const c = { ...c0, bg: c0.homeBg ?? c0.bg, title: c0.homeTitle ?? c0.title, tagline: c0.homeTagline ?? c0.tagline };
  const press = useRef(new Animated.Value(0)).current;   // 0 rest -> 1 pressed
  const ripple = useRef(new Animated.Value(0)).current;  // 0 -> 1 expanding wave
  const hover = useRef(new Animated.Value(0)).current;   // 0 idle -> 1 pointer over card
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const reduce = useReduceMotion();

  // lifted look while the finger is down (lift, bloom shadow, floating art); mobile app, so touch only.
  const releaseTimer = useRef(null);
  const hoverOn = useRef(false);     // avoids restarting the spring when Pressable + pointer events both fire
  useEffect(() => () => clearTimeout(releaseTimer.current), []);
  const onHoverIn = () => { clearTimeout(releaseTimer.current); if (hoverOn.current) return; hoverOn.current = true; Animated.spring(hover, { toValue: 1, speed: 18, bounciness: 8, useNativeDriver: true }).start(); };
  const onHoverOut = () => { if (!hoverOn.current) return; hoverOn.current = false; Animated.spring(hover, { toValue: 0, speed: 18, bounciness: 4, useNativeDriver: true }).start(); };

  const onPressIn = (e) => {
    if (reduce) { if (Platform.OS === 'android') Vibration.vibrate(8); return; }
    onHoverIn();
    setOrigin({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
    ripple.setValue(0);
    // separate starts: a parallel group would freeze the ripple when the release spring interrupts the press spring
    Animated.spring(press, { toValue: 1, speed: 40, bounciness: 0, useNativeDriver: true }).start();
    Animated.timing(ripple, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    if (Platform.OS === 'android') Vibration.vibrate(8); // light tick; use a haptics lib for iOS
  };
  const onPressOut = () => {
    if (reduce) return;
    releaseTimer.current = setTimeout(onHoverOut, 320); // let the lifted look linger a moment on touch
    // springy release so the card "bounces" back under the finger
    Animated.spring(press, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }).start();
  };

  const pressScale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] });
  const hoverScale = hover.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
  const scale = Animated.multiply(pressScale, hoverScale);
  const lift = hover.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const shine = hover.interpolate({ inputRange: [0, 1], outputRange: [0, 0.1] });
  const bloom = hover.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const floatY = hover.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const hoverTilt = hover.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });
  const artScale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const pressTilt = press.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const artTilt = Animated.add(pressTilt, hoverTilt).interpolate({ inputRange: [-6, 6], outputRange: ['-6deg', '6deg'] });
  const dim = press.interpolate({ inputRange: [0, 1], outputRange: [0, 0.12] });
  const rippleScale = ripple.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1.6] });
  const rippleOpacity = ripple.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.28, 0] });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${tagline.replace('\n', ' ')}`}
    >
      {/* outer view keeps the shadow (iOS clips shadows on overflow:hidden views) */}
      <Animated.View
        style={[s.shadowWrap, shadow.sm, { height: h, transform: [{ translateY: lift }, { scale }] }]}>
        {/* deeper shadow that fades in on hover (opacity is native-driven; shadow radius is not) */}
        <Animated.View pointerEvents="none" style={[s.bloom, shadow.lg, { backgroundColor: c.bg, opacity: bloom }]} />
        <View style={[s.card, { backgroundColor: c.bg, borderColor: c.border }]}>
          <Animated.Image
            source={art}
            resizeMode="contain"
            style={[s.art, artStyle, { transform: [...(artStyle.transform || []), { translateY: floatY }, { scale: artScale }, { rotate: artTilt }] }]}
          />

          <View style={s.copy}>
            <Text style={[type.homeCardTitle, { color: c.title, top: titleTop }]}>{title}</Text>
            <Text style={[type.homeCardTag, { color: c.tagline }]}>{tagline}</Text>
          </View>

          {/* hover sheen */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.surface.default, opacity: shine }]} />

          {/* press feedback: soft dim + ripple from the touch point */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.text.default, opacity: dim }]} />
          <Animated.View
            pointerEvents="none"
            style={[s.ripple, { left: origin.x - RIPPLE / 2, top: origin.y - RIPPLE / 2, opacity: rippleOpacity, transform: [{ scale: rippleScale }] }]}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  shadowWrap: { width: '100%', borderRadius: radius.xl },
  bloom: { ...StyleSheet.absoluteFillObject, borderRadius: radius.xl },
  card: { flex: 1, borderRadius: radius.xl, borderWidth: 1, padding: 12, justifyContent: 'flex-start', overflow: 'hidden' },
  copy: {},
  art: { position: 'absolute', top: space[8], right: space[8], width: 56, height: 80 },
  ripple: { position: 'absolute', width: RIPPLE, height: RIPPLE, borderRadius: RIPPLE / 2, backgroundColor: color.surface.default },
});
