import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import { useCafe } from '../state/CafeContext';
import { PAYMENT } from '../config/payment';
import { discountRows } from '../data/pricing';
import { receiptRows, fmtReceiptDate, downloadReceipt } from '../services/receipt';
import { color, space, radius, font } from '../theme/tokens';

function Row({ left, right, sub, bold, strong }) {
  return (
    <View style={s.row}>
      <Text style={[s.left, sub && s.sub, strong && s.strong]}>{left}</Text>
      <Text style={[s.right, sub && s.sub, bold && s.bold, strong && s.strong]}>{right}</Text>
    </View>
  );
}

// Paid receipt. Opened from Orders → Order #N → View receipt, and from the payment confirmation screen.
export default function ReceiptScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { orders } = useCafe();
  const order = orders.find((o) => o.no === route.params.orderNo);
  const [note, setNote] = useState('');
  if (!order) return null;
  const save = async () => {
    const r = await downloadReceipt(order);
    setNote(r === 'failed' ? 'Could not save the receipt. Please try again.' : r === 'saved' ? 'Receipt saved to your downloads.' : '');
  };
  return (
    <View style={s.root}>
      <ScreenHeader table={order.table} title="Receipt" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.card}>
          <Text style={s.cafe}>{PAYMENT.cafeName}</Text>
          <Text style={s.paid}>₹{order.total} paid via UPI</Text>
          <Text style={s.meta}>Order #{order.no} · Table {order.table}</Text>
          <Text style={s.meta}>{fmtReceiptDate(order.placedAt)}</Text>

          <View style={s.divider} />
          <View style={s.row}><Text style={s.head}>Item</Text><Text style={s.head}>Amount</Text></View>
          {receiptRows(order).map((r, i) => <Row key={i} left={r.text} right={`₹${r.amount}`} sub={r.sub} bold={!r.sub} />)}

          <View style={s.divider} />
          <Row left="Subtotal" right={`₹${order.subtotal}`} bold />
          {discountRows(order).map((r) => <Row key={r.label} left={r.label} right={`−₹${r.amount}`} bold />)}
          {order.taxRows.map((t) => <Row key={t.label} left={t.label} right={`₹${t.amount}`} bold />)}
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total paid</Text>
            <Text style={s.totalVal}>₹{order.total}</Text>
          </View>

          <View style={s.divider} />
          <Text style={s.ref}>UPI reference · {order.upiRef}</Text>
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {!!note && <Text style={s.note} accessibilityLiveRegion="polite">{note}</Text>}
        <Pressable onPress={save} accessibilityRole="button" style={s.cta}>
          <Text style={s.ctaText}>Download receipt</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.menuBg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[16], paddingBottom: space[8] },
  back: { width: 40, height: 40, borderRadius: 10, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  backGhost: { width: 40, height: 40 },
  headerTitle: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  scroll: { padding: space[16], paddingBottom: space[24] },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: 20, gap: space[12] },
  cafe: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default, textAlign: 'center' },
  paid: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28, color: color.text.default, textAlign: 'center' },
  meta: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary, textAlign: 'center', marginTop: -space[8] },
  divider: { height: 1, backgroundColor: color.border.subtle },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space[12] },
  head: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  left: { flex: 1, fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default },
  right: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  bold: { fontFamily: font.jakartaBold },
  sub: { fontSize: 12, lineHeight: 16, color: color.text.secondary, fontFamily: font.jakarta, paddingLeft: space[12] },
  strong: { fontFamily: font.jakartaBold },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: color.status.successBg, borderRadius: 10, paddingHorizontal: space[12], paddingVertical: space[8] },
  totalLabel: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default },
  totalVal: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  ref: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.secondary, textAlign: 'center' },
  bar: { paddingHorizontal: space[16], paddingTop: space[12], backgroundColor: color.surface.default, borderTopWidth: 1, borderTopColor: color.border.subtle, gap: space[8] },
  note: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textAlign: 'center' },
  cta: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
});
