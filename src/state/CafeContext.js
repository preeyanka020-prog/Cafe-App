import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { MENU } from '../data/menu';
import { unitPrice } from '../data/options';
import { breakdown } from '../data/pricing';
import { applyOffer } from '../data/offers';
import { upiReference } from '../services/payments';
import { fetchOrder, cancelOrder as cancelOrderApi, sendFeedback } from '../services/orderApi';
import { load, save } from '../services/storage';
import { isFinal } from '../data/orderStatus';
import { comboItem, comboValue, COMBO_PREFIX } from '../data/combos';
import { PAYMENT } from '../config/payment';

const ALL_ITEMS = Object.values(MENU).flat();
export const findItem = (id) => (String(id).startsWith(COMBO_PREFIX) ? comboItem(String(id).slice(COMBO_PREFIX.length)) : ALL_ITEMS.find((i) => i.id === id));
const Ctx = createContext(null);
export const useCafe = () => useContext(Ctx);

// Sample past orders so Order history has something to show in the prototype (replace with the café backend's data).
const past = (no, daysAgo, rows, offerId) => {
  const ol = rows.map(([itemId, qty, opts], i) => ({ id: `h${no}-${i}`, itemId, qty, opts, item: findItem(itemId), unit: unitPrice(findItem(itemId), opts) }));
  return { no, ref: `sample-${no}`, table: '05', paid: true, status: 'Served', sample: true, placedAt: Date.now() - daysAgo * 86400000, lines: ol, ...breakdown(ol, undefined, offerId), upiRef: upiReference(`sample-${no}`) };
};
const SAMPLE_HISTORY = [
  past(104, 3, [['latte', 1, { temp: 'hot', size: 'medium', milk: 'regular', shot: false, vanilla: false }], ['choco-muffin', 1, null]]),
  past(105, 1, [['cappuccino', 2, { temp: 'iced', size: 'small', milk: 'almond', shot: false, vanilla: false }]]),
];

