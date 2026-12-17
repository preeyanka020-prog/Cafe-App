// One place for what a customer pays, so Cart, Checkout, the UPI amount and the receipt always agree.
import { applyOffer } from './offers';
export const PRICING = {
  taxPct: 0,              // GST on the bill, e.g. 5. 0 = prices are tax-inclusive and no tax rows are shown.
};

// lines: [{ item, unit, qty }] -> amounts in whole rupees. total = subtotal − discount + tax.
// The discount comes from the offer the customer selected (data/offers.js) and only applies once the cart qualifies.
export function breakdown(lines, cfg = PRICING, offerId = null) {
  // a combo line carries `list` = what its picks cost on the normal menu; the gap is shown as "Combo offer" savings
  const listOf = (l) => Math.max(l.list ?? l.unit, l.unit);
  const subtotal = lines.reduce((n, l) => n + listOf(l) * l.qty, 0);
  const comboSave = lines.reduce((n, l) => n + (listOf(l) - l.unit) * l.qty, 0);
  const off = applyOffer(lines, offerId);
  const offerDiscount = off.ok ? off.discount : 0;
  const discount = offerDiscount + comboSave;
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * cfg.taxPct) / 100);
  const half = Math.round(tax / 2);
  return {
    subtotal, discount, comboSave, offerDiscount, tax, discountLabel: offerDiscount > 0 ? off.label : '',
    taxRows: tax > 0 ? [{ label: `CGST ${cfg.taxPct / 2}%`, amount: half }, { label: `SGST ${cfg.taxPct / 2}%`, amount: tax - half }] : [],
    total: taxable + tax,
  };
}

// the discount rows to print under the subtotal: combo savings and the selected offer, each on its own line
// (orders saved before combo savings existed only have `discount`)
export function discountRows(o) {
  const combo = o.comboSave || 0;
  const offer = o.offerDiscount ?? Math.max(0, (o.discount || 0) - combo);
  const rows = [];
  if (combo > 0) rows.push({ label: 'Combo offer', amount: combo });
  if (offer > 0) rows.push({ label: o.discountLabel || 'Offer discount', amount: offer });
  return rows;
}
