import React, { useEffect, useMemo } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';
import Svg, { G, Path } from 'react-native-svg';
import { VB, LAYERS } from './offerIllustrationData';

// Each moving part is its own full-size <Svg> layer, so every animation runs on the native
// driver (transform/opacity only). Pivots are given in SVG units and converted to view space.
const CX = VB.w / 2, CY = VB.h / 2;
// sleeve shading (2nd path) belongs under the torso, so it stays put while the forearm swings
const SLEEVE_SHADE = [LAYERS.sleeveL[1]];
const SLEEVE_ARM = [LAYERS.sleeveL[0], LAYERS.sleeveL[2]];

const Layer = React.memo(({ paths, size, style }) => (
  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
    <Svg width={size.w} height={size.h} viewBox={`0 0 ${VB.w} ${VB.h}`}>
      {paths.map((p, i) =>
        p.g !== undefined ? (
          <G key={i} opacity={p.g}>{p.paths.map((q, j) => <Path key={j} d={q.d} fill={q.fill} />)}</G>
        ) : (
          <Path key={i} d={p.d} fill={p.fill} opacity={p.opacity} />
        ))}
    </Svg>
  </Animated.View>
));

const loop = (v, to, ms, delay = 0) =>
  Animated.loop(Animated.sequence([
    Animated.timing(v, { toValue: to, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true, delay }),
    Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
  ]));

export default function OfferIllustration({ width = 190, height = 72 }) {
  const k = width / VB.w; // svg unit -> px
  const size = { w: width, h: height };
  const v = useMemo(() => ({
    head: new Animated.Value(0), sip: new Animated.Value(0), breath: new Animated.Value(0),
    t1: new Animated.Value(0), t2: new Animated.Value(0), t3: new Animated.Value(0), steam: new Animated.Value(0),
  }), []);

  const reduce = useReduceMotion();

  useEffect(() => {
    if (reduce !== false) return undefined;   // Reduce motion on (or still asking): stay still
    const steam = Animated.loop(Animated.timing(v.steam, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    // sip cycle: rest -> lift cup to mouth -> drink -> lower -> rest
    const ease = Easing.inOut(Easing.cubic);
    const sipLoop = Animated.loop(Animated.sequence([
      Animated.delay(1600),
      Animated.timing(v.sip, { toValue: 1, duration: 1100, easing: ease, useNativeDriver: true }),
      Animated.delay(1300),
      Animated.timing(v.sip, { toValue: 0, duration: 1000, easing: ease, useNativeDriver: true }),
    ]));
    const anims = [
      loop(v.head, 1, 2400), sipLoop, loop(v.breath, 1, 2000),
      loop(v.t1, 1, 2200), loop(v.t2, 1, 2800, 400), loop(v.t3, 1, 2500, 800), steam,
    ];
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [v, reduce]);

  // rotate around SVG point (px, py): translate to pivot, rotate, translate back
  const pivotRotate = (val, px, py, from, to) => {
    const tx = (px - CX) * k, ty = (py - CY) * k;
    return [
      { translateX: tx }, { translateY: ty },
      { rotate: val.interpolate({ inputRange: [0, 1], outputRange: [`${from}deg`, `${to}deg`] }) },
      { translateX: -tx }, { translateY: -ty },
    ];
  };
  const head = { transform: [{ translateY: v.head.interpolate({ inputRange: [0, 1], outputRange: [0, 1.2 * k] }) },
    ...pivotRotate(v.head, 131, 32, -1.5, 2),
    // lean back a little while sipping
    ...pivotRotate(v.sip, 131, 32, 0, -3)] };
  // whole forearm (sleeve + cup + steam) swings up from the elbow; the cup also tips toward the lips
  const arm = { transform: pivotRotate(v.sip, 116, 64, 0, 38) };
  const cupTilt = { transform: pivotRotate(v.sip, 93, 31, 0, 14) };
  const breath = { transform: [{ translateY: ((66 - CY) * k) }, { scaleY: v.breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] }) }, { translateY: -((66 - CY) * k) }] };
  const tree = (val, px, py, deg) => ({ transform: pivotRotate(val, px, py, -deg, deg) });
  const steam = {
    opacity: v.steam.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.9, 0.5, 0] }),
    transform: [{ translateY: v.steam.interpolate({ inputRange: [0, 1], outputRange: [2 * k, -7 * k] }) },
      { translateX: v.steam.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1.2 * k, -0.6 * k] }) }],
  };

  return (
    <View style={{ width, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Layer paths={LAYERS.bg} size={size} />
      <Layer paths={LAYERS.tree1} size={size} style={tree(v.t1, 16, 62, 2)} />
      <Layer paths={LAYERS.tree2} size={size} style={tree(v.t2, 34, 47, 2.5)} />
      <Layer paths={LAYERS.tree3} size={size} style={tree(v.t3, 162, 64, 2)} />
      <Layer paths={SLEEVE_SHADE} size={size} style={breath} />
      <Layer paths={LAYERS.hairBack} size={size} style={head} />
      <Layer paths={LAYERS.body} size={size} style={breath} />
      <Layer paths={LAYERS.headFront} size={size} style={head} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, arm]}>
        <Layer paths={LAYERS.cup} size={size} style={cupTilt} />
        <Layer paths={LAYERS.steam} size={size} style={[cupTilt, steam]} />
        <Layer paths={SLEEVE_ARM} size={size} />
      </Animated.View>
      <Layer paths={LAYERS.sleeveR} size={size} style={breath} />
      <Layer paths={LAYERS.beanie} size={size} style={head} />
    </View>
  );
}
