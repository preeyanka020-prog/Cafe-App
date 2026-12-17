import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { PAYMENT } from '../config/payment';
import { color, space, radius, font } from '../theme/tokens';

// PREVIEW ONLY (web): stands in for the customer's UPI app (Google Pay / PhonePe / Paytm) so the whole flow can be tried
// without a phone. On a device the real UPI app opens instead (see services/payments.js). Never shipped to native.
const APPS = [{ n: 'Bhim UPI', c: '#F26B21' }, { n: 'Phone Pay', c: '#5F259F' }, { n: 'Paytm', c: '#00B9F1' }];

export default function MockUpiApp({ amount, appName, onApprove, onBack }) {
  const [app, setApp] = useState(appName ? { n: appName, c: APPS.find((a) => a.n === appName)?.c || '#FF9F1C' } : null);
  const [pin, setPin] = useState('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  const press = (k) => {
    if (k === '⌫') return setPin((p) => p.slice(0, -1));
    if (!k) return;
    const next = (pin + k).slice(0, 4);
    setPin(next);
    if (next.length === 4) setTimeout(onApprove, 350);
  };
  return (
    <View style={s.root}>
      <Text style={s.tag}>UPI app · preview simulation</Text>
      {!app ? (
        <>
          <Text style={s.h}>Pay with</Text>
          {APPS.map((a) => (
            <Pressable key={a.n} onPress={() => setApp(a)} accessibilityRole="button" style={s.app}>
              <View style={[s.dot, { backgroundColor: a.c }]} /><Text style={s.appName}>{a.n}</Text>
            </Pressable>
          ))}
          <Pressable onPress={onBack} accessibilityRole="button" style={s.ghost}><Text style={s.ghostText}>Cancel</Text></Pressable>
        </>
      ) : (
        <>
          <Text style={[s.appTitle, { color: app.c }]}>{app.n}</Text>
          <Text style={s.to}>Paying {PAYMENT.cafeName}</Text>
          <Text style={s.amt}>₹{amount}</Text>
          <Text style={s.pinLabel}>Enter UPI PIN</Text>
          <View style={s.dots}>{[0, 1, 2, 3].map((i) => <View key={i} style={[s.pinDot, pin.length > i && s.pinOn]} />)}</View>
          <View style={s.pad}>
            {keys.map((k, i) => (
              <Pressable key={i} onPress={() => press(k)} accessibilityRole="button" accessibilityLabel={k || 'blank'} style={s.key}><Text style={s.keyText}>{k}</Text></Pressable>
            ))}
          </View>
          <Pressable onPress={onBack} accessibilityRole="button" style={s.ghost}><Text style={s.ghostText}>Cancel payment</Text></Pressable>
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: color.surface.default, alignItems: 'center', paddingTop: 80, paddingHorizontal: space[24], zIndex: 50 },
  tag: { fontFamily: font.jakartaMedium, fontSize: 12, color: color.text.secondary, marginBottom: space[24] },
  h: { fontFamily: font.jakartaBold, fontSize: 20, color: color.text.default, marginBottom: space[16] },
  app: { width: '100%', minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[16], borderBottomWidth: 1, borderBottomColor: color.border.subtle },
  dot: { width: 32, height: 32, borderRadius: 16 },
  appName: { fontFamily: font.jakartaMedium, fontSize: 16, color: color.text.default },
  appTitle: { fontFamily: font.jakartaBold, fontSize: 22 },
  to: { fontFamily: font.jakarta, fontSize: 14, color: color.text.secondary, marginTop: space[16] },
  amt: { fontFamily: font.jakartaBold, fontSize: 40, color: color.text.default, marginVertical: space[8] },
  pinLabel: { fontFamily: font.jakartaMedium, fontSize: 14, color: color.text.default, marginTop: space[16] },
  dots: { flexDirection: 'row', gap: 16, marginVertical: space[16] },
  pinDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: color.border.default },
  pinOn: { backgroundColor: color.text.default },
  pad: { width: 270, flexDirection: 'row', flexWrap: 'wrap' },
  key: { width: 90, height: 56, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: font.jakartaMedium, fontSize: 22, color: color.text.default },
  ghost: { minHeight: 48, justifyContent: 'center', marginTop: space[8] },
  ghostText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.brand },
});
