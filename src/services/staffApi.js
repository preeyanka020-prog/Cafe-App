import { PAYMENT } from '../config/payment';

// "Ask staff": a chat between a table and the café team. The first customer message opens a request; staff see it on their
// dashboard as `Table 05 · Order #106 · Order update`, can reply in the chat, and have two actions: "On my way" and "Mark done".
// With PAYMENT.API_BASE set this talks to the backend:
//   POST ${API_BASE}/staff-requests               { table, orderNo?, type, note }   -> { id }          (first message opens the request)
//   POST ${API_BASE}/staff-requests/:id/messages  { text }                          -> {}            (later customer messages)
//   GET  ${API_BASE}/staff-requests/:id  -> { status: 'open'|'on_the_way'|'done', messages: [{ id, from: 'staff'|'system', text, at }] }
//        (staff messages arrive here; "A staff member is on the way." is sent as a staff message when they tap On my way)
// Without it, a built-in simulator is used (preview only). Preview demo: ?demo=staffdown makes sending fail.
export const staffSim = { fail: false, onWayAfterMs: 8000, replyAfterMs: 3500, doneAfterMs: 60000 };

export const REQUEST_TYPES = {
  order_update: 'Order update',
  order_problem: 'Something is wrong with my order',
  payment: 'Payment or refund help',
  other: 'Something else',
};

let conv = null;                 // the table's current conversation
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mid = () => `m${Date.now()}${Math.random().toString(36).slice(2, 6)}`;

export const getConversation = () => (conv ? { ...conv, messages: [...conv.messages] } : null);
export const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };

async function post(path, body) {
  const r = await fetch(`${PAYMENT.API_BASE}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('send failed');
  return r.json();
}

// push one customer message to the server (opens the request when it is the first one)
async function deliver(msg) {
  try {
    if (PAYMENT.API_BASE) {
      if (!conv.id) conv.id = (await post('/staff-requests', { table: conv.table, orderNo: conv.orderNo, type: conv.type, note: msg.text })).id;
      else await post(`/staff-requests/${encodeURIComponent(conv.id)}/messages`, { text: msg.text });
    } else {
      await sleep(900);
      if (staffSim.fail) throw new Error('send failed');
      if (!conv.id) conv.id = `req-${Date.now()}`;
    }
    msg.state = 'sent';
    if (!conv.confirmed) { conv.confirmed = true; conv.messages.push({ id: mid(), from: 'system', text: 'Request sent to café staff.', at: Date.now() }); }
  } catch (e) { msg.state = 'failed'; }
  emit();
}

// customer sends a message. `type` is only used when this message opens a new request.
export async function sendCustomerMessage({ table, orderNo, type, text }) {
  if (!conv || conv.status === 'done') conv = { id: null, table, orderNo: orderNo ?? null, type: type || 'other', status: 'open', createdAt: Date.now(), messages: [], sim: {}, confirmed: false };
  const msg = { id: mid(), from: 'customer', text: text.trim(), at: Date.now(), state: 'sending' };
  conv.messages.push(msg);
  emit();
  await deliver(msg);
}
export async function retryMessage(id) {
  const msg = conv?.messages.find((m) => m.id === id);
  if (!msg || msg.state === 'sending') return;
  msg.state = 'sending';
  emit();
  await deliver(msg);
}

// pull staff messages / status (called while the chat is open)
export async function syncConversation() {
  if (!conv || !conv.id) return;
  if (PAYMENT.API_BASE) {
    try {
      const r = await fetch(`${PAYMENT.API_BASE}/staff-requests/${encodeURIComponent(conv.id)}`);
      if (!r.ok) return;
      const j = await r.json();
      (j.messages || []).forEach((m) => { if (!conv.messages.some((x) => x.id === m.id)) conv.messages.push({ ...m, at: m.at || Date.now() }); });
      conv.status = j.status || conv.status;
    } catch (e) { return; }
  } else {
    const now = Date.now(), age = now - conv.createdAt;
    if (age >= staffSim.onWayAfterMs && !conv.sim.onway) { conv.sim.onway = 1; conv.status = 'on_the_way'; conv.messages.push({ id: mid(), from: 'staff', text: 'A staff member is on the way.', at: now }); }
    conv.messages.filter((m) => m.from === 'customer' && m.state === 'sent').slice(1).forEach((m) => {
      if (now - m.at >= staffSim.replyAfterMs && !conv.sim[m.id]) { conv.sim[m.id] = 1; conv.messages.push({ id: mid(), from: 'staff', text: 'Thanks, we have noted that.', at: now }); }
    });
    if (age >= staffSim.doneAfterMs && !conv.sim.done) { conv.sim.done = 1; conv.status = 'done'; }
  }
  if (conv.status === 'done' && !conv.closedShown) { conv.closedShown = true; conv.messages.push({ id: mid(), from: 'system', text: 'Staff marked this request as done.', at: Date.now() }); }
  emit();
}