let seq = 1;
const sameOpts = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Cart + stock. `initial` = { soldOut: ['milk:almond'], lines: [{ itemId, opts, qty }] } (demo / tests only).
export function CafeProvider({ children, initial }) {
  const [soldOut, setSoldOut] = useState(initial?.soldOut ?? ['milk:almond']);
  const [lines, setLines] = useState(() => (initial?.lines ?? []).map((l) => ({ id: `l${seq++}`, ...l })));
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const [table, setTableState] = useState(initial?.table ?? '05');   // which table the order is for (confirmed in the cart)
  const tableRef = useRef(table);
  tableRef.current = table;
  const setTable = useCallback((t) => setTableState(String(t).trim().slice(0, 3) || '05'), []);
  const [note, setNote] = useState('');                               // optional note for the café (no sugar, allergies…)
  const noteRef = useRef(note);
  noteRef.current = note;
  const [sync, setSync] = useState({ ok: true, at: Date.now() });     // did the last status refresh reach the café?
  const [removed, setRemoved] = useState(null);                       // last line removed from the cart (for Undo)
  const removedRef = useRef(null);
  const markRemoved = (v) => { removedRef.current = v; setRemoved(v); };
  const persist = !initial;                                           // preview/demo runs don't persist
  const [ready, setReady] = useState(!persist);

  const [offerId, setOfferId] = useState(initial?.offerId ?? null); // selected Best Offer (one at a time)
  const [orders, setOrders] = useState(SAMPLE_HISTORY);
  const orderNo = useRef(PAYMENT.firstOrderNo);
  const ordersRef = useRef(SAMPLE_HISTORY);
  const isSoldOut = useCallback((groupId, optId) => soldOut.includes(`${groupId}:${optId}`), [soldOut]);

  const addLine = useCallback((itemId, opts, qty) => {
    setLines((ls) => {
      const hit = ls.find((l) => l.itemId === itemId && sameOpts(l.opts, opts));
      if (hit) return ls.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l));
      return [...ls, { id: `l${seq++}`, itemId, opts, qty }];
    });
  }, []);
  const updateLine = useCallback((id, opts, qty) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, opts, qty } : l))), []);
  const setQty = useCallback((id, qty) => {
    if (qty <= 0) { const l = linesRef.current.find((x) => x.id === id); if (l) markRemoved({ line: l, at: Date.now() }); }
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);
  const undoRemove = useCallback(() => {
    const r = removedRef.current;
    if (!r) return;
    setLines((ls) => (ls.some((x) => x.id === r.line.id) ? ls : [...ls, { ...r.line, qty: 1 }]));
    markRemoved(null);
  }, []);
  const dismissRemoved = useCallback(() => markRemoved(null), []);

  // called once, after the payment is verified as paid: creates the order for the café team and empties the cart
  const offerRef = useRef(offerId);
  offerRef.current = offerId;
  const placeOrder = useCallback((ref, tbl) => {
    const existing = ordersRef.current.find((x) => x.ref === ref);
    if (existing) return existing; // idempotent: a payment can only create one order
    const ol = linesRef.current.map((l) => { const item = findItem(l.itemId); const unit = unitPrice(item, l.opts); return { ...l, item, unit, list: item.isCombo ? Math.max(comboValue(l.opts), unit) : unit }; });
    const order = { no: orderNo.current++, ref, table: tbl || tableRef.current, note: noteRef.current.trim(), paid: true, status: 'New', refund: null, placedAt: Date.now(), lines: ol, ...breakdown(ol, undefined, offerRef.current), upiRef: upiReference(ref) };
    ordersRef.current = [...ordersRef.current, order];
    setOrders(ordersRef.current);
    setLines([]); setOfferId(null); setNote('');
    return order;
  }, []);

  const patchOrder = useCallback((no, patch) => {
    ordersRef.current = ordersRef.current.map((o) => (o.no === no ? { ...o, ...patch } : o));
    setOrders(ordersRef.current);
  }, []);

  const tickRef = useRef(null);
  const refresh = useCallback(() => tickRef.current && tickRef.current(), []);
  // keep live orders in step with the café (status) and the payment provider (refund)
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      let tried = false, failed = false;
      for (const o of ordersRef.current.filter((x) => !isFinal(x))) {
        tried = true;
        const r = await fetchOrder(o);
        if (!alive) return;
        if (!r) { failed = true; continue; }
        const cur = ordersRef.current.find((x) => x.no === o.no);
        const refund = r.refund ? { status: r.refund.status, amount: o.total } : null;
        if (cur && (cur.status !== r.status || cur.refund?.status !== refund?.status || cur.eta !== (r.eta ?? null))) patchOrder(o.no, { status: r.status, refund, eta: r.eta ?? null });
      }
      if (alive && tried) setSync((p) => (failed ? (p.ok ? { ...p, ok: false } : p) : { ok: true, at: Date.now() }));
    };
    tickRef.current = tick;
    const id = setInterval(tick, 2000);
    return () => { alive = false; clearInterval(id); };
  }, [patchOrder]);

  // customer feedback on a served order (one per order): saved on the order only once the café side has it -> 'ok' | 'error'
  const submitFeedback = useCallback(async (no, { rating, comment }) => {
    const o = ordersRef.current.find((x) => x.no === no);
    if (!o || o.feedback) return o?.feedback ? 'ok' : 'error';
    const r = await sendFeedback(o, { rating, comment });
    if (r === 'ok') patchOrder(no, { feedback: { rating, comment, at: Date.now() } });
    return r;
  }, [patchOrder]);

  // customer cancels a paid order: the latest status is verified first; only a not-yet-accepted order is cancelled (and refunded)
  const cancelOrder = useCallback(async (no) => {
    const o = ordersRef.current.find((x) => x.no === no);
    if (!o) return 'error';
    const r = await cancelOrderApi(o);
    if (r === 'cancelled') patchOrder(no, { status: 'Cancelled', refund: { status: 'pending', amount: o.total } });
    else if (r === 'accepted') patchOrder(no, { status: 'Accepted' });
    return r;
  }, [patchOrder]);

  // restore the cart, table and the customer's orders after a restart
  useEffect(() => {
    if (!persist) return undefined;
    let alive = true;
    load('cafe:v1').then((d) => {
      if (!alive) return;
      if (d) {
        const ls = (d.lines ?? []).filter((l) => findItem(l.itemId));
        if (ls.length) { seq = Math.max(seq, ...ls.map((l) => (parseInt(String(l.id).slice(1), 10) || 0) + 1)); setLines(ls); }
        if (d.table) setTableState(d.table);
        if (d.note) setNote(d.note);
        if (d.offerId && d.offerId !== 'combo') setOfferId(d.offerId);
        const os = (d.orders ?? []).filter((o) => (o.lines ?? []).every((l) => findItem(l.itemId))).map((o) => ({ ...o, lines: o.lines.map((l) => ({ ...l, item: findItem(l.itemId) })) }));
        if (os.length) {
          ordersRef.current = [...SAMPLE_HISTORY, ...os];
          setOrders(ordersRef.current);
          orderNo.current = Math.max(orderNo.current, ...os.map((o) => o.no + 1));
        }
      }
      setReady(true);
    });
    return () => { alive = false; };
  }, [persist]);
  useEffect(() => {
    if (!persist || !ready) return;
    save('cafe:v1', { lines, table, note, offerId, orders: orders.filter((o) => !o.sample).map((o) => ({ ...o, lines: o.lines.map(({ item, ...l }) => l) })) });
  }, [persist, ready, lines, table, note, offerId, orders]);

  const value = useMemo(() => {
    const priced = lines.map((l) => {
      const item = findItem(l.itemId);
      const unit = unitPrice(item, l.opts);
      return { ...l, item, unit, list: item.isCombo ? Math.max(comboValue(l.opts), unit) : unit, total: unit * l.qty };
    });
    const bd = breakdown(priced, undefined, offerId);
    const off = applyOffer(priced, offerId);
    return {
      table, setTable, note, setNote, sync, refresh, removed, undoRemove, dismissRemoved,
      orders, placeOrder, cancelOrder, submitFeedback, lines: priced, soldOut, setSoldOut, isSoldOut, addLine, updateLine, setQty,
      count: priced.reduce((n, l) => n + l.qty, 0),
      offerId, setOfferId, offerOk: off.ok, discountLabel: bd.discountLabel, subtotal: bd.subtotal, discount: bd.discount, comboSave: bd.comboSave, offerDiscount: bd.offerDiscount, tax: bd.tax, taxRows: bd.taxRows, total: bd.total,
    };
  }, [lines, offerId, soldOut, isSoldOut, addLine, updateLine, setQty, orders, placeOrder, cancelOrder, submitFeedback, table, setTable, note, sync, refresh, removed, undoRemove, dismissRemoved]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
