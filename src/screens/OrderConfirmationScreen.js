import React from 'react';
import { discountRows } from '../data/pricing';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import Pop from '../components/Pop';
import Reveal from '../components/Reveal';
import Icon from '../components/Icons';
import { lineName } from '../data/options';
import { useCafe } from '../state/CafeContext';
import { color, space, radius, font } from '../theme/tokens';

const SHIELD = 'M60 4 L108 22 V62 C108 92 88 112 60 124 C32 112 12 92 12 62 V22 Z';

function Sparkle({ style, c }) {
  return (
    <View style={[{ position: 'absolute' }, style]} pointerEvents="none"><Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d="M12 1 C12.8 7 17 11.2 23 12 C17 12.8 12.8 17 12 23 C11.2 17 7 12.8 1 12 C7 11.2 11.2 7 12 1Z" fill="none" stroke={c} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg></View>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={[s.rowValue, bold && s.rowBold]}>{value}</Text>
    </View>
  );
}

// Shown only after the payment is verified. Back gesture is disabled in App.js so it can't be re-submitted.
export default function OrderConfirmationScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { orders } = useCafe();
  const order = orders.find((o) => o.no === route.params.orderNo);
  if (!order) return null;
  const d = new Date(order.placedAt);
  const date = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
  return (
    <View style={[s.root, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <View style={s.header}>
        <Text style={s.headerTitle} accessibilityRole="header">Payment</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Sparkle style={{ left: 8, top: 4 }} c="#B0397E" />
          <Sparkle style={{ left: 166, top: 70 }} c={color.action.gradientStart} />
          <View style={[s.dot, { left: 158, top: 18, backgroundColor: color.action.gradientStart }]} />
          <View style={[s.dot, { left: 22, top: 96, backgroundColor: '#B0397E' }]} />
          <Pop onMount fade from={0.8}><Svg width={120} height={128} viewBox="0 0 120 128" accessibilityElementsHidden>
            <Path d={SHIELD} fill={color.status.success} stroke={color.text.default} strokeWidth={1.2} strokeLinejoin="round" />
            <Path d="M38 64 L54 80 L83 48" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </Svg></Pop>
        </View>
        <Reveal index={1} y={8}><Text style={s.title}>Payment received</Text></Reveal>
        <Reveal index={2} y={8}><Text style={s.sub}>Order #{order.no} · Table {order.table}</Text></Reveal>

        <View style={s.card}>
          {order.lines.map((l) => <Row key={l.id} label={`${l.qty} × ${lineName(l)}`} value={`₹${(l.list ?? l.unit) * l.qty}`} bold />)}
          <View style={s.divider} />
          {discountRows(order).map((r) => <Row key={r.label} label={r.label} value={`−₹${r.amount}`} bold />)}
          <Row label="Paid with" value="UPI" bold />
          <Row label="Order no." value={`#${order.no}`} bold />
          <Row label="Date" value={`${date}, ${time}`} bold />
          <View style={s.totalRow}><Text style={s.totalLabel}>Total to pay</Text><Text style={s.totalText}>₹{order.total}</Text></View>
          <View style={s.chipRow}>
            <View style={s.chip}><Text style={s.chipText}>New · Paid</Text></View>
            <Text style={s.cardNote}>Sent to the café team</Text>
          </View>
        </View>
      </ScrollView>

      <Pressable onPress={() => navigation.dispatch(StackActions.replace('TrackOrder', { orderNo: order.no }))} accessibilityRole="button" style={s.cta}>
        <Text style={s.ctaText}>Track Order</Text>
      </Pressable>
      <Pressable onPress={() => navigation.popToTop()} accessibilityRole="button" style={s.ghost}>
        <Text style={s.ghostText}>Back to menu</Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.menuBg, paddingHorizontal: space[16] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56 },
  back: { width: 40, height: 40, borderRadius: 10, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  backGhost: { width: 40, height: 40 },
  headerTitle: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  scroll: { paddingTop: space[24], paddingBottom: space[16], alignItems: 'center' },
  hero: { width: 200, height: 140, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default, marginTop: 0 },
  sub: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.secondary, marginTop: space[4] },
  card: { alignSelf: 'stretch', marginTop: space[24], backgroundColor: color.surface.default, borderRadius: radius.xl, padding: 20, gap: space[16] },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[12] },
  rowLabel: { flex: 1, fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  rowValue: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default },
  rowBold: { fontFamily: font.jakartaBold, fontSize: 16 },
  divider: { height: 1, backgroundColor: color.border.subtle },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[12], paddingVertical: space[8], borderRadius: 10, backgroundColor: color.status.successBg },
  totalLabel: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default },
  totalText: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  chipRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[12] },
  chip: { paddingHorizontal: 12, height: 28, borderRadius: radius.full, backgroundColor: color.status.warningBg, justifyContent: 'center' },
  chipText: { fontFamily: font.jakartaBold, fontSize: 12, color: color.text.default },
  cardNote: { fontFamily: font.jakarta, fontSize: 12, color: color.text.secondary },
  cta: { alignSelf: 'stretch', height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  linkRow: { flexDirection: 'row', justifyContent: 'space-around', alignSelf: 'stretch' },
  ghost: { alignSelf: 'stretch', height: 48, paddingHorizontal: space[8], alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontFamily: font.jakarta, fontSize: 16, lineHeight: 24, color: '#9A3A0C' },
});
