import React from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useItemConfig from '../hooks/useItemConfig';
import Icon from '../components/Icons';
import { OptionGroups, CtaButton, QtyStepper } from '../components/OptionControls';
import { color, space, shadow, font } from '../theme/tokens';

// "Add" on a drink that has choices (milk, size, add-ons): a bottom sheet over the menu (menu stays visible behind a scrim).
// Tapping the card or photo instead opens the full ItemDetail screen.
// route.params: { itemId } add · { lineId } edit from cart
export default function ItemOptionsSheet({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const cfg = useItemConfig(route, navigation);
  const { item, editing, qty, setQty, missing, total, verb, submit } = cfg;
  return (
    <View style={s.root}>
      <Pressable style={s.scrim} onPress={() => navigation.goBack()} accessibilityLabel="Close" accessibilityRole="button" />
      <View style={[s.sheet, shadow.lg]}>
        <View style={s.grabber} />
        <View style={s.head}>
          {item.image ? <Image source={item.image} style={s.thumb} resizeMode="cover" /> : <View style={[s.thumb, { backgroundColor: color.surface.muted }]} />}
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{item.name}</Text>
            <Text style={s.from}>{editing ? 'Edit your choices' : `${item.from ? 'From ' : ''}₹${item.price}`}</Text>
          </View>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={s.close} accessibilityRole="button" accessibilityLabel="Close">
            <Icon name="close" size={24} color={color.text.default} />
          </Pressable>
        </View>
        <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <OptionGroups cfg={cfg} />
        </ScrollView>
        <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <QtyStepper qty={qty} setQty={setQty} />
          <CtaButton label={`${verb} · ₹${total}`} disabled={missing} onPress={submit} />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: color.surface.overlay },
  scrim: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: '88%', backgroundColor: color.surface.page, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.border.strong, marginTop: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingHorizontal: 23, paddingTop: space[16] },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: 56, height: 56, borderRadius: 12, overflow: 'hidden' },
  name: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  from: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: 23, paddingBottom: space[16] },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 24, paddingHorizontal: 20, paddingTop: 20, backgroundColor: color.surface.default },
});
