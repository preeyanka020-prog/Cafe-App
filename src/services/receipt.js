import { Platform, Share } from 'react-native';
import { PAYMENT } from '../config/payment';
import { extrasOf, milkNote } from '../data/options';
import { discountRows } from '../data/pricing';

export const fmtReceiptDate = (t) => {
  const d = new Date(t);
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
};

// Rows shared by the screen and the downloaded file: { text, amount, sub? }
export function receiptRows(order) {
  const rows = [];
  order.lines.forEach((l) => {
    const note = milkNote(l.item, l.opts);
    if (l.item.isCombo && l.list) { rows.push({ text: `${l.qty} × ${l.item.name}${note ? ` · ${note}` : ''}`, amount: l.list * l.qty }); return; } // normal-menu value; the saving is its own row below
    const extras = extrasOf(l.item, l.opts);
    const base = l.unit - extras.reduce((n, e) => n + e.amount, 0);
    rows.push({ text: `${l.qty} × ${l.item.name}${note ? ` · ${note}` : ''}`, amount: base * l.qty });
    extras.forEach((e) => rows.push({ text: `+ ${e.label}`, amount: e.amount * l.qty, sub: true }));
  });
  return rows;
}

export function receiptText(order) {
  const pad = (a, b) => `${a}${' '.repeat(Math.max(2, 34 - a.length - b.length))}${b}`;
  const out = [PAYMENT.cafeName, `₹${order.total} paid via UPI`, `Order #${order.no} · Table ${order.table}`, fmtReceiptDate(order.placedAt), '', pad('Item', 'Amount')];
  receiptRows(order).forEach((r) => out.push(pad(`${r.sub ? '  ' : ''}${r.text}`, `₹${r.amount}`)));
  out.push(pad('Subtotal', `₹${order.subtotal}`));
  discountRows(order).forEach((r) => out.push(pad(r.label, `−₹${r.amount}`)));
  order.taxRows.forEach((t) => out.push(pad(t.label, `₹${t.amount}`)));
  out.push(pad('Total paid', `₹${order.total}`), '', `UPI reference · ${order.upiRef}`);
  return out.join('\n');
}

// Web preview: saves a .txt file. Phone: opens the share sheet ("Save to Files" / WhatsApp / Print).
// A real PDF needs a native PDF library (e.g. react-native-html-to-pdf + react-native-share) - not added yet.
export async function downloadReceipt(order) {
  const text = receiptText(order);
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = `receipt-order-${order.no}.txt`;
    a.click();
    return 'saved';
  }
  try { await Share.share({ title: `Receipt · Order #${order.no}`, message: text }); return 'shared'; } catch (e) { return 'failed'; }
}
