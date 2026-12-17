import React from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import Icon from './Icons';
import usePressFx from '../hooks/usePressFx';
import { color, space, radius, font } from '../theme/tokens';

// pill choice (Variety selection): selected = brown fill + white text
export function Chip({ label, extra, selected, soldOut, error, onPress }) {
  const fx = usePressFx({ shrink: 0.96, size: 160, peak: 0.25 });
  return (
    <Pressable {...fx.handlers} disabled={soldOut} onPress={onPress} accessibilityRole="radio"
      accessibilityState={{ checked: !!selected, disabled: !!soldOut }}
      accessibilityLabel={`${label}${extra ? `, plus ${extra} rupees` : ''}${soldOut ? ', sold out' : ''}`}>
      <Animated.View style={[s.chip, selected && s.chipOn, error && !selected && s.chipErr, soldOut && { opacity: 0.5 }, { transform: [{ scale: fx.scale }] }]}>
        <Text style={[s.chipText, selected && s.chipTextOn]}>{label}</Text>
        {soldOut ? <Text style={s.chipSold}>Sold out</Text> : extra ? <Text style={[s.chipExtra, selected && s.chipTextOn]}>+₹{extra}</Text> : null}
      </Animated.View>
    </Pressable>
  );
}

export function CheckRow({ label, extra, checked, soldOut, onPress }) {
  return (
    <Pressable onPress={onPress} disabled={soldOut} accessibilityRole="checkbox" accessibilityState={{ checked, disabled: !!soldOut }}
      accessibilityLabel={`${label}, plus ${extra} rupees${soldOut ? ', sold out' : ''}`} style={s.checkRow}>
      <View style={[s.box, checked && s.boxOn]}>{checked && <Icon name="check" size={20} color={color.icon.default} />}</View>
      <Text style={[s.checkLabel, soldOut && { color: color.text.placeholder }]}>{label}</Text>
      <Text style={s.checkPrice}>{soldOut ? 'Sold out' : `₹${extra}`}</Text>
    </Pressable>
  );
}

export function CtaButton({ label, disabled, onPress }) {
  const fx = usePressFx({ shrink: 0.97, size: 220, peak: 0.4, tick: 8 });
  return (
    <Pressable style={{ flex: 1 }} {...fx.handlers} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }} accessibilityLabel={label}>
      <Animated.View style={[s.cta, { backgroundColor: disabled ? color.action.disabled : color.action.primaryEnd, transform: [{ scale: fx.scale }] }]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.action.primaryPressed, opacity: fx.press }]} />
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
        <Text style={[s.ctaText, disabled && { color: color.text.disabled }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}


// quantity stepper (− 1 +)
export function QtyStepper({ qty, setQty }) {
  return (
    <View style={s.stepper}>
      <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} hitSlop={6} style={s.stepBtn} accessibilityLabel="Decrease quantity" accessibilityRole="button">
        <Text style={[s.stepText, qty === 1 && { opacity: 0.35 }]}>−</Text>
      </Pressable>
      <Text style={s.qty} accessibilityLabel={`Quantity ${qty}`}>{qty}</Text>
      <Pressable onPress={() => setQty((q) => Math.min(20, q + 1))} hitSlop={6} style={s.stepBtn} accessibilityLabel="Increase quantity" accessibilityRole="button">
        <Text style={s.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

// option groups (Temperature / Milk / Size chips, Add-on checkboxes) incl. the sold-out error state
export function OptionGroups({ cfg }) {
  const { GROUPS } = require('../data/options');
  const { opts, set, staleGroups, initial, isSoldOut } = cfg;
  return GROUPS.map((g) => {
    const hasErr = staleGroups.includes(g.id) && !opts[g.id];
    return (
      <View key={g.id} style={s.group}>
        <Text style={s.groupTitle}>{g.title}</Text>
        {hasErr && (
          <View style={s.errBox} accessibilityLiveRegion="polite">
            <Text style={s.errText}>{`${g.options.find((o) => o.id === initial.stale[g.id]).label} is sold out. Choose another ${g.title.toLowerCase()}.`}</Text>
          </View>
        )}
        {g.kind === 'single' ? (
          <View style={s.chips}>
            {g.options.map((o) => (
              <Chip key={o.id} label={o.label} extra={o.extra} selected={opts[g.id] === o.id}
                soldOut={isSoldOut(g.id, o.id)} error={hasErr} onPress={() => set(g.id, o.id)} />
            ))}
          </View>
        ) : (
          g.options.map((o) => (
            <CheckRow key={o.id} label={o.label} extra={o.extra} checked={!!opts[o.id]}
              soldOut={isSoldOut(g.id, o.id)} onPress={() => set(o.id, !opts[o.id])} />
          ))
        )}
      </View>
    );
  });
}

const s = StyleSheet.create({
  group: { gap: 6, marginTop: 27 },
  groupTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  chip: { minHeight: 48, minWidth: 48, borderRadius: 84, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: color.action.disabled, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  chipOn: { backgroundColor: color.icon.secondary },
  chipErr: { borderWidth: 2, borderColor: color.status.danger },
  chipText: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default },
  chipTextOn: { color: color.text.onDestructive },
  chipExtra: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 17, color: color.text.secondary },
  chipSold: { fontFamily: font.jakartaBold, fontSize: 12, color: color.status.danger },
  errBox: { backgroundColor: color.status.dangerBg, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  errText: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.status.dangerText },
  checkRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4 },
  box: { width: 24, height: 24, borderRadius: radius.sm, borderWidth: 1, borderColor: color.border.default, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: color.action.primaryEnd, borderColor: color.action.primaryEnd },
  checkLabel: { flex: 1, fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  checkPrice: { fontFamily: font.jakartaSemi ?? font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default, marginRight: 20 },
  stepper: { height: 50, borderRadius: radius.xl, borderWidth: 1, borderColor: color.border.default, backgroundColor: color.surface.page, flexDirection: 'row', alignItems: 'center' },
  stepBtn: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28, color: color.text.default },
  qty: { minWidth: 20, textAlign: 'center', fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
  cta: { height: 48, paddingHorizontal: space[16], borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ctaText: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.onAction },
});
