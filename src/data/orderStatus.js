// Customer-facing order statuses. Café side moves an order New → Accepted → Preparing → Ready → Served,
// or it ends Cancelled (by the customer before acceptance, or by staff afterwards).
export const STEPS = ['New', 'Preparing', 'Ready', 'Served'];           // timeline steps shown to the customer
export const stepIndex = (status) => ({ New: 0, Accepted: 1, Preparing: 1, Ready: 2, Served: 3 }[status] ?? 0);
export const statusLabel = (status) => ({ New: 'Waiting for café', Accepted: 'Accepted', Preparing: 'Preparing', Ready: 'Ready', Served: 'Served', Cancelled: 'Cancelled' }[status] ?? status);
export const canCancel = (o) => o.status === 'New';                       // only until the café accepts
export const isCancelled = (o) => o.status === 'Cancelled';
// an order stays "live" (synced + under Active orders) until served, or until a cancellation's refund is confirmed
export const isFinal = (o) => o.sample || o.status === 'Served' || (o.status === 'Cancelled' && o.refund?.status === 'refunded');
export const isActive = (o) => !o.sample && o.status !== 'Served' && o.status !== 'Cancelled';
export const REFUND_NOTE = (amount) => `₹${amount} will be refunded to your original payment method. How long it takes depends on your bank.`;
export const ACCEPTED_MSG = 'The café has already accepted your order, so it can’t be cancelled here.';
// refund is shown on its own line; "Refunded" only once the payment provider has confirmed it
export const refundLabel = (o) => (o.refund ? (o.refund.status === 'refunded' ? `Refunded · ₹${o.refund.amount}` : `Refund pending · ₹${o.refund.amount}`) : '');

// headline on the tracking screen
export const headline = (o) => ({ New: 'Waiting for café confirmation', Accepted: 'Order accepted', Preparing: 'Preparing your order', Ready: 'Your order is ready', Served: 'Enjoy your order!' }[o.status] ?? o.status);
export const placedAtText = (t) => `Placed at ${new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
