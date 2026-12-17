import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { color, font, radius, space } from '../theme/tokens';

// Amber round "?" button from the Figma headers. Opens the "Ask staff" chat (components/StaffChat.js) with this table, and
// the order number when opened from Order Tracking.
export function HelpButton({ navigation, orderNo }) {
  return (
    <Pressable onPress={() => navigation.navigate('StaffChat', { orderNo })} accessibilityRole="button" accessibilityLabel="Help, ask staff" style={s.help}>
      <Text style={s.helpQ}>?</Text>
    </Pressable>
  );
}

// Status pill: Waiting (café hasn't accepted) / Processing (accepted → ready) / Served / Cancelled.
export function orderBadge(status) {
  if (status === 'New') return { label: 'Waiting', kind: 'wait' };
  if (status === 'Served') return { label: 'Served', kind: 'ok' };
  if (status === 'Cancelled') return { label: 'Cancelled', kind: 'bad' };
  return { label: 'Processing', kind: 'ok' };
}
const KINDS = {
  wait: { bg: '#FFF4ED', bd: '#FFC9A6', dot: '#FF9F1C', fg: color.text.default },
  ok: { bg: '#ECFDF3', bd: '#ECFDF3', dot: '#16A34A', fg: '#15803D' },
  bad: { bg: color.status.dangerBg, bd: color.status.dangerBg, dot: color.text.danger, fg: color.text.danger },
};
export function StatusBadge({ status }) {
  const b = orderBadge(status); const k = KINDS[b.kind];
  return (
    <View style={[s.badge, { backgroundColor: k.bg, borderColor: k.bd }]} accessible accessibilityLabel={`Status: ${b.label}`}>
      <View style={[s.bdot, { backgroundColor: k.dot }]} />
      <Text style={[s.badgeText, { color: k.fg }]}>{b.label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  help: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  helpQ: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28, color: color.text.default },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  bdot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
  note: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  orderTag: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary, marginTop: -8 },
  opt: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border.subtle, backgroundColor: color.surface.default },
  optOn: { borderColor: color.action.gradientStart, borderWidth: 1.5, backgroundColor: '#FFF8EE' },
  optText: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  optSub: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#8A7F76', alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: color.action.gradientStart },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.action.gradientStart },
  noteInput: { minHeight: 72, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border.default, padding: 12, fontFamily: font.jakarta, fontSize: 14, color: color.text.default, textAlignVertical: 'top' },
  dBtnOff: { backgroundColor: color.action.disabled },
  status: { fontFamily: font.jakartaBold, fontSize: 18, lineHeight: 26, color: color.text.default },
  ack: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.status.successText, backgroundColor: color.status.successBg, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  counterBox: { alignItems: 'center', gap: 4, paddingVertical: 20, borderRadius: radius.lg, backgroundColor: color.surface.muted },
  counterTable: { fontFamily: font.jakartaBold, fontSize: 18, lineHeight: 26, color: color.text.default },
  counterNo: { fontFamily: font.anekBold, fontSize: 40, lineHeight: 48, color: color.text.default },
  faqQ: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  faqQText: { flex: 1, fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  faqPlus: { fontFamily: font.jakartaBold, fontSize: 20, color: color.text.default, width: 24, textAlign: 'center' },
  dGhost: { height: 44, alignItems: 'center', justifyContent: 'center' },
  dGhostText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
  scrim: { flex: 1, backgroundColor: color.surface.overlay, justifyContent: 'center', padding: space[24] },
  dialog: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[24], gap: space[12] },
  dTitle: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  dBody: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  dBtn: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  dBtnText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
});
