import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { discountRows } from '../data/pricing';
import { color, space, radius, font } from '../theme/tokens';

const ReceiptIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 14 14"><Path d="M3 1.5h8v11l-1.33-1-1.34 1L7 11.5l-1.33 1-1.34-1L3 12.5z M5 5h4 M5 7.5h4" fill="none" stroke={color.icon.default} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
const PercentIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 14 14"><Circle cx={7} cy={7} r={6} fill={color.icon.default} /><Path d="M4.8 9.2l4.4-4.4" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" /><Circle cx={5} cy={5} r={0.9} fill="#fff" /><Circle cx={9} cy={9} r={0.9} fill="#fff" /></Svg>
);

// "Bill details" card shared by Cart and Payment (Figma 127:816 / 141:144).
export default function BillCard({ subtotal, discount, discountLabel, comboSave, offerDiscount, taxRows, total }) {
  const rows = discountRows({ discount, discountLabel, comboSave, offerDiscount });
  return (
    <View style={s.bill}>
              <View style={s.billTop}>
                <Text style={s.billTitle}>Bill details</Text>
                <View style={s.billRow}>
                  <View style={s.term}>
                    <ReceiptIcon />
                    <Text style={s.billText}>Items total</Text>
                    {discount > 0 && <View style={s.saved}><Text style={s.savedText}>Saved ₹{discount}</Text></View>}
                  </View>
                  <Text style={s.billVal}>₹{subtotal}</Text>
                </View>
                {rows.map((r) => (
                  <View key={r.label} style={s.billRow}>
                    <View style={s.term}><PercentIcon /><Text style={s.billText}>{r.label}</Text></View>
                    <Text style={[s.billVal, s.green]}>−₹{r.amount}</Text>
                  </View>
                ))}
                {taxRows.map((t) => (
                  <View key={t.label} style={s.billRow}><View style={s.term}><Text style={s.billText}>{t.label}</Text></View><Text style={s.billVal}>₹{t.amount}</Text></View>
                ))}
              </View>
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Total to pay</Text>
                <Text style={s.totalVal}>₹{total}</Text>
              </View>
              {discount > 0 && (
                <View style={s.savings}>
                  <Text style={s.savingsText}>Your total savings</Text>
                  <Text style={s.savingsText}>₹{discount}</Text>
                </View>
              )}
            </View>
  );
}

const s = StyleSheet.create({
  bill: { backgroundColor: color.surface.default, borderRadius: radius.lg, overflow: 'hidden' },
  billTop: { paddingHorizontal: space[12], paddingTop: space[12], paddingBottom: space[4], gap: 6 },
  billTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  billRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 },
  term: { flexDirection: 'row', alignItems: 'center', gap: space[4], flexShrink: 1, marginRight: space[8] },
  billText: { flexShrink: 1, fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.default },
  billVal: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  green: { color: color.status.successText },
  saved: { backgroundColor: color.status.successBg, borderRadius: radius.full, paddingHorizontal: space[8], paddingVertical: space[4], marginLeft: space[4] },
  savedText: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.status.successText },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space[12], paddingVertical: space[8], borderTopWidth: 1, borderTopColor: color.border.subtle },
  totalLabel: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default },
  totalVal: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  savings: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: color.status.successBg, paddingHorizontal: space[12], paddingTop: space[12], paddingBottom: space[8] },
  savingsText: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.status.successText },
});
