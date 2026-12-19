// Best Offers. The customer picks ONE offer; it only takes money off once the cart qualifies.
// rule(lines) -> { ok, discount }; lines = [{ item, unit, qty }]. Amounts are whole rupees. Prices/percentages live here only.
const theme = (l) => (l.item.isCombo ? 'combo' : l.item.theme || 'coffee'); // a fixed-price combo never counts toward the other offers
const sum = (ls) => ls.reduce((n, l) => n + l.unit * l.qty, 0);
const qty = (ls) => ls.reduce((n, l) => n + l.qty, 0);
const pct = (n, p) => Math.round((n * p) / 100);

const DRINKS = ['coffee', 'chai', 'smoothie'];
export const OFFERS = [
  // seasonal: reached from the Christmas banner on Home and listed in Best Offers, but not in Home's offer row (the banner is its card).
  { id: 'xmas', seasonal: true, pct: 20, title: 'Save 20%', name: 'Christmas Special', body: 'Any 2 drinks, 20% off.', need: 'Add 2 drinks (coffee, chai or smoothie)', cta: 'Pick drinks', category: 'coffee',
    label: 'Christmas Special 20% OFF',
    rule: (ls) => { const d = ls.filter((l) => DRINKS.includes(theme(l))); const ok = qty(d) >= 2; return { ok, discount: ok ? pct(sum(d), 20) : 0 }; } },
  // fixed-price combo: no discount rule. Tapping it opens the combo builder (data/combos.js) instead of "apply offer".
  { id: 'combo', fixed: true, comboId: 'combo-build', title: 'Combo ₹299', price: 299, value: 360, name: 'Build your own combo', body: 'Pick a drink and a slice of cake.', need: 'Pick a drink and a cake slice', cta: 'Build combo',
    label: '',
    rule: () => ({ ok: false, discount: 0 }) },
  { id: 'chai', title: 'Save ₹31', name: 'A Chai Break for Two', body: 'Two masala chai for ₹149', strike: '₹180', need: 'Add 2 chai', cta: 'Add chai duo', category: 'chai',
    label: 'Chai Break for Two',
    rule: (ls) => { const ok = qty(ls.filter((l) => theme(l) === 'chai')) >= 2; return { ok, discount: ok ? 31 : 0 }; } },
  { id: 'smoothie', pct: 15, title: 'Save 15%', name: 'Smoothie Sunday', body: 'Any smoothie with a cake slice.', need: 'Add a smoothie and a cake slice', cta: 'Pick smoothie', category: 'smoothie',
    label: 'Smoothie Sunday 15% OFF',
    rule: (ls) => { const s = ls.filter((l) => theme(l) === 'smoothie'), c = ls.filter((l) => theme(l) === 'cake'); const ok = s.length > 0 && c.length > 0; return { ok, discount: ok ? pct(sum(s) + sum(c), 15) : 0 }; } },
  { id: 'pair', title: 'Save ₹25', name: 'Coffee & Cake Pair', body: 'Latte with a muffin, ₹199', strike: '₹224', need: 'Add a coffee and a cake slice', cta: 'Add pair', category: 'cake',
    label: 'Coffee & Cake Pair',
    rule: (ls) => { const ok = ls.some((l) => theme(l) === 'coffee') && ls.some((l) => theme(l) === 'cake'); return { ok, discount: ok ? 25 : 0 }; } },
];
export const findOffer = (id) => OFFERS.find((o) => o.id === id);
// what the selected offer does for these lines (never more than the bill)
export function applyOffer(lines, offerId) {
  const o = findOffer(offerId);
  if (!o || lines.length === 0) return { ok: false, discount: 0, label: '' };
  const r = o.rule(lines);
  return { ok: r.ok, discount: Math.min(r.discount, sum(lines)), label: o.label };
}
