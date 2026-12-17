// Payment settings. REPLACE before going live.
export const PAYMENT = {
  cafeName: 'Atheros Café',         // shown inside the UPI app (pn)
  payeeVpa: 'cafe@upi',             // café's UPI ID (pa) — placeholder, use the real merchant VPA
  currency: 'INR',
  firstOrderNo: 106,                // demo numbering; the real number should come from the backend
  // Backend that confirms payments (GET `${API_BASE}/payments/:ref` -> { status: 'paid' | 'pending' | 'failed' }).
  // null = built-in simulator (preview / development only). Never trust the UPI app's return alone for a real order.
  API_BASE: null,
  confirmTimeoutMs: 45000,          // after this we stop polling and offer "Check status" (pay stays disabled)
  pollMs: 1500,
  confirmDelayMs: 120000,           // order still not accepted after this long -> tracking shows "The café hasn't accepted your order yet." + Ask café staff (cancel stays available)
};
