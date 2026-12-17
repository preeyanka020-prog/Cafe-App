// Customisation options for coffee drinks (Latte detail sheet). Prices are extras on top of the item price.
import { comboPrice, comboLabel, comboMilk, comboExtras } from './combos';
export const COFFEE_IDS = ['latte', 'cappuccino', 'americano', 'mocha', 'coldbrew', 'flat-white', 'espresso', 'caramel-macchiato'];
export const hasOptions = (item) => COFFEE_IDS.includes(item.id);

export const GROUPS = [
  { id: 'temp', title: 'Temperature', kind: 'single', options: [
    { id: 'hot', label: 'Hot', extra: 0 },
    { id: 'iced', label: 'Iced', extra: 0 },
  ] },
  { id: 'milk', title: 'Milk', kind: 'single', options: [
    { id: 'regular', label: 'Regular', extra: 0 },
    { id: 'almond', label: 'Almond', extra: 40 },
  ] },
  { id: 'size', title: 'Size', kind: 'single', options: [
    { id: 'small', label: 'Small', extra: 0 },
    { id: 'medium', label: 'Medium', extra: 20 },
    { id: 'large', label: 'Large', extra: 40 },
  ] },
  { id: 'addons', title: 'Add-ons', optional: true, kind: 'check', options: [
    { id: 'shot', label: 'Extra espresso shot', extra: 50 },
    { id: 'vanilla', label: 'Vanilla Syrup', extra: 30 },
  ] },
];
export const DEFAULTS = { temp: 'hot', size: 'small', milk: 'regular', shot: false, vanilla: false };

const find = (g, id) => GROUPS.find((x) => x.id === g).options.find((o) => o.id === id);

// option ids that can run out (key = `${groupId}:${optionId}`)
export const unitPrice = (item, opts) => {
  if (item.isCombo) return comboPrice(item, opts);
  if (!hasOptions(item) || !opts) return item.price;
  let p = item.price;
  if (opts.size) p += find('size', opts.size)?.extra ?? 0;
  if (opts.milk) p += find('milk', opts.milk)?.extra ?? 0;
  if (opts.shot) p += find('addons', 'shot').extra;
  if (opts.vanilla) p += find('addons', 'vanilla').extra;
  return p;
};

export const summary = (opts) => {
  if (!opts) return '';
  if (opts.combo) return comboMilk(opts) ? `${comboMilk(opts).label} milk` : '';
  const parts = [find('temp', opts.temp)?.label, find('size', opts.size)?.label, find('milk', opts.milk)?.label];
  if (opts.shot) parts.push('Extra shot');
  if (opts.vanilla) parts.push('Vanilla');
  return parts.filter(Boolean).join(' · ');
};

// Paid extras of one line, for the receipt (each is shown under its item). amount is per cup; the receipt multiplies by qty.
export const extrasOf = (item, opts) => {
  if (item.isCombo) return comboExtras(item, opts);
  if (!hasOptions(item) || !opts) return [];
  const out = [];
  const size = find('size', opts.size); if (size?.extra) out.push({ label: `${size.label} size`, amount: size.extra });
  const milk = find('milk', opts.milk); if (milk?.extra) out.push({ label: `${milk.label} milk`, amount: milk.extra });
  if (opts.shot) out.push({ label: find('addons', 'shot').label, amount: find('addons', 'shot').extra });
  if (opts.vanilla) out.push({ label: find('addons', 'vanilla').label, amount: find('addons', 'vanilla').extra });
  return out;
};
// Free choice shown next to the item name on the receipt, e.g. "Latte · Regular milk"
export const milkNote = (item, opts) => (item.isCombo ? `${comboLabel(opts)}${comboMilk(opts) ? ` (${comboMilk(opts).label} milk)` : ''}` : hasOptions(item) && opts?.milk && !find('milk', opts.milk).extra ? `${find('milk', opts.milk).label} milk` : ''); // paid milk is listed as its own line instead

// name of an order line in lists: a combo reads "Combo · Latte + Chocolate Cake"
export const lineName = (l) => (l.item.isCombo ? `Combo · ${comboLabel(l.opts)}` : l.item.name);
