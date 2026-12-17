import React from 'react';
import { Text, Pressable, Animated, StyleSheet, View } from 'react-native';
import usePressFx from '../hooks/usePressFx';
import { color, space, radius, font } from '../theme/tokens';

// Menu card button (Figma Button 126:740): "Add +" in the light secondary style; once the item is in the cart it turns into
// an orange "− 1 +" stepper.
export default function AddButton({ qty, onAdd, onRemove, large }) {
  const fx = usePressFx({ shrink: 0.92, size: 120, peak: 0.45, tick: 8 });
  if (qty > 0) {
    return (
      <View style={[s.stepper, large && s.stepperL]}>
        <Pressable onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel="Remove one" style={s.stepBtn}><Text style={s.stepText}>−</Text></Pressable>
        <Text style={s.qty} accessibilityLabel={`${qty} in cart`}>{qty}</Text>
        <Pressable onPress={onAdd} hitSlop={8} accessibilityRole="button" accessibilityLabel="Add one more" style={s.stepBtn}><Text style={s.stepText}>+</Text></Pressable>
      </View>
    );
  }
  return (
    <Pressable onPress={onAdd} {...fx.handlers} hitSlop={large ? 4 : 8} accessibilityRole="button" accessibilityLabel="Add to cart">
      <Animated.View style={[s.btn, large && s.btnL, { transform: [{ scale: fx.scale }] }]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.text.default, opacity: fx.dim }]} />
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
        <Text style={[s.label, large && s.labelL]}>Add</Text>
        <Text style={[s.plus, large && s.plusL]}>+</Text>
      </Animated.View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  btn: { overflow: 'hidden', height: 32, minWidth: 72, paddingHorizontal: space[12], borderRadius: radius.md, borderWidth: 1, borderColor: color.border.strong, backgroundColor: color.surface.muted, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[4] },
  btnL: { height: 40, minWidth: 110, paddingHorizontal: space[16], gap: 8, backgroundColor: '#F5F1ED', borderColor: '#D6CEC6' },
  labelL: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20 },
  plusL: { fontSize: 20, lineHeight: 20 },
  stepperL: { height: 40, width: 110 },
  label: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: color.text.default },
  plus: { fontFamily: font.medium, fontSize: 16, lineHeight: 16, color: color.text.default },
  stepper: { height: 32, width: 87, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: color.action.gradientStart },
  stepBtn: { width: 30, height: 32, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.medium, fontSize: 18, lineHeight: 20, color: color.text.default },
  qty: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: color.text.default },
});
