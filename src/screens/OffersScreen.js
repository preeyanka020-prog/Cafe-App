import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import { HelpButton } from '../components/OrderBits';
import ScreenHeader from '../components/ScreenHeader';
import { ComboThumbs, ComboTag, ComboPrice } from '../components/ComboBits';
import { useCafe } from '../state/CafeContext';
import { OFFERS, applyOffer } from '../data/offers';
import { color, space, radius, font, shadow } from '../theme/tokens';

// Best Offers list. The customer selects ONE offer; the discount then shows in Cart, Payment, Payment received and the receipt.
// An offer can be selected before the cart qualifies: it says what is missing and applies as soon as the cart matches.
export default function OffersScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { lines, offerId, setOfferId, count, table } = useCafe();
  const focus = route.params?.focus;
  return (
    <View style={s.root}>
      <ScreenHeader table={table} title="Best Offers" onBack={() => navigation.goBack()} right={<HelpButton navigation={navigation} />} />
      <ScrollView contentContainerStyle={[s.list, { paddingBottom: space[32] + Math.max(insets.bottom, 12) }]}>
        <Text style={s.hint}>Select one offer. Your discount shows in the cart, payment and receipt.</Text>
        {OFFERS.map((o) => {
          const on = offerId === o.id;
          const r = applyOffer(lines, o.id);
          if (o.fixed) {
            return (
              <View key={o.id} style={[s.card, shadow.sm, focus === o.id && s.cardFocus]}>
                <View style={s.top}>
                  <View style={{ flex: 1, gap: space[4] }}>
                    <ComboTag style={{ alignSelf: 'flex-start' }} />
                    <Text style={s.name}>{o.name}</Text>
                    <ComboPrice price={o.price} value={o.value} />
                    <Text style={s.body}>{o.body}</Text>
                  </View>
                  <ComboThumbs size={44} />
                </View>
                <Text style={s.status}>Fixed price. No code needed.</Text>
                <View style={s.actions}>
                  <Pressable onPress={() => navigation.navigate('ComboBuilder', { comboId: o.comboId })} accessibilityRole="button" accessibilityLabel={o.cta} style={[s.btn, s.btnOn]}><Text style={s.btnText}>{o.cta}</Text></Pressable>
                </View>
              </View>
            );
          }
          const status = !on ? o.need : r.ok ? `Applied · you save ₹${r.discount}` : `Selected · ${o.need.toLowerCase()} to unlock`;
          return (
            <View key={o.id} style={[s.card, shadow.sm, on && s.cardOn, focus === o.id && !on && s.cardFocus]}>
              <View style={s.top}>
                <View style={{ flex: 1 }}>
                  <Text style={s.off}>{o.title}</Text>
                  <Text style={s.name}>{o.name}</Text>
                  <Text style={s.body}>{o.body}{o.strike ? <Text style={s.strike}> {o.strike}</Text> : null}</Text>
                </View>
                <View style={[s.radio, on && s.radioOn]}>{on && <Icon name="check" size={16} color={color.text.default} />}</View>
              </View>
              <Text style={[s.status, on && r.ok && s.statusOk]} accessibilityLiveRegion="polite">{status}</Text>
              <View style={s.actions}>
                <Pressable onPress={() => setOfferId(on ? null : o.id)} accessibilityRole="button" accessibilityLabel={on ? `Remove ${o.name}` : `Apply ${o.name}`} style={[s.btn, on ? s.btnOff : s.btnOn]}>
                  <Text style={s.btnText}>{on ? 'Remove' : 'Apply offer'}</Text>
                </Pressable>
                {(!on || !r.ok) && (
                  <Pressable onPress={() => { setOfferId(o.id); navigation.navigate('Menu', { category: o.category }); }} accessibilityRole="button" style={s.btnGhost}>
                    <Text style={s.ghostText}>{o.cta}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {count > 0 && (
          <Pressable onPress={() => navigation.navigate('Cart')} accessibilityRole="button" style={s.cart}>
            <Text style={s.cartText}>View cart</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.menuBg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[12], backgroundColor: color.surface.pageTint, paddingHorizontal: space[16], paddingBottom: space[12] },
  back: { width: 28, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  table: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default },
  list: { padding: space[16], gap: space[12] },
  hint: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[8], borderWidth: 1.5, borderColor: 'transparent' },
  cardOn: { borderColor: color.action.gradientStart },
  cardFocus: { borderColor: color.border.subtle },
  top: { flexDirection: 'row', gap: space[12] },
  off: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.brand },
  name: { fontFamily: font.anekSemi, fontSize: 22, lineHeight: 30, color: color.text.default },
  body: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  strike: { textDecorationLine: 'line-through' },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: color.icon.disabled, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: color.action.gradientStart, borderColor: color.action.gradientStart },
  status: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  statusOk: { color: color.status.successText, fontFamily: font.jakartaBold },
  actions: { flexDirection: 'row', gap: space[8], marginTop: space[4] },
  btn: { flex: 1, height: 44, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  btnOn: { backgroundColor: color.action.primaryEnd },
  btnOff: { backgroundColor: color.surface.default, borderWidth: 1, borderColor: color.text.default },
  btnText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
  btnGhost: { height: 44, paddingHorizontal: space[12], alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default, textDecorationLine: 'underline' },
  cart: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center', marginTop: space[4] },
  cartText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
});
