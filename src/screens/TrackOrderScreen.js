import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Modal, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import Icon from '../components/Icons';
import { HelpButton, StatusBadge } from '../components/OrderBits';
import StatusIcon from '../components/StatusIcons';
import isToday from '../utils/isToday';
import Pop from '../components/Pop';
import RateOrder from '../components/RateOrder';
import TabBar, { useTabBarSpace, useTabBarCollapse } from '../components/TabBar';
import { lineName } from '../data/options';
import { useCafe } from '../state/CafeContext';
import { STEPS, stepIndex, canCancel, isCancelled, refundLabel, REFUND_NOTE, ACCEPTED_MSG, headline, placedAtText } from '../data/orderStatus';
import { PAYMENT } from '../config/payment';
import { color, space, radius, font, type } from '../theme/tokens';

// Order progress card: Submitted -> Confirmed -> Preparing -> Ready -> Served
const PROGRESS = [
  { title: 'Submitted', sub: 'Order sent to staff' },
  { title: 'Confirmed', sub: 'Staff accepts your order' },
  { title: 'Preparing', sub: 'Kitchen prepares your dishes' },
  { title: 'Ready', sub: 'Ready for table service' },
  { title: 'Served', sub: 'Enjoy your meal' },
];
// index of the step the order is on; 5 = all done (served). A new order is submitted and waits for the café to confirm.
const progressAt = (status) => ({ New: 1, Accepted: 2, Preparing: 2, Ready: 3, Served: 5 }[status] ?? 1);

const STEP_META = {
  New: { icon: 'received', top: 'Order', bold: 'Received' },
  Preparing: { icon: 'preparing', top: 'Order', bold: 'Preparing' },
  Ready: { icon: 'ready', top: 'Order', bold: 'Ready' },
  Served: { icon: 'served', top: 'Order', bold: 'Served' },
};

