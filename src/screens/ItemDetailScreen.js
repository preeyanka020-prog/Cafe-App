import React from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Icon from '../components/Icons';

// coffee cup glyph for the "Barista's Choice" badge (supplied coffee_icon.svg, 15px grid)
const COFFEE_ICON = 'M9.99316 5.83191C10.2943 5.83235 10.5391 6.07661 10.5391 6.37781V6.41492H11.4463C12.131 6.41507 12.7878 6.6876 13.2715 7.17273C13.755 7.65796 14.0264 8.3165 14.0264 9.00183C14.0262 9.68705 13.755 10.3449 13.2715 10.83C12.7878 11.3151 12.131 11.5886 11.4463 11.5887H10.0127C9.15891 13.3333 7.3547 14.5045 5.26953 14.5048C2.36167 14.5048 0.000254684 12.2277 0 9.29285V6.37781C0 6.07634 0.244428 5.83191 0.545898 5.83191H9.99316ZM1.0918 9.29285C1.09205 11.6059 2.9456 13.413 5.26953 13.413C7.59317 13.4126 9.44701 11.6057 9.44727 9.29285V6.92371H1.0918V9.29285ZM10.5391 9.29285C10.539 9.7088 10.4901 10.1121 10.4004 10.4969H11.4463C11.8403 10.4968 12.2189 10.3394 12.498 10.0594C12.7773 9.77934 12.9344 9.39867 12.9346 9.00183C12.9346 8.60494 12.7772 8.22347 12.498 7.94324C12.2189 7.66339 11.8402 7.50687 11.4463 7.50671H10.5391V9.29285ZM2.63965 0.527222C2.81089 0.279105 3.1513 0.217311 3.39941 0.38855C3.64689 0.559958 3.70915 0.899477 3.53809 1.14734C3.26218 1.54721 3.2288 1.79713 3.24219 1.95105C3.25732 2.12242 3.33666 2.27836 3.47949 2.50671C3.59336 2.68866 3.83183 3.0252 3.87695 3.40808C3.93149 3.87306 3.71664 4.28364 3.31934 4.66003C3.10063 4.86702 2.75517 4.85689 2.54785 4.63855C2.3406 4.41972 2.34959 4.07439 2.56836 3.86707C2.69903 3.74327 2.7539 3.65775 2.77637 3.60925C2.79457 3.56984 2.79361 3.55012 2.79199 3.53601C2.78267 3.45688 2.73038 3.36827 2.55371 3.08582C2.40627 2.85009 2.19506 2.49992 2.15527 2.04578C2.11417 1.57336 2.26185 1.07472 2.63965 0.527222ZM5.58594 0.185425C5.78479 -0.0408772 6.12994 -0.0630885 6.35645 0.13562C6.5823 0.334543 6.60482 0.679776 6.40625 0.906128C6.06437 1.29595 6.00586 1.54693 6.00586 1.70105C6.00608 1.87491 6.07666 2.0454 6.21973 2.30554C6.33887 2.52208 6.56577 2.88389 6.61914 3.2821C6.68216 3.75393 6.51336 4.20355 6.10254 4.63855C5.89568 4.85753 5.54926 4.86657 5.33008 4.66003C5.11127 4.45302 5.10176 4.10761 5.30859 3.88855C5.5509 3.63195 5.54646 3.49686 5.53711 3.42664C5.51779 3.28327 5.43483 3.14309 5.26367 2.83191C5.11642 2.56418 4.91429 2.17801 4.91406 1.70105C4.91406 1.20373 5.12876 0.706585 5.58594 0.185425ZM7.87207 0.527222C8.04331 0.279126 8.38373 0.217317 8.63184 0.38855C8.87914 0.560006 8.94152 0.899549 8.77051 1.14734C8.49451 1.5473 8.46122 1.79712 8.47461 1.95105C8.48975 2.12244 8.56905 2.27831 8.71191 2.50671C8.82578 2.68867 9.06328 3.02522 9.1084 3.40808C9.16297 3.8731 8.94908 4.28362 8.55176 4.66003C8.33309 4.86716 7.98766 4.85685 7.78027 4.63855C7.57294 4.41971 7.58195 4.0744 7.80078 3.86707C7.93144 3.74326 7.98635 3.65772 8.00879 3.60925C8.02696 3.5699 8.02603 3.55011 8.02441 3.53601C8.01509 3.45688 7.96278 3.36824 7.78613 3.08582C7.63868 2.85008 7.42649 2.50001 7.38672 2.04578C7.34562 1.57333 7.49421 1.07476 7.87207 0.527222Z';
import useItemConfig from '../hooks/useItemConfig';
import { OptionGroups, CtaButton, QtyStepper } from '../components/OptionControls';
import { CATEGORIES } from '../data/categories';
import { color, space, radius, shadow, font } from '../theme/tokens';

