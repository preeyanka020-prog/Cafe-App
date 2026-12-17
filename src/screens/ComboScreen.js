import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import { useCafe } from '../state/CafeContext';
import { MENU } from '../data/menu';
import { Chip } from '../components/OptionControls';
import { COMBOS, COMBO_MILKS, COMBO_PREFIX } from '../data/combos';
import { color, space, radius, font, shadow } from '../theme/tokens';

const STAR = 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
const HERO = require('../../assets/combo_hero.png');
const TAB_ICON = { drink: require('../../assets/tabs/menutab_coffee.png'), cake: require('../../assets/tabs/menutab_cake.png') };
const CAKE_ART = require('../../assets/cake.png');
const MENU_ITEMS = Object.values(MENU).flat();

// Combo builder (Figma 246:299). Two tabs, Coffee and Cake. Pick ONE item per tab: once one is chosen the others in that
// tab are disabled; tap the chosen one ("Added") to undo it and pick another. A drink also needs a milk.
// route.params: { comboId } add · { lineId } edit from the cart
export default function ComboScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { lines, isSoldOut, addLine, updateLine, count } = useCafe();
  const line = route.params?.lineId ? lines.find((l) => l.id === route.params.lineId) : null;
  const combo = COMBOS[line ? line.opts.combo : route.params?.comboId] ?? COMBOS['combo-build'];
  const editing = !!line;
  const only = (list) => (list.length === 1 && !list[0].outOfStock ? list[0].id : null);
  const milkOut = (m) => !!m.stock && isSoldOut(...m.stock);
  const [drink, setDrink] = useState(line?.opts.drink ?? only(combo.drinks));
  const [cake, setCake] = useState(line && !(combo.cakes.find((c) => c.id === line.opts.cake)?.outOfStock) ? line.opts.cake : only(combo.cakes));
  const [milk, setMilk] = useState(line && !milkOut(COMBO_MILKS.find((m) => m.id === line.opts.milk) ?? {}) ? line.opts.milk : null);
  const [tab, setTab] = useState('drink');

  const d = combo.drinks.find((x) => x.id === drink);
  const k = combo.cakes.find((x) => x.id === cake);
  const m = COMBO_MILKS.find((x) => x.id === milk);
  const unit = combo.price + (d?.extra ?? 0) + (m?.extra ?? 0);
  const drinkDone = !!drink && !!milk;
  const done = (drinkDone ? 1 : 0) + (cake ? 1 : 0);
  const missing = !drink ? 'Pick a drink' : !milk ? 'Choose a milk' : !cake ? 'Pick a cake slice' : '';
  const diff = (extra) => (extra ? `+₹${extra}` : 'Included');

  // when a tab is finished, move on to the other one
  useEffect(() => {
    if (tab === 'drink' && drinkDone && !cake) { const t = setTimeout(() => setTab('cake'), 350); return () => clearTimeout(t); }
  }, [drinkDone]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickDrink = (id) => {
    if (combo.drinks.length === 1) return;
    if (drink === id) { setDrink(null); setMilk(null); } else { setDrink(id); setMilk(null); } // tapping another drink switches to it
  };
  const pickCake = (id) => {
    if (combo.cakes.length === 1) return;
    setCake(cake === id ? null : id); // tapping another cake switches to it
  };
  const submit = () => {
    if (missing) return;
    const opts = { combo: combo.id, drink, cake, milk };
    if (editing) updateLine(line.id, opts, line.qty); else addLine(COMBO_PREFIX + combo.id, opts, 1);
    // adding goes straight to the cart (back from there returns to the previous screen); editing returns to the cart it came from
    if (editing) navigation.goBack(); else navigation.dispatch(StackActions.replace('Cart'));
  };

  const toRow = (x, kind) => {
    const base = kind === 'drink' ? MENU_ITEMS.find((i) => i.id === x.id) : null;
    return { ...x, kind, menuPrice: x.menuPrice ?? base?.price, image: base?.image, desc: x.desc ?? base?.desc ?? '', rating: base?.rating ?? 4.7, reviews: base?.reviews ?? '4k+' };
  };
  const list = tab === 'drink' ? combo.drinks.map((x) => toRow(x, 'drink')) : combo.cakes.map((x) => toRow(x, 'cake'));
  const chosen = tab === 'drink' ? drink : cake;
  const locked = (tab === 'drink' ? combo.drinks : combo.cakes).length === 1;
  const pillLabel = missing ? (done === 0 ? 'Pick 1 drink + 1 cake' : `${done} item${done === 1 ? '' : 's'} added`) : `Add combo · ₹${unit}`;
  const thumbs = [d && toRow(d, 'drink'), k && toRow(k, 'cake')].filter(Boolean);

  return (
    <View style={s.root}>
        <View style={s.heroWrap}>
          <Image source={HERO} style={s.hero} resizeMode="cover" accessibilityLabel={`${combo.name}, ₹${combo.price}`} />
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" style={[s.back, { top: insets.top + space[8] }]}>
            <Icon name="chevronLeft" size={24} color={color.text.default} />
          </Pressable>
        </View>

        <View style={s.tabsBar}>
        <View style={s.tabs} accessibilityRole="tablist">
          {[['drink', 'Coffee', drinkDone], ['cake', 'Cake', !!cake]].map(([key, label, ok]) => (
            <Pressable key={key} onPress={() => setTab(key)} accessibilityRole="tab" accessibilityState={{ selected: tab === key }} accessibilityLabel={`${label}${ok ? ', chosen' : ''}`} style={[s.tab, tab === key && s.tabOn]}>
              <Image source={TAB_ICON[key]} style={s.tabIcon} />
              <Text style={s.tabText}>{label}</Text>
            </Pressable>
          ))}
        </View>
        </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <Text style={s.pick} accessibilityRole="header">Pick one</Text>

        <View accessibilityRole="radiogroup">
          {list.map((x) => {
            const isOn = chosen === x.id && !x.outOfStock;
            const off = !isOn && !!x.outOfStock;
            return (
              <React.Fragment key={x.id}>
                <Row item={x} note={x.outOfStock ? 'Out of stock' : diff(x.extra)} on={isOn} off={off} locked={locked}
                  onPress={() => (x.kind === 'drink' ? pickDrink(x.id) : pickCake(x.id))} />
                {x.kind === 'drink' && isOn && (
                  <View style={s.milkBox}>
                    <Text style={s.milkTitle}>Milk <Text style={s.req}>· Required</Text></Text>
                    <View style={s.milkRow} accessibilityRole="radiogroup">
                      {COMBO_MILKS.map((mm) => (
                        <Chip key={mm.id} label={mm.label} extra={mm.extra || undefined} selected={milk === mm.id && !milkOut(mm)}
                          soldOut={milkOut(mm)} onPress={() => setMilk(mm.id)} />
                      ))}
                    </View>
                  </View>
                )}
              </React.Fragment>
            );
          })}
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Pressable onPress={submit} disabled={!!missing} accessibilityRole="button" accessibilityState={{ disabled: !!missing }} accessibilityLabel={missing ? `${pillLabel}. ${missing}` : `${editing ? 'Save combo' : pillLabel}`}
          style={[s.pill, !!missing && s.pillIdle]}>
          <View style={s.thumbs}>
            {thumbs.length === 0 && <Image source={TAB_ICON.drink} style={s.thumbIcon} />}
            {thumbs.map((t, i) => (
              <View key={t.id} style={[s.thumb, i > 0 && { marginLeft: -17 }]}>
                {t.image ? <Image source={t.image} style={s.thumbImg} /> : <Image source={CAKE_ART} style={s.thumbArt} resizeMode="contain" />}
              </View>
            ))}
          </View>
          <Text style={[s.pillText, !!missing && s.pillTextIdle]}>{editing && !missing ? `Save combo · ₹${unit}` : pillLabel}</Text>
          <View style={s.go}><Icon name="chevronRight" size={24} color={color.text.default} /></View>
        </Pressable>
        {count > 0 && (
          <Pressable onPress={() => navigation.navigate('Cart')} hitSlop={8} accessibilityRole="link" accessibilityLabel={`View all carts, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <Text style={s.hint}>View all carts ({count})</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function Row({ item, note, on, off, locked, onPress }) {
  const out = item.outOfStock;
  return (
    <View style={[s.row, off && { opacity: out ? 0.7 : 0.55 }]}>
      <View style={s.details}>
        <View style={s.rating}>
          <Svg width={18} height={18} viewBox="0 0 24 24"><Path d={STAR} fill={color.status.successText} /></Svg>
          <Text style={s.ratingText}>{item.rating} ({item.reviews})</Text>
        </View>
        <View style={{ gap: 3 }}>
          <Text style={s.name} numberOfLines={1}>{item.name}</Text>
          <Text style={s.desc} numberOfLines={3}>{item.desc}</Text>
        </View>
        <View style={s.priceRow}>
          <Text style={[s.price, out && s.out]}>{note}</Text>
          {!!item.menuPrice && <Text style={s.was} accessibilityLabel={`Menu price ₹${item.menuPrice}`}>₹{item.menuPrice}</Text>}
        </View>
      </View>
      <View style={s.right}>
        <View style={s.photoWrap}>
          {item.image ? (
            <View style={s.photo}><Image source={item.image} style={StyleSheet.absoluteFill} resizeMode="cover" /></View>
          ) : (
            <View style={[s.photo, s.tile, { backgroundColor: color.category.cake.bg }]}><Image source={CAKE_ART} style={s.tileArt} resizeMode="contain" /></View>
          )}
          <View style={s.add}>
            <Pressable onPress={onPress} disabled={off || (locked && on)} hitSlop={4} accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: off }} accessibilityLabel={`${item.name}, ${note}${on ? ', added. Tap to remove' : ''}`}
              style={[s.btn, on && s.btnOn, off && s.btnOff]}>
              {on ? <Text style={s.btnOnText}>Added</Text> : (
                <>
                  <Text style={[s.btnText, off && s.btnTextOff]}>{out ? 'Sold out' : 'Add'}</Text>
                  {!out && <Text style={[s.btnPlus, off && s.btnTextOff]}>+</Text>}
                </>
              )}
            </Pressable>
          </View>
        </View>
        <Text style={s.custom}>{on ? (locked ? 'Included' : 'Tap another to switch') : item.kind === 'drink' ? 'Customizable' : ' '}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.default },
  heroWrap: { backgroundColor: '#F3D8FC', paddingTop: space[24] }, // keeps the banner text clear of the status bar
  hero: { width: '100%', aspectRatio: 402 / 251 },
  back: { position: 'absolute', left: space[16], width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center', ...shadow.sm },
  tabsBar: { backgroundColor: color.surface.default, paddingBottom: space[8], zIndex: 1 },
  tabs: { alignSelf: 'center', marginTop: space[16], flexDirection: 'row', padding: 6, gap: 8, borderRadius: radius.full, backgroundColor: color.border.subtle },
  tab: { minHeight: 44, minWidth: 120, paddingHorizontal: space[12], borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[8] },
  tabOn: { backgroundColor: color.surface.default },
  tabIcon: { width: 25, height: 25 },
  tabText: { fontFamily: font.jakartaMedium, fontSize: 16, lineHeight: 24, color: color.text.default },
  pick: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28, color: color.text.default, paddingHorizontal: 26, marginTop: space[16], marginBottom: space[8] },
  row: { flexDirection: 'row', padding: space[8], paddingBottom: space[16], backgroundColor: color.surface.default, borderBottomWidth: 0.5, borderBottomColor: '#DDDDDD' },
  details: { flex: 1, paddingHorizontal: space[16], paddingTop: 4, gap: 16 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: space[4], marginBottom: -9 },
  ratingText: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  name: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  desc: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  price: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: space[8] },
  was: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary, textDecorationLine: 'line-through' },
  out: { color: color.status.danger },
  right: { width: 138, alignItems: 'center', gap: 3 },
  photoWrap: { width: 138, height: 143, alignItems: 'center' },
  photo: { width: 138, height: 120, borderRadius: 9, backgroundColor: '#EEE8E2', overflow: 'hidden' },
  tile: { alignItems: 'center', justifyContent: 'center' },
  tileArt: { width: 60, height: 80 },
  add: { position: 'absolute', bottom: 0 },
  btn: { height: 40, minWidth: 110, paddingHorizontal: space[16], borderRadius: radius.md, borderWidth: 1, borderColor: '#D6CEC6', backgroundColor: '#F5F1ED', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnOn: { backgroundColor: color.action.gradientStart, borderColor: color.action.gradientStart },
  btnOff: { backgroundColor: color.surface.muted, borderColor: color.border.subtle },
  btnText: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  btnOnText: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  btnPlus: { fontFamily: font.medium, fontSize: 20, lineHeight: 20, color: color.text.default },
  btnTextOff: { color: color.text.disabled },
  custom: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textAlign: 'center' },
  milkBox: { paddingHorizontal: space[24], paddingVertical: space[16], gap: 6, backgroundColor: color.surface.page, borderBottomWidth: 0.5, borderBottomColor: '#DDDDDD' },
  milkTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  req: { fontFamily: font.jakartaMedium, fontSize: 12, color: color.text.secondary },
  milkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  chip: { flex: 1, minHeight: 56, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border.default, backgroundColor: color.surface.default, paddingHorizontal: space[12], justifyContent: 'center' },
  chipOn: { borderColor: color.action.gradientStart, borderWidth: 2, backgroundColor: color.surface.default },
  chipName: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  chipNote: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', gap: 8, paddingTop: space[16], backgroundColor: color.surface.default, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...shadow.md },
  pill: { height: 56, minWidth: 229, paddingLeft: 8.5, paddingRight: 8.5, borderRadius: 28, backgroundColor: color.action.primary, flexDirection: 'row', alignItems: 'center', gap: space[8] },
  pillIdle: { backgroundColor: color.action.disabled },
  thumbs: { flexDirection: 'row', alignItems: 'center', minWidth: 39 },
  thumb: { width: 39, height: 39, borderRadius: 20, overflow: 'hidden', borderWidth: 1.5, borderColor: color.surface.default, backgroundColor: color.category.cake.bg, alignItems: 'center', justifyContent: 'center' },
  thumbImg: { width: '100%', height: '100%' },
  thumbArt: { width: 22, height: 28 },
  thumbIcon: { width: 28, height: 28, marginHorizontal: 5.5 },
  pillText: { flex: 1, fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.inverse, textAlign: 'center' },
  pillTextIdle: { color: color.text.secondary },
  go: { width: 37, height: 37, borderRadius: 19, backgroundColor: color.surface.pageTint, alignItems: 'center', justifyContent: 'center' },
  hint: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textDecorationLine: 'underline', textAlign: 'center' },
});
