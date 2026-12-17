import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icons';
import { color, font, space } from '../theme/tokens';

// One header for every inner screen: flat #FFF5F0 band, chevron back, "Table NN" + title, optional right action.
export default function ScreenHeader({ table, title, onBack, backLabel = 'Back', backDisabled, right, children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + space[16] }]}>
      <View style={s.row}>
        <Pressable onPress={onBack} disabled={backDisabled} hitSlop={12} accessibilityRole="button" accessibilityLabel={backLabel} accessibilityState={{ disabled: !!backDisabled }} style={[s.back, backDisabled && { opacity: 0.35 }]}>
          <Icon name="chevronLeft" size={28} color={color.text.default} />
        </Pressable>
        <View style={s.text}>
          {table != null && <Text style={s.table}>Table {table}</Text>}
          <Text style={s.title} accessibilityRole="header">{title}</Text>
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: color.surface.header, paddingHorizontal: space[16], paddingBottom: space[12] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  back: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  table: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  title: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
});