// Item detail, presented as a bottom sheet (transparent modal that slides up over the list).
// route.params: { itemId }            -> add flow ("Add to cart · ₹X")
//               { lineId }            -> edit-from-cart flow, choices + quantity prefilled ("Save changes · ₹X")
export default function ItemDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const cfg = useItemConfig(route, navigation);
  const { item, custom, editing, qty, setQty, missing, total, verb, submit } = cfg;
  const cat = CATEGORIES.find((c) => c.id === (item.theme ?? 'coffee'));

  const badge = item.badge ?? (cat.title === 'Coffee' ? "Barista's Choice" : cat.title);
  return (
    <View style={s.root}>
      {/* hero photo stays fixed behind; only the sheet scrolls over it */}
      {item.image ? (
        <Image source={item.image} style={s.hero} resizeMode="cover" />
      ) : (
        <View style={[s.hero, s.tile, { backgroundColor: color.category[item.theme].bg }]}>
          <Image source={item.art} style={s.tileArt} resizeMode="contain" />
        </View>
      )}
      <View style={s.sheet}>
          <View style={s.titleRow}>
            <View style={{ flexShrink: 1 }}>
              <View style={s.badgeRow}>
                <View style={[s.badgeDot, { backgroundColor: color.category[item.theme ?? 'coffee'].bg }]}>
                  {(!item.theme || item.theme === 'coffee') && <Svg width={15} height={15} viewBox="0 0 15 15"><Path d={COFFEE_ICON} fill={color.surface.page} /></Svg>}
                </View>
                <Text style={s.badge}>{editing ? 'Edit item' : badge}</Text>
              </View>
              <Text style={s.name}>{item.name}</Text>
            </View>
            <Text style={s.from}>{item.from ? 'From ' : ''}<Text style={s.fromPrice}>₹{item.price}</Text></Text>
          </View>

          <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <Text style={s.descTitle}>Description</Text>
          <Text style={s.desc}>{item.desc}</Text>

          {custom && <OptionGroups cfg={cfg} />}
          </ScrollView>
      </View>

      <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={[s.back, { top: insets.top + 8 }]} accessibilityRole="button" accessibilityLabel={editing ? 'Back to cart' : `Back to ${cat.title}`}>
        <Icon name="arrowBack" size={24} color={color.text.default} />
      </Pressable>

      <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={[s.close, { top: insets.top + 8 }]} accessibilityRole="button" accessibilityLabel="Close">
        <Icon name="close" size={24} color={color.text.default} />
      </Pressable>

      {/* sticky bottom bar: quantity + action button with live total */}
      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <QtyStepper qty={qty} setQty={setQty} />
        <CtaButton label={`${verb} · ₹${total}`} disabled={missing} onPress={submit} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.page },
  scroll: { flex: 1, marginTop: space[8] },
  content: { paddingBottom: space[16] },
  hero: { position: 'absolute', top: 0, left: 0, right: 0, height: 353 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  tileArt: { width: 160, height: 220 },
  back: { position: 'absolute', left: space[16], width: 48, height: 48, borderRadius: 24, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center', ...shadow.sm },
  close: { position: 'absolute', right: space[16], width: 48, height: 48, borderRadius: 24, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center', ...shadow.sm },
  sheet: { flex: 1, marginTop: 255, backgroundColor: color.surface.page, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 23, paddingTop: 25, paddingBottom: space[16] },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[8] },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  badgeDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badge: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  name: { fontFamily: font.anekSemi, fontSize: 28, lineHeight: 44, color: color.text.default },
  from: { fontFamily: font.jakarta, fontSize: 16, lineHeight: 24, color: color.text.default },
  fromPrice: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32 },
  descTitle: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 17, color: color.text.default, marginTop: space[8], paddingVertical: 10 },
  desc: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  group: { gap: 6, marginTop: 27 },
  groupTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 24, paddingHorizontal: 20, paddingTop: 20, backgroundColor: color.surface.default },
});
