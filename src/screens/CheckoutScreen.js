import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, AppState, Platform, StyleSheet } from 'react-native';
import PressScale from '../components/PressScale';
import LinearGradient from 'react-native-linear-gradient';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import MockUpiApp from '../components/MockUpiApp';
import ScreenHeader from '../components/ScreenHeader';
import { useCafe } from '../state/CafeContext';
import { PAYMENT } from '../config/payment';
import BillCard from '../components/BillCard';
import { openUpiApp, verifyPayment, simulator, UPI_APPS } from '../services/payments';
import { color, space, radius, font, type } from '../theme/tokens';

// Checkout (same-phone UPI). Table 05 · order total · "Pay ₹X with UPI".
//   idle -> opening (UPI app launching) -> returning (customer is in the UPI app) -> confirming (we verify with the backend)
//   confirming -> paid (order placed, go to confirmation) | failed (pay again allowed) | slow (still confirming: pay stays disabled)
// While opening/returning/confirming/slow the Pay button is disabled, so a customer can never be charged twice.
const BUSY = ['opening', 'returning', 'confirming', 'slow'];

export default function CheckoutScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { lines, total, subtotal, discount, discountLabel, comboSave, offerDiscount, taxRows, placeOrder, table } = useCafe();
  const [status, setStatus] = useState('idle');
  const [note, setNote] = useState('');
  const [mock, setMock] = useState(false);
  const [appId, setAppId] = useState('bhim');
  const [open, setOpen] = useState(true);
  const upi = UPI_APPS.find((a) => a.id === appId);
  const ref = useRef(null);
  const amountRef = useRef(total);
  const sentRef = useRef(false);
  const busy = BUSY.includes(status);
  // no swipe-back while a payment is being confirmed, so nobody pays twice by accident
  useEffect(() => { navigation.setOptions?.({ gestureEnabled: !busy }); }, [busy, navigation]);

  // returning from the UPI app -> verify
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active' && statusRef.current === 'returning') setStatus('confirming'); });
    return () => sub.remove();
  }, []);
  const statusRef = useRef(status);
  statusRef.current = status;

  // poll the verification while confirming; give up politely (not as a failure) after confirmTimeoutMs
  useEffect(() => {
    if (status !== 'confirming' && status !== 'slow') return undefined; // keep polling while 'slow' so the page still updates itself
    let alive = true;
    const started = Date.now();
    const tick = async () => {
      const r = await verifyPayment(ref.current);
      if (!alive) return;
      if (r === 'paid') {
        const order = placeOrder(ref.current, table);
        setStatus('paid');
        navigation.dispatch(StackActions.replace('OrderConfirmation', { orderNo: order.no })); // Payment received -> Track Order
      } else if (r === 'failed') {
        setStatus('failed'); setNote('Payment was not completed. If money left your account, your bank refunds it automatically.');
      } else if (Date.now() - started > PAYMENT.confirmTimeoutMs) {
        setStatus('slow');
      }
    };
    tick();
    const id = setInterval(tick, PAYMENT.pollMs);
    return () => { alive = false; clearInterval(id); };
  }, [status, navigation, placeOrder]);

  const pay = useCallback(async () => {
    if (busy || sentRef.current || lines.length === 0) return;
    sentRef.current = true;
    ref.current = `T${table}-${Date.now()}`;
    amountRef.current = total;
    setNote(''); setStatus('opening');
    if (Platform.OS === 'web') { setMock(true); setStatus('returning'); sentRef.current = false; return; }
    const r = await openUpiApp({ amount: total, ref: ref.current, note: `Table ${table} order` }, upi);
    sentRef.current = false;
    if (r === 'opened') setStatus('returning');
    else { setStatus('failed'); setNote(r === 'no-app' ? 'No UPI app found on this phone. Install Google Pay, PhonePe or Paytm and try again.' : ''); if (r === 'cancelled') setStatus('idle'); }
  }, [busy, lines.length, total, upi]);

  // preview: the simulated UPI app finished -> same path as returning to the app
  const mockDone = (approved) => {
    if (approved) simulator.approve(ref.current); else simulator.decline(ref.current);
    setMock(false); setStatus('confirming');
  };

  const label = status === 'opening' ? 'Opening UPI app…' : busy ? 'Confirming payment…' : `Pay ₹${total} with UPI`;
  return (
    <View style={s.flex}>
      <View style={s.page}>
        <ScreenHeader table={table} title="Payment" onBack={() => navigation.goBack()} backDisabled={busy} backLabel="Back to cart" />

        <ScrollView contentContainerStyle={s.list}>
          <BillCard subtotal={subtotal} discount={discount} discountLabel={discountLabel} comboSave={comboSave} offerDiscount={offerDiscount} taxRows={taxRows} total={total} />

          <View style={s.upiCard}>
            <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel="UPI payment options" style={s.upiHead}>
              <View style={s.upiBadge}><Text style={s.upiBadgeText}>UPI</Text></View>
              <Text style={s.upiTitle}>UPI</Text>
              <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="chevronRight" size={20} color={color.icon.default} /></View>
            </Pressable>
            {open && (
              <View style={s.upiList} accessibilityRole="radiogroup">
                {UPI_APPS.map((a) => {
                  const on = a.id === appId;
                  return (
                    <PressScale shrink={0.98} key={a.id} onPress={() => !busy && setAppId(a.id)} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: busy }} accessibilityLabel={a.name} style={s.opt}>
                      <View style={[s.logo, { backgroundColor: a.bg }]}><Text style={[s.logoText, { color: a.fg }]}>{a.mark}</Text></View>
                      <Text style={s.optName}>{a.name}</Text>
                      <View style={[s.radio, on && s.radioOn]}>{on && <View style={s.radioDot} />}</View>
                    </PressScale>
                  );
                })}
              </View>
            )}
          </View>

          {status === 'returning' && !mock && <Banner tone="info" title="Finish paying in your UPI app" body="Come back to this app after you approve the payment." />}
          {(status === 'confirming' || status === 'slow') && (
            <Banner tone="info" busy title="We’re confirming your payment" body={status === 'slow' ? 'This is taking longer than usual. Please don’t pay again; this page updates as soon as it’s confirmed.' : 'This takes a few seconds. Please don’t pay again.'}>
              {status === 'slow' && <Pressable onPress={() => setStatus('confirming')} accessibilityRole="button" style={s.linkBtn}><Text style={s.link}>Check status</Text></Pressable>}
            </Banner>
          )}
          {status === 'failed' && <Banner tone="error" title="Payment not completed" body={note || 'Something went wrong. You can try again.'} />}
        </ScrollView>

        <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <PressScale shrink={0.98} onPress={pay} disabled={busy || lines.length === 0} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: busy, busy }} style={[s.cta, busy && s.ctaOff]}>
            {busy && <ActivityIndicator size="small" color={color.text.disabled} style={{ marginRight: 8 }} />}
            <Text style={[s.ctaText, busy && { color: color.text.disabled }]}>{label}</Text>
          </PressScale>
          <Text style={s.foot}>Secure UPI payment · you stay on your phone</Text>
        </View>
      </View>
      {mock && <MockUpiApp amount={amountRef.current} appName={upi.name} onApprove={() => mockDone(true)} onBack={() => mockDone(false)} />}
    </View>
  );
}

