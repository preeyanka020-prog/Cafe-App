import { Linking, Platform, Alert } from 'react-native';
import { PAYMENT } from '../config/payment';

// UPI deep link (NPCI spec): upi://pay?pa=&pn=&am=&cu=&tn=&tr=
export const buildUpiUrl = ({ amount, ref, note }, scheme = 'upi://pay') => {
  const q = { pa: PAYMENT.payeeVpa, pn: PAYMENT.cafeName, am: Number(amount).toFixed(2), cu: PAYMENT.currency, tn: note, tr: ref };
  return `${scheme}?${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
};

// iOS has no system UPI chooser: probe the well-known apps (add these schemes to LSApplicationQueriesSchemes in Info.plist).
const IOS_APPS = [
  { name: 'Google Pay', scheme: 'gpay://upi/pay' },
  { name: 'PhonePe', scheme: 'phonepe://pay' },
  { name: 'Paytm', scheme: 'paytmmp://pay', mark: 'Paytm', bg: '#E6F8FE', fg: '#0A5A78' },
];

// Opens the customer's UPI app. Android: the system shows every installed UPI app. iOS: pick from the installed ones.
// Resolves 'opened' or 'no-app'. The payment result is NOT known here — verify with verifyPayment() after returning.
export const UPI_APPS = [
  { id: 'bhim', name: 'Bhim UPI', scheme: 'upi://pay', mark: 'BHIM', bg: '#FFF1E6', fg: '#E4580B' },
  { id: 'phonepe', name: 'Phone Pay', scheme: 'phonepe://pay', mark: 'Pe', bg: '#5F259F', fg: '#FFFFFF' },
  { id: 'paytm', name: 'Paytm', scheme: 'paytmmp://pay', mark: 'Paytm', bg: '#E6F8FE', fg: '#0A5A78' },
];

// `app` = the UPI app the customer picked on the Payment screen; without it the system / an alert chooser is used.
export async function openUpiApp(params, app) {
  if (app) {
    try { await Linking.openURL(buildUpiUrl(params, app.scheme)); return 'opened'; } catch (e) { return 'no-app'; }
  }
  if (Platform.OS === 'android') {
    try { await Linking.openURL(buildUpiUrl(params)); return 'opened'; } catch (e) { return 'no-app'; }
  }
  const found = [];
  for (const a of IOS_APPS) { if (await Linking.canOpenURL(a.scheme).catch(() => false)) found.push(a); }
  if (!found.length) return 'no-app';
  return new Promise((resolve) => {
    Alert.alert('Pay with', 'Choose your UPI app', [
      ...found.map((a) => ({ text: a.name, onPress: () => Linking.openURL(buildUpiUrl(params, a.scheme)).then(() => resolve('opened'), () => resolve('no-app')) })),
      { text: 'Cancel', style: 'cancel', onPress: () => resolve('cancelled') },
    ], { cancelable: true, onDismiss: () => resolve('cancelled') });
  });
}

// ---- verification ---------------------------------------------------------------------------------------------
// Simulator used when PAYMENT.API_BASE is null: a payment becomes 'paid' `delay` ms after the (mock) UPI app approves it.
const sim = { paid: {}, delay: 2500 };
export const simulator = {
  approve: (ref) => { sim.paid[ref] = Date.now(); },
  decline: (ref) => { sim.paid[ref] = -1; },
  setDelay: (ms) => { sim.delay = ms; },
};

// -> 'paid' | 'pending' | 'failed'
export async function verifyPayment(ref) {
  if (PAYMENT.API_BASE) {
    try {
      const r = await fetch(`${PAYMENT.API_BASE}/payments/${encodeURIComponent(ref)}`);
      if (!r.ok) return 'pending';
      return (await r.json()).status ?? 'pending';
    } catch (e) { return 'pending'; } // network trouble is not a failure: keep confirming
  }
  const t = sim.paid[ref];
  if (t === -1) return 'failed';
  if (!t) return 'pending';
  return Date.now() - t >= sim.delay ? 'paid' : 'pending';
}

// 12-digit UPI reference (UTR/RRN) shown on the receipt. PLACEHOLDER: with a real backend, store the bank's reference
// from the verified payment instead; this derives a stable 12-digit number from our own payment ref for the preview.
export function upiReference(ref) {
  let h = 7;
  for (let i = 0; i < String(ref).length; i++) h = (h * 31 + String(ref).charCodeAt(i)) % 1000000007;
  return String(100000000000 + ((h * 982451653) % 900000000000)).slice(0, 12);
}
