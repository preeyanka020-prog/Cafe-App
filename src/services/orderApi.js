import { PAYMENT } from '../config/payment';

// Order status + cancellation. `eta` (e.g. '8–12 min') is optional: send it only when the café can give a reliable estimate. With PAYMENT.API_BASE set this talks to the backend:
//   GET  ${API_BASE}/orders/:ref         -> { status: 'New'|'Accepted'|'Preparing'|'Ready'|'Served'|'Cancelled', refund: null | { status: 'pending'|'refunded' } }
//   POST ${API_BASE}/orders/:ref/feedback { rating: 1..5 | null, comment: string }  -> {}   (one per order; the café dashboard shows rating, comment and time under Order History → Order #N → Feedback)
//   POST ${API_BASE}/orders/:ref/cancel  -> { result: 'cancelled' | 'accepted' }   (the SERVER decides: it cancels only if the café has not accepted yet)
// Without it, a built-in simulator is used (preview only). Preview demos: ?demo=race | accepted | staffcancel
export const orderSim = {
  mode: 'none',            // 'race': café accepts at the very moment the customer confirms cancel
  acceptAfterMs: 3000,     // 'accepted' / 'staffcancel': café accepts this long after the order was placed
  staffCancelAfterMs: 9000,
  prepareAfterMs: 8000,    // 'accepted': café starts preparing this long after placing, and gives an estimate
  serveAfterMs: 14000,     // 'served': Accepted at 3s, Preparing 8s, Ready 11s, Served after this long
  failFeedback: false,     // preview: make sending feedback fail
  refundAfterMs: 6000,     // refund turns from pending to refunded after this long
  cancelled: {},           // ref -> time cancelled
  accepted: {},            // ref -> true (forced by a race)
};

function simStatus(o) {
  const age = Date.now() - o.placedAt;
  const c = orderSim.cancelled[o.ref];
  if (c || (orderSim.mode === 'staffcancel' && age >= orderSim.staffCancelAfterMs)) {
    const t = c || o.placedAt + orderSim.staffCancelAfterMs;
    if (!c) orderSim.cancelled[o.ref] = t;
    return { status: 'Cancelled', refund: { status: Date.now() - t >= orderSim.refundAfterMs ? 'refunded' : 'pending' } };
  }
  if (orderSim.mode === 'served') {
    if (age >= orderSim.serveAfterMs) return { status: 'Served', refund: null };
    if (age >= 11000) return { status: 'Ready', refund: null };
    if (age >= orderSim.prepareAfterMs) return { status: 'Preparing', refund: null, eta: '8–12 min' };
    if (age >= orderSim.acceptAfterMs) return { status: 'Accepted', refund: null };
  }
  if (orderSim.mode === 'accepted' && age >= orderSim.prepareAfterMs) return { status: 'Preparing', refund: null, eta: '8–12 min' };
  if (orderSim.accepted[o.ref] || ((orderSim.mode === 'accepted' || orderSim.mode === 'staffcancel') && age >= orderSim.acceptAfterMs)) return { status: 'Accepted', refund: null };
  return { status: 'New', refund: null };
}

// -> { status, refund } or null when it could not be reached (keep what we show)
export async function fetchOrder(o) {
  if (PAYMENT.API_BASE) {
    try {
      const r = await fetch(`${PAYMENT.API_BASE}/orders/${encodeURIComponent(o.ref)}`);
      return r.ok ? await r.json() : null;
    } catch (e) { return null; }
  }
  return simStatus(o);
}

// -> 'cancelled' | 'accepted' | 'error'. Always verified against the latest status: if the café accepted first, nothing is cancelled.
export async function cancelOrder(o) {
  if (PAYMENT.API_BASE) {
    try {
      const r = await fetch(`${PAYMENT.API_BASE}/orders/${encodeURIComponent(o.ref)}/cancel`, { method: 'POST' });
      return r.ok ? (await r.json()).result : 'error';
    } catch (e) { return 'error'; }
  }
  await new Promise((res) => setTimeout(res, 900));
  if (orderSim.mode === 'race') orderSim.accepted[o.ref] = true;
  if (simStatus(o).status !== 'New') return 'accepted';
  orderSim.cancelled[o.ref] = Date.now();
  return 'cancelled';
}

// Customer feedback for a served order -> 'ok' | 'error'. Rating and comment are both optional (at least one is needed to submit).
export async function sendFeedback(o, { rating, comment }) {
  if (PAYMENT.API_BASE) {
    try {
      const r = await fetch(`${PAYMENT.API_BASE}/orders/${encodeURIComponent(o.ref)}/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating, comment }) });
      return r.ok ? 'ok' : 'error';
    } catch (e) { return 'error'; }
  }
  await new Promise((res) => setTimeout(res, 700));
  return orderSim.failFeedback ? 'error' : 'ok';
}
