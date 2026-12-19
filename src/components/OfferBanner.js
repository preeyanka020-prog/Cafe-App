import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, Animated, Easing, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { font } from '../theme/tokens';
import useReduceMotion from '../hooks/useReduceMotion';

// Christmas banner (Figma 298:2494): full-width dark-green band, two elves, "Christmas Season / Flat 20% off / See offer →".
// xmas_bg.png = the green with the two faded trees baked in (402×100 @3x); the elves are separate so they stay sharp.
const AMBER = '#FEAD43';  // amber/300
const PEACH = '#FDE6D9';  // orange/100
export const CHRISTMAS_GREEN = '#022901';

// twinkling star around the title: fades + scales in and out, each one on its own delay
function Sparkle({ left, top, size = 10, delay = 0, color = '#FFF3D6' }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 550, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.delay(900),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  return (
    <Animated.Text pointerEvents="none" style={{ position: 'absolute', left, top, fontSize: size, lineHeight: size + 2, color, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-30deg', '20deg'] }) }] }}>✦</Animated.Text>
  );
}

// Shooting star: a bright head with a fading tail streaks diagonally across the banner, then waits and goes again.
function ShootingStar({ top, left, delay, wait }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(wait),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, delay, wait]);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', top, left, width: 46, height: 6, flexDirection: 'row', alignItems: 'center',
      opacity: v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
      transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, -130] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 52] }) }, { rotate: '-22deg' }],
    }}>
      <Text style={{ fontSize: 11, lineHeight: 12, color: '#FFF3D6', marginRight: -3 }}>✦</Text>
      <LinearGradient colors={['rgba(255,243,214,0.9)', 'rgba(255,243,214,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, height: 1.5, borderRadius: 1 }} />
    </Animated.View>
  );
}

// Snowfall: small flakes drift down the banner, each with its own size, speed, sway and start time (native driver only).
const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 396, size: 2 + (i % 3), dur: 3200 + ((i * 53) % 9) * 350, delay: (i * 290) % 3500, sway: 5 + (i % 4) * 3, op: 0.55 + (i % 4) * 0.12,
}));
function Flake({ left, size, dur, delay, sway, op }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, dur, delay]);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left, top: -6, width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFFFFF',
      opacity: v.interpolate({ inputRange: [0, 0.08, 0.85, 1], outputRange: [0, op, op, 0] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 108] }) }, { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, sway, 0, -sway, 0] }) }],
    }} />
  );
}

