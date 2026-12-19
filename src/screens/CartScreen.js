import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Image, StyleSheet } from 'react-native';
import PressScale from '../components/PressScale';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import ScreenHeader from '../components/ScreenHeader';
import { ComboThumbs, ComboTag } from '../components/ComboBits';
import { useCafe } from '../state/CafeContext';
import { GROUPS, summary, hasOptions } from '../data/options';
import { comboLabel, comboStale, comboValue } from '../data/combos';
import BillCard from '../components/BillCard';
import TableDialog from '../components/TableDialog';
import { color, space, radius, font } from '../theme/tokens';

const G0 = color.action.gradientStart; // #FF9F1C → #FEAD43 (Figma cart: stepper + pay button)
const G1 = color.action.primaryEnd;

function Thumb({ item }) {
  if (item.image) return <Image source={item.image} style={s.photo} resizeMode="cover" />;
  const c = color.category[item.theme];
  return <View style={[s.photo, { backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }]}><Image source={item.art} style={{ width: 40, height: 46 }} resizeMode="contain" /></View>;
}

// Cart (Figma "Cart"): item cards with photo + stepper, Bill details, and a full-width "Pay ₹X with UPI".
export default function CartScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [tableOpen, setTableOpen] = useState(false);
  const { lines, total, subtotal, discount, discountLabel, comboSave, offerDiscount, taxRows, setQty, isSoldOut, table, note, setNote, removed, dismissRemoved } = useCafe();
  // taking the last item out of the cart (stepper to 0) sends the customer back to the home screen
  useEffect(() => {
    if (lines.length === 0 && removed && (navigation.isFocused?.() ?? true)) { dismissRemoved(); navigation.popToTop(); }
  }, [lines.length, removed, navigation, dismissRemoved]);
  const staleOf = (l) => (l.item.isCombo ? comboStale(l.opts, isSoldOut) : hasOptions(l.item) ? GROUPS.filter((g) => g.kind === 'single' && isSoldOut(g.id, l.opts[g.id])).map((g) => g.options.find((o) => o.id === l.opts[g.id]).label) : []);
  const blocked = lines.some((l) => staleOf(l).length);
  return (
    <View style={s.root}>
      <ScreenHeader table={table} title="Cart" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
        {lines.length === 0 && (
          <View style={s.emptyBox} accessibilityLiveRegion="polite">
            <Text style={s.emptyTitle}>No item added</Text>
            <Text style={s.emptyBody}>Your cart is empty. Pick something from the menu.</Text>
          </View>
        )}
        {lines.length === 0 && (
          <View style={s.emptyActions}>
            <PressScale onPress={() => navigation.navigate('Menu')} accessibilityRole="button" style={s.browseBtn}><Text style={s.browseText}>Browse menu</Text></PressScale>
            <Pressable onPress={() => navigation.navigate('Orders')} accessibilityRole="button" style={s.ordersBtn}><Text style={s.editLink}>View my orders</Text></Pressable>
          </View>
        )}

        {lines.map((l) => {
          const stale = staleOf(l);
          return (
            <View key={l.id} style={[s.card, stale.length > 0 && s.cardWarn]}>
              <View style={s.cardRow}>
                {l.item.isCombo ? <View style={s.comboThumbs}><ComboThumbs overlap size={40} /></View> : <Thumb item={l.item} />}
                <View style={s.details}>
                  {l.item.isCombo && <ComboTag style={s.comboTag} />}
                  <Text style={s.name}>{l.item.name}</Text>
                  <Text style={s.desc}>{l.item.isCombo ? comboLabel(l.opts) : l.item.desc}</Text>
                  {(hasOptions(l.item) || l.item.isCombo) && <Text style={s.opts}>{summary(l.opts)}</Text>}
                  {(hasOptions(l.item) || l.item.isCombo) && (
                    <Pressable onPress={() => navigation.navigate(l.item.isCombo ? 'ComboBuilder' : 'ItemOptions', { lineId: l.id })} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Edit ${l.item.name}`} style={s.editWrap}>
                      <Text style={s.edit}>Edit your item</Text>
                    </Pressable>
                  )}
                </View>
                <View style={s.right}>
                  <LinearGradient colors={[G0, G1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={s.stepper}>
                    <PressScale shrink={0.85} onPress={() => setQty(l.id, l.qty - 1)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }} accessibilityRole="button" accessibilityLabel={`Decrease ${l.item.name}`}><Text style={s.stepSign}>−</Text></PressScale>
                    <Text style={s.qty}>{l.qty}</Text>
                    <PressScale shrink={0.85} onPress={() => setQty(l.id, l.qty + 1)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }} accessibilityRole="button" accessibilityLabel={`Increase ${l.item.name}`}><Text style={s.stepSign}>+</Text></PressScale>
                  </LinearGradient>
                  <Text style={s.price}>₹{l.total}</Text>
                  {l.item.isCombo && comboValue(l.opts) > l.unit && (
                    <>
                      <Text style={s.was} accessibilityLabel={`worth ₹${comboValue(l.opts) * l.qty}`}>₹{comboValue(l.opts) * l.qty}</Text>
                      <Text style={s.save}>Save ₹{(comboValue(l.opts) - l.unit) * l.qty}</Text>
                    </>
                  )}
                </View>
              </View>
              {stale.length > 0 && <Text style={s.warn}>{stale[0]} is {l.item.isCombo ? 'out of stock. Edit to choose another.' : 'sold out. Edit to choose another milk.'}</Text>}
            </View>
          );
        })}

        {lines.length > 0 && (
          <Pressable onPress={() => navigation.navigate('Menu')} accessibilityRole="button" accessibilityLabel="Add more items from the menu" style={s.addMoreBtn}>
            <Text style={s.addMoreText}>Add more items</Text>
          </Pressable>
        )}

        {lines.length > 0 && (
          <>
            <Pressable onPress={() => setTableOpen(true)} accessibilityRole="button" accessibilityLabel={`Delivering to table ${table}. Change table`} style={s.tableRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.offerTitle}>Delivering to Table {table}</Text>
                <Text style={s.offerSub}>Check the number on your table card</Text>
              </View>
              <Text style={s.offerLink}>Change</Text>
            </Pressable>
            <TextInput value={note} onChangeText={setNote} maxLength={140} multiline placeholder="Add a note for the café (optional), e.g. no sugar" placeholderTextColor={color.text.placeholder} accessibilityLabel="Note for the café" style={s.noteInput} />
          </>
        )}
        {lines.length > 0 && <BillCard subtotal={subtotal} discount={discount} discountLabel={discountLabel} comboSave={comboSave} offerDiscount={offerDiscount} taxRows={taxRows} total={total} />}
      </ScrollView>

      <TableDialog visible={tableOpen} onClose={() => setTableOpen(false)} />
      {lines.length > 0 && (
        <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
          <PressScale shrink={0.98} onPress={() => navigation.navigate('Checkout')} disabled={blocked} accessibilityRole="button" accessibilityState={{ disabled: blocked }}>
            <LinearGradient colors={blocked ? [color.action.disabled, color.action.disabled] : [G0, G1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={s.cta}>
              <Text style={[s.ctaText, blocked && { color: color.text.disabled }]}>Pay ₹{total} with UPI</Text>
            </LinearGradient>
          </PressScale>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  addMoreBtn: { height: 48, alignItems: 'center', justifyContent: 'center' },
  addMoreText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.default, textDecorationLine: 'underline' },
  emptyActions: { gap: 4, alignItems: 'flex-start', paddingHorizontal: 16 },
  browseBtn: { height: 48, paddingHorizontal: 24, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  browseText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: color.surface.default, borderRadius: radius.lg, paddingHorizontal: 12, paddingVertical: 12, minHeight: 56, borderWidth: 1, borderColor: color.border.subtle },
  noteInput: { minHeight: 56, borderRadius: radius.lg, backgroundColor: color.surface.default, borderWidth: 1, borderColor: color.border.subtle, paddingHorizontal: 12, paddingVertical: 12, fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default, textAlignVertical: 'top' },
  offerTitle: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  offerSub: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  offerLink: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default, textDecorationLine: 'underline' },
  root: { flex: 1, backgroundColor: color.surface.menuBg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[12], backgroundColor: color.surface.pageTint, paddingHorizontal: space[16], paddingBottom: space[12] },
  back: { width: 28, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  table: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default },
  list: { padding: space[12], gap: space[16], paddingBottom: space[24] },
  emptyBox: { gap: 4, paddingHorizontal: space[16], paddingTop: space[16], paddingBottom: space[8] },
  emptyTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  emptyBody: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  ordersBtn: { paddingHorizontal: space[16], minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  editLink: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.brand, textDecorationLine: 'underline' },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, paddingHorizontal: space[8], paddingVertical: 14, gap: space[8] },
  cardWarn: { borderWidth: 2, borderColor: color.border.danger },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  comboThumbs: { width: 61, height: 63, alignItems: 'center', justifyContent: 'center' },
  comboTag: { alignSelf: 'flex-start', marginBottom: 4 },
  was: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, textDecorationLine: 'line-through', marginTop: -5 },
  save: { fontFamily: font.jakartaBold, fontSize: 11, lineHeight: 16, color: color.status.successText, backgroundColor: color.status.successBg, borderRadius: 999, paddingHorizontal: 8, marginTop: -3 },
  photo: { width: 61, height: 63, borderRadius: radius.lg, overflow: 'hidden' },
  details: { flex: 1, gap: 7 },
  name: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default },
  desc: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary, marginTop: -6 },
  opts: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  editWrap: { alignSelf: 'flex-start', marginTop: 5 },
  edit: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.default, textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
  right: { alignItems: 'flex-end', alignSelf: 'flex-start', gap: 7 },
  stepper: { height: 32, borderRadius: radius.md, paddingHorizontal: space[12], flexDirection: 'row', alignItems: 'center', gap: space[12] },
  stepSign: { fontFamily: font.medium, fontSize: 18, lineHeight: 20, color: color.text.default },
  qty: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: color.text.default, minWidth: 10, textAlign: 'center' },
  price: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  warn: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.status.dangerText, backgroundColor: color.status.dangerBg, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  bar: { backgroundColor: color.surface.default, paddingHorizontal: space[16], paddingTop: space[16] },
  cta: { height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.onAction },
});