function Banner({ tone, title, body, busy, children }) {
  const err = tone === 'error';
  return (
    <View accessibilityLiveRegion="polite" style={[s.banner, err ? s.bannerErr : s.bannerInfo]}>
      {busy && <ActivityIndicator size="small" color={color.text.default} />}
      <View style={{ flex: 1 }}>
        <Text style={[s.bTitle, err && { color: color.status.dangerText }]}>{title}</Text>
        <Text style={[s.bBody, err && { color: color.status.dangerText }]}>{body}</Text>
        {children}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: color.surface.menuBg },
  upiCard: { backgroundColor: color.surface.page, borderRadius: 13, borderWidth: 0.44, borderColor: '#DEDEDE', padding: space[8], gap: space[8] },
  upiHead: { flexDirection: 'row', alignItems: 'center', gap: space[8], minHeight: 44, paddingHorizontal: space[4] },
  upiBadge: { width: 32, height: 24, borderRadius: 6, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  upiBadgeText: { fontFamily: font.jakartaBold, fontSize: 10, color: color.text.default },
  upiTitle: { flex: 1, fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  upiList: { backgroundColor: color.surface.default, borderRadius: radius.lg, paddingHorizontal: space[12] },
  opt: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 56 },
  logo: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: font.jakartaBold, fontSize: 12 },
  optName: { flex: 1, fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: color.icon.disabled || '#8A7F76', alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: color.action.gradientStart },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.action.gradientStart },
  header: { backgroundColor: color.surface.pageTint, paddingHorizontal: space[16], paddingBottom: space[16] },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  back: { width: 28, height: 28, marginLeft: -4, alignItems: 'center', justifyContent: 'center' },
  table: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default },
  list: { padding: space[16], gap: space[12] },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[8] },
  cardTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  name: { fontFamily: font.jakartaMedium, fontSize: 14, lineHeight: 20, color: color.text.default },
  sum: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  price: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
  divider: { height: 1, backgroundColor: color.border.subtle, marginVertical: 4 },
  sumLabel: { flex: 1, fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  totalLabel: { flex: 1, fontFamily: font.jakartaBold, fontSize: 16, color: color.text.default },
  totalVal: { fontFamily: font.jakartaBold, fontSize: 20, color: color.text.default },
  help: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  banner: { flexDirection: 'row', gap: space[12], padding: space[16], borderRadius: radius.xl, alignItems: 'flex-start' },
  bannerInfo: { backgroundColor: color.status.warningBg },
  bannerErr: { backgroundColor: color.status.dangerBg },
  bTitle: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  bBody: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.default, marginTop: 2 },
  linkBtn: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.brand, textDecorationLine: 'underline' },
  bar: { paddingHorizontal: space[16], paddingTop: 12, backgroundColor: color.surface.default, borderTopWidth: 1, borderTopColor: color.border.subtle, gap: 8 },
  cta: { height: 52, borderRadius: radius.xl, backgroundColor: color.action.primaryEnd, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  ctaOff: { backgroundColor: color.action.disabled },
  ctaText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  foot: { textAlign: 'center', fontFamily: font.jakarta, fontSize: 12, color: color.text.secondary },
});