// Scene (loops, 9.66s): the boy walks in from the left and stops; the girl then walks in from the right and stops at the centre;
// they stand together; the boy walks on out to the right, the girl out to the left; repeat. Footsteps = quick bounce + slight lean.
// With "Reduce motion" on (reduce === true) both just stay at their resting spot.
const WALK_MS = 2040;                  // 6 footsteps of 340ms
const STAND_MS = 3040;                 // girl walking in (2040) + 1000 standing together
const PERIOD = WALK_MS * 3 + STAND_MS + 500;   // 9.66s: the girl (starts after WALK_MS) finishes last; both actors share this period
const stepper = (step) => Animated.loop(Animated.sequence([
  Animated.timing(step, { toValue: 1, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: true }),
  Animated.timing(step, { toValue: 0, duration: 170, easing: Easing.in(Easing.quad), useNativeDriver: true }),
]), { iterations: 6 });
const bobLoop = (bob, ms) => {
  const laps = Math.floor(ms / 1400);
  return [Animated.loop(Animated.sequence([
    Animated.timing(bob, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
  ]), { iterations: laps }), Animated.delay(ms - laps * 1400)];
};
const walk = (x, step, to, ease) => Animated.parallel([Animated.timing(x, { toValue: to, duration: WALK_MS, easing: ease, useNativeDriver: true }), stepper(step)]);

// boy: [walk in][stand 3.04s][walk out right][wait]   girl: [wait 2.04s][walk in][stand 3.04s][walk out left][wait]
const BOY = { from: -240, exitTo: 320, preDelay: 0, lean: 3 };
const GIRL = { from: 230, exitTo: -300, preDelay: WALK_MS, lean: -3 };
function useActor({ from, exitTo, preDelay, lean }, reduce) {
  const x = useRef(new Animated.Value(from)).current;
  const step = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce === true) { x.setValue(0); return undefined; }
    if (reduce === null) return undefined;      // still asking the system: stay off-screen
    const cycle = Animated.loop(Animated.sequence([
      Animated.timing(x, { toValue: from, duration: 0, useNativeDriver: true }),
      Animated.delay(preDelay),
      walk(x, step, 0, Easing.out(Easing.quad)),
      ...bobLoop(bob, STAND_MS),
      walk(x, step, exitTo, Easing.in(Easing.quad)),
      Animated.delay(PERIOD - preDelay - WALK_MS * 2 - STAND_MS),
    ]));
    x.setValue(from);
    cycle.start();
    return () => cycle.stop();
  }, [x, step, bob, from, exitTo, preDelay, reduce]);
  return {
    x,
    y: Animated.add(bob.interpolate({ inputRange: [0, 1], outputRange: [0, -2.5] }), step.interpolate({ inputRange: [0, 1], outputRange: [0, -4] })),
    rotate: step.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${lean}deg`] }),
  };
}

export default function OfferBanner({ onPress }) {
  const reduce = useReduceMotion();
  const cart = useActor(BOY, reduce);
  const gift = useActor(GIRL, reduce);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Christmas Season, flat 20 percent off any 2 drinks. See offer" style={s.wrap}>
      <Image source={require('../../assets/xmas_bg.png')} style={s.bg} resizeMode="cover" />
      <Animated.Image source={require('../../assets/xmas_elf_cart.png')} style={[s.cartElf, { transform: [{ translateX: cart.x }, { translateY: cart.y }, { rotate: cart.rotate }] }]} />
      <Animated.Image source={require('../../assets/xmas_elf_gift.png')} style={[s.giftElf, { transform: [{ translateX: gift.x }, { translateY: gift.y }, { rotate: gift.rotate }, { scaleX: -1 }] }]} />
      {reduce === false && <ShootingStar top={2} left={330} delay={1200} wait={3600} />}
      {reduce === false && <ShootingStar top={6} left={220} delay={3800} wait={4600} />}
      {reduce === false && FLAKES.map((f, i) => <Flake key={i} {...f} />)}
      <Text style={s.title}>Christmas{'\n'}Season</Text>
      {reduce === false && <Sparkle left={4} top={6} size={13} delay={0} />}
      {reduce === false && <Sparkle left={108} top={4} size={16} delay={500} color="#FFD27A" />}
      {reduce === false && <Sparkle left={80} top={30} size={12} delay={1000} />}
      {reduce === false && <Sparkle left={30} top={0} size={10} delay={1500} color="#FFD27A" />}
      <View style={s.copy}>
        <Text style={s.from}><Text style={s.price}>20%</Text> off</Text>
        <Text style={s.cta}>See offer →</Text>
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  wrap: { height: 100, backgroundColor: CHRISTMAS_GREEN, overflow: 'hidden' },
  bg: { position: 'absolute', left: 0, top: 0, width: '100%', height: 100 },
  cartElf: { position: 'absolute', left: 102, top: 20, width: 109, height: 73 },
  giftElf: { position: 'absolute', left: 180, top: 11, width: 54, height: 86 },
  title: { position: 'absolute', left: 18, top: 14, width: 127, fontFamily: font.anekBold, fontSize: 18, lineHeight: 16, color: AMBER },
  copy: { position: 'absolute', left: 18, top: 42, width: 104 },
  from: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 28, color: PEACH },
  price: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28 },
  cta: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: AMBER, marginTop: -4 },
});