// Customer's order status. Status values come from the café team's side (order.status); this build has no backend,
// so it stays on "New · Paid" until a real status feed is connected.
export default function TrackOrderScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const tabSpace = useTabBarSpace();
  const tb = useTabBarCollapse();
  const { orders, cancelOrder, sync, refresh } = useCafe();
  const [dlg, setDlg] = useState(null); // null | 'confirm' | 'checking' | 'accepted' | 'error'
  const order = orders.find((o) => o.no === route.params.orderNo);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(id); }, []);
  if (!order) return null;
  const delayed = order.status === 'New' && now - order.placedAt > PAYMENT.confirmDelayMs; // no countdown: only a plain notice
  const at = stepIndex(order.status);
  const cancelled = isCancelled(order);
  const accepted = order.status === 'Accepted' || order.status === 'Preparing';
  const confirmCancel = async () => {
    setDlg('checking');
    const r = await cancelOrder(order.no);
    setDlg(r === 'cancelled' ? null : r); // cancelled -> screen switches to the cancelled state
  };
  return (
    <View style={s.root}>
      <ScreenHeader table={order.table} title="Order Tracking" onBack={() => navigation.popToTop()} backLabel="Back to menu" right={isToday(order.placedAt) ? <HelpButton navigation={navigation} orderNo={order.no} /> : null} />
      {!sync.ok && !cancelled && order.status !== 'Served' && (
        <View style={s.stale} accessibilityLiveRegion="polite">
          <Text style={s.staleText}>Can’t refresh right now. This may be out of date{Math.floor((now - sync.at) / 60000) >= 1 ? ` (last updated ${Math.floor((now - sync.at) / 60000)} min ago)` : ''}.</Text>
          <Pressable onPress={refresh} hitSlop={8} accessibilityRole="button" style={s.staleBtn}><Text style={s.staleLink}>Retry</Text></Pressable>
        </View>
      )}
      <ScrollView onScroll={tb.onScroll} scrollEventThrottle={16} contentContainerStyle={[s.body, { paddingBottom: tabSpace + space[16] }]}>
        {!cancelled && (
          <View style={[s.card, s.sumCard]} accessibilityLiveRegion="polite">
            <View style={s.sumTop}>
              <View style={{ flex: 1 }}>
                <Text style={s.sumName}>Order #{order.no}</Text>
                <Text style={s.meta12}>Table {order.table} · {new Date(order.placedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, {new Date(order.placedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              <StatusBadge status={order.status} />
            </View>
            <Text style={s.sumItems}>{order.lines.map((l) => `${l.qty} × ${lineName(l)}`).join(', ')}</Text>
            {!!order.note && <Text style={s.meta12}>Note: {order.note}</Text>}
            {order.status === 'Preparing' && !!order.eta && <Text style={s.eta}>Estimated to be served in {order.eta}</Text>}
            <View style={s.sumBottom}>
              <Text style={s.paid}>₹{order.total} <Text style={{ color: color.status.successText }}>paid</Text></Text>
              <Pressable onPress={() => navigation.navigate('Receipt', { orderNo: order.no })} hitSlop={8} accessibilityRole="link"><Text style={s.sumLink}>View receipt</Text></Pressable>
            </View>
          </View>
        )}
        {order.status === 'Served' && <RateOrder order={order} navigation={navigation} />}
        {cancelled && (
          <View style={s.card} accessibilityLiveRegion="polite">
            <Text style={s.cardTitle}>Order cancelled</Text>
            <View style={[s.refundChip, order.refund?.status === 'refunded' && s.refundDone]}>
              <Text style={s.refundText}>{refundLabel(order)}</Text>
            </View>
            <Text style={s.cardSub2}>{order.refund?.status === 'refunded' ? `₹${order.total} was refunded to your original payment method.` : `${REFUND_NOTE(order.total)} We’ll show “Refunded” once it is confirmed.`}</Text>
          </View>
        )}
        {!cancelled && (
          <View style={[s.card, s.progress]}>
            <Text style={s.progTitle} accessibilityRole="header">Order progress</Text>
            {PROGRESS.map((st, i) => {
              const cur = progressAt(order.status);
              const done = i < cur, now = i === cur;
              return (
                <View key={st.title} style={s.pRow} accessible accessibilityLabel={`${st.title}: ${done ? 'done' : now ? 'current step' : 'not yet'}. ${st.sub}`}>
                  <Pop trigger={done ? 'done' : now ? 'now' : 'todo'} from={0.8} style={[s.pDot, done && s.pDotDone, now && s.pDotNow]}>
                    {done ? <Icon name="check" size={16} color={color.icon.inverse} /> : now ? <View style={s.pNowCore} /> : <Text style={s.pNum}>{i + 1}</Text>}
                  </Pop>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.pName, !done && !now && s.pMuted]}>{st.title}</Text>
                    <Text style={s.pSub}>{st.sub}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
      <TabBar navigation={navigation} current="TrackOrder" collapsed={tb.collapsed} onExpand={tb.expand} />
      <Modal transparent visible={dlg !== null} animationType="fade" onRequestClose={() => dlg !== 'checking' && setDlg(null)}>
        <View style={s.scrim}>
          <View style={s.dialog} accessibilityViewIsModal>
            {dlg === 'confirm' && (<>
              <Text style={s.dTitle}>Cancel this order?</Text>
              <Text style={s.dBody}>{REFUND_NOTE(order.total)}</Text>
              <Pressable onPress={() => setDlg(null)} accessibilityRole="button" style={s.dKeep}><Text style={s.dKeepText}>Keep my order</Text></Pressable>
              <Pressable onPress={confirmCancel} accessibilityRole="button" style={s.dCancel}><Text style={s.dCancelText}>Yes, cancel order</Text></Pressable>
            </>)}
            {dlg === 'checking' && (<>
              <ActivityIndicator color={color.text.default} />
              <Text style={s.dTitle}>Checking with the café…</Text>
              <Text style={s.dBody}>Please wait a moment.</Text>
            </>)}
            {dlg === 'accepted' && (<>
              <Text style={s.dTitle}>Can’t cancel here</Text>
              <Text style={s.dBody} accessibilityLiveRegion="polite">{ACCEPTED_MSG}</Text>
              <Pressable onPress={() => setDlg(null)} accessibilityRole="button" style={s.dKeep}><Text style={s.dKeepText}>OK</Text></Pressable>
            </>)}
            {dlg === 'error' && (<>
              <Text style={s.dTitle}>Couldn’t cancel</Text>
              <Text style={s.dBody}>Something went wrong. Your order is still active. Please try again.</Text>
              <Pressable onPress={() => setDlg(null)} accessibilityRole="button" style={s.dKeep}><Text style={s.dKeepText}>OK</Text></Pressable>
            </>)}
          </View>
        </View>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  progress: { gap: space[4], padding: space[24], borderRadius: radius.xl },
  progTitle: { fontFamily: font.anekBold, fontSize: 24, lineHeight: 32, color: color.text.default, marginBottom: space[12] },
  pRow: { flexDirection: 'row', alignItems: 'center', gap: space[16], minHeight: 64 },
  pDot: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface.muted, alignItems: 'center', justifyContent: 'center' },
  pDotDone: { backgroundColor: color.surface.inverse },
  pDotNow: { backgroundColor: color.action.primaryEnd },
  pNowCore: { width: 12, height: 12, borderRadius: 6, backgroundColor: color.surface.inverse },
  pNum: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.secondary },
  pName: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  pMuted: { fontFamily: font.jakarta, color: color.text.secondary },
  pSub: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  stale: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: color.status.warningBg, paddingHorizontal: 16, paddingVertical: 10 },
  staleText: { flex: 1, fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.default },
  staleBtn: { minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  staleLink: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default, textDecorationLine: 'underline' },
  root: { flex: 1, backgroundColor: color.surface.page },
  header: { backgroundColor: color.surface.pageTint, paddingHorizontal: space[16], paddingBottom: space[16] },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  back: { width: 28, height: 28, marginLeft: -4, alignItems: 'center', justifyContent: 'center' },
  table: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default },
  body: { padding: space[16], gap: space[12] },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[12] },
  cardTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: color.border.default, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: color.action.primaryEnd, borderColor: color.action.primaryEnd },
  stepText: { fontFamily: font.jakarta, fontSize: 14, color: color.text.secondary },
  stepNow: { fontFamily: font.jakartaBold, color: color.text.default },
  receiptBtn: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center', marginTop: space[4] },
  receiptText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  cardSub: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  timeline: { marginTop: space[8] },
  stepRow: { flexDirection: 'row', alignItems: 'stretch', gap: space[12], minHeight: 84 },
  stepCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[12], borderRadius: radius.lg, paddingHorizontal: space[12], marginVertical: 6 },
  stepDone: { backgroundColor: color.status.warningBg },
  stepTodo: { backgroundColor: color.surface.muted },
  stepTop: { fontFamily: font.jakarta, fontSize: 16, lineHeight: 22, color: color.text.default },
  stepBold: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 22, color: color.text.default },
  muted: { color: color.text.secondary },
  rail: { width: 36, alignItems: 'center' },
  seg: { flex: 1, width: 8, backgroundColor: color.surface.muted },
  segOn: { backgroundColor: color.status.warningBg },
  segHide: { backgroundColor: 'transparent' },
  dot: { width: 32, height: 32, borderRadius: 16, backgroundColor: color.surface.muted, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: color.status.warningBg, borderWidth: 1.5, borderColor: color.action.primaryEnd },
  dotNow: { width: 36, height: 36, borderRadius: 18, backgroundColor: color.action.primaryEnd, borderWidth: 0 },
  sumCard: { gap: space[12] },
  sumTop: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  sumName: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  meta12: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  sumItems: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  sumBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  paid: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  sumLink: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default, textDecorationLine: 'underline' },
  headline: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  eta: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  delay: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default, backgroundColor: color.status.warningBg, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  meta: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  link: { fontFamily: font.jakartaBold, color: color.text.brand, textDecorationLine: 'underline' },
  cardSub2: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  refundChip: { alignSelf: 'flex-start', paddingHorizontal: 12, height: 28, borderRadius: radius.full, backgroundColor: color.status.warningBg, justifyContent: 'center' },
  refundDone: { backgroundColor: color.status.successBg },
  refundText: { fontFamily: font.jakartaBold, fontSize: 12, color: color.text.default },
  cancelBox: { alignItems: 'center', gap: space[8] },
  cancelBtn: { alignSelf: 'stretch', height: 48, borderRadius: 16, borderWidth: 1, borderColor: color.text.default, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface.default },
  cancelText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.default },
  cancelHint: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textAlign: 'center' },
  askCard: { backgroundColor: color.status.warningBg, borderRadius: radius.xl, padding: space[16], gap: space[4] },
  askTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  askBody: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  scrim: { flex: 1, backgroundColor: color.surface.overlay, justifyContent: 'center', padding: space[24] },
  dialog: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[24], gap: space[12] },
  dTitle: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  dBody: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  dKeep: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center', marginTop: space[4] },
  dKeepText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  dCancel: { height: 48, borderRadius: 16, borderWidth: 1.5, borderColor: color.border.default, alignItems: 'center', justifyContent: 'center' },
  dCancelText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.danger },
  line: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default },
});
