// Fixed-price combos ("Build your combo · ₹299"). Each slot lists the items that are allowed in the offer, with the price
// difference against the combo price. A slot with a single choice is "Included" and pre-selected (a fixed combo).
// menuPrice = the item's normal menu price (shown struck-through for value). Sample prices for the prototype
// Sample items for the prototype: replace with the café's real combo setup.
// opts saved on a cart line: { combo: comboId, drink, cake, milk }
import { MENU } from './menu';
export const COMBO_PREFIX = 'combo:';
const CAKE_ART = require('../../assets/cake.png');

// milk choices for the drink (required). `stock` matches the café's sold-out keys (see CafeContext.isSoldOut)
export const COMBO_MILKS = [
  { id: 'regular', label: 'Regular', extra: 0 },
  { id: 'almond', label: 'Almond', extra: 40, stock: ['milk', 'almond'] },
];

export const COMBOS = {
  'combo-build': {
    id: 'combo-build', name: 'Build your combo', price: 299, sub: 'Pick a drink and a slice of cake.',
    drinks: [{ id: 'latte', name: 'Latte', extra: 0 }, { id: 'cappuccino', name: 'Cappuccino', extra: 0 }, { id: 'mocha', name: 'Mocha', extra: 30 }],
    cakes: [{ id: 'choco-cake', name: 'Chocolate Cake', menuPrice: 180, desc: 'Moist cocoa sponge with chocolate ganache.', extra: 0 }, { id: 'banana-cake', name: 'Banana Cake', menuPrice: 150, desc: 'Soft banana loaf slice, lightly spiced.', extra: 0 }, { id: 'cheesecake', name: 'Cheesecake', menuPrice: 220, desc: 'Baked cheesecake on a buttery biscuit base.', extra: 0, outOfStock: true }],
  },
  // a fixed combo: both items are included, the customer only picks the milk
  'latte-cake': {
    id: 'latte-cake', name: 'Latte + Chocolate Cake', price: 299, sub: 'A latte and a slice of chocolate cake.',
    drinks: [{ id: 'latte', name: 'Latte', extra: 0 }],
    cakes: [{ id: 'choco-cake', name: 'Chocolate Cake', menuPrice: 180, desc: 'Moist cocoa sponge with chocolate ganache.', extra: 0 }],
  },
};

const pick = (list, id) => list.find((x) => x.id === id);
export const comboItem = (comboId) => {
  const c = COMBOS[comboId];
  return c && { id: COMBO_PREFIX + comboId, name: c.name, desc: c.sub, price: c.price, from: false, isCombo: true, comboId, theme: 'cake', art: CAKE_ART };
};
export const comboPrice = (item, opts) => {
  const c = COMBOS[item.comboId];
  if (!c) return item.price;
  return c.price + (pick(c.drinks, opts?.drink)?.extra ?? 0) + (pick(COMBO_MILKS, opts?.milk)?.extra ?? 0);
};
export const comboLabel = (opts) => {
  const c = COMBOS[opts?.combo];
  if (!c) return '';
  return `${pick(c.drinks, opts.drink)?.name ?? ''} + ${pick(c.cakes, opts.cake)?.name ?? ''}`;
};
export const comboMilk = (opts) => pick(COMBO_MILKS, opts?.milk);
// paid extras for the receipt: a pricier drink and a paid milk
export const comboExtras = (item, opts) => {
  const c = COMBOS[item.comboId]; if (!c) return [];
  const out = [];
  const d = pick(c.drinks, opts?.drink); if (d?.extra) out.push({ label: `${d.name} upgrade`, amount: d.extra });
  const m = comboMilk(opts); if (m?.extra) out.push({ label: `${m.label} milk`, amount: m.extra });
  return out;
};
// a saved choice that is no longer available (milk sold out / cake out of stock)
export const comboStale = (opts, isSoldOut) => {
  const c = COMBOS[opts?.combo]; if (!c) return [];
  const out = [];
  const m = comboMilk(opts); if (m?.stock && isSoldOut(...m.stock)) out.push(`${m.label} milk`);
  const k = pick(c.cakes, opts.cake); if (k?.outOfStock) out.push(k.name);
  return out;
};

// what the same picks would cost on the normal menu (for "worth ₹360 · Save ₹61"); milk extra is paid in both cases
const menuPrice = (id) => Object.values(MENU).flat().find((i) => i.id === id)?.price ?? 0;
export const comboValue = (opts) => {
  const c = COMBOS[opts?.combo]; if (!c) return 0;
  const d = pick(c.drinks, opts.drink), k = pick(c.cakes, opts.cake);
  if (!d || !k) return 0;
  return menuPrice(d.id) + (k.menuPrice ?? 0) + (comboMilk(opts)?.extra ?? 0);
};
