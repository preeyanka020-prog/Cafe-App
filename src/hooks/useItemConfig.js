import { useMemo, useState } from 'react';
import { useCafe, findItem } from '../state/CafeContext';
import { GROUPS, DEFAULTS, hasOptions, unitPrice } from '../data/options';

// Shared state for choosing an item's options (used by the full detail screen and the Add bottom sheet).
// route.params: { itemId } -> add flow · { lineId } -> edit-from-cart (choices + quantity prefilled)
export default function useItemConfig(route, navigation) {
  const { lines, isSoldOut, addLine, updateLine } = useCafe();
  const line = route.params?.lineId ? lines.find((l) => l.id === route.params.lineId) : null;
  const item = line ? line.item : findItem(route.params?.itemId);
  const custom = hasOptions(item);
  const editing = !!line;

  // a saved choice that has since sold out is cleared and the group shows an error until a new one is picked
  const initial = useMemo(() => {
    if (!custom) return null;
    const base = editing ? { ...line.opts } : { ...DEFAULTS };
    const stale = {};
    GROUPS.filter((g) => g.kind === 'single').forEach((g) => {
      if (isSoldOut(g.id, base[g.id])) { stale[g.id] = base[g.id]; base[g.id] = null; }
    });
    return { base, stale };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [opts, setOpts] = useState(initial?.base ?? null);
  const [qty, setQty] = useState(editing ? line.qty : 1);

  const staleGroups = initial ? Object.keys(initial.stale) : [];
  const missing = custom && GROUPS.some((g) => g.kind === 'single' && !opts[g.id]);
  const total = unitPrice(item, opts) * qty;
  const verb = editing ? 'Save changes' : 'Add to cart';
  const set = (gid, v) => setOpts((o) => ({ ...o, [gid]: v }));
  const submit = () => {
    if (missing) return;
    if (editing) updateLine(line.id, opts, qty); else addLine(item.id, opts, qty);
    navigation.goBack(); // add: back to the menu · edit: back to the cart
  };
  return { item, custom, editing, initial, opts, set, qty, setQty, staleGroups, missing, total, verb, submit, isSoldOut };
}
