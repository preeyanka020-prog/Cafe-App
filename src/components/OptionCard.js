import React from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import Icon from './Icons';
import usePressFx from '../hooks/usePressFx';
import { color, radius, font } from '../theme/tokens';

// One choice inside a group. kind 'single' = radio-style card, 'check' = optional checkbox row.
// Selected: 2px accent border + checkmark. Sold out: dimmed, "Sold out" tag, not selectable.
export default function OptionCard({ label, extra, selected, soldOut, kind = 'single', onPress, error, style }) {
  const fx = usePressFx({ shrink: 0.97, size: 160, peak: 0.25 });
  const rowLabel = `${label}${extra ? `, plus ${extra} rupees` : ''}${soldOut ? ', sold out' : ''}`;
  return (
    <Pressable
      {...fx.handlers}
      disabled={soldOut}
      onPress={onPress}
      accessibilityRole={kind === 'check' ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: !!selected, disabled: !!soldOut }}
      accessibilityLabel={rowLabel}
      style={[{ flex: kind === 'check' ? undefined : 1 }, style]}>
      <Animated.View style={[s.card, selected && s.selected, error && !selected && s.error, soldOut && s.soldOut, { transform: [{ scale: fx.scale }] }]}>
        <View style={s.copy}>
          <Text style={[s.label, soldOut && s.muted]} numberOfLines={1}>{label}</Text>
          {soldOut ? <Text style={s.soldTag}>Sold out</Text> : extra ? <Text style={s.extra}>+₹{extra}</Text> : null}
        </View>
        {kind === 'check' ? (
          <View style={[s.box, selected && s.boxOn]}>{selected && <Icon name="check" size={18} color={color.icon.inverse} />}</View>
        ) : selected ? (
          <View style={s.tick}><Icon name="check" size={16} color={color.icon.inverse} /></View>
        ) : null}
        <Animated.View pointerEvents="none" style={[fx.rippleStyle, { backgroundColor: color.action.primary }]} />
      </Animated.View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: { minHeight: 64, borderRadius: radius.lg, borderWidth: 2, borderColor: color.border.default, backgroundColor: color.surface.default, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8, overflow: 'hidden' },
  selected: { borderColor: color.action.primary, backgroundColor: color.surface.selected },
  error: { borderColor: color.status.danger },
  soldOut: { backgroundColor: color.surface.muted, borderColor: color.border.strong },
  copy: { flex: 1, minWidth: 0 },
  label: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default },
  muted: { color: color.text.placeholder },
  extra: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  soldTag: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.status.danger },
  tick: { width: 22, height: 22, borderRadius: 11, backgroundColor: color.action.primary, alignItems: 'center', justifyContent: 'center' },
  box: { width: 24, height: 24, borderRadius: radius.md, borderWidth: 2, borderColor: color.border.default, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface.default },
  boxOn: { backgroundColor: color.action.primary, borderColor: color.action.primary },
});
